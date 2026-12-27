import * as T from 'three'
import {RoundedBoxGeometry} from 'three/addons/geometries/RoundedBoxGeometry.js'
import {mergeGeometries} from 'three/addons/utils/BufferGeometryUtils.js'
import {quality} from './quality.js'
import {seeded} from './dynamics.js'
import {noise,fractal} from './relief.js'
import {daylightRig,materials,captureRelief} from './earth-light.js'
import {details} from './earth-details.js'
import {sitePaint} from './earth-paint.js'
import {wildlife} from './earth-garden.js'
import {fauna} from './earth-fauna.js'
import {hydrology} from './earth-water.js'
import {builders} from './earth-craft.js'
import {hall} from './earth-halls.js'

// Only expose the constructors and flags that site recipes actually use.
// Passing the entire namespace here would bundle every Three.js export.
const graphics={
   RoundedBoxGeometry,
   AdditiveBlending:T.AdditiveBlending,BufferGeometry:T.BufferGeometry,Color:T.Color,
   CylinderGeometry:T.CylinderGeometry,DoubleSide:T.DoubleSide,Float32BufferAttribute:T.Float32BufferAttribute,
   InstancedMesh:T.InstancedMesh,Mesh:T.Mesh,MeshBasicMaterial:T.MeshBasicMaterial,
   MeshStandardMaterial:T.MeshStandardMaterial,Object3D:T.Object3D,PlaneGeometry:T.PlaneGeometry,
   PointLight:T.PointLight,Points:T.Points,ShaderMaterial:T.ShaderMaterial,
   SphereGeometry:T.SphereGeometry,UnsignedByteType:T.UnsignedByteType,Vector3:T.Vector3,
   Vector4:T.Vector4,Matrix4:T.Matrix4,
}

const {PI,cos,sin,abs,max,min,hypot}=Math,TAU=PI*2
const {smoothstep:s,clamp,lerp}=T.MathUtils
const V=T.Vector3,C=T.Color
const tint=(c,gain)=>new C(c).multiplyScalar(gain)
const blend=(a,b,v)=>new C(a).lerp(new C(b),clamp(v,0,1))
const up=new V(0,1,0)
const around=(i,count,fn)=>fn(TAU*i/count,i)
const each=(n,fn)=>{for(let i=0;i<n;i++)around(i,n,fn)}

