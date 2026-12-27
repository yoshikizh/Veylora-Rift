import * as T from 'three'
import {RoundedBoxGeometry} from 'three/addons/geometries/RoundedBoxGeometry.js'
import {surfaces} from './civil-finishes.js'
import {drives} from './particles.js'
import {fabrication} from './civil-fabrication.js'
import {finish} from './avionics.js'
import {mergeGeometries} from 'three/addons/utils/BufferGeometryUtils.js'
import {seeded,FlightDynamics} from './dynamics.js'
import {Jump} from './passage.js'
import {systems,nadir,exitPoint,spaceFar} from './systems.js'
import {dock,starDome,planet,texture,field} from './sector.js'
import {moonWorlds} from './moon-sites.js'
import {Walker,solWorlds,sampleHeight} from './survey.js'
import {landscape} from './landscape.js'
import {quality} from './quality.js'
import {luminary} from './radiance.js'

const V=T.Vector3,up=new V(0,1,0),tau=Math.PI*2
const {clamp,lerp,smoothstep:s,damp}=T.MathUtils
const vec=p=>p.isVector3?p:new V(...p)
const api={V,up,tau,clamp,lerp,s,damp,seeded,quality,field,luminary,dock,sampleHeight,solWorlds,Walker,moonWorld:moonWorlds.find(w=>w.name==='Moon'),
 FlightDynamics,Jump,systems,nadir,exitPoint,spaceFar,
 Color:T.Color,Matrix:T.Matrix4,Quat:T.Quaternion,Group:T.Group,Mesh:T.Mesh,Scene:T.Scene,
 HalfFloatType:T.HalfFloatType,
 MeshBasicMaterial:T.MeshBasicMaterial,MeshStandardMaterial:T.MeshStandardMaterial,
 ShaderMaterial:T.ShaderMaterial,BufferGeometry:T.BufferGeometry,Attribute:T.Float32BufferAttribute,
 Vector2:T.Vector2,PointLight:T.PointLight,HemisphereLight:T.HemisphereLight,Points:T.Points,LineSegments:T.LineSegments,
 DoubleSide:T.DoubleSide,BackSide:T.BackSide,AdditiveBlending:T.AdditiveBlending,
 InstancedMesh:T.InstancedMesh,Object3D:T.Object3D,SphereGeometry:T.SphereGeometry,
 TorusGeometry:T.TorusGeometry,CylinderGeometry:T.CylinderGeometry,PlaneGeometry:T.PlaneGeometry,
 BoxGeometry:T.BoxGeometry,Shape:T.Shape,ExtrudeGeometry:T.ExtrudeGeometry,
 TubeGeometry:T.TubeGeometry,Curve:T.CatmullRomCurve3,LatheGeometry:T.LatheGeometry,
 RingGeometry:T.RingGeometry,CircleGeometry:T.CircleGeometry,
 RepeatWrapping:T.RepeatWrapping,FogExp2:T.FogExp2,
 Plane:T.Plane,Vector4:T.Vector4,WebGLRenderTarget:T.WebGLRenderTarget,
 IcosahedronGeometry:T.IcosahedronGeometry,SpotLight:T.SpotLight,mergeGeometries}

