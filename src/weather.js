import * as T from 'three'
import {solarPlanet,surfaceImage} from './solar-bodies.js'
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
uniform int kind,planetId;uniform bool dusk,ember,titan;
uniform sampler2D satelliteMap;
uniform vec3 zenith, haze, sun;
uniform float tm;
float starlight(vec3 d){
  // One longitude wrap contains exactly 1200 cells. Vary both the position
  // and the brightness so the underlying sampling grid never lights up.
  vec2 uv=vec2(atan(d.z,d.x),asin(clamp(d.y,-1.,1.)))*190.98593;
  vec2 cell=floor(uv);
  cell+=floor(cell.x/256.)*vec2(19.,47.);
  vec2 jitter=vec2(noise3(vec3(cell,7.)),noise3(vec3(cell,13.)));
  float energy=noise3(vec3(cell,31.));
  vec2 p=fract(uv)-.5-(jitter-.5)*.58;
  float peak=pow(energy,21.);
  float radius=.14+.13*peak;
  return peak*exp(-dot(p,p)*2.8/(radius*radius))*smoothstep(.05,.27,d.y);
}
// Several folded curtains at different apparent elevations. Work in the
// horizontal unit circle so the rays join across the azimuth seam.
vec3 aurora(vec3 d){
   float h=d.y;
   vec2 bearing=d.xz/max(.001,length(d.xz));
   float slope=h/max(.14,length(d.xz));
   vec3 light=vec3(0.);
   for(int i=0;i<3;i++){
      float layer=float(i),t=tm*(.27+.037*layer)+layer*13.73;
      float twist=.078*sin(t*.73+layer)+.049*slope+layer*2.1;
      vec2 q=mat2(cos(twist),-sin(twist),sin(twist),cos(twist))*bearing;
      float wave=sin(4.3*q.x+3.2*q.y+t*.69);
      float fold=sin(10.*q.y-8.*q.x+wave*2.-t);
      float curl=sin(22.*q.x+16.*q.y+fold*2.6+t*.79);
      float bottom=.135+.075*layer+.048*wave+.024*fold+.011*curl;
      float density=noise3(vec3(q*4.3,t*.79));
      vec2 drift=q*mat2(1.,-.017,.017,1.)+vec2(.0035*curl,.006*fold);
      float ripple=noise3(vec3(drift*39.,t*1.4));
      float rays=noise3(vec3(drift*174.+1.7*ripple,t*2.3));
      float ray=mix(ripple,rays,.66)+.13*cos(268.*q.x+174.*q.y+t*4.+3.*fold);
      float z=(slope-bottom)/(.095+.13*density+.045*fold);
      float base=smoothstep(-.087,.07,z);
      float curtain=base*exp(-max(z,0.)*(1.65-.74*ray));
      float edge=exp(-abs(z)*10.);
      float emission=(.12+.88*smoothstep(.18,.81,density))*(.49+.84*ray*ray);
      float upper=smoothstep(.27,1.13,z);
      vec3 tint=mix(vec3(.018,1.13,.46),vec3(.13,.52,.86),smoothstep(.02,.64,z));
      tint=mix(tint,vec3(.64,.12,.87),upper);
      light+=(tint*curtain+vec3(.108,.72,.48)*edge)*emission/(1.+.54*layer);
   }
   return light*smoothstep(.035,.116,h)*(1.-smoothstep(.65,.84,h));
}
void main(){
 vec3 d=normalize(p);
 float h=max(.0,d.y);

 float dist=length(sun-d);
 vec3 col=mix(haze,zenith,1.-exp(-h*(kind==2?10.:kind==0?6.15:3.65)));
 if(planetId==0)col=vec3(.001,.002,.005)+starlight(d)*vec3(.38,.41,.47);
 else if(planetId==3){
    // Haze in the basin, a clear upper sky and a cool aureole around the low sun.
    float air=exp(-h*2.16);
    float veil=filteredFbm(d*vec3(4.,36.,4.)+vec3(.013*tm,4.,0.),.045);
    col=mix(zenith,haze,air)*(.91+.20*veil);
    col=mix(col,vec3(.44,.59,.72),.67*exp(-dist*5.5));
 }else if(titan){
    float layers=filteredFbm(d*vec3(3.8,27.,3.8)+vec3(.008*tm,.35,.001*tm),.035);
    col=mix(zenith,haze,exp(-h*2.61))*(.86+.26*layers);
    col+=vec3(1.,.62,.22)*(.37*exp(-dist*3.9)+.44*exp(-dist*22.));
 }else if(planetId==2){
    vec3 q=d/max(.085,h+.052);
    vec3 wind=vec3(.016*tm,9.,-.008*tm);
    float cumulus=filteredFbm(1.24*q+wind,.012);
    float tufts=filteredFbm(q*4.3+wind*2.7+cumulus*2.1,.037);
    float puff=smoothstep(.45,.69,.63*cumulus+.37*tufts)*smoothstep(.015,.096,h);
    vec3 cloud=mix(vec3(.49,.623,.71),vec3(1.72,1.71,1.58),smoothstep(.34,.73,tufts*.66+.34*cumulus+.10*h));
    col=mix(col,cloud,puff);
 }else if(ember){
    vec3 q=d/max(.095,h+.063);
    float bank=filteredFbm(q*vec3(1.4,2.,3.9)+vec3(.048*tm,.012*tm,0.),.026);
    float ash=filteredFbm(q*6.+bank*3.8+vec3(.077*tm,5.,0.),.086);
    float hot=max(0.,dot(d,normalize(vec3(-27.,3.,-39.))));
    vec3 soot=mix(vec3(.029,.018,.037),vec3(.33,.104,.052),ash);
    col=mix(col,soot,.92*smoothstep(.34,.68,.76*bank+.24*ash));
    col+=vec3(.94,.151,.019)*exp(-h*5.)*(.23+1.8*pow(hot,19.))*(.42+ash);
 }else if(kind==2){
    col+=starlight(d)*vec3(.73,.85,1.);
 }else{
    vec3 q=d/max(.06,h+.054);
    float c=fbm(q*vec3(1.7,.64,2.6)+vec3(tm*.014,3.,.0));
    float b=fbm(q*6.+c);
    vec3 cloud=mix(haze*.77,vec3(1.96,1.67,1.43),smoothstep(.43,.86,b*.39+c*.61));
    col=mix(col,cloud,smoothstep(.435,.79,c+.17*(b-.5))*smoothstep(0.,.15,h)*(kind==1?.45:.81));
 }
 // Ring-plane seen from below the southern tropic.
 if(planetId<0&&kind==1&&!ember){
    float lat=dot(d,normalize(vec3(-.24,.76,.39)));
    float r=lat+.048*d.x*d.x;
    float mask=smoothstep(-.21,-.18,r)*(1.-smoothstep(.02,.033,r))*smoothstep(.02,.13,h);
    float stripe=.47+.1*sin(172.*r)+.13*cos(423.*r)+.09*sin(1111.*r)+.09*cos(54.*r);
    if(abs(r+.113)<.008||abs(r+.05)<.002)stripe*=.09;
    col=mix(col,vec3(1.7,.88,.53),mask*stripe*.8);
 }
 // Another body in the system seen above the local horizon.
 vec3 axis=normalize(dusk?vec3(-.29,.23,-1.):kind==2?vec3(.39,.33,-1.):kind==1?vec3(-.29,.3,-1.):vec3(.245,.266,-1.));
 vec3 diff=(d-axis)/(planetId==2?.008:planetId==3?.004:kind==2?.187:kind==1?.07:.098);
 float rad=length(diff);
 if(rad<1.02&&planetId!=0&&planetId!=1){
    vec3 normal=normalize(diff-axis*sqrt(max(.0,1.-rad*rad)));
    float b=fbm(normal*4.8), c=fbm(normal*31.+b*1.7);
    vec3 moon=kind==2?mix(vec3(.027,.15,.41),vec3(.67,.9,.98),smoothstep(.395,.63,b*.61+c*.39)):vec3(.94,.83,.68)*(.54+c);
    if(planetId==2||planetId==3){
      vec2 coord=vec2(.5+atan(normal.x,normal.z)/6.283185,.5+asin(clamp(normal.y,-1.,1.))/3.141593);
      moon=texture2D(satelliteMap,coord).rgb;
    }
    float day=max(.0,dot(normal,sun));
    moon=moon*(.04+day*1.62)+.27*haze*pow(rad,4.);
    col=mix(col,moon,(kind==2?.97:.58)*(1.-smoothstep(.991,1.,rad))*smoothstep(.02,.16,h));
 }
 vec3 disc=planetId<0?mix(vec3(.54,.82,1.),vec3(1.,.62,.39),ember?.61:dusk?.7:0.):vec3(1.,.77,.48);
 if(planetId==0)col+=vec3(1.,.96,.91)*(32.*(1.-smoothstep(.016,.018,dist))+.76*exp(-dist*68.));
 else if(planetId==1){if(!titan)col=mix(col,haze,.53)+.31*disc*exp(-dist*4.);}
 else if(planetId==2)col+=vec3(1.,.98,.92)*(.33*exp(-dist*6.)+1.56*exp(-dist*34.)+8.*(1.-smoothstep(.007,.01,dist)));
 else if(planetId==3)col+=vec3(.58,.76,1.)*(.56*exp(-dist*9.)+7.*(1.-smoothstep(.007,.01,dist)));
 else col+=disc*(kind==2?.38:1.)*(.49*exp(-dist*3.)+1.56*exp(-dist*14.)+9.*(1.-smoothstep(.025,.028,dist)));
 if(kind==2&&h>.035&&h<.84)col+=aurora(d);
 gl_FragColor=vec4(col,1.);
`+end
// Water and terrain share the same irregular shore coordinate. The shoaling wave
// steepens and breaks in the shallows, while deeper water carries crossing swells.
const tide=`
 uniform bool island,azure;
 float shore(vec2 p){
    if(island)return length(p*vec2(.98,1.14))+30.*smoothstep(2.,25.,-p.y+.37*p.x)*exp(-pow(abs(p.x-4.),2.)/770.)+2.3*sin(.147*p.x+.062*p.y)+1.28*cos(.21*p.y);
    if(azure)return length(p*vec2(.96,1.13))+4.8*sin(.23*p.y+.074*p.x)
       +25.*smoothstep(1.,37.,p.y)*exp(-pow(abs(p.x-5.)/14.,2.))
       +16.*smoothstep(11.,38.,p.x)*exp(-pow(abs(p.y+16.)/8.,2.));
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
    if(island){
       float lagoon=mix(.46,1.,smoothstep(95.,121.,r));
       sea*=lagoon;
       high*=.68;
    }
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
   uniforms:{...T.UniformsUtils.clone(T.UniformsLib.lights),island:{value:w.solarIndex===2},azure:{value:!!w.azure},sun,tm:time,field:noise,haze:{value:new T.Color(w.mist)},dusk:{value:!!w.reef}},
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

        if(island){
           float reef=noise3(vec3(x*.099,43.))*.63+.37*noise3(vec3(x*.31,91.));
           float bank=smoothstep(.49,.72,reef)*smoothstep(63.,78.,r)*(1.-smoothstep(104.,125.,r));
           float boundary=r+10.*(reef-.5)+2.5*sin(x.x*.16);
           sea=mix(vec3(.30,.86,.71),vec3(.008,.55,.51),smoothstep(50.,83.,boundary));
           sea=mix(sea,vec3(.013,.155,.136),bank*.85);
           sea=mix(sea,vec3(.004,.081,.24),smoothstep(100.,151.,boundary));
           vec2 lightRay=x*1.8+.85*vec2(amp,noise3(vec3(x*.75,tm*.36)));
           float caustic=abs(noise3(vec3(lightRay,.35*tm))-.5);
           sea+=vec3(.17,.22,.15)*(1.-smoothstep(.005,.081,caustic))*(1.-smoothstep(61.,83.,r));
        }
        if(azure){
           float shoals=noise3(vec3(.038*x,16.))*17.+.71*sin(.46*x.x);
           sea=mix(vec3(.019,.75,.59),vec3(.002,.095,.163),smoothstep(57.,96.,r+shoals));
           sea+=vec3(.014,.19,.155)*pow(max(0.,sin(.14*x.y+.42*tm+shoals)),6.)*beach;
        }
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
        if(island){
           float reefFront=r+6.*sin(.121*x.x)+4.*cos(.069*x.y)+4.*wash;
           float breakLine=abs(reefFront-103.-2.4*sin(.61*tm+wash));
           foam=foam*.67+.87*(1.-smoothstep(1.,6.7,breakLine))*smoothstep(.3,.67,froth);
           water=mix(water,sea,.49*(1.-smoothstep(61.,96.,r)));
        }
        vec3 col=mix(water,vec3(.96,1.08,1.12)*(dusk?.69:1.14)*(.38+.62*lit),min(1.,foam));
        if(azure){
           float plankton=smoothstep(.39,.81,noise3(vec3(.28*x,.38*tm))+.11*bubbles);
           col+=vec3(.012,1.4,1.12)*plankton*(.61*foam+.27*crest+.15*coast);
        }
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
   uniforms:{sun,ember:{value:!!w.ember},titan:{value:w.feature==='ligeia'},satelliteMap:{value:surfaceImage(w.solarIndex===3?'phobos':'moon')},
    planetId:{value:w.satellite?(w.airless?0:1):(w.solarIndex??-1)},kind:{value:w.type},dusk:{value:!!w.reef},tm:time,zenith:{value:new T.Color(w.sky)},haze:{value:new T.Color(w.mist)},field:noise},
   vertexShader:skyVert,fragmentShader:skyFrag,side:T.BackSide,depthWrite:false
 })
 mat.addEventListener('dispose',()=>noise.value.dispose())
 const sky=new T.Mesh(new T.SphereGeometry(1500,48,24),mat)
 sky.renderOrder=-100;scene.add(sky)
 if(w.type===0)seascape(scene,w,time,noise,sun)
 // An actual ringed parent or terrestrial globe rises over the landing
 // site. Compress angular scale to keep it visible at distant satellites.
 let parent
 const bearing=new T.Vector3()
 if(w.satellite&&w.airless){
    const [az,el]=w.skyBody
    bearing.set(Math.sin(az),Math.tan(el),-Math.cos(az)).normalize()
    const ratio=w.parent.km/(w.axis||w.parent.km*2)
    const r=780*clamp(.068+.42*ratio,.069,.196)
    parent=solarPlanet({...w.parent,r,centre:new T.Vector3()},noise.value,field,true)
    scene.add(parent)
 }
 return (clock,camera)=>{
    time.value=clock;sky.position.copy(camera.position)
    if(parent){
       parent.userData.sync(clock,direction)
       parent.position.copy(camera.position).addScaledVector(bearing,780)
    }
 }
}
// Turbulent cloud deck and incandescent shock layer, shared by the orbital and local scenes.
export function atmosphere(){
 const uniforms={vacuum:{value:false},field:{value:texture()},tm:{value:0},density:{value:0},flare:{value:0},tint:{value:new T.Color()}}
 const plane=new T.Mesh(new T.PlaneGeometry(2,2),new T.ShaderMaterial({
   uniforms,transparent:true,depthTest:false,depthWrite:false,
   vertexShader:'varying vec2 st;void main(){st=position.xy;gl_Position=vec4(position.xy,0.,1.);}',
   fragmentShader:field+`
   varying vec2 st;
   uniform vec3 tint;
   uniform float tm,density,flare;uniform bool vacuum;
   void main(){
     if(vacuum){gl_FragColor=vec4(tint*.11,density);return;}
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
    uniforms.vacuum.value=w.solarIndex===0||!!w.airless
    uniforms.density.value=1-s(Math.abs(offset),.08,uniforms.vacuum.value?.53:1.82)
    uniforms.flare.value=uniforms.vacuum.value?0:(1-s(Math.abs(offset+.45),.15,3.19))*(out?.36:1)
    plane.visible=uniforms.density.value+uniforms.flare.value>.001
 }}
}
