import * as T from 'three'
import {deckMaps,finish} from './avionics.js'
import {stormSky} from './storm-sky.js'
import {quality} from './quality.js'
import {chixiaRing,ringsOf} from './rings.js'
import {ringField,ringProfile} from './ring-field.js'
import {mineralImages} from './geology.js'
import {aperture,transitFX} from './rift.js'
import {speedSky} from './lightspeed.js'
import {solarPlanet,moonField,earthRevision} from './solar-bodies.js'
import {systems,mouths,exitPoint,spaceFar,nadir} from './systems.js'
import {blackHole} from './black-hole.js'
import {tidalDebris} from './infall.js'
import {energyField} from './barrier.js'
import {luminary,solarGlare} from './radiance.js'
import {seeded,station,course} from './dynamics.js'
import {mergeGeometries,mergeVertices} from 'three/addons/utils/BufferGeometryUtils.js'
const V=T.Vector3, pi=Math.PI, tau=pi*2
const {inner:innerRing,outer:outerRing}=chixiaRing
const rnd=seeded(20707)
export function texture(){
 const pix=new Uint8Array(256**2)
 for(let i=0;i<pix.length;i++)pix[i]=rnd()*256
 const map=new T.DataTexture(pix,256,256,T.RedFormat)
 map.minFilter=map.magFilter=T.LinearFilter;map.wrapS=map.wrapT=T.RepeatWrapping;map.needsUpdate=true
 return map
}
export const field=`
uniform sampler2D field;
float noise3(vec3 v){
 vec3 j=floor(v);vec3 p=fract(v);p=p*p*(3.-2.*p);
 vec2 coord=j.xy+vec2(37.,71.)*j.z+p.xy+.5;
 return mix(texture2D(field,coord/256.).r,texture2D(field,(coord+vec2(37.,71.))/256.).r,p.z);
}
float filteredFbm(vec3 p,float footprint){
 float f=0.,a=.51;
 for(int i=0;i<7;i++){
    f+=a*mix(noise3(p),.5,smoothstep(.37,1.23,footprint));
    footprint*=2.07;
    p=p.zxy*2.07+vec3(17.,31.,7.);a*=.505;
 }
 return f;
}
float fbm(vec3 p){return filteredFbm(p,0.);}
`
const ringSampling=`
uniform sampler2D ringProfile;
float ringDepth(float r){
  return texture2D(ringProfile,vec2((r-${innerRing})/(${outerRing}-${innerRing}),.5)).r;
}
`
const finalColor=`
 #include <tonemapping_fragment>
 #include <colorspace_fragment>
}`
const sphereVert=`
 varying vec3 n;
 varying vec3 eye;
 void main(){
   vec4 p=modelMatrix*vec4(position,1.);
   n=normal;
   eye=cameraPosition-p.xyz;
   gl_Position=projectionMatrix*viewMatrix*p;
 }`
