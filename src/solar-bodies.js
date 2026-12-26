import * as T from 'three'
import {surfaceMaps} from './resources.js'
import {quality} from './quality.js'

let earth,ocean,clouds,night
export let earthRevision=0
export function loadEarth(read){
 const atlas=surfaceMaps(read,(tex,i)=>{
   tex.colorSpace=i?T.NoColorSpace:T.SRGBColorSpace
   tex.wrapS=T.RepeatWrapping;tex.anisotropy=4
   if(i)tex.image.getContext('2d').clearRect(0,0,1,1)
 },quality.modest?1024:2048)
 ;[earth,ocean,clouds,night]=atlas.maps
 atlas.load().then(()=>earthRevision++)
}

const vert=`
varying vec3 n,eye;
void main(){
 vec4 p=modelMatrix*vec4(position,1.);
 n=normal;eye=cameraPosition-p.xyz;
 gl_Position=projectionMatrix*viewMatrix*p;
}`
const output=`
 #include <tonemapping_fragment>
 #include <colorspace_fragment>
}`
const rings=`
float stripe(float x,float a,float b,float w){
 return smoothstep(a-w,a+w,x)*(1.-smoothstep(b-w,b+w,x));
}
float dust(float r,int k){
 float w=max(fwidth(r)*.6,.0005);
 if(k==6)return .42*stripe(r,1.988,2.007,w)+.24*stripe(r,1.76,1.78,w)+.13*stripe(r,1.86,1.87,w);
 if(k==4)return .064*stripe(r,1.46,1.82,w);
 if(k==7)return .15*stripe(r,2.50,2.52,w)+.1*stripe(r,2.11,2.15,w);
 float band=.24*stripe(r,1.24,1.525,w)+.94*stripe(r,1.526,1.95,w)
   +.68*stripe(r,2.027,2.266,w)+.36*stripe(r,2.317,2.331,w);
 band*=1.-.92*stripe(r,2.205,2.218,w);
 float grooves=(.09*cos(271.*r)+.08*sin(652.*r)+.09*sin(437.*r))*(1.-smoothstep(.001,.011,w));
 return clamp(band*(.91+.075*cos(62.*r)+grooves),0.,1.);
}
`
const coordinates=`
uniform vec3 sun,axis;
uniform float time,weather;
uniform sampler2D cloudMap;
varying vec3 n,eye;
vec3 tilt(vec3 v){return vec3(v.x,dot(v,axis),dot(v,vec3(0.,-axis.z,axis.y)));}
vec3 spin(vec3 p,float a){return vec3(p.x*cos(a)-p.z*sin(a),p.y,p.z*cos(a)+p.x*sin(a));}
// All four mosaics have Greenwich at the centre. Match the meridian
// used for Hainan and keep mip selection continuous across 180 degrees.
vec3 atlas(sampler2D layer,vec3 p){
 vec2 uv=vec2(fract(.5+110.5/360.+atan(p.x,p.z)/6.2831853),.5+asin(clamp(p.y,-1.,1.))/3.14159265);
 vec2 du=dFdx(uv),dv=dFdy(uv);
 du.x-=round(du.x);dv.x-=round(dv.x);
 return textureGrad(layer,uv,du,dv).rgb;
}
float clouds(vec3 p){
 float shear=.018*sin(weather*.024+6.*p.y);
 return smoothstep(.045,.93,atlas(cloudMap,spin(p,.0011*weather+shear)).r);
}
`
const surface=coordinates+`
uniform int kind;
uniform sampler2D albedo,oceanMask,nightMap;
uniform float phase;
vec3 terrestrial(vec3 N,vec3 p,vec3 v,float mu,float day,float rim){
 vec3 land=atlas(albedo,p);
 float water=smoothstep(.1,.89,atlas(oceanMask,p).r);
 vec3 sea=land*vec3(.46,.68,.88)+vec3(.001,.012,.044);
 // Follow the sunlight up to the shell. Low sun lengthens the shadows.
 float reach=sqrt(mu*mu+.012036)-mu;
 vec3 shadow=spin(tilt(normalize(N+sun*min(.11,reach))),.003*time);
 float shade=clouds(shadow);
 vec3 rgb=mix(land*1.42,sea,water)*(.009+day*(.095+1.18*max(0.,mu))*(1.-.51*shade));
 float spec=max(0.,dot(reflect(-sun,N),v));
 float glint=pow(spec,87.)+.095*pow(spec,12.);
 rgb+=vec3(1.,.86,.64)*water*glint*day*(1.-shade)*(.48+rim);
 float lamps=atlas(nightMap,p).r;
 rgb+=vec3(1.,.52,.20)*(.64*lamps+.21*sqrt(lamps))*(1.-smoothstep(-.27,.016,mu));
 rgb+=vec3(1.,.29,.049)*exp(-abs(mu+.035)*19.)*(.026+.18*rim);
 rgb+=vec3(.048,.32,.87)*(.013+rim*.98)*smoothstep(-.26,.3,mu);
 return rgb;
}
float crater(vec3 p,float pixel){
 vec3 c=floor(p);
 float k=noise3(c+92.);
 float d=length(fract(p)-.35-.3*vec3(k,noise3(c+67.),noise3(c+136.)))/(.08+k*.22);
 return (.29*exp(-36.*(d-1.)*(d-1.))-.31*(1.-smoothstep(.42,.95,d)))*(1.-smoothstep(.05,.45,pixel));
}
void main(){
 vec3 N=normalize(n),v=normalize(eye),p=tilt(N);
 float pixel=length(fwidth(p)),mu=dot(N,sun),rim=pow(1.-max(0.,dot(N,v)),2.4);
 float day=smoothstep(-.13,.28,mu);
 float speed=kind==1?-.001:kind==2?.003:kind==6?-.016:.014;
 p=spin(p,speed*time+phase);
 if(kind==2){
   gl_FragColor=vec4(terrestrial(N,p,v,mu,day,rim),1.);
 }else{
 float a=filteredFbm(5.*p,pixel*5.);
 float b=filteredFbm(26.*p+1.65*a,pixel*26.);
 float c=filteredFbm(134.*p+2.2*b,pixel*143.);
 vec3 base=vec3(0.),tint=vec3(0.);
 if(kind==0||kind==3){
   float pits=crater(p*11.,pixel*11.)+crater(p*43.,pixel*43.)*.64+crater(p*143.,pixel*143.)*.46;
   float value=(.18+.46*a+.23*b+.18*c+pits*(kind==0?.84:.24));
   base=kind==0?vec3(.54,.483,.421)*value:mix(vec3(.184,.065,.032),vec3(1.,.372,.121),smoothstep(.32,.67,a*.64+.36*b))*value;
   if(kind==3)base=mix(base,vec3(.86,.75,.62),smoothstep(.914,.981,abs(p.y)+.112*(b-.46)));
   tint=kind==0?vec3(0.):vec3(.5,.158,.069);
 }else{
   // Latitude-dependent shear and nested vortices. The storm is part of
   // the rotating sphere so that it disappears naturally beyond the limb.
   float lat=p.y,distortion=kind==1?.23:kind==6?.004:.029;
   float storm=0.,vortex=0.;
   if(kind==4||kind==7){
     vec2 d=vec2(p.x+.13,lat+(kind==4?.33:.25))*vec2(4.5,10.2);
     float r=length(d);
     float mask=smoothstep(.21,.52,p.z);
     storm=(1.-smoothstep(.62,1.22,r))*mask;
     float phi=atan(d.y,d.x)+r*6.-time*.37;
     vortex=mask*exp(-.58*r*r)*sin(17.*r+2.*phi+5.*b);
     lat+=mask*.109*d.y*exp(-.52*r*r)+vortex*.015;
   }
   float y=lat+(a-.5)*distortion+(b-.5)*distortion*.48;
   vec3 jet=spin(p,time*.0028*sin(37.*lat)+.29*(a-.5));
   float eddy=filteredFbm(jet*vec3(13.,94.,13.)+1.8*b,pixel*73.);
   float bands=.47+.23*cos(y*32.+.42)+.097*cos(87.*y)+.089*sin(y*168.)+.31*(eddy-.5)+.09*(c-.5);
   if(kind==1){base=mix(vec3(.41,.185,.04),vec3(1.22,.975,.552),.32*a+.31*bands+.31*b);tint=vec3(1.,.57,.2);}
   if(kind==4){
     base=mix(vec3(.26,.085,.043),vec3(1.,.847,.665),smoothstep(.1,.77,bands))*(.72+.44*eddy);
     base=mix(base,vec3(.78,.145,.057)*(.93+.35*vortex),storm*.94);tint=vec3(.87,.63,.47);
   }
   if(kind==5){
     base=mix(vec3(.92,.69,.358),vec3(.279,.217,.168),pow(abs(y),1.56))*(.67+.57*bands);tint=vec3(1.,.77,.46);
     if(lat>.91){
       float hex=length(p.xz)*cos(mod(atan(p.z,p.x)+.5236,1.0472)-.5236)+.016*(eddy-.5);
       base=mix(base,vec3(.061,.16,.155)*(.68+eddy),1.-smoothstep(.19,.23,hex));
       base+=vec3(.61,.48,.25)*exp(-abs(hex-.219)*117.);
     }
   }
   if(kind==6){base=mix(vec3(.134,.48,.55),vec3(.67,.94,.89),smoothstep(-.32,1.,lat))*(.92+.14*bands);tint=vec3(.26,.87,1.);}
   if(kind==7){
     base=mix(vec3(.035,.114,.428),vec3(.164,.489,.826),bands)*(1.-.65*storm);
     base+=vec3(.62,.76,.92)*smoothstep(.715,.852,eddy)*smoothstep(.15,.6,abs(lat));tint=vec3(.16,.54,1.);
   }
   float incidence=dot(sun,axis);
   float t=-dot(N,axis)/(abs(incidence)<.0001?.0001:incidence);
   if(kind>=4)base*=1.-.66*step(0.,t)*dust(length(N+t*sun),kind);
 }
 vec3 rgb=base*(.025+day*(.15+.98*max(0.,mu)))+tint*rim*(.044+.73*day);
 gl_FragColor=vec4(rgb,1.);
 }
`
export function solarPlanet(d,noise,field,portrait=false){
 const root=new T.Group(),k=d.solarIndex,axis=new T.Vector3(0,Math.cos(d.tilt),Math.sin(d.tilt))
 const sun={value:new T.Vector3()},time={value:0}
 const geo=new T.SphereGeometry(d.r,quality.segments,quality.segments*.75)
 const uniforms={field:{value:noise},kind:{value:k},time,sun,axis:{value:axis},
   weather:{value:0},phase:{value:0},albedo:{value:earth},oceanMask:{value:ocean},cloudMap:{value:clouds},nightMap:{value:night}}
 root.add(new T.Mesh(geo,new T.ShaderMaterial({uniforms,vertexShader:vert,fragmentShader:field+rings+surface+output})))
 if(k===2){
   const deck=new T.Mesh(geo,new T.ShaderMaterial({transparent:true,depthWrite:false,uniforms,vertexShader:vert,
     fragmentShader:coordinates+`
     void main(){
       vec3 N=normalize(n),p=spin(tilt(N),.003*time);
       float mu=dot(N,sun),limb=1.-max(0.,dot(N,normalize(eye)));
       float opacity=clouds(p);
       float light=smoothstep(-.15,.22,mu);
       vec3 color=mix(vec3(.003,.007,.016),vec3(.71,.83,1.)*(.24+max(0.,mu)),light);
       color+=vec3(.89,.31,.071)*.28*exp(-abs(mu)*13.);
       gl_FragColor=vec4(color,min(1.,opacity*(.91+.25*limb)));
     `+output}))
   deck.scale.setScalar(1.006);root.add(deck)
 }
 if(k!==0){
   const air=new T.Mesh(geo,new T.ShaderMaterial({side:T.BackSide,transparent:true,depthWrite:false,blending:T.AdditiveBlending,
    uniforms:{sun,tint:{value:new T.Color(d.color)}},vertexShader:vert,fragmentShader:`
     uniform vec3 sun,tint;varying vec3 n,eye;
     void main(){
       vec3 N=normalize(n);
       float edge=clamp(-dot(N,normalize(eye))*4.13,0.,1.);
       gl_FragColor=vec4(tint,pow(edge,4.)*.72*smoothstep(-.39,.29,dot(sun,N)));
     `+output}))
   air.scale.setScalar(k===2?1.032:1.023);root.add(air)
 }
 if(k>=4){
   const disk=new T.Mesh(new T.RingGeometry(1.18,2.57,224),new T.ShaderMaterial({
    uniforms,side:T.DoubleSide,transparent:true,depthWrite:false,vertexShader:`
      varying vec3 local;
      void main(){
        local=mat3(modelMatrix)*position;
        gl_Position=projectionMatrix*modelViewMatrix*vec4(position,1.);
      }`,
    fragmentShader:rings+`
      uniform int kind;uniform vec3 sun,axis;uniform float rad;
      varying vec3 local;
      void main(){
        vec3 p=local/rad;
        float r=length(p),lit=1.-(1.-smoothstep(.95,1.04,length(cross(p,sun))))*step(dot(p,sun),0.);
        vec3 ice=mix(vec3(.395,.29,.19),vec3(.96,.862,.68),smoothstep(1.55,1.9,r));
        if(kind!=5)ice=vec3(.58,.7,.77);
        gl_FragColor=vec4(ice*(.054+lit*(.47+.51*abs(dot(sun,axis)))),dust(r,kind));
      `+output}))
   disk.material.uniforms.rad={value:d.r}
   disk.scale.setScalar(d.r);disk.quaternion.setFromUnitVectors(new T.Vector3(0,0,1),axis)
   root.add(disk)
 }
 root.name=d.name
 root.userData.sync=clock=>{
   root.position.copy(d.centre)
   if(portrait)sun.value.set(-.45,.58,.81).normalize()
   else sun.value.subVectors(d.star.centre,d.centre).normalize()
   // Guided passes freeze orbital positions. Keep the jets moving under the ship.
   uniforms.weather.value=clock??(d.star.clock||0)
   time.value=k>=4?uniforms.weather.value:(d.star.clock||0)
   if(!portrait&&k>=4&&clock!=null)d.cloudTime=time.value
   uniforms.phase.value=d.phaseOffset||0
 }
 root.userData.sync()
 return root
}

