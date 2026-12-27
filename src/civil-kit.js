import * as T from 'three'
import {RoundedBoxGeometry} from 'three/addons/geometries/RoundedBoxGeometry.js'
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
 Color:T.Color,Matrix:T.Matrix4,Quat:T.Quaternion,Group:T.Group,Mesh:T.Mesh,
 MeshBasicMaterial:T.MeshBasicMaterial,MeshStandardMaterial:T.MeshStandardMaterial,
 ShaderMaterial:T.ShaderMaterial,BufferGeometry:T.BufferGeometry,Attribute:T.Float32BufferAttribute,
 Vector2:T.Vector2,PointLight:T.PointLight,Points:T.Points,LineSegments:T.LineSegments,
 DoubleSide:T.DoubleSide,BackSide:T.BackSide,AdditiveBlending:T.AdditiveBlending,
 InstancedMesh:T.InstancedMesh,Object3D:T.Object3D,SphereGeometry:T.SphereGeometry,
 TorusGeometry:T.TorusGeometry,CylinderGeometry:T.CylinderGeometry,PlaneGeometry:T.PlaneGeometry,
 BoxGeometry:T.BoxGeometry,Shape:T.Shape,ExtrudeGeometry:T.ExtrudeGeometry,
 TubeGeometry:T.TubeGeometry,Curve:T.CatmullRomCurve3,LatheGeometry:T.LatheGeometry,
 RingGeometry:T.RingGeometry,mergeGeometries}

// Compact, generated albedo maps. A separate height sample breaks up the
// specular response of folded multi-layer insulation and brushed aluminium.
function surfaces(paint,own){
 const rng=seeded(2189)
 const plates=paint(512,512,(c,w,h)=>{
    c.fillStyle='#a1aea9';c.fillRect(0,0,w,h)
    for(let y=0;y<4;y++)for(let x=0;x<4;x++){
       const i=x*128,j=y*128
       c.fillStyle='hsl(209 12% '+(87+11*rng())+'%)';c.fillRect(i+1,j+1,126,126)
       c.fillStyle='#73868d'
       for(const ax of [6,121])for(const ay of [6,121])c.fillRect(i+ax,j+ay,2,2)
    }
    for(let n=0;n<1400;n++){
       c.fillStyle='rgba(19,28,29,'+(.025+rng()*.055)+')'
       c.fillRect(512*rng(),512*rng(),rng()*205,1)
    }
 })
 const cells=paint(768,512,c=>{
    c.fillStyle='#7d8c9e';c.fillRect(0,0,768,512)
    for(let i=0;i<12;i++)for(let j=0;j<8;j++){
       const x=i*64,y=j*64
       c.fillStyle='hsl('+(211+rng()*21)+' 62% '+(15+rng()*14)+'%)'
       c.beginPath();c.roundRect(x+1,y+1,62,62,6);c.fill()
       c.fillStyle='#87ccff3b';for(let a=4;a<63;a+=4)c.fillRect(x+a,y+3,1,58)
       c.fillStyle='#a9bdd3aa';for(const a of [17,47])c.fillRect(x+1,y+a,62,1)
       if(i%3===0){c.fillStyle='#d8be94';c.fillRect(x,y,2,64)}
    }
 })
 const foil=paint(384,384,c=>{
    c.fillStyle='#b4ac98';c.fillRect(0,0,384,384)
    for(let n=0;n<1000;n++){
       const x=rng()*384,y=rng()*384,r=rng()*59
       const g=c.createLinearGradient(x,y,x+8,y+13)
       g.addColorStop(0,'#66574160');g.addColorStop(.51,'#fffff880');g.addColorStop(1,'#9d928540')
       c.fillStyle=g;c.beginPath();c.moveTo(x,y);c.lineTo(x+r,y-27*rng());c.lineTo(x-r,y+38*rng());c.fill()
    }
 })
 const alloy=(color,metalness=.63,roughness=.39,props={})=>own(new T.MeshStandardMaterial({color,metalness,roughness,...props}))
 const flat=(color,opt={})=>own(new T.MeshBasicMaterial({color,toneMapped:false,...opt}))
 const coat={map:plates,bumpMap:plates,bumpScale:.013}
 return {alloy,flat,plates,cells,foil,
   white:alloy(0xf5f4ed,.34,.46,coat),steel:alloy(0x9caebf,.76,.32,coat),
   dark:alloy(0x253341,.58,.49,coat),orange:alloy(0xff6021,.31,.39,coat),
   blue:alloy(0xb2cfff,.48,.23,{map:cells,side:T.DoubleSide}),
   gold:alloy(0xffbd62,.72,.39,{map:foil,bumpMap:foil,bumpScale:.031}),
   black:alloy(0x0d1421,.21,.6),lens:alloy(0x1b4171,.58,.12,{envMapIntensity:2.9}),
   mint:flat(0x85fffa),warm:flat(0xffbd67),ice:flat(0xeefbff)}
}
function place(parent,obj,p=[0,0,0],rot){
 obj.position.copy(vec(p))
 if(rot?.isQuaternion)obj.quaternion.copy(rot)
 else if(rot)obj.rotation.set(...rot)
 parent.add(obj)
 return obj
}
const group=(parent,p,r)=>place(parent,new T.Group(),p,r)
function mesh(parent,geometry,material,p,r){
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
    mesh(parent,merged,material)
 }
 return parent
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
 function light(point=[0,0,0],dir=direction){
    direction.copy(vec(dir)).normalize();sun.target.position.copy(vec(point))
    sun.position.copy(sun.target.position).addScaledVector(direction,47)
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
       if(obj===pilot||obj.isLight||obj.isSprite||obj.isPoints||obj.isSkinnedMesh||!obj.visible&&obj!==glass)return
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
    const glow=[-2.53,0,2.53].map(x=>glint(root,[x,.28,x?5.42:5.56],0x319dff,x?3.2:2.5))
    return {root,power(v){for(const f of glow)f.power.value=v},cabin(on){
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
 return {...api,scene,sky,own,release,noise,mat,paint,glint,mark,group,mesh,place,box,hoop,rod,ball,wire,
    batch,light,sun,rim,direction,kite,earth,terrain,view,orbit,camera,dispose}
}