export function planet(d,noise,portrait=false){
 if(d.solarIndex!=null)return solarPlanet(d,noise,field,portrait)
 const globe=new T.Group()
 const layout=ringsOf(d)
 const ringNormal=layout?.normal||chixiaRing.normal
 const kind=d.visualType??d.type
 const cloudClock={value:0}
 globe.position.copy(d.centre)
 const lightDirection={value:new V().subVectors(d.star.centre,d.centre).normalize()}
 if(portrait)lightDirection.value.set(-.55,.47,.76).normalize()
 globe.name=d.name
 globe.userData.sync=t=>{
    if(t!=null)cloudClock.value=t
    globe.position.copy(d.centre)
    lightDirection.value.subVectors(d.star.centre,d.centre).normalize()
 }
 const mat=new T.ShaderMaterial({
   uniforms:{field:{value:noise},kind:{value:kind},cloudClock,lightDirection,ringNormal:{value:ringNormal},ringProfile:{value:ringProfile(layout)}},vertexShader:sphereVert,
   fragmentShader:field+ringSampling+`
   varying vec3 n;varying vec3 eye;uniform int kind;uniform float cloudClock;uniform vec3 lightDirection,ringNormal;
   // Shallow impact bowls with sunlit rims. Fade rings before they reach one pixel.
   float impact(vec3 p,float footprint){
     vec3 cell=floor(p);
     float seed=noise3(cell+14.);
     vec3 centre=.315+.37*vec3(seed,noise3(cell+73.),noise3(cell+36.));
     vec3 delta=fract(p)-centre;
     float r=length(delta)/(.08+.173*seed);
     float bowl=1.-smoothstep(.58,.98,r);
     float edge=smoothstep(.72,.951,r)*(1.-smoothstep(.951,1.19,r));
     float side=dot(delta,vec3(.82,.39,.22))/(length(delta)+.0001);
     return (edge*(.24+.21*side)-bowl*(.24+.36*side))*(1.-smoothstep(.035,.19,footprint));
   }
   void main(){
     vec3 k=normalize(n);
     float rim=1.-clamp(dot(normalize(eye),k),0.,1.);
     vec3 sun=lightDirection;
     float light=dot(k,sun);
     float day=smoothstep(-.16,.54,light);
     float pixel=max(length(dFdx(k)),length(dFdy(k)));
     vec3 terrain=k;
     if(kind==5||kind==6){
        float lat=kind==5?dot(k,ringNormal):dot(k,normalize(vec3(0.,.96,-.27)));
        float shear=.041*sin(lat*24.+.09*cloudClock);
        vec3 axis=kind==5?ringNormal:normalize(vec3(0.,.96,-.27));
        float spin=.019*cloudClock+shear;
        terrain=k*cos(spin)+cross(axis,k)*sin(spin)+axis*lat*(1.-cos(spin));
     }
     float a=filteredFbm(terrain*4.3+float(kind)*14.,pixel*4.3);
     float b=filteredFbm(terrain*18.+a*3.,pixel*24.);
     float c=filteredFbm(terrain*90.+b*1.9,pixel*113.);
     vec3 tint=vec3(.16,.57,1.);
     vec3 surface;
     if(kind==0||kind==3||kind==7){
        float land=smoothstep(.535,.565,a*.61+b*.28+c*.11);
        vec3 ocean=mix(vec3(.005,.03,.084),vec3(.008,.288,.468),pow(a*1.33,3.));
        if(kind==3)ocean=mix(ocean,vec3(.008,.24,.276)*(.29+1.31*b),.64);
        surface=mix(ocean,mix(vec3(.026,.102,.136),vec3(.38,.42,.295),b*b),land);
        if(kind==7){
           float shelf=a+.18*(c-.5)+.16*(b-.5);
           surface=mix(vec3(.002,.012,.083),vec3(.005,.51,.42),smoothstep(.31,.57,shelf));
           surface=mix(surface,vec3(.86,.89,.67),smoothstep(.58,.626,shelf));
           surface=mix(surface,vec3(.033,.158,.161),smoothstep(.625,.65,shelf));
           tint=vec3(.15,1.,.79);
        }
        vec3 wind=k*21.+vec3(6.*a,3.*b,4.*a);
        float cloud=filteredFbm(wind*vec3(1.15,2.2,1.15),pixel*49.);
        float clouds=smoothstep(.42,.756,cloud+.15*(c-.44))*(.42+c*.83);
        surface=mix(surface,vec3(.77,.85,.96),clouds*.94);
        surface+=vec3(.085,.235,.39)*pow(rim,2.);
        // Night-side settlement haze, band limited to the projected pixel size.
        float district=smoothstep(.49,.83,noise3(k*112.+2.1*b));
        float city=.09*district*land*smoothstep(.565,.77,b)*(1.-smoothstep(.001,.008,pixel));
        surface*=.081+day*(.23+.72*max(0.,light));
        if(kind==7)surface+=vec3(.02,.37,.24)*exp(-76.*abs(.569-a-.18*(c-.5)-.16*(b-.5)))*(1.-day);
        else surface+=city*(1.-day)*vec3(.87,.45,.22)*.39;
     }else if(kind==1||kind==5){
        float lat=(kind==5?dot(k,ringNormal):k.y*.932+k.x*.36)+.032*(a+b)+.011*c;
        float bands=filteredFbm(vec3(lat*53.,0.,0.),pixel*54.)+.05*sin(lat*185.)*(1.-smoothstep(.003,.016,pixel));
        surface=mix(vec3(.29,.073,.02),vec3(.987,.71,.48),smoothstep(.24,.78,bands))*(.6+.67*c);
        tint=vec3(1.,.4,.139);
        if(kind==5){
           vec2 eyePair=vec2(abs(terrain.x)-.19,dot(k,ringNormal)-.38)*vec2(6.3,12.);
           float r=length(eyePair)+.44*(b-.5);
           float mask=(1.-smoothstep(.35,1.18,r))*smoothstep(.2,.7,terrain.z);
           float arm=sin(atan(eyePair.y,eyePair.x)*3.+r*15.-cloudClock*.73+4.*b);
           bands=mix(bands,.3+.37*smoothstep(.17,.71,r)+.13*arm,mask);
           surface=mix(vec3(.024,.052,.245),vec3(.465,.841,1.),smoothstep(.19,.82,bands))*(.66+c*.67);
           tint=vec3(.15,.78,1.);
        }
        day=smoothstep(-.18,.46,light);
        surface*=.182+day*(.36+.67*max(0.,light));
        {
           // Trace the ray to the star through the inclined ring plane.
           float side=dot(sun,ringNormal);
           float t=-dot(k,ringNormal)/(abs(side)<.001?.001:side);
           float r=length(k+sun*t);
           surface*=1.-.61*ringDepth(r)*step(0.,t)*day;
        }
     }else if(kind==4){
        float ridge=abs(a*.69+b*.31+.086*c-.545);
        float magma=1.-smoothstep(.005,.041+min(.045,pixel*1.3),ridge);
        float ember=1.-smoothstep(.0,.1,ridge);
        surface=mix(vec3(.016,.011,.024),vec3(.25,.126,.088),b*c*2.28)*(.14+day);
        surface+=vec3(1.31,.124,.013)*(magma*magma*1.21+.17*ember)*(.68+1.1*c+.08*sin(.75*cloudClock+34.*a+16.*b));
        tint=vec3(1.,.24,.04);
     }else if(kind==6){
        float lat=dot(terrain,normalize(vec3(0.,.96,-.27)));
        float jet=sin(42.*lat+2.6*a+1.4*b+.24*cloudClock);
        float dust=filteredFbm(terrain*vec3(8.,18.,3.)+a*4.2,pixel*18.)+.105*jet;
        surface=mix(vec3(.12,.02,.19),vec3(1.,.414,.72),smoothstep(.21,.81,dust+.194*(b-.44)));
        surface*=.11+.93*day*(.49+c);
        tint=vec3(.86,.35,1.);

     }else{
        float craters=impact(k*5.1,pixel*5.1)+.61*impact(k*13.8+42.,pixel*13.8)+.35*impact(k*33.3-15.,pixel*33.3);
        // Polar ice caps, transglacial fissures and frost-covered crater rims.
        float cap=smoothstep(.38,.86,abs(k.y)+.25*(a-.5));
        float frost=smoothstep(.32,.69,.56*a+.44*b);
        float seam=abs(.71*b+.21*a+.08*c-.486);
        float cracks=1.-smoothstep(.001,.016+min(.012,pixel*1.5),seam);
        vec3 ice=mix(vec3(.061,.284,.453),vec3(.84,.972,1.),clamp(.13+frost*.89+cap*.63,0.,1.));
        float indirect=.245+.11*max(0.,k.x)+.21*cap;
        surface=ice*(.75+.56*c+craters)*(indirect+1.09*day);
        surface+=vec3(.11,.61,.93)*cracks*.49*(1.-smoothstep(.005,.026,pixel));
        surface+=vec3(.07,.52,.89)*pow(rim,1.82);
        tint=vec3(.3,.88,1.);
     }
     surface+=tint*(pow(rim,4.)*.56+pow(rim,14.)*1.9)*(.12+day);
     gl_FragColor=vec4(surface,1.);
   `+finalColor})
 const geometry=new T.SphereGeometry(d.r,quality.segments,quality.segments*.75)
 const surface=new T.Mesh(geometry,mat)
 globe.add(surface)
 const air=new T.Mesh(geometry,new T.ShaderMaterial({
    transparent:true,blending:T.AdditiveBlending,side:T.BackSide,depthWrite:false,
    uniforms:{tint:{value:new T.Color([0x4dbdff,0xff9250,0x90f6ff,0x51ffc9,0xff5a28,0x93caff,0xf581ff,0x49ffce][kind])},lightDirection},vertexShader:sphereVert,
    fragmentShader:`varying vec3 eye;varying vec3 n;uniform vec3 tint;uniform vec3 lightDirection;
    void main(){
       vec3 N=normalize(n);
       float f=max(0.,-dot(N,normalize(eye)));
       float day=smoothstep(-.4,.7,dot(N,lightDirection));
       gl_FragColor=vec4(tint,pow(min(1.,f*3.16),4.)*(.2+.75*day));
    `+finalColor
 }))
 air.scale.setScalar(kind===2?1.038:1.055);globe.add(air)
 if(layout){
   const disk=new T.Mesh(new T.RingGeometry(d.r*innerRing,d.r*outerRing,180),new T.ShaderMaterial({
     side:T.DoubleSide,transparent:true,depthWrite:false,uniforms:{rad:{value:d.r},ice:{value:layout.ice},lightDirection,
       ringProfile:{value:ringProfile(layout)},opacity:{value:1}},
     vertexShader:`varying vec3 radial;
     void main(){
       radial=mat3(modelMatrix)*position;
       gl_Position=projectionMatrix*modelViewMatrix*vec4(position,1.);
     }`,
     fragmentShader:ringSampling+`uniform float rad,opacity;uniform bool ice;uniform vec3 lightDirection;varying vec3 radial;
     void main(){
       vec3 rel=radial/rad;
       float r=length(rel);
       float band=ringDepth(r),a=.88*band;
       float lit=smoothstep(.953,1.055,length(rel-lightDirection*min(0.,dot(rel,lightDirection))));
       vec3 tint=ice?vec3(.4,.8,.98)*(.27+band):vec3(.79,.51,.31)*(.48+.55*band);
       gl_FragColor=vec4(tint*(.12+.88*lit),a*opacity);
     `+finalColor
   }))
   disk.quaternion.setFromUnitVectors(new V(0,0,1),ringNormal)
   globe.userData.ring=disk
   globe.add(disk)
 }
 return globe
}
export function starDome(noise,cool){
 const sky=new T.Group()
 const skyRadius=spaceFar*.92
 const sphere=new T.Mesh(new T.SphereGeometry(skyRadius,40,24),new T.ShaderMaterial({
   side:T.BackSide,depthWrite:false,uniforms:{field:{value:noise},deep:{value:cool}},
   vertexShader:sphereVert,fragmentShader:field+`
   varying vec3 n;uniform bool deep;
   void main(){
     vec3 dir=normalize(n);
     if(deep)dir=vec3(dir.x,-dir.y,dir.z);
     float pixel=max(length(dFdx(dir)),length(dFdy(dir)));
     float a=filteredFbm(dir*3.+11.,pixel*3.);
     float b=filteredFbm(dir*8.+a*4.,pixel*14.);
     float c=filteredFbm(dir*29.+b*2.,pixel*41.);
     float k=dir.y-.32*dir.x-.12+.36*(a-.5);
     float veil=exp(-abs(k)*5.3);
     float cloud=(.4+a)*smoothstep(.16,.94,b+.46*(c-.55))*veil;
     vec3 gas=mix(vec3(.006,.067,.18),vec3(.23,.102,.23),smoothstep(.31,.725,a));
     vec3 col=vec3(.002,.004,.012)+.018*vec3(.18,.45,.86)*b+gas*(.066+cloud*1.08);
     col+=vec3(.014,.059,.081)*smoothstep(.59,.8,c)*veil;
     if(deep)col=col.brg*vec3(.35,.65,1.8)+vec3(.018,.016,.064)*b+veil*cloud*vec3(.016,.12,.19);
     gl_FragColor=vec4(col,1.);
   `+finalColor
 }))
 sphere.renderOrder=-50;sky.add(sphere)
 const stars=[],colors=[],sizes=[]
 for(let i=0;i<16700*quality.particles;i++){
    const a=rnd()*tau,y=rnd()*2-1,r=Math.sqrt(1-y*y)
    stars.push(r*Math.cos(a)*skyRadius,y*skyRadius,r*Math.sin(a)*skyRadius)
    const f=rnd();colors.push(.62+f*.54,.81+f*.13,1.21-f*.46)
    sizes.push(.82+Math.pow(rnd(),9)*3.18)
 }
 const g=new T.BufferGeometry()
 for(const [attr,v,stride] of [['position',stars,3],['starColor',colors,3],['diam',sizes,1]])g.setAttribute(attr,new T.Float32BufferAttribute(v,stride))
 const pts=new T.Points(g,new T.ShaderMaterial({
    transparent:true,depthWrite:false,blending:T.AdditiveBlending,
    vertexShader:`attribute vec3 starColor;attribute float diam;varying vec3 col;
      void main(){col=starColor*min(1.,diam*.38);gl_Position=projectionMatrix*modelViewMatrix*vec4(position,1.);gl_PointSize=diam;}`,
    fragmentShader:`varying vec3 col;void main(){float d=length(gl_PointCoord-.5);gl_FragColor=vec4(col,1.-smoothstep(.02,.5,d));}`
 }))
 pts.frustumCulled=false;sky.add(pts)
 return sky
}
function debris(world,asteroids,starPosition){
 const types=9,[albedo,detail,arm]=mineralImages()
 const rock=new T.ShaderMaterial({
   uniforms:{field:{value:texture()},rockFace:{value:albedo},reliefMap:{value:detail},porosity:{value:arm},starPosition:{value:starPosition}},
   vertexShader:`varying vec3 p;varying vec3 wp;varying vec3 basis;flat varying float size;
   void main(){
    p=position;
    vec4 loc=modelMatrix*instanceMatrix*vec4(position,1.);
    wp=loc.xyz;
    basis=mat3(modelMatrix*instanceMatrix)*normal;
    size=length(instanceMatrix[0].xyz);
    gl_Position=projectionMatrix*viewMatrix*loc;
   }`,
   fragmentShader:field+`
   uniform sampler2D rockFace,reliefMap,porosity;
   #ifdef RING_ROCK
   uniform vec3 ringCentre,ringNormal;
   uniform float radius;
   #endif
   uniform vec3 starPosition;
   vec3 ore(sampler2D tex,vec3 a,vec3 w){
     return texture2D(tex,a.zy).rgb*w.x+texture2D(tex,a.xz).rgb*w.y+texture2D(tex,a.xy).rgb*w.z;
   }
   varying vec3 p;varying vec3 wp;varying vec3 basis;flat varying float size;
   void main(){
      // Never quantise an interpolated radius. On integer-radius rocks the
      // rounding error would jump the texture a whole cell within a triangle.
      vec3 k=p*3.+size*.72;
      float lod=length(fwidth(k));
      float broad=noise3(k*1.41);
      float strata=noise3(k.zxy*3.22);
      float rock=.55*broad+.33*strata+.12*noise3(k*6.71);
      float grain=mix(.5,.69*noise3(k*10.)+.31*noise3(k.yzx*18.),1.-smoothstep(.013,.058,lod));
      float veins=abs(.5-noise3(k+1.2*rock));
      float seam=(1.-smoothstep(.005,.063,abs(strata+.31*broad-.61)))*(1.-smoothstep(.031,.18,lod));
      float h=.71*rock+.08*grain+.27*veins-.096*seam;
      vec3 dp1=dFdx(wp),dp2=dFdy(wp);
      vec3 face=normalize(cross(dp1,dp2));
      vec3 base=normalize(mix(face,normalize(basis),.92));
      // Sample the same photographic stone in the unrotated object frame.
      vec3 uv=p*(.62+min(2.1,size*.044))+size*.032;
      vec3 w=pow(abs(p),vec3(4.));
      w/=max(.00001,w.x+w.y+w.z);
      vec3 mineral=ore(rockFace,uv,w);
      float occlusion=ore(porosity,uv,w).r;
      vec2 fine=ore(reliefMap,uv,w).xy*2.-1.;
      float weathered=clamp(dot(mineral,vec3(1.36,4.05,1.04)),.25,1.85);
      float sharp=1.-smoothstep(.025,.163,lod);
      // Filter fine albedo separately. Only low frequency rock contributes relief.
      float relief=rock+.21*veins+.094*abs(strata-.47)+.029*weathered*sharp;
      float strength=size*.053*(1.-smoothstep(.04,.26,lod));
      vec3 grit=normalize(cross(dp1+face*strength*dFdx(relief),dp2+face*strength*dFdy(relief)));
      vec3 normal=normalize(base+.57*(grit-face));
      vec3 U=dFdx(uv),V=dFdy(uv);
      vec3 Du=w.x*vec3(0.,fine.y,fine.x)+w.y*vec3(fine.x,0.,fine.y)+w.z*vec3(fine,0.);
      vec3 worldDelta=normalize(dp1)*dot(U,Du)/max(length(U),.00001)+normalize(dp2)*dot(V,Du)/max(length(V),.00001);
      normal=normalize(normal+worldDelta*(.69*sharp));
      float sun=max(0.,dot(normal,normalize(starPosition-wp)));
      float fres=pow(1.-clamp(dot(base,normalize(cameraPosition-wp)),0.,1.),3.);
      float light=max(.041,sun);
      vec3 rim=vec3(.097,.172,.278)*fres*(.44+sun);
      vec3 tint=mix(vec3(.057,.069,.09),vec3(.49,.38,.29),smoothstep(.22,.75,h));
      tint+=vec3(.055,.051,.046)*(1.-smoothstep(.008,.054,veins))*(1.-smoothstep(.02,.116,lod));
      tint*=mix(1.,weathered*(.39+.68*occlusion),.38+.41*sharp);
      vec3 col=tint*(.16+light*1.21)*(.78+grain*.37)+rim;
      col+=vec3(.038,.083,.149)*max(0.,dot(normal,normalize(vec3(-.83,.08,.36))));
      #ifdef RING_ROCK
      vec3 ray=normalize(starPosition-ringCentre),v=wp-ringCentre;
      float lit=smoothstep(.953,1.055,length(v-ray*min(0.,dot(ray,v)))/radius);
      float bounce=max(0.,dot(normal,-normalize(v)));
      #ifdef ICY_RING
      // Frost picks up cool skylight, with warm reflected light on the Saturn side.
      float frost=smoothstep(.21,.68,h+.12*sin(7.4*size));
      vec3 ice=mix(vec3(.205,.173,.137),vec3(.78,.86,.96),frost);
      ice*=mix(1.,weathered*(.43+.65*occlusion),.39+.38*sharp)*(.76+.4*grain);
      vec3 halfRay=normalize(ray+normalize(cameraPosition-wp));
      float glint=pow(max(0.,dot(normal,halfRay)),32.)*sun;
      col=ice*(vec3(.104,.142,.211)+vec3(1.13,1.06,.94)*sun+vec3(.31,.21,.115)*bounce);
      col+=rim*1.35+vec3(.6,.77,1.)*frost*glint*sharp;
      col=mix(col,vec3(.59,.59,.57),.28*smoothstep(295.,1310.,length(cameraPosition-wp)));
      #else
      col=col*vec3(1.39,1.02,.81)+tint*vec3(.43,.17,.075)*bounce;
      col=mix(col,vec3(.35,.193,.108),.36*smoothstep(295.,1310.,length(cameraPosition-wp)));
      #endif
      float exposed=smoothstep(-53.,41.,dot(v,ringNormal)*sign(dot(ray,ringNormal)));
      col*=(.18+.82*lit)*(.64+.36*exposed);
      #else
      col=mix(col,vec3(.022,.027,.054),.64*smoothstep(380.,2800.,length(cameraPosition-wp)));
      #endif
      gl_FragColor=vec4(col,1.);
   `+finalColor
 })
 function rockShape(j,detail){
   const shape=new T.IcosahedronGeometry(1,detail)
   shape.deleteAttribute("normal");shape.deleteAttribute("uv")
   const g=mergeVertices(shape),p=g.attributes.position
   const t=new V()
   for(let i=0;i<p.count;i++){
     t.fromBufferAttribute(p,i)
     const {x,y,z}=t
     const a=.905+.187*Math.sin(x*4+y*3+j)*Math.cos(6*z+y)+.052*Math.sin(13*x+7*y)*Math.cos(z*11+j)+.009*Math.sin(y*29+x*34+z*23)
     p.setXYZ(i,x*a*(.7+j*.054),y*a*(1.12-j*.066),z*a)

   }
   g.computeVertexNormals()
   return g
 }
 const shapes=[]
 for(let j=0;j<types;j++){
   const g=rockShape(j,10)
   shapes.push(g)
   const set=asteroids.filter((v,i)=>i%types===j)
   const mesh=new T.InstancedMesh(g,rock,set.length)
   set.forEach(({p,r},i)=>{
      const m=new T.Matrix4().makeRotationFromEuler(new T.Euler(rnd()*tau,rnd()*tau,rnd()*tau))
      mesh.setMatrixAt(i,m.scale(new V(r,r,r)).setPosition(p))
   })
   world.add(mesh)
 }
 return {rock,shapes,shape:rockShape}
}
// Dawn's free-flight ring and JJ-01's release platform share a model.
// Only an eighth of the circumference is built. The habitat runs between
// fixed concentric bearings, clear of the service arms and the fly-through.
export function dock(skin){
 const port=new T.Group(),spokes=new T.Group()
 port.name='Dawn / orbital dock';port.position.set(...station);port.add(spokes)
 const maps=deckMaps()
 function trim(color,i){
    const finish=maps?{map:maps[0],normalMap:maps[1],aoMap:maps[2],roughnessMap:maps[2],
       metalnessMap:maps[2],metalness:.93,roughness:.94}:{metalness:.59,roughness:.43}
    const mat=new T.MeshStandardMaterial({color:maps?0xe8edf3:color,...finish})
    if(maps)mat.userData.deck=i
    return mat
 }
 const m=skin||{
    armor:trim(0xc5d3df,5),gunmetal:trim(0x34475b,1),safety:trim(0xb8532a,3),
    steel:trim(0x778997,2),black:trim(0x172a40,0),
    blue:new T.MeshStandardMaterial({color:0x1c385a,metalness:.65,roughness:.33}),
    windows:new T.MeshBasicMaterial({color:0x698699}),warm:new T.MeshBasicMaterial({color:0xff9761}),
    ice:new T.MeshBasicMaterial({color:0xb3def5})
 }
 const rings=new Map(),wheel=new Map(),arms=new Map()
 function put(set,mat,geo){
    if(mat.userData.deck!=null)finish(geo,mat.userData.deck)
    if(!set.has(mat))set.set(mat,[])
    set.get(mat).push(geo)
 }
 function box(set,mat,a,r,y,z,w,h,d,taper=false){
    const geo=new T.BoxGeometry(w,h,d,1,1,taper?3:1)
    if(taper){
       const p=geo.attributes.position
       for(let i=0;i<p.count;i++)if(Math.abs(p.getZ(i))>.43*d){
          p.setXY(i,p.getX(i)*.81,p.getY(i)*.83)
       }
       geo.computeVertexNormals()
    }
    put(set,mat,geo.translate(r,y,z).rotateZ(a))
 }
 function bearing(r,t,z,mat){
    const geo=new T.TorusGeometry(r,t,8,144)
    if(skin&&mat.userData.deck==null){
       const uv=geo.attributes.uv
       for(let i=0;i<uv.count;i++)uv.setX(i,uv.getX(i)*36)
    }
    put(rings,mat,geo.translate(0,0,z))
 }
 bearing(130,4.8,0,m.gunmetal);bearing(166,4.4,0,m.gunmetal)
 for(const side of [-1,1]){
    bearing(130.4,1.17,5.42*side,m.steel);bearing(166.9,1.18,5.24*side,m.steel)
    bearing(163.2,.56,4.37*side,m.safety)
 }
 for(let i=0;i<8;i++){
    const a=i*tau/64
    box(wheel,m.gunmetal,a,148,0,0,26,13.48,21.7,true)
    for(const side of [-1,1]){
       box(wheel,m.armor,a,148,0,10.94*side,23.6,12.32,7.9,true)
       box(wheel,m.black,a,148,0,14.89*side,16.8,8.86,1.56,true)
       box(wheel,m.windows,a,148,0,15.71*side,15.6,5.01,.16)
       for(const d of [-1,1]){
          box(wheel,i===0||i===6?m.safety:m.steel,a,148+d*9.73,0,12.17*side,1.87,11.73,4.36,true)
          box(wheel,m.gunmetal,a,148,d*3.517,15.89*side,16.71,.857,.855)
          box(wheel,(i+d)%3?m.ice:m.warm,a,148+d*5.81,4.216,15.83*side,2.084,.332,.373)
       }
       for(let k=-2;k<=2;k++)box(wheel,m.steel,a,148+k*3.5,0,15.994*side,.221,6.4,.426)
    }
    box(arms,m.steel,a,129.36,0,0,7.53,3.67,12.98,true)
    box(arms,m.black,a,165.42,0,0,6.55,2.75,11.41)
 }
 // The end collar stays at R=228, aligned with the release cradle.
 box(arms,m.gunmetal,0,202,0,0,74,10.6,9.72,true)
 box(arms,m.armor,0,181,0,0,24,22.4,21.332,true)
 box(arms,m.gunmetal,0,228,0,0,21.72,24.98,23.79,true)
 for(const d of [-1,1]){
    for(const s of [-1,1]){
       box(arms,m.steel,0,204,d*5.41,s*6.51,61,.9,1.12)
       box(arms,m.safety,0,228+d*7.84,0,s*8.44,2.85,23.75,6.45,true)
       for(let k=0;k<5;k++){
          const beam=new T.BoxGeometry(7.52,.84,.879).rotateZ(k%2?.72:-.72)
          put(arms,m.steel,beam.translate(193+k*5.65,d*3.07,s*5.914))
       }
       box(arms,m.steel,0,204,27*d,1.25*s,1.61,42,.89)
    }
    box(arms,m.armor,0,228,0,12.05*d,13.2,17.91,4.52,true)
    box(arms,m.black,0,228,0,14.37*d,10.67,12.01,.69)
    for(let k=0;k<10;k++)box(arms,m.steel,0,228,k*1.09-4.93,14.79*d,9.29,.37,.74)
    box(arms,m.windows,0,181,0,d*10.73,16.33,8.51,.166)
    for(const side of [-1,1])box(arms,m.warm,0,228,side*8.731,d*12.57,3.41,.493,1.331)
    box(arms,m.steel,0,204,27*d,0,3.62,48,3)
    for(let k=0;k<4;k++){
       const y=d*(14+9.77*k)
       box(arms,m.blue,0,204,y,0,45.2,9.34,1.06)
       for(const x of [-22,0,22])box(arms,m.steel,0,204+x,y,0,.785,9.83,1.59)
       box(arms,m.gunmetal,0,204,y+4.67*d,0,45.42,.531,1.77)
    }
 }
 const matrix=new T.Matrix4()
 for(const [set,owner] of [[rings,port],[wheel,spokes],[arms,port]]){
    for(const [mat,parts] of set){
       const geo=mergeGeometries(parts)
       const piece=set===rings?new T.Mesh(geo,mat):new T.InstancedMesh(geo,mat,8)
       if(piece.isInstancedMesh)for(let i=0;i<8;i++)piece.setMatrixAt(i,matrix.makeRotationZ(i*tau/8))
       piece.receiveShadow=!!skin&&!!mat.isMeshStandardMaterial
       owner.add(piece)
       parts.forEach(g=>g.dispose())
    }
 }
 return {port,spokes}
}
function marker(r){
 const root=new T.Group()
 const cyan=new T.MeshBasicMaterial({color:0x69ffff,toneMapped:false})
 const edge=new T.MeshBasicMaterial({color:0x42c6ff,transparent:true,opacity:.57,depthWrite:false,side:T.DoubleSide})
 root.add(new T.Mesh(new T.RingGeometry(r*.997,r*1.005,128),edge))
 const gs=[]
 for(let i=0;i<12;i++){
   const a=tau*i/12
   gs.push(new T.TorusGeometry(r,.36,5,16,.31).rotateZ(a-.155))
   gs.push(new T.BoxGeometry(2.8,.54,.56).translate(r+1.35,0,0).rotateZ(a))
 }
 root.add(new T.Mesh(mergeGeometries(gs),cyan))
 const band=new T.Mesh(new T.RingGeometry(.88*r,1.01*r,90),new T.ShaderMaterial({
   uniforms:{r:{value:r}},side:T.DoubleSide,depthWrite:false,transparent:true,blending:T.AdditiveBlending,
   vertexShader:'varying vec2 p;void main(){p=position.xy;gl_Position=projectionMatrix*modelViewMatrix*vec4(position,1.);}',
   fragmentShader:'varying vec2 p;uniform float r;void main(){gl_FragColor=vec4(.06,.8,1.,.42*pow(smoothstep(.88,1.,length(p)/r),2.));}'
 }))
 root.add(band)
 return root
}
export function sector(scene,asteroids,renderer,cam){
 const noise=texture(),time={value:0}
 // The sky is drawn first so the lens can refract the current frame, with
 // neither the ship nor the HUD present in the displaced samples.
 const skyPass=new T.Scene()
 const side=Math.min(quality.cube,renderer.capabilities.maxCubemapSize)
 const half=renderer.extensions.has('EXT_color_buffer_float')
 const windows=mouths.map((_,i)=>new T.WebGLCubeRenderTarget(side,{
    type:half?T.HalfFloatType:T.UnsignedByteType,generateMipmaps:true,minFilter:T.LinearMipmapLinearFilter
 }))
 const captured=mouths.map(()=>-1)
 let lastEarth=-1
 const capture=new T.Scene()
 const lens=windows.map(rt=>new T.CubeCamera(16,spaceFar,rt))
 const buffer={value:null},viewport=new T.Vector2()
 function snapshot(){
    renderer.getDrawingBufferSize(viewport)
    const {x,y}=viewport
    if(!buffer.value||buffer.value.image.width!==x||buffer.value.image.height!==y){
       buffer.value?.dispose()
       const fb=buffer.value=new T.FramebufferTexture(x,y)
       fb.minFilter=fb.magFilter=T.LinearFilter
    }
    renderer.copyFramebufferToTexture(buffer.value)
 }
 // Only the gate being approached needs a high-density forward hemisphere.
 // A full-resolution cubemap for every endpoint would multiply GPU memory by 24.
 const detail={exitFront:{value:null},exitScale:{value:new T.Vector2()},exitMix:{value:0}}
 const viewAxis=new V(),toGate=new V()
 const focusLens=new T.PerspectiveCamera(75,1,16,spaceFar)
 let focus=null,focusSlot=-1,portrait=false
 function focusCapture(slot){
    const vertical=cam.aspect<.9
    if(!focus||portrait!==vertical){
       portrait=vertical
       renderer.getDrawingBufferSize(viewport)
       const span=vertical?[.84,1.27]:[1.19,.815]
       const budget=quality.modest?1050000:quality.mobile?2260000:6200000
       const density=Math.min(Math.max(640,viewport.y*(vertical?.74:1.15)),
          Math.sqrt(budget/(4*span[0]*span[1])),renderer.capabilities.maxTextureSize/(2*Math.max(...span)))
       const [width,height]=span.map(v=>Math.ceil(2*v*density))
       focus?.dispose()
       focus=new T.WebGLRenderTarget(width,height,{
         type:half?T.HalfFloatType:T.UnsignedByteType,depthBuffer:true,
         magFilter:T.LinearFilter,generateMipmaps:true,minFilter:T.LinearMipmapLinearFilter
       })
       focusLens.fov=2*Math.atan(span[1])*180/Math.PI
       focusLens.aspect=width/height;focusLens.updateProjectionMatrix()
       detail.exitScale.value.set(focusLens.projectionMatrix.elements[0],focusLens.projectionMatrix.elements[5])
       detail.exitFront.value=focus.texture
    }
    const previous=renderer.getRenderTarget()
    try{
       renderer.setRenderTarget(focus)
       renderer.render(capture,focusLens)
       focusSlot=slot
    }finally{renderer.setRenderTarget(previous)}
 }
 const regions=systems.map((sys,i)=>{
   const world=new T.Group(),sky=starDome(texture(),i===1)
   const root=new T.Group()
   root.add(sky,world)
   skyPass.add(root)
   const bodies=sys.planets.map(body=>planet(body,noise))
   if(sys.moons)bodies.push(moonField(sys,noise,field))
   const holes=sys.gates.map(gate=>{
     const hole=aperture(gate,time,windows[gate.peer.slot].texture,windows[gate.slot].texture,noise,field,buffer,detail)
     hole.onBeforeRender=(_r,_scene,camera)=>{hole.userData.align(camera);snapshot()}
     return hole
   })
   const star=luminary(sys.star,noise,field,time)
   world.add(star,...bodies,...holes)
   return {root,world,sky,bodies,holes,star}
 })
 const world=new T.Group();scene.add(world)
 const barrier=energyField(skyPass,time)
 let drawNadir,dust
 const through=transitFX(skyPass,time,noise,field,detail)
 const streaks=speedSky(skyPass,field,noise,detail)
 // A paired exit sees a full sphere, including the side/back rays near the
 // critical curve. Only refresh an endpoint when its orbital time has changed.
 function updateWindow(i,sharp=false){
    const gate=mouths[i],sys=systems[gate.system]
    const refresh=captured[i]!==sys.time||(sys.moons&&earthRevision!==lastEarth)
    const front=sharp&&(refresh||focusSlot!==i||portrait!==(cam.aspect<.9))
    if(!refresh&&!front)return
    if(sys.moons)lastEarth=earthRevision
    const r=regions[gate.system]
    const visible=r.root.visible
    r.root.visible=true
    for(const planet of r.bodies)planet.userData.sync()
    capture.add(r.root)
    for(const hole of r.holes)hole.visible=false
    r.world.position.copy(exitPoint(sys,gate)).negate()
    try{
       if(refresh)lens[i].update(renderer,capture)
       if(front)focusCapture(i)
       captured[i]=sys.time
    }finally{
       for(const hole of r.holes)hole.visible=true
       skyPass.add(r.root)
       r.root.visible=visible
    }
 }
 // Compile the starting sky in parallel with the flight atlas. Capture the
 // two ends only on the first space frame, never for a standalone interior.
 renderer.compile(regions[0].root,cam,skyPass)
 const starPosition=new V()
 const glare=solarGlare(starPosition,systems[0].star.r)
 scene.add(glare)
 const fragments=debris(world,asteroids,starPosition)
 const proxies=new Map()
 for(const [i,sys] of systems.entries())for(const body of sys.planets){
    const ring=ringsOf(body)
    if(ring)proxies.set(ring,regions[i].bodies[body.index].userData.ring)
 }
 const drawRings=ringField(scene,skyPass,renderer,fragments,starPosition,proxies)
 const {port,spokes}=dock();world.add(port)
 let stationReady=false
 const gates=course.slice(0,-1).map(([x,y,z,r])=>{
    const o=marker(r);o.position.set(x,y,z);world.add(o);return o
 })
 // Nearby particles exist in a periodic volume in world space.
 const g=new T.BufferGeometry(),a=[]
 for(let j=0;j<1150*quality.particles;j++){
    const p=[rnd(),rnd(),rnd()]
    a.push(...p,...p)
 }
 g.setAttribute('position',new T.Float32BufferAttribute(a,3))
 const lines=new T.LineSegments(g,new T.ShaderMaterial({
    transparent:true,depthWrite:false,blending:T.AdditiveBlending,
    uniforms:{pos:{value:new V()},speed:{value:new V()},boost:{value:0}},
    vertexShader:`uniform vec3 pos;uniform vec3 speed;uniform float boost;varying float alpha;
      void main(){
        vec3 p=mod(position*180.-pos,180.)-90.;
        alpha=(1.-smoothstep(36.,87.,length(p)))*min(.49,length(speed)*.0023)*smoothstep(6.,18.,length(p));
        if(gl_VertexID%2==0)p-=speed*(.011+boost*.024);
        gl_Position=projectionMatrix*modelViewMatrix*vec4(p,1.);
      }`,
    fragmentShader:'varying float alpha;void main(){gl_FragColor=vec4(.59,.84,1.,alpha);}'
 }))
 lines.frustumCulled=false;scene.add(lines)
 let storm
 return (sim,dt,inFlight,jump=null,heat=0,dive=null,foreground=scene,shutter=false)=>{
   if(captured[0]<0){updateWindow(0);updateWindow(1)}
   time.value+=dt
   const index=sim.system,transit=jump?.inTransit
   if(!transit){
     const gates=systems[index].gates
     let best=6,selected=null
     cam.getWorldDirection(viewAxis)
     for(const gate of gates){
        const range=sim.pos.distanceTo(gate.centre)/gate.r
        // Avoid rebuilding the reverse view of a gate behind the camera on arrival.
        if(range<best&&toGate.subVectors(gate.centre,sim.pos).dot(viewAxis)>-gate.r){
           best=range;selected=gate
        }
     }
     for(const [j,gate] of gates.entries()){
        const sharp=gate===selected
        updateWindow(gate.peer.slot,sharp)
        regions[index].holes[j].material.uniforms.exitMix.value=sharp?1-T.MathUtils.smoothstep(best,2.9,6):0
     }
     if(!selected&&focus&&!gates.some(g=>g.peer.slot===focusSlot&&sim.pos.distanceTo(g.centre)<7*g.r)){
        focus.dispose();focus=null;focusSlot=-1;detail.exitFront.value=null
     }
   }else{
     updateWindow(jump.exit.slot,true)
     detail.exitMix.value=1
     if(!jump.swap)regions[index].holes[systems[index].gates.indexOf(jump.mouth)].material.uniforms.exitMix.value=1
     if(jump.swap)updateWindow(jump.mouth.slot)
   }
   world.visible=index===0&&!transit&&sim.pos.lengthSq()<28000**2
   world.position.copy(sim.pos).negate()
   // Exactly one exit. Keep the system swap behind the opaque throat,
   // then behind the speed sky until the final braking blend.
   const throat=jump?.mode==='tunnel'
   const covered=(throat&&jump.u>=.15)||jump?.light?.fade===1
   for(const [i,r] of regions.entries())r.root.visible=i===index&&!covered
   const active=regions[index]
   starPosition.subVectors(systems[index].star.centre,sim.pos)
   drawRings(sim,!transit)
   glare.material.uniforms.radius.value=systems[index].star.r
   glare.material.uniforms.cold.value=systems[index].star.cool
   glare.visible=heat>.001
   glare.material.uniforms.heat.value=heat
   active.star.rotation.y=time.value*.012
   active.world.position.copy(sim.pos).negate()
   for(const o of active.bodies)o.userData.sync(time.value)
   active.holes.forEach((hole,j)=>{hole.visible=!shutter&&(!transit||(jump.u<.26&&systems[index].gates[j]===jump.mouth))})
   // When looking back across Nadir the return gate is itself lensed.
   // From the exit side it remains a foreground object.
   if(index===1)active.holes[0].renderOrder=sim.pos.distanceTo(nadir.centre)<sim.pos.distanceTo(systems[1].gate.centre)?2:5
   if(index===1&&!drawNadir){
      drawNadir=blackHole(skyPass,renderer,cam,time,noise,windows[1].texture,buffer,snapshot)
      dust=tidalDebris(scene,time)
   }
   drawNadir?.(sim,index===1&&!covered)
   dust?.(sim,dt,index===1&&inFlight&&!jump)
   const destination=transit?windows[jump.exit.slot].texture:null
   through(throat?jump.u:-1,cam,destination,transit?windows[jump.mouth.slot].texture:null,jump?.origin===0)
   streaks(jump?.light,destination,jump?.origin===0,renderer)
   if(index===0&&!stationReady&&sim.pos.distanceToSquared(port.position)<1800**2){
      deckMaps(true);stationReady=true
   }
   spokes.rotation.z+=dt*.016
   gates.forEach((g,i)=>{g.visible=inFlight&&!index&&!jump&&i===sim.checkpoint;g.rotation.z+=dt*.065})
   lines.visible=inFlight&&!transit&&(!dive||dive.approaching)
   lines.material.uniforms.pos.value.copy(sim.pos)
   lines.material.uniforms.speed.value.copy(sim.vel).clampLength(0,450).multiplyScalar((1.-.94*heat)*(1-.97*sim.well.glow))
   lines.material.uniforms.boost.value=sim.boost
   barrier(sim,inFlight&&!jump)
   // Reserve enough depth precision for planetary surfaces hundreds of km
   // away, then restore the centimetre-scale near plane inside the cabin.
   const near=cam.near
   cam.near=12;cam.updateProjectionMatrix()
   try{
      if(dive?.cover===1)renderer.clear()
      else renderer.render(skyPass,cam)
   }finally{cam.near=near;cam.updateProjectionMatrix()}
   if(dive?.cover>0){
      storm??=stormSky(renderer,noise)
      storm(dive,cam)
   }
   renderer.clearDepth()
   renderer.autoClear=false
   try{renderer.render(foreground,cam)}finally{renderer.autoClear=true}
 }
}