// A site is built in local metres. Batches, shadows, mirrors and animation
// callbacks are owned by this visit. Rock photos and the game renderer are shared.
export function studio(site,opt){
 const rnd=seeded(42971+site.index*313)
 const scene=new T.Scene()
 scene.name='Earth / '+site.id
 const rig=daylightRig(scene,opt),{u}=rig,paint=sitePaint(),material=materials(u,paint,opt.indoor)
 const templates=new Map(),batches=new Map(),callbacks=[],release=[],deferred=[]
 const mobile=quality.mobile,low=quality.modest
 const object=new T.Object3D(),white=new C(0xffffff)
 const label=geom=>geom.userData.shape||'bespoke'
 let base=new T.Matrix4()
 // The shared terrain and monument remain resident. An epoch belongs to
 // a batch, not a material, so tiled stone and glass can span several eras.
 const epochs=new Map()
 let layer=null,epoch=0
 function era(n,draw){
    const previous=layer
    layer=n
    try{draw()}finally{layer=previous}
 }
 function mount(mesh,n){
    if(n==null){scene.add(mesh);return}
    if(!epochs.has(n)){
       const root=new T.Group()
       root.name='Epoch / '+n
       root.visible=n===epoch
       scene.add(root);epochs.set(n,root)
    }
    epochs.get(n).add(mesh)
 }
 function setEra(n){
    epoch=n
    for(const [id,root] of epochs)root.visible=epoch===id
 }
 function shape(key,fn){
    let geom=templates.get(key)
    if(!geom){geom=fn();geom.userData.shape=key;templates.set(key,geom)}
    return geom
 }
 function stamp(geom,x,y,z,w,h,d,color,finish,yaw=0,pitch=0,roll=0){
    object.position.set(x,y,z)
    object.scale.set(w,h,d)
    if(yaw?.isQuaternion)object.quaternion.copy(yaw)
    else object.rotation.set(pitch,yaw,roll,'YXZ')
    object.updateMatrix()
    const matrix=new T.Matrix4().multiplyMatrices(base,object.matrix)
    const key=layer+'/'+finish+'/'+geom.id
    let batch=batches.get(key)
    if(!batch){batch={geom,finish,layer,list:[]};batches.set(key,batch)}
    batch.list.push([matrix,new C(color)])
 }
 function loc(x,y,z,az,draw,scale=1){
    const prev=base
    object.position.set(x,y,z);object.scale.setScalar(scale)
    object.rotation.set(0,az,0);object.updateMatrix()
    base=new T.Matrix4().multiplyMatrices(base,object.matrix)
    draw()
    base=prev
 }
 function box(x,y,z,w,h,d,c,k='ashlar',yaw=0,rx=0,rz=0){
    // A coping, lintel or narrow trim is a single dressed piece of stone.
    if((k==='ashlar'||k==='paving')&&Math.min(w,h,d)<.31&&Math.max(w,h,d)<4.2)k='slab'
    stamp(shape('box',()=>new T.BoxGeometry()),x,y,z,w,h,d,c,k,yaw,rx,rz)
 }
 function ball(x,y,z,w,h,d,c,k='rock',yaw=0,rx=0,rz=0){
    const small=max(w,h,d)<.18
    const n=small?(mobile?6:8):low?10:16
    stamp(shape('round/'+n,()=>new T.SphereGeometry(1,n,Math.ceil(n*.61))),x,y,z,w,h,d,c,k,yaw,rx,rz)
 }
 function cyl(x,y,z,rt,rb,h,c,k='rock',n=12,yaw=0){
    const r=max(rt,rb,.00001),a=Math.round(rt/r*1000),b=Math.round(rb/r*1000)
    stamp(shape('tube/'+n+'/'+a+'/'+b,()=>new T.CylinderGeometry(a*.001,b*.001,1,n)),x,y,z,r,h,r,c,k,yaw)
 }
 function line(p,q,r,c,k='steel',n=6,end=r){
    const vec=new V(q[0]-p[0],q[1]-p[1],q[2]-p[2]),len=vec.length()
    if(len<.00001)return
    const rot=new T.Quaternion().setFromUnitVectors(up,vec.normalize())
    cyl((p[0]+q[0])*.5,(p[1]+q[1])*.5,(p[2]+q[2])*.5,end,r,len,c,k,n,rot)
 }
 function beam(p,q,w,d,c,k='timber'){
    const vec=new V(q[0]-p[0],q[1]-p[1],q[2]-p[2]),len=vec.length()
    if(len<.00001)return
    const rot=new T.Quaternion().setFromUnitVectors(up,vec.normalize())
    box((p[0]+q[0])*.5,(p[1]+q[1])*.5,(p[2]+q[2])*.5,w,len,d,c,k,rot)
 }
 // Indexed surface with an optional periodic first axis. Ground normals point
 // up for increasing X/Z. Set reverse for the outside of a lathed object.
 function grid(nx,ny,fn,reverse=false,wrap=false){
    const stride=wrap?nx:nx+1,n=stride*(ny+1)
    const XYZ=new Float32Array(3*n),RGB=new Float32Array(3*n)
    const index=n>65535?new Uint32Array(nx*ny*6):new Uint16Array(nx*ny*6)
    let UV
    const vertexColor=new C()
    for(let j=0,m=0;j<=ny;j++)for(let i=0;i<stride;i++){
       const [x,y,z,c=white,u,v]=fn(i/nx,j/ny,i,j)
       const a=j*stride+i
       XYZ[a*3]=x;XYZ[a*3+1]=y;XYZ[a*3+2]=z
       vertexColor.set(c).toArray(RGB,3*a)
       if(u!==undefined){
          UV??=new Float32Array(2*n)
          UV[2*a]=u;UV[2*a+1]=v
       }
       if(j>=ny||i>=nx)continue
       const b=j*stride+(i+1)%stride,d=a+stride,e=b+stride
       if(reverse){index[m++]=a;index[m++]=b;index[m++]=d;index[m++]=b;index[m++]=e;index[m++]=d}
       else{index[m++]=a;index[m++]=d;index[m++]=b;index[m++]=b;index[m++]=d;index[m++]=e}
    }
    const geo=new T.BufferGeometry()
    geo.setAttribute('position',new T.BufferAttribute(XYZ,3))
    geo.setAttribute('color',new T.BufferAttribute(RGB,3))
    if(UV){
       geo.setAttribute('uv',new T.BufferAttribute(UV,2))
       geo.userData.metric=true
    }
    geo.setIndex(new T.BufferAttribute(index,1));geo.computeVertexNormals()
    return geo
 }
 function patch(nx,ny,fn,k='rock',reverse=false,wrap=false){
    const geo=grid(nx,ny,fn,reverse,wrap)
    stamp(geo,0,0,0,1,1,1,white,k)
    return geo
 }
 function surface(n,size,fn,k='rock',x=0,z=0,d=size){
    const cols=max(4,Math.round(n*(low?.49:mobile?.74:1)))
    return patch(cols,max(5,Math.round(cols*clamp(d/size,.38,1.7))),(a,b)=>{
       const px=(a-.5)*size+x,pz=(b-.5)*d+z
       const [y,c]=fn(px,pz,a,b)
       return [px,y,pz,c]
    },k)
 }
 function lathe(x,y,z,profile,c,k='ashlar',n=32,flutes=0){
    const key='turn/'+n+'/'+flutes+'/'+profile.join('/')
    const geom=shape(key,()=>grid(n,profile.length-1,(u,v,i,j)=>{
       const [r,h,col=0xffffff]=profile[j],a=u*TAU
       const q=max(.001,r)*(flutes?1-.042*(.5+.5*cos(a*flutes)):1)
       return [q*sin(a),h,q*cos(a),col]
    },true,true))
    stamp(geom,x,y,z,1,1,1,c,k)
 }
 function ring(x,y,z,r,t,c,k='bronze',yaw=0,pitch=PI/2,n=36){
    const tube=Math.round(t/r*10000)
    stamp(shape('ring/'+tube+'/'+n,()=>new T.TorusGeometry(1,tube*.0001,6,n)),x,y,z,r,r,r,c,k,yaw,pitch)
 }
 function rock(x,y,z,w,h,d,c,k='rock',yaw=rnd()*TAU,detail=1){
    const id=Math.floor(rnd()*4)
    const geo=shape('stone/'+id+'/'+detail,()=>{
       const g=new T.IcosahedronGeometry(1,detail),p=g.attributes.position
       for(let i=0;i<p.count;i++){
          const a=p.getX(i),b=p.getY(i),v=p.getZ(i)
          const q=.79+.46*fractal(a*1.92+b+id*8,v*1.79+b*.56)
          p.setXYZ(i,a*q+.19*b,b*q-.14*abs(v),v*q+.11*a)
       }
       g.computeVertexNormals()
       return g
    })
    stamp(geo,x,y,z,w,h,d,c,k,yaw)
 }

 async function prepare(){
    await Promise.all(deferred.map(fn=>fn()))
    deferred.length=0
    return paint.load(new Set(Array.from(batches.values(),b=>b.finish)))
 }
 function flush(){
    // Keep repeated shapes instanced. Bake unique curved pieces and terrain
    // into one coloured mesh per finish instead of a draw call per carving.
    const pieces=new Map()
    // A hand-unwrapped strip keeps the metre scale it had before merging.
    // Projected curves share a separate batch with no UV attribute.
    for(const {geom,finish,layer,list} of batches.values()){
       const box=geom.type==='BoxGeometry'||geom.type==='RoundedBoxGeometry'
       const drum=finish==='glass'&&geom.type==='CylinderGeometry'
       const mode=geom.userData.metric?1:box?2:drum?3:0
       if(list.length<4&&mode<2&&finish!=='bough'&&finish!=='forest'){
          const key=layer+'/'+finish+'/'+mode
          if(!pieces.has(key))pieces.set(key,{name:finish,layer,mode,parts:[]})
          const {parts}=pieces.get(key)
          for(const [m,c] of list){
             const part=geom.clone().applyMatrix4(m)
             if(!mode)part.deleteAttribute('uv')
             const n=part.attributes.position.count
             if(!part.index)part.setIndex(Array.from({length:n},(_,i)=>i))
             if(!part.attributes.color)part.setAttribute('color',new T.BufferAttribute(new Float32Array(n*3).fill(1),3))
             const data=part.attributes.color.array
             for(let j=0;j<data.length;j+=3){data[j]*=c.r;data[j+1]*=c.g;data[j+2]*=c.b}
             parts.push(part)
          }
          continue
       }
       const mesh=new T.InstancedMesh(geom,material(finish,!!geom.attributes.color,mode),list.length)
       list.forEach(([m,c],i)=>{mesh.setMatrixAt(i,m);mesh.setColorAt(i,c)})
       mesh.name=finish+' / '+label(geom)
       mesh.castShadow=!low||!['leaf','forest','bough'].includes(finish);mesh.receiveShadow=true
       mount(mesh,layer)
    }
    for(const {name,layer,mode,parts} of pieces.values()){
       const joined=parts.length>1?mergeGeometries(parts):parts[0]
       const mesh=new T.Mesh(joined,material(name,true,mode))
       mesh.name=site.id+' / '+name
       mesh.castShadow=mesh.receiveShadow=true;mount(mesh,layer)
    }
    templates.clear();batches.clear()
    scene.updateMatrixWorld()
 }
 function update(time,solar,camera,walking=false,subject=null){
    rig.update(time,solar,camera,walking,subject)
    for(const fn of callbacks)fn(time,camera)
 }
 function dispose(){
    paint.dispose()
    const owned=new Set([scene.environment])
    scene.traverse(o=>{
       if(o.isInstancedMesh)owned.add(o)
       if(o.geometry)owned.add(o.geometry)
       if(o.material)owned.add(o.material)
       if(o.shadow)owned.add(o.shadow)
    })
    for(const fx of release)fx()
    for(const res of owned)res.dispose()
    scene.clear()
    epochs.clear();release.length=callbacks.length=deferred.length=0
    batches.clear();templates.clear()
 }
 const g={T:graphics,V,C,PI,TAU,s,clamp,lerp,noise,fractal,cos,sin,hypot,abs,max,min,rnd,tint,blend,each,
   mobile,low,scene,u,opt,shape,stamp,loc,box,ball,cyl,line,beam,grid,patch,surface,lathe,ring,rock,
   era,setEra,get epoch(){return epoch},get hasEras(){return epochs.size>0},
   material,prepare,flush,update,dispose,capture:renderer=>{captureRelief(g,renderer);g.captureBanks?.(renderer)},animate:fn=>callbacks.push(fn),cleanup:fn=>release.push(fn)}
 const defer=fn=>deferred.push(fn)
 fauna(g,defer);wildlife(g);hydrology(g);builders(g);details(g,defer)
 if(opt.indoor)hall(g)
 return g
}