function place(parent,obj,p=[0,0,0],rot){
 obj.position.copy(vec(p))
 if(rot?.isQuaternion)obj.quaternion.copy(rot)
 else if(rot)obj.rotation.set(...rot)
 parent.add(obj)
 return obj
}
const group=(parent,p,r)=>place(parent,new T.Group(),p,r)
function mesh(parent,geometry,material,p,r,batched=false){
 if(!batched&&material.userData.deck!=null&&geometry.attributes.uv)finish(geometry,material.userData.deck)
 const part=place(parent,new T.Mesh(geometry,material),p,r)
 part.castShadow=part.receiveShadow=!!material.isMeshStandardMaterial&&!material.transparent
 return part
}
function box(parent,m,p,d,r,b=0){
 return mesh(parent,b?new RoundedBoxGeometry(...d,1,b):new T.BoxGeometry(...d),m,p,r)
}
function rod(parent,m,a,b,r,top=r,n=12){
 const d=vec(b).clone().sub(vec(a))
 const g=new T.CylinderGeometry(top,r,d.length(),n)
 return mesh(parent,g,m,vec(a).clone().lerp(vec(b),.5),new T.Quaternion().setFromUnitVectors(up,d.normalize()))
}
const hoop=(parent,m,p,r,t,rot,arc=tau,n=48)=>mesh(parent,new T.TorusGeometry(r,t,8,n,arc),m,p,rot)
const ball=(parent,m,p,r,scale)=>{const o=mesh(parent,new T.SphereGeometry(r,28,18),m,p);if(scale)o.scale.set(...scale);return o}
const wire=(parent,m,points,r)=>mesh(parent,new T.TubeGeometry(new T.CatmullRomCurve3(points.map(vec)),24,r,6,false),m)
// Batch only direct children. Hinges, rotors and other moving groups keep
// their own pivots. The parts submitted here are generated, never borrowed.
function batch(parent){
 const bins=new Map()
 for(const o of parent.children){
    if(!o.isMesh||o.isInstancedMesh||o.name||o.children.length||!o.material.isMaterial)continue
    if(!bins.has(o.material))bins.set(o.material,[])
    bins.get(o.material).push(o)
 }
 for(const [material,parts] of bins){
    if(parts.length<2)continue
    const indexed=parts.every(o=>o.geometry.index)
    const geo=parts.map(o=>{
       o.updateMatrix()
       const g=o.geometry
       return (indexed||!g.index?g:g.toNonIndexed()).applyMatrix4(o.matrix)
    })
    const merged=mergeGeometries(geo)
    for(const o of parts){o.removeFromParent();o.geometry.dispose()}
    mesh(parent,merged,material,[0,0,0],null,true)
 }
 return parent
}

// Reflect the actual scene above the oblique waterline. The main view
// owns shadows. Exclude the sampling surface from its own render target.
function planar(g,water,waterline,uniforms){
 const {camera,scene,renderer}=g
 const mirror=camera.clone(),clip=new g.Vector4(),opposite=new g.Vector4(),plane=new g.Plane()
 const target=new g.V(),size=new g.Vector2(),up=new g.V(0,1,0)
 let rt
 return function reflect(){
    uniforms.live.value=0
    if(!renderer||g.quality.modest||camera.position.y>85||camera.getWorldDirection(target).y>.5)return
    renderer.getDrawingBufferSize(size)
    const k=Math.min(.46,(g.quality.mobile?394:868)/Math.max(size.x,size.y))
    const w=Math.max(2,Math.floor(size.x*k)),h=Math.max(2,Math.floor(size.y*k))
    if(!rt)rt=g.own(new g.WebGLRenderTarget(w,h))
    if(Math.abs(rt.width/rt.height-camera.aspect)>.035)rt.setSize(w,h)
    mirror.copy(camera,false)
    mirror.position.y=2*waterline-camera.position.y
    mirror.up.set(0,1,0).applyQuaternion(camera.quaternion).reflect(up)
    mirror.lookAt(target.reflect(up).add(mirror.position))
    mirror.updateMatrixWorld()
    const proj=mirror.projectionMatrix,e=proj.elements
    plane.set(up,-waterline+.067).applyMatrix4(mirror.matrixWorldInverse)
    clip.set(plane.normal.x,plane.normal.y,plane.normal.z,plane.constant)
    opposite.set(Math.sign(clip.x),Math.sign(clip.y),1,1).applyMatrix4(mirror.projectionMatrixInverse)
    clip.multiplyScalar(2/Math.max(.0001,clip.dot(opposite)))
    e[2]=clip.x;e[6]=clip.y;e[10]=clip.z+1;e[14]=clip.w
    uniforms.vp.value.multiplyMatrices(proj,mirror.matrixWorldInverse)
    const old=renderer.getRenderTarget(),auto=renderer.shadowMap.autoUpdate
    try{
       water.visible=false;renderer.shadowMap.autoUpdate=false;renderer.setRenderTarget(rt)
       renderer.render(scene,mirror)
    }finally{
       renderer.setRenderTarget(old);renderer.shadowMap.autoUpdate=auto;water.visible=true
    }
    uniforms.reflected.value=rt.texture;uniforms.live.value=1
 }
}

