import * as T from 'three'
import {surfaceMaps} from './resources.js'
import {mapFiles} from './map-catalog.js'
import {ringsOf} from './rings.js'
import {ringProfile} from './ring-field.js'
import {quality} from './quality.js'
import {moonWorlds} from './moon-sites.js'

let earth,ocean,clouds,night
export let earthRevision=0
const layers=new Map()
export const surfaceImage=name=>layers.get(name)
export const earthDayImage=()=>earth?.image
export function loadEarth(read,images){
 const atlas=surfaceMaps(read,(tex,i)=>{
   tex.colorSpace=i?T.NoColorSpace:T.SRGBColorSpace
   tex.wrapS=T.RepeatWrapping;tex.anisotropy=4
   if(i)tex.image.getContext('2d').clearRect(0,0,1,1)
 },quality.modest?1024:2048)
 ;[earth,ocean,clouds,night]=atlas.maps
 const charts=surfaceMaps(images,(tex,i)=>{
   tex.colorSpace=T.SRGBColorSpace;tex.wrapS=T.RepeatWrapping;tex.anisotropy=4
   tex.name=mapFiles[i];layers.set(tex.name,tex)
 },quality.modest?512:1024)
 atlas.load().then(()=>earthRevision++)
 charts.load().then(()=>earthRevision++)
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
uniform sampler2D bandProfile;
uniform vec2 edges;
float dust(float r){
 float u=(r-edges.x)/(edges.y-edges.x);
 return texture2D(bandProfile,vec2(u,.5)).r*step(0.,u)*step(u,1.);
}
`
const coordinates=`
uniform vec3 sun,axis;
uniform float time,weather;
uniform sampler2D cloudMap;
varying vec3 n,eye;
vec3 tilt(vec3 v){return vec3(v.x,dot(v,axis),dot(v,vec3(0.,-axis.z,axis.y)));}
vec3 spin(vec3 p,float a){return vec3(p.x*cos(a)-p.z*sin(a),p.y,p.z*cos(a)+p.x*sin(a));}
// Keep mip selection continuous at the date line for every mosaic.
vec3 worldMap(sampler2D layer,vec3 p,float offset){
 vec2 uv=vec2(fract(offset+atan(p.x,p.z)/6.2831853),.5+asin(clamp(p.y,-1.,1.))/3.14159265);
 vec2 du=dFdx(uv),dv=dFdy(uv);
 du.x-=round(du.x);dv.x-=round(dv.x);
 return textureGrad(layer,uv,du,dv).rgb;
}
vec3 atlas(sampler2D layer,vec3 p){return worldMap(layer,p,.5+110.5/360.);}
float clouds(vec3 p){
 float shear=.018*sin(weather*.024+6.*p.y);
 return smoothstep(.045,.93,atlas(cloudMap,spin(p,.0011*weather+shear)).r);
}
`
const surface=coordinates+`
uniform int kind;
uniform sampler2D albedo,oceanMask,nightMap,chart,overlay;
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
void main(){
 vec3 N=normalize(n),v=normalize(eye),p=tilt(N);
 float mu=dot(N,sun),rim=pow(max(0.,1.-max(0.,dot(N,v))),2.4);
 float day=smoothstep(-.13,.28,mu);
 float speed=kind==0?.001:kind==1?-.001:kind==2?.003:kind==6?-.016:.014;
 p=spin(p,speed*time+phase);
 vec3 rgb;
 if(kind==2){
   rgb=terrestrial(N,p,v,mu,day,rim);
 }else{
   float pixel=length(fwidth(p));
   float grain=(noise3(p*172.)-.5)*(1.-smoothstep(.002,.012,pixel));
   vec3 tint=vec3(0.),base;
   if(kind==0||kind==3){
     base=worldMap(chart,p,.5)*(1.28+.12*grain);
     if(kind==3)tint=vec3(.48,.15,.054);
   }else if(kind==1){
     vec3 cover=worldMap(chart,spin(p,time*.014+.021*sin(6.*p.y)),.5);
     base=mix(worldMap(overlay,p,.5),cover,.87);
     tint=vec3(1.,.64,.28);
   }else{
     // Keep Cassini's Red Spot and the Neptune vortex on their dive meridians.
     float lat=p.y;
     vec3 q=spin(p,.012*sin(lat*33.+time*.16)+.009*sin(lat*86.-time*.08));
     base=worldMap(chart,q,kind==4?.388:kind==7?.601:.5);
     if(kind==4){
        base*=vec3(1.23,1.04,.91);
        tint=vec3(.92,.66,.49);
     }else{
        // Exclude OPAL's unseen poles and the shadow of Saturn's rings.
        vec3 obs=worldMap(overlay,q,.5);
        float valid=kind==5?smoothstep(.02,.19,lat):kind==6?smoothstep(-.5,-.28,lat):1.-smoothstep(.29,.48,lat);
        valid*=smoothstep(.005,.043,dot(obs,vec3(.24,.65,.11)));
        if(kind==5){
           base=mix(base,obs*vec3(1.17,1.05,.89),.75*valid);
           if(lat>.91){
              float hex=length(p.xz)*cos(mod(atan(p.z,p.x)+.5236,1.0472)-.5236);
              base=mix(base,base*vec3(.35,.68,.92),1.-smoothstep(.19,.23,hex));
              base+=vec3(.29,.24,.12)*exp(-abs(hex-.219)*117.);
           }
           tint=vec3(1.,.77,.46);
        }else{
           base=mix(base,obs*(kind==6?vec3(.76,1.,1.09):vec3(.29,.62,1.41)),(kind==6?.68:.45)*valid);
           tint=kind==6?vec3(.26,.87,1.):vec3(.16,.54,1.);
        }
     }
     float incidence=dot(sun,axis);
     float t=-dot(N,axis)/(abs(incidence)<.0001?.0001:incidence);
     base*=(1.+grain*.086)*(1.-.66*step(0.,t)*dust(length(N+t*sun)));
   }
   rgb=base*(.018+day*(.15+1.02*max(0.,mu)))+tint*rim*(.03+.64*day);
 }
 gl_FragColor=vec4(rgb,1.);
`
export function solarPlanet(d,noise,field,portrait=false){
 const root=new T.Group(),k=d.solarIndex,axis=new T.Vector3(0,Math.cos(d.tilt),Math.sin(d.tilt))
 const sun={value:new T.Vector3()},time={value:0}
 const geo=new T.SphereGeometry(d.r,quality.segments,quality.segments*.75)
 const key=d.name.toLowerCase(),chart=surfaceImage(key)||earth
 const overlay=surfaceImage(k===1?'venusground':key+'opal')||chart
 const layout=ringsOf(d)
 const edges=layout?new T.Vector2(layout.inner,layout.outer):new T.Vector2(0,1)
 const uniforms={bandProfile:{value:ringProfile(layout)},edges:{value:edges},field:{value:noise},kind:{value:k},time,sun,axis:{value:axis},chart:{value:chart},overlay:{value:overlay},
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
 if(layout){
   const disk=new T.Mesh(new T.RingGeometry(layout.inner,layout.outer,256),new T.ShaderMaterial({
    uniforms:{...uniforms,opacity:{value:1},rad:{value:d.r}},
    side:T.DoubleSide,transparent:true,depthWrite:false,vertexShader:`
      varying vec3 local;
      void main(){
        local=mat3(modelMatrix)*position;
        gl_Position=projectionMatrix*modelViewMatrix*vec4(position,1.);
      }`,
    fragmentShader:rings+`
      uniform int kind;uniform vec3 sun,axis;uniform float rad,opacity;
      varying vec3 local;
      void main(){
        vec3 p=local/rad;
        float r=length(p),lit=1.-(1.-smoothstep(.95,1.04,length(cross(p,sun))))*step(dot(p,sun),0.);
        vec3 ice=mix(vec3(.395,.29,.19),vec3(.96,.862,.68),smoothstep(1.55,1.9,r));
        if(kind!=5)ice=vec3(.58,.7,.77);
        gl_FragColor=vec4(ice*(.054+lit*(.47+.51*abs(dot(sun,axis)))),dust(r)*opacity);
      `+output}))
   root.userData.ring=disk
   disk.scale.setScalar(d.r);disk.quaternion.setFromUnitVectors(new T.Vector3(0,0,1),axis)
   root.add(disk)
 }
 root.name=d.name
 root.userData.sync=(clock,lighting=null)=>{
   root.position.copy(d.centre)
   if(lighting)sun.value.copy(lighting)
   else if(portrait)sun.value.set(-.45,.58,.81).normalize()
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

// Retain a single instanced draw for unresolved satellites. The two
// geological analogues use different source mosaics and nonuniform shapes.
export function moonField(sys,noise,field){
 const group=new T.Group(),minor=sys.moons.filter(m=>m.chart.source==='analogue')
 const mapped=sys.moons.filter(m=>m.chart.source!=='analogue')
 const matrix=new T.Matrix4(),sun=new T.Vector3()
 const vertex=`
 varying vec3 local,light;
 varying float seed,ice;
 varying vec3 soil;
 uniform vec3 star,centre;
 uniform float id;
 #ifdef USE_INSTANCING
 attribute vec2 geology;
 #endif
 void main(){
    vec3 p=position;
    local=normal;
    #ifdef USE_INSTANCING
      seed=geology.x;ice=geology.y;
      soil=instanceColor;
      p*=.95+.089*sin(seed+position.x*4.2)*cos(position.y*4.7+position.z*2.8);
      p=(instanceMatrix*vec4(p,1.)).xyz;
      light=normalize(star-instanceMatrix[3].xyz);
    #else
      light=normalize(star-centre);seed=id;ice=0.;soil=vec3(1.);
    #endif
    gl_Position=projectionMatrix*modelViewMatrix*vec4(p,1.);
 }`
 const fragment=field+`
 varying vec3 local,light;
 varying float seed,ice;
 varying vec3 soil;
 uniform sampler2D chart,rocky,icy;
 uniform vec4 crop;
 uniform vec3 tint;
 uniform float meridian;
 uniform bool disc,haze;
 vec3 readMap(sampler2D tex,vec2 uv){
    vec2 dx=dFdx(uv),dy=dFdy(uv);
    dx.x-=round(dx.x);dy.x-=round(dy.x);
    return textureGrad(tex,uv,dx,dy).rgb;
 }
 void main(){
    vec3 N=normalize(local);
    vec2 uv=vec2(fract(.5+(atan(N.x,N.z)-meridian)/6.2831853),.5+asin(clamp(N.y,-1.,1.))/3.14159265);
    vec2 alt=vec2(fract(uv.x+seed*.618),.1+.8*uv.y);
    float grit=(noise3(78.*N+seed)-.5)*(1.-smoothstep(.002,.025,length(fwidth(N))));
    vec3 analogue=mix(readMap(rocky,alt)*vec3(1.05,.92,.82),readMap(icy,alt),ice);
    vec3 base;
    #ifdef USE_INSTANCING
      // One draw for the unresolved bodies. Use their surface palettes
      // and seamless 3D strata without uploading separate orbital maps.
      vec3 survey=N*(2.4+fract(seed*.183)*4.3)+seed*.71;
      float highland=noise3(survey)+.38*noise3(survey*3.12);
      float crest=smoothstep(.42,1.01,highland);
      float fault=1.-smoothstep(.006,.072,abs(highland-.65));
      vec3 strata=mix(.52*soil,1.84*soil,crest);
      base=mix(analogue,vec3(dot(analogue,vec3(.24,.67,.09)))*strata,.66);
      base*=(.61+.56*fract(seed*.7123))*(1.-.34*fault);
    #else
      vec3 mapped;
      float edge=1.;
      if(disc){
        // Orthographically project the observed face only.
        float front=cos(meridian)*N.z+sin(meridian)*N.x;
        vec2 q=vec2(cos(meridian)*N.x-sin(meridian)*N.z,N.y);
        mapped=texture2D(chart,vec2(crop.x,1.-crop.y)+q*crop.zw).rgb;
        edge=smoothstep(.1,.51,front);
      }else{
        mapped=readMap(chart,vec2(crop.x,1.-crop.y)+(uv-.5)*2.*crop.zw);
      }
      float lum=dot(mapped,vec3(.27,.6,.13));
      float valid=smoothstep(.001,.022,lum)*edge;
      base=mix(analogue*mix(vec3(.72),tint,.46),mapped*mix(vec3(1.),tint,.28),valid);
      if(haze)base=mix(base,vec3(.88,.43,.126),.63);
    #endif
    float mu=max(0.,dot(N,normalize(light)));
    gl_FragColor=vec4(base*(1.+grit*.21)*(.042+1.34*mu),1.);
 `+output
 function material(m){
   const data=m?.chart
   return new T.ShaderMaterial({vertexShader:vertex,fragmentShader:fragment,uniforms:{
     field:{value:noise},star:{value:sun},centre:{value:m?.centre||sun},id:{value:m?.index||0},
     chart:{value:surfaceImage(data?.file||'phobos')},rocky:{value:surfaceImage('phobos')},icy:{value:surfaceImage('mimas')},
     crop:{value:new T.Vector4(...(data?.crop||[.5,.5,.5,.5]))},tint:{value:new T.Color(m?.color||0xffffff)},
     meridian:{value:0},disc:{value:data?.source==='diskPhoto'},haze:{value:m?.name==='Titan'}
   }})
 }
 const shape=new T.SphereGeometry(1,16,12)
 const sites=minor.map(m=>moonWorlds[m.index])
 shape.setAttribute('geology',new T.InstancedBufferAttribute(new Float32Array(sites.flatMap(w=>[w.seed,+w.icy])),2))
 const mesh=new T.InstancedMesh(shape,material(),minor.length)
 sites.forEach((w,i)=>mesh.setColorAt(i,new T.Color(w.soil[1]).multiplyScalar(3.7)))
 mesh.frustumCulled=false;group.add(mesh)
 const geometry=new T.SphereGeometry(1,64,40)
 const bodies=mapped.map(m=>{
   const obj=new T.Mesh(geometry,material(m))
   if(!m.major||['Phobos','Deimos','Proteus'].includes(m.name))obj.scale.set(1,.79,.88)
   obj.scale.multiplyScalar(m.r)
   obj.name=m.name;group.add(obj);return obj
 })
 group.userData.sync=()=>{
   sun.copy(sys.star.centre)
   bodies.forEach((o,i)=>{
     const m=mapped[i],parent=m.orbit.parent.centre
     o.position.copy(m.centre)
     const a=m.chart.source==='diskPhoto'?sun:parent
     o.material.uniforms.meridian.value=Math.atan2(a.x-m.centre.x,a.z-m.centre.z)
   })
   minor.forEach((m,i)=>mesh.setMatrixAt(i,matrix.makeScale(m.r,m.r*(.64+.23*(i%9)/8),m.r*.89).setPosition(m.centre)))
   mesh.instanceMatrix.needsUpdate=true
 }
 return group
}
