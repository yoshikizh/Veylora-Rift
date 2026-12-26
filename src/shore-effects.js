import * as T from 'three'
import {seeded} from './dynamics.js'
import {quality} from './quality.js'
const {cos,sin,PI}=Math,{smoothstep:s}=T.MathUtils

// Imprints are small patches of the actual beach, bent to the local slope.
// Leave both edges and the boot tread visible in the compacted sand.
function tracks(scene,u,coast){
 const count=32,cols=5,rows=9,stride=cols*rows
 const g=new T.BufferGeometry(),p=new T.BufferAttribute(new Float32Array(count*stride*3),3)
 const ink=new T.BufferAttribute(new Float32Array(count*stride),1)
 const uv=[],indices=[],history=[]
 for(let n=0;n<count;n++){
   for(let j=0;j<rows;j++)for(let i=0;i<cols;i++){
     uv.push(i/(cols-1),j/(rows-1))
     if(i===cols-1||j===rows-1)continue
     const v=n*stride+i+cols*j
     indices.push(v,v+cols,v+1,v+1,v+cols,v+cols+1)
   }
 }
 g.setAttribute('position',p);g.setIndex(indices)
 g.setAttribute('weight',ink);g.setAttribute('uv',new T.Float32BufferAttribute(uv,2))
 const mat=new T.ShaderMaterial({
   transparent:true,depthWrite:false,polygonOffset:true,polygonOffsetFactor:-1,polygonOffsetUnits:-1,
   defines:coast.luminous?{BIO_BAY:1}:{},
   uniforms:{grains:u.windTile,tide:u.tideAtlas},
   vertexShader:`
     varying vec2 at;
     #ifdef BIO_BAY
       varying vec2 tideUV;
     #endif
     varying float shade;
     attribute float weight;
     void main(){
       at=2.*uv-1.;shade=weight;
       #ifdef BIO_BAY
         tideUV=position.xz/192.+.5;
       #endif
       gl_Position=projectionMatrix*viewMatrix*vec4(position,1.);
     }`,
   fragmentShader:`
     varying vec2 at;
     #ifdef BIO_BAY
       varying vec2 tideUV;
     #endif
     varying float shade;
     uniform sampler2D grains,tide;
     void main(){
       float g=texture2D(grains,.4*at).r;
       float width=.63+.121*at.y-.18*exp(-23.*(at.y+.24)*(at.y+.24));
       vec2 corner=max(abs(at)-vec2(width-.28,.59),0.)*vec2(1.,1.51);
       float d=length(corner)-.28+.112*(g-.49);
       float lug=smoothstep(-.47,.53,cos(38.*at.y+4.6*abs(at.x)));
       float rim=smoothstep(-.094,.035,d);
       float heel=1.-smoothstep(.031,.093,abs(at.y+.29));
       float opacity=(1.-smoothstep(.0,.13,d))*(.68+.44*g)*(.56+.39*lug+.34*rim-.29*heel);
       #ifdef BIO_BAY
          float wet=texture2D(tide,tideUV).a;
          vec3 ink=mix(vec3(.006,.004,.021),vec3(.24,.18,.39),rim);
          ink+=vec3(.006,.94,.81)*wet*(.29+.55*lug+.46*rim)*smoothstep(.32,.68,g);
          gl_FragColor=vec4(ink,shade*opacity);
       #else
          gl_FragColor=vec4(mix(vec3(.098,.047,.018),vec3(.92,.79,.58),rim),shade*opacity);
       #endif
       #include <tonemapping_fragment>
       #include <colorspace_fragment>
     }`
 })
 const mesh=new T.Mesh(g,mat)
 mesh.frustumCulled=false;mesh.renderOrder=1;mesh.name='Beach prints';scene.add(mesh)
 let next=0
 function stamp(x,z,yaw,side,t){
   const n=next++%count,c=cos(yaw+.061*side),a=sin(yaw+.061*side)
   const h=coast.floor(x,z)
   history[n]={x,z,h,t,wash:0}
   for(let i=0;i<stride;i++){
     const k=n*stride+i,l=(uv[k*2]-.5)*.215,r=(uv[k*2+1]-.5)*.413
     const px=x+l*c+r*a,pz=z-l*a+r*c
     p.setXYZ(k,px,coast.floor(px,pz)+.005,pz)
   }
   p.needsUpdate=true
 }
 function tick(t,dt){
   let live=0,dirty=false
   history.forEach((e,n)=>{
     if(!e)return
     const depth=coast.surface(e.x,e.z,t)-e.h
     if(depth>-.009)e.wash+=dt*(1.7+6*s(depth,-.01,.062))
     const value=(1-s(t-e.t,14,31))*(1-s(e.wash,0,1))*(.34+.38*(1-s(e.h,-.19,.04)))
     if(!value||e.t>t)history[n]=null
     else live++
     ink.array.fill(history[n]?value:0,n*stride,(n+1)*stride);dirty=true
   })
   if(dirty)ink.needsUpdate=true
   mesh.visible=live>0
 }
 return {stamp,tick}
}