export function civilKit({renderer,environment,ship,glass,pilot,camera}){
 const scene=new T.Scene(),cache=new Set(),cleanup=[]
 const own=item=>{cache.add(item);return item}
 const release=fn=>cleanup.push(fn)
 const noise=own(texture())
 const sun=new T.DirectionalLight(0xffe6bf,3.95)
 scene.add(sun,sun.target,new T.HemisphereLight(0xc7dcff,0x405777,.57))
 scene.environment=environment;scene.environmentIntensity=.52
 const rim=new T.DirectionalLight(0x94cfff,1.65);rim.position.set(4,-1,-8);scene.add(rim)
 sun.castShadow=true;sun.shadow.mapSize.setScalar(quality.shadow)
 Object.assign(sun.shadow.camera,{left:-9,right:9,top:9,bottom:-9,near:.1,far:105})
 sun.shadow.camera.updateProjectionMatrix();sun.shadow.normalBias=.008;sun.shadow.bias=-.00016
 const direction=new V(-.77,.56,.29).normalize()
 function light(point=[0,0,0],dir=direction,radius=9){
    const shadow=sun.shadow
    if(shadow.camera.right!==radius){
       Object.assign(shadow.camera,{left:-radius,right:radius,top:radius,bottom:-radius,far:Math.max(105,radius*5)})
       shadow.camera.updateProjectionMatrix()
       shadow.normalBias=radius*.00087
    }
    direction.copy(vec(dir)).normalize();sun.target.position.copy(vec(point))
    sun.position.copy(sun.target.position).addScaledVector(direction,Math.max(47,2.6*radius))
 }
 light()
 const sky=starDome(noise,false)
 // Rescale the astronomical skydome to a local depth range.
 sky.scale.setScalar(12900/sky.children[0].geometry.parameters.radius)
 scene.add(sky)
 function paint(w,h,draw){
    if(typeof document==='undefined')return null
    const canvas=document.createElement('canvas')
    canvas.width=w;canvas.height=h;draw(canvas.getContext('2d'),w,h)
    const map=own(new T.CanvasTexture(canvas))
    map.colorSpace=T.SRGBColorSpace;map.anisotropy=quality.anisotropy
    return map
 }
 const mat=surfaces(paint,own)
 function mark(obj,text,p,w,h,rot,ink='#24343d',base='#e6e7de'){
    const map=paint(512,128,c=>{
       c.fillStyle=base;c.fillRect(0,0,512,128)
       c.fillStyle=ink;c.fillRect(13,18,11,92);c.fillRect(29,18,4,92)
       c.font='bold 79px monospace';c.textBaseline='middle';c.fillText(text,52,70,436)
    })
    return mesh(obj,new T.PlaneGeometry(w,h),mat.alloy(0xffffff,.21,.49,{map}),p,rot)
 }
 // Read the pilot's rest mesh into a separate, head-centred buffer. Never
 // change the bind pose or take ownership of the hangar's skin/material.
 function commander(){
    let head
    pilot?.traverse(o=>{
       if(o.isMesh&&o.material?.name==='Skin / commander'&&!head)head=o.geometry.clone()
    })
    if(!head)return null
    head.computeBoundingBox()
    const origin=head.boundingBox.getCenter(new V())
    return head.translate(-origin.x,-origin.y,-origin.z)
 }
 function glint(parent,p,color,size){
    const o=mesh(parent,new T.PlaneGeometry(1,1),new T.ShaderMaterial({
       depthWrite:false,transparent:true,blending:T.AdditiveBlending,
       uniforms:{tint:{value:new T.Color(color)},size:{value:size},power:{value:1}},
       vertexShader:`varying vec2 v;uniform float size;
       void main(){v=uv*2.-1.;vec4 c=modelViewMatrix*vec4(0.,0.,0.,1.);c.xy+=position.xy*size;gl_Position=projectionMatrix*c;}`,
       fragmentShader:`varying vec2 v;uniform vec3 tint;uniform float power;
       void main(){float r=length(v);float a=exp(-8.*r)+.42*exp(-r*3.-abs(v.y)*41.)+exp(-60.*r*r);
       gl_FragColor=vec4(tint,power*a*(1.-smoothstep(.73,1.,r)));}`
    }),p)
    o.frustumCulled=false;o.renderOrder=5
    return o.material.uniforms
 }
 function earth(r,centre,tilt=.34){
    const world={...solWorlds[2],tilt,r,centre:vec(centre),star:{clock:0}}
    const obj=planet(world,noise,true)
    scene.add(obj)
    return {obj,world,update(t,dir=direction){
       world.star.clock=t;obj.userData.sync(t,vec(dir).clone().normalize())
    }}
 }
 // Share the original hull and cockpit GPU buffers. The flight scene,
 // pilot rig, landing gear and exhaust clocks remain exactly as we left them.
 function kite(parent=scene){
    const root=group(parent),model=group(root,[0,0,0],[0,Math.PI,0])
    let canopy
    function copy(obj,into){
       if(obj===pilot||obj.material?.isShaderMaterial||obj.isLight||obj.isSprite||obj.isPoints||obj.isSkinnedMesh||!obj.visible&&obj!==glass)return
       const item=obj.isMesh?new T.Mesh(obj.geometry,obj.material):new T.Group()
       if(obj===glass)canopy=item
       item.userData.borrowed=true;item.name=obj.name
       item.position.copy(obj.position);item.quaternion.copy(obj.quaternion);item.scale.copy(obj.scale)
       item.castShadow=obj.castShadow;item.receiveShadow=obj.receiveShadow
       item.renderOrder=obj.renderOrder;into.add(item)
       for(const child of obj.children)copy(child,item)
    }
    if(ship)copy(ship,model)
    const lamp=place(root,new T.PointLight(0xfff0cf,.23,2),[0,1.21,-1.52])
    const glow=[-2.53,0,2.53].map(x=>glint(root,[x,x?-.046:-.086,x?5.93:5.84],0x319dff,x?3.93:2.96))
    let exhaust
    return {root,power(v,t){
       for(const f of glow)f.power.value=v
       if(ship&&t!=null){
          exhaust??=drives(model)
          exhaust(t,clamp(v*.52,0,1.31))
       }
    },cabin(on){
       if(canopy)canopy.visible=!on
       lamp.intensity=on?.22:0
    }}
 }
 const far=new V(0,300,0),beach=solWorlds[2]
 // A separate time sample prevents sunset, precipitation and animation
 // overrides from changing the player's parked/walking state on return.
 function terrain(w=beach){
    const level=landscape(w)
    release(level.dispose)
    const layer=group(level.scene)
    release(()=>{layer.removeFromParent();collect(layer)})
    return {...level,layer,ground:(x,z)=>sampleHeight(w,x,z),
       draw(t,dt,focus=camera.position,rate=1){
          level.tick(t,dt,camera,vec(focus),0,false,far,null,rate)
          level.shore?.capture(renderer,camera)
          return level.scene
       }}
 }
 function view(pos,target,fov=48,roll=0){
    camera.position.copy(vec(pos));camera.up.set(0,1,0);camera.lookAt(vec(target))
    camera.rotateZ(roll);camera.fov=clamp(fov,1.2,113)
    camera.updateProjectionMatrix()
    sky.position.copy(camera.position)
    return scene
 }
 function orbit(center,yaw,pitch,r,fov=48,roll=0){
    const target=vec(center),offset=new V().setFromSphericalCoords(r,Math.PI*.5-pitch,yaw)
    return view(offset.add(target),target,fov,roll)
 }
 function collect(root){
    root.traverse(o=>{
       if(o.userData.borrowed)return
       if(o.geometry)own(o.geometry)
       if(o.material)for(const m of [].concat(o.material))own(m)
       if(o.isInstancedMesh)own(o)
       if(o.shadow)own(o.shadow)
    })
 }
 function dispose(){
    for(const fn of cleanup.reverse())fn()
    collect(scene)
    for(const o of cache)o.dispose()
    cleanup.length=0;cache.clear()
 }
 return {...api,renderer,planar,...fabrication({mesh,group,box,rod,hoop,paint,batch,mat}),scene,sky,own,release,noise,mat,paint,glint,mark,group,mesh,place,box,hoop,rod,ball,wire,
    batch,light,sun,rim,direction,kite,commander,earth,terrain,view,orbit,camera,dispose}
}
