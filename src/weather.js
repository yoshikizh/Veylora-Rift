import * as T from 'three'
import {field,texture} from './sector.js'
const {clamp,smoothstep:s}=T.MathUtils
const skyVert=`
varying vec3 p;
void main(){
 p=position;
 gl_Position=projectionMatrix*modelViewMatrix*vec4(position,1.);
}`
const end=`
 #include <tonemapping_fragment>
 #include <colorspace_fragment>
}`
const skyFrag=field+`
varying vec3 p;
uniform int kind;uniform bool dusk;
uniform vec3 zenith, haze, sun;
uniform float tm;
float hash(vec2 p){
  return fract(52.982*fract(.06711056*p.x+.00583715*p.y));
}
void main(){
 vec3 d=normalize(p);
 float h=max(.0,d.y);

 float dist=length(sun-d);
 vec3 col=mix(haze,zenith,1.-exp(-h*(kind==2?10.:kind==0?6.15:3.65)));
 if(kind==2){
    vec2 star=vec2(atan(d.z,d.x),asin(d.y))*330.;
    float spark=hash(floor(star));
    col+=pow(spark,52.)*(1.-smoothstep(.0,.37,length(fract(star)-.5)))*smoothstep(.0,.26,h);
    vec2 q=d.xz/max(h,.018);
    float glow=0.;
    for(int i=0;i<3;i++){
      vec2 c=q*(.58+.23*float(i));
      float v=c.y+2.8+sin(1.8*c.x+tm*.12)*.38+sin(c.x*4.+tm*.085)*.134+.62*c.x;
      float a=(.34+.63*noise3(vec3(c.x*44.,tm*.16,13.)))*noise3(vec3(c.x*4.,tm*.06,1.));
      glow+=a*exp(-abs(v)*(v<0.?5.:1.66));
    }
    col+=glow*smoothstep(.045,.19,h)*mix(vec3(.028,1.39,.83),vec3(.41,.17,1.),smoothstep(.22,.61,h));
 }else{
    vec3 q=d/max(.06,h+.054);
    float c=fbm(q*vec3(1.7,.64,2.6)+vec3(tm*.014,3.,.0));
    float b=fbm(q*6.+c);
    vec3 cloud=mix(haze*.77,vec3(1.96,1.67,1.43),smoothstep(.43,.86,b*.39+c*.61));
    col=mix(col,cloud,smoothstep(.435,.79,c+.17*(b-.5))*smoothstep(0.,.15,h)*(kind==1?.45:.81));
 }
 // Ring-plane seen from below the southern tropic.
 if(kind==1||dusk){
    float lat=dot(d,normalize(vec3(-.24,.76,.39)));
    float r=lat+.048*d.x*d.x;
    float mask=smoothstep(-.21,-.18,r)*(1.-smoothstep(.02,.033,r))*smoothstep(.02,.13,h);
    float stripe=.47+.1*sin(172.*r)+.13*cos(423.*r)+.09*sin(1111.*r)+.09*cos(54.*r);
    if(abs(r+.113)<.008||abs(r+.05)<.002)stripe*=.09;
    col=mix(col,vec3(1.7,.88,.53),mask*stripe*.8);
 }
 // Another body in the system seen above the local horizon.
 vec3 axis=normalize(dusk?vec3(-.29,.23,-1.):kind==2?vec3(.39,.33,-1.):kind==1?vec3(-.29,.3,-1.):vec3(.245,.266,-1.));
 vec3 diff=(d-axis)/(kind==2?.187:kind==1?.07:.098);
 float rad=length(diff);
 if(rad<1.02){
    vec3 normal=normalize(diff-axis*sqrt(max(.0,1.-rad*rad)));
    float b=fbm(normal*4.8), c=fbm(normal*31.+b*1.7);
    vec3 moon=kind==2?mix(vec3(.027,.15,.41),vec3(.67,.9,.98),smoothstep(.395,.63,b*.61+c*.39)):vec3(.94,.83,.68)*(.54+c);
    float day=max(.0,dot(normal,sun));
    moon=moon*(.04+day*1.62)+.27*haze*pow(rad,4.);
    col=mix(col,moon,(kind==2?.97:.58)*(1.-smoothstep(.991,1.,rad))*smoothstep(.02,.16,h));
 }
 vec3 disc=kind==2?vec3(.35,.7,1.):vec3(1.,.77,.48);
 col+=disc*(kind==2?.38:1.)*(.49*exp(-dist*3.)+1.56*exp(-dist*14.)+9.*(1.-smoothstep(.025,.028,dist)));
 gl_FragColor=vec4(col,1.);
`+end
// Water and terrain share the same irregular shore coordinate. The shoaling wave
// steepens and breaks in the shallows, while deeper water carries crossing swells.
const tide=`
 float shore(vec2 p){
    float r=length(p);
    return r+3.*sin(dot(p,vec2(.096,.048)))+sin(.136*p.y)*2.+
      32.*smoothstep(.26,.96,dot(p,vec2(.64,.77))/max(.1,r))*smoothstep(4.,37.,r);
 }
 float shoal(vec2 p,float t){
    float r=shore(p);
    float angle=r*.67+t*1.78+.62*sin(.41*p.x+.32*p.y+t*.36);
    float front=sin(angle+.5*sin(angle));
    float high=.097*front+.045*sin(2.*angle+.48);
    float sea=.257*sin(p.x*.502+p.y*.345+t*1.24)+.17*sin(.162*p.x+.529*p.y+t*1.36)+.088*sin(.925*p.x-.652*p.y-t*1.75);
    float waterline= -.274+.023*sin(.62*t)+mix(high,sea,smoothstep(65.,89.,r))*smoothstep(44.,58.,r);
    return waterline+max(0.,-.443-waterline)*(1.-smoothstep(63.,74.,length(p)));
 }
`
function seascape(scene,w,time,noise,sun){
 const geo=new T.PlaneGeometry(2,2,376,376).rotateX(-Math.PI/2)
 const pos=geo.attributes.position
 const remap=x=>x*(81+49*x*x+1030*x**12)
 for(let i=0;i<pos.count;i++)pos.setXYZ(i,remap(pos.getX(i)),0,remap(pos.getZ(i)))
 const water=new T.Mesh(geo,new T.ShaderMaterial({
   lights:true,
   uniforms:{...T.UniformsUtils.clone(T.UniformsLib.lights),sun,tm:time,field:noise,haze:{value:new T.Color(w.mist)},dusk:{value:!!w.reef}},
   vertexShader:tide+`
     #include <common>
     #include <shadowmap_pars_vertex>
     varying vec3 p;uniform float tm;
     void main(){
        p=position;p.y=shoal(p.xz,tm);
        vec4 worldPosition=modelMatrix*vec4(p,1.);
        vec3 transformedNormal=normalMatrix*normal;
        #include <shadowmap_vertex>
        gl_Position=projectionMatrix*modelViewMatrix*vec4(p,1.);
     }`,
   fragmentShader:field+tide+`
     #include <common>
     #include <packing>
     #include <shadowmap_pars_fragment>
     uniform bool receiveShadow;
     #include <shadowmask_pars_fragment>
     uniform float tm;uniform bool dusk;uniform vec3 haze,sun;varying vec3 p;
     float capillary(vec2 x){
       vec3 wind=vec3(x*.54+vec2(.24,-.31)*tm,tm*.31);
       return .6*noise3(wind)+.263*noise3(wind.yxz*2.73+tm*.39)+.137*noise3(wind*5.4+tm*.14);
     }
     void main(){
        vec2 x=p.xz;
        float d=distance(p,cameraPosition);
        vec3 v=normalize(cameraPosition-p);
        float r=shore(x);
        float farFade=1.-smoothstep(45.,176.,d);
        float amp=capillary(x);
        float h=shoal(x,tm);
        vec2 delta=vec2(.098,0.);
        vec2 slope=vec2(shoal(x-delta,tm)-shoal(x+delta,tm),shoal(x-delta.yx,tm)-shoal(x+delta.yx,tm))/.196;
        slope+=vec2(amp-capillary(x+delta),amp-capillary(x+delta.yx))*(.38+1.42*farFade);
        vec3 normal=normalize(vec3(slope.x,1.,slope.y));
        vec3 reflected=reflect(-v,normal);
        float beach=1.-smoothstep(57.,82.,r+3.4*(amp-.5));
        vec3 deep=dusk?vec3(.012,.04,.095):vec3(.002,.048,.152);
        vec3 aqua=dusk?vec3(.025,.129,.155):vec3(.006,.334,.369);
        vec3 sea=mix(deep,aqua,1.-smoothstep(65.,146.,r+4.*amp));
        sea=mix(sea,dusk?vec3(.16,.215,.21):vec3(.121,.642,.594),beach);

        vec3 sky=mix(haze,dusk?vec3(.073,.097,.237):vec3(.063,.31,.632),smoothstep(-.1,.78,reflected.y));
        float spec=clamp(dot(reflected,sun),0.,1.);
        vec3 light=dusk?vec3(1.,.488,.231):vec3(1.,.955,.819);
        float fresnel=.022+.816*pow(1.-clamp(dot(normal,v),0.,1.),4.8);
        float lit=getShadowMask();
        vec3 water=mix(sea*(.35+lit*(.36+.34*amp+.35*dot(normal,sun))),sky,fresnel);
        water+=light*lit*(.46*pow(spec,19.)+2.4*pow(spec,138.)+6.2*pow(spec,496.));
        float wash=noise3(vec3(x*.45,tm*.45));
        float spray=noise3(vec3(x*1.48+wash*1.35,tm*.82));
        float bubbles=noise3(vec3(x*6.33+spray,tm*.56));
        float froth=.5*wash+.34*spray+.16*bubbles;
        float tip=58.45+1.59*sin(tm*1.78+.35*x.x)+2.03*(wash-.5);
        float coast=1.-smoothstep(.25,3.2,r-tip-1.42*(spray-.5));
        float phase=.67*r+tm*1.78+.62*sin(.41*x.x+.32*x.y+tm*.36);
        float crest=smoothstep(.81,1.,sin(phase+.5*sin(phase)+.79*froth))*(1.-smoothstep(66.,89.,r));
        float foam=smoothstep(.48,.86,.93*froth+.64*coast+.43*crest);
        foam+=.58*smoothstep(.68,.91,froth)*(1.-smoothstep(68.,93.,r));
        foam*=.54+.46*smoothstep(.07,.64,bubbles);
        vec3 col=mix(water,vec3(.96,1.08,1.12)*(dusk?.69:1.14)*(.38+.62*lit),min(1.,foam));
        col=mix(col,haze,1.-exp(-d*d*.000008));
        gl_FragColor=vec4(col,1.);
     `+end
 }))
 water.receiveShadow=true;water.name='Shoaling waves';scene.add(water)
}
export function landscapeSky(scene,w,direction){
 const sun={value:direction}
 const time={value:0},noise={value:texture()}
 const mat=new T.ShaderMaterial({
   uniforms:{sun,kind:{value:w.type},dusk:{value:!!w.reef},tm:time,zenith:{value:new T.Color(w.sky)},haze:{value:new T.Color(w.mist)},field:noise},
   vertexShader:skyVert,fragmentShader:skyFrag,side:T.BackSide,depthWrite:false
 })
 const sky=new T.Mesh(new T.SphereGeometry(1500,48,24),mat)
 sky.renderOrder=-100;scene.add(sky)
 if(w.type===0)seascape(scene,w,time,noise,sun)
 return (clock,camera)=>{time.value=clock;sky.position.copy(camera.position)}
}
// Turbulent cloud deck and incandescent shock layer, shared by the orbital and local scenes.
export function atmosphere(){
 const uniforms={field:{value:texture()},tm:{value:0},density:{value:0},flare:{value:0},tint:{value:new T.Color()}}
 const plane=new T.Mesh(new T.PlaneGeometry(2,2),new T.ShaderMaterial({
   uniforms,transparent:true,depthTest:false,depthWrite:false,
   vertexShader:'varying vec2 st;void main(){st=position.xy;gl_Position=vec4(position.xy,0.,1.);}',
   fragmentShader:field+`
   varying vec2 st;
   uniform vec3 tint;
   uniform float tm,density,flare;
   void main(){
     vec2 q=st*vec2(1.26,1.);
     float r=length(q);
     vec3 ray=normalize(vec3(q,.74));
     float n=fbm(ray*3.8-vec3(.1,.35,tm*1.73));
     float f=fbm(ray*8.1+vec3(n,n,-tm*3.));
     float plume=smoothstep(.21,.84,n+.24*(f-.38));
     float cloud=clamp(density*(.56+.52*plume)+3.6*max(0.,density-.87),.0,1.);
     vec3 col=mix(tint*vec3(.47,.51,.59),vec3(1.,.988,.95),plume);
     float a=atan(q.y,q.x);
     float streak=noise3(vec3(vec2(cos(a),sin(a))*151.,r*3.-tm*12.));
     float edge=smoothstep(.22,1.49,r+.78*(n-.44));
     float heat=flare*edge*(.48+.23*sin(14.*n)+.41*pow(streak,4.));
     col=mix(vec3(1.,.2+.57*plume,.045+.26*streak),col,cloud);
     gl_FragColor=vec4(col,clamp(cloud+heat,0.,1.));
   }`
 }))
 plane.frustumCulled=false;plane.renderOrder=2000
 return {plane,set(w,tm,offset,out){
    uniforms.tm.value=tm
    uniforms.tint.value.set(w.mist).convertLinearToSRGB()
    uniforms.density.value=1-s(Math.abs(offset),.08,1.82)
    uniforms.flare.value=(1-s(Math.abs(offset+.45),.15,3.19))*(out?.36:1)
    plane.visible=uniforms.density.value+uniforms.flare.value>.001
 }}
}