// A short history of actual water contacts drives both the surface normals
// and spray. Particles are ballistic in world space, even during a fast pass.
function droplets(scene,u,foot,w){
 const batch=foot?8:12,n=batch*(quality.modest?13:foot?39:93)
 const random=seeded(foot?797:980),params=[]
 for(let i=0;i<n;i++)params.push(i%batch,random()*PI*2,random(),random())
 const geom=new T.BufferGeometry()
 geom.setAttribute('position',new T.BufferAttribute(new Float32Array(n*3),3))
 geom.setAttribute('seed',new T.Float32BufferAttribute(params,4))
 const mat=new T.ShaderMaterial({
    defines:{...(foot?{FOOT:1}:{}),...(w.azure?{BIO_BAY:1}:{})},transparent:true,depthWrite:false,
    uniforms:{seconds:u.seconds,events:foot?u.ripples:u.wake,altitudes:foot?u.contactY:u.jetY,sun:u.sun,fall:{value:4.9*w.gravity}},
    vertexShader:`
      #ifdef FOOT
        uniform vec4 events[8];
        uniform float altitudes[8];
      #else
        uniform vec4 events[12];
        uniform float altitudes[12];
      #endif
      uniform float seconds;
      uniform float fall;
      attribute vec4 seed;
      varying vec2 grain;
      void main(){
         int index=int(seed.x);
         vec4 e=events[index];
         vec2 dir=vec2(cos(seed.y),sin(seed.y));
         float t=seconds-e.z-.052*seed.w;
         #ifdef FOOT
           float reach=.063+t*(.44+1.04*seed.w)*sqrt(e.w);
           float rise=.99+seed.z*1.75*sqrt(e.w);
           float size=.011+.026*seed.w;
           float opacity=.91;
         #else
           float reach=1.61+seed.w*2.67+t*(2.36+5.8*seed.w);
           float rise=1.52+4.52*seed.z*e.w;
           float haze=step(.67,seed.z);
           float size=mix(.054+.055*seed.z,.43+.75*t,haze);
           float opacity=mix(.78,.192,haze);
         #endif
         float height=t*(rise-fall*t);
         vec2 q=e.xy+reach*dir+vec2(.78,-.17)*t*t;
         vec4 eye=viewMatrix*vec4(q.x,altitudes[index]+height,q.y,1.);
         float fade=smoothstep(.0,.045,height)*(1.-smoothstep(.61,1.,t*fall/rise));
         grain=vec2(opacity*fade*min(1.,e.w),seed.w);
         gl_Position=projectionMatrix*eye;
         gl_PointSize=clamp(size*670./max(.33,-eye.z),1.,72.);
         if(t<0.||height<0.)gl_Position=vec4(2.,2.,2.,1.);
      }`,
    fragmentShader:`
      uniform vec3 sun;
      varying vec2 grain;
      void main(){
         vec2 v=gl_PointCoord*2.-1.;
         float a=max(.0,1.-dot(v,v));
         #ifdef BIO_BAY
            vec3 tint=mix(vec3(.22,.46,2.15),vec3(.047,2.71,1.73),grain.y);
         #else
            vec3 tint=mix(vec3(1.37,.84,.49),vec3(.93,1.27,1.46),smoothstep(.082,.45,sun.y));
         #endif
         gl_FragColor=vec4(tint*(.66+.6*grain.y),grain.x*a*a);
         #include <tonemapping_fragment>
         #include <colorspace_fragment>
      }`
 })
 const mesh=new T.Points(geom,mat)
 mesh.name=foot?'Foot spray':'Shore mist / lift fans'
 mesh.frustumCulled=false;mesh.visible=false;mesh.renderOrder=6;scene.add(mesh)
 return mesh
}

export function shoreEffects(scene,u,w){
 const {coast}=w
 const stamps=tracks(scene,u,coast),splash=droplets(scene,u,true,w),plume=droplets(scene,u,false,w)
 let foot=0,fan=0,last=-10,burn=-10
 function step(pos,yaw,side,impact){
    const x=pos.x+cos(yaw)*side*.101+sin(yaw)*.112
    const z=pos.z-sin(yaw)*side*.101+cos(yaw)*.112
    const t=u.seconds.value,y=coast.surface(x,z,t),depth=y-coast.floor(x,z)
    if(depth<-.008){
       stamps.stamp(x,z,yaw,side,t)
       return false
    }
    const n=foot++%8
    u.contactY.value[n]=y
    u.ripples.value[n].set(x,z,t,impact*(.59+.41*s(depth,-.007,.074)))
    u.boot.value.set(x,z,1);last=t
    return true
 }
 function tick(t,dt,ship,power){
    stamps.tick(t,dt)
    u.boot.value.z=+(t-last<2.22)
    splash.visible=t-last<.94/w.gravity
    const {x,z}=ship
    const height=coast.surface(x,z,t)
    const wet=s(height-coast.floor(x,z),-.117,.182)
    const strength=power*wet
    u.jet.value.set(x,z,strength)
    if(strength>.025&&t-burn>=.083){
       const n=fan++%12
       u.wake.value[n].set(x,z,t,strength)
       u.jetY.value[n]=height
       burn=t
    }
    plume.visible=t-burn<1.24/w.gravity
    u.trail.value=+(t-burn<1.91)
    return wet
 }
 return {step,tick}
}