// Large moons share a detailed shader. The small satellites cost one draw.
export function moonField(sys,noise,field){
 const group=new T.Group(),minor=sys.moons.filter(m=>!m.major)
 const mesh=new T.InstancedMesh(new T.IcosahedronGeometry(1,1),new T.MeshBasicMaterial({color:0x948679}),minor.length)
 const matrix=new T.Matrix4()
 mesh.frustumCulled=false;group.add(mesh)
 const bodies=sys.major.map(m=>{
   const obj=new T.Mesh(new T.SphereGeometry(m.r,48,32),new T.ShaderMaterial({
      vertexShader:vert,uniforms:{field:{value:noise},rock:{value:new T.Color(m.color)},sun:{value:new T.Vector3()},id:{value:sys.moons.indexOf(m)}},
      fragmentShader:field+`
       uniform vec3 rock,sun;uniform float id;varying vec3 n,eye;
       void main(){
         vec3 k=normalize(n);float pixel=length(fwidth(k));
         float a=filteredFbm(4.2*k+id,pixel*4.2),b=filteredFbm(k*58.+2.1*a,58.*pixel);
         vec3 cell=fract(k*12.+id)-.5;
         float r=length(cell)/(.134+.24*noise3(floor(k*12.+id)));
         float crater=(.22*exp(-45.*(r-1.)*(r-1.))-.23*(1.-smoothstep(.67,1.,r)))*(1.-smoothstep(.004,.018,pixel));
         vec3 color=rock*(.18+.98*smoothstep(.26,.78,a)+.62*(b-.45)+crater);
         gl_FragColor=vec4(color*(.075+1.15*max(0.,dot(sun,k))),1.);
       `+output}))
   obj.name=m.name;group.add(obj);return obj
 })
 group.userData.sync=()=>{
   bodies.forEach((o,i)=>{
     o.position.copy(sys.major[i].centre)
     o.material.uniforms.sun.value.subVectors(sys.star.centre,o.position).normalize()
   })
   minor.forEach((m,i)=>mesh.setMatrixAt(i,matrix.makeScale(m.r,m.r*.78,m.r*.88).setPosition(m.centre)))
   mesh.instanceMatrix.needsUpdate=true
 }
 return group
}
