import * as T from 'three'
import {mergeGeometries} from 'three/addons/utils/BufferGeometryUtils.js'
import {coats} from './earth-coats.js'

const {sin,cos,atan2,floor}=Math
const {lerp,euclideanModulo:wrap}=T.MathUtils

// Cross sections use a smooth cubic interpolation so the same profile
// works for a flipper, a neck and a limb. Avoid overshoot at narrow tips.
function section(rows,t){
 const p=t*(rows.length-1),j=Math.min(rows.length-2,floor(p)),u=p-j
 const a=rows[Math.max(0,j-1)],b=rows[j],c=rows[j+1],d=rows[Math.min(rows.length-1,j+2)]
 return b.map((v,k)=>{
    const x=v-a[k],y=c[k]-v,z=d[k]-c[k]
    const m=x*y>0?2*x*y/(x+y):0,n=y*z>0?2*y*z/(y+z):0
    return v+(y*(3-2*u)*u+(1-u)*(m*(1-u)-n*u))*u
 })
}

// Assemble the bind pose once. All parts with one finish share one skin.
// Each actor owns its bones, while the mesh data and textiles are shared.
function creature(g,name){
 const joints=[],index=new Map(),parts=new Map()
 let geometry
 function joint(id,parent,position){
    if(index.has(id)||parent&&!index.has(parent))throw Error('Invalid '+name+' joint '+id)
    index.set(id,joints.length)
    joints.push({id,parent,position:new T.Vector3(...position)})
 }
 joint('root',null,[0,0,0])
 function piece(geo,binding,kind,shade=0xffffff){
    const pos=geo.attributes.position,n=pos.count
    const joints=new Uint16Array(4*n),weights=new Float32Array(4*n)
    if(!geo.attributes.color){
       const tint=new T.Color(shade),colors=new Float32Array(3*n)
       for(let i=0;i<n;i++)tint.toArray(colors,i*3)
       geo.setAttribute('color',new T.BufferAttribute(colors,3))
    }
    if(!geo.attributes.uv)geo.setAttribute('uv',new T.BufferAttribute(new Float32Array(n*2),2))
    for(let i=0;i<n;i++){
       const b=typeof binding==='function'?binding(pos.getX(i),pos.getY(i),pos.getZ(i)):binding
       const [one,two,weight]=Array.isArray(b)?b:[b,b,0]
       if(!index.has(one)||!index.has(two))throw Error('Missing '+name+' skin binding '+one+' / '+two)
       joints[4*i]=index.get(one);joints[4*i+1]=index.get(two)
       weights[4*i]=1-weight;weights[4*i+1]=weight
    }
    geo.setAttribute('skinIndex',new T.BufferAttribute(joints,4))
    geo.setAttribute('skinWeight',new T.BufferAttribute(weights,4))
    if(!parts.has(kind))parts.set(kind,[])
    parts.get(kind).push(geo)
 }
 function surface(binding,kind,n,m,fn,reverse=true,seam=true){
    const geo=g.grid(n,m,fn,reverse)
    if(seam){
       // Keep the UV seam but weld its lighting normal.
       const normal=geo.attributes.normal,a=new T.Vector3(),b=new T.Vector3()
       for(let j=0;j<=m;j++){
          const i=(n+1)*j
          a.fromBufferAttribute(normal,i).add(b.fromBufferAttribute(normal,i+n)).normalize()
          for(const k of [i,i+n])normal.setXYZ(k,a.x,a.y,a.z)
       }
    }
    piece(geo,binding,kind)
 }
 function oval(binding,kind,x,y,z,w,h,d,c,yaw=0,pitch=0,roll=0){
    const n=Math.max(w,h,d)>.11?16:10
    const geo=new T.SphereGeometry(1,n,Math.ceil(.69*n))
    geo.scale(w,h,d).rotateZ(roll).rotateX(pitch).rotateY(yaw).translate(x,y,z)
    piece(geo,binding,kind,c)
 }
 function tube(binding,kind,points,r,c,closed=false){
    const line=new T.CatmullRomCurve3(points.map(p=>new T.Vector3(...p)),closed)
    piece(new T.TubeGeometry(line,Math.max(4,points.length*2),r,g.mobile?5:7,closed),binding,kind,c)
 }
 function spawn(size=1,tints={}){
    if(!geometry){
       geometry=Array.from(parts,([kind,pieces])=>[kind,mergeGeometries(pieces)])
       parts.clear()
    }
    const root=new T.Group(),bones=Object.create(null)
    root.name=name
    for(const {id,parent,position} of joints){
       const bone=bones[id]=new T.Bone()
       bone.name=name+' / '+id
       bone.position.copy(position)
       if(parent)bone.position.sub(joints[index.get(parent)].position)
       const holder=bones[parent]||root
       holder.add(bone)
    }
    root.updateMatrixWorld(true)
    const skeleton=new T.Skeleton(joints.map(j=>bones[j.id]))
    for(const [kind,geo] of geometry){
       const mesh=new T.SkinnedMesh(geo,g.animalMaterial(kind,tints[kind]))
       mesh.name=name+' / '+kind;mesh.frustumCulled=false
       mesh.castShadow=mesh.receiveShadow=true
       mesh.bind(skeleton,new T.Matrix4())
       root.add(mesh)
    }
    root.scale.setScalar(size)
    g.scene.add(root)
    g.cleanup(()=>skeleton.dispose())
    // The group stays out of static relief and shoreline captures. Live
    // directional shadows and reflections follow the skinned children.
    return {root,bones,size}
 }
 return {joint,surface,oval,tube,spawn}
}

// Index only triangles under the routes. Foot height is taken from the
// rendered triangle, not the mathematical dune or snow field between samples.
function footing(geo,rect,fallback){
 const [left,right,near,far]=rect
 const width=Math.ceil(right-left),depth=Math.ceil(far-near)
 const cells=new Array(width*depth),p=geo.attributes.position,ids=geo.index.array
 for(let i=0;i<ids.length;i+=3){
    const a=ids[i],b=ids[i+1],c=ids[i+2]
    const ax=p.getX(a),az=p.getZ(a),bx=p.getX(b),bz=p.getZ(b),cx=p.getX(c),cz=p.getZ(c)
    const x0=Math.max(0,floor(Math.min(ax,bx,cx)-left)),x1=Math.min(width-1,floor(Math.max(ax,bx,cx)-left))
    const z0=Math.max(0,floor(Math.min(az,bz,cz)-near)),z1=Math.min(depth-1,floor(Math.max(az,bz,cz)-near))
    if(x0>x1||z0>z1)continue
    const det=(bx-ax)*(cz-az)-(bz-az)*(cx-ax)
    if(Math.abs(det)<1e-10)continue
    const face={ax,az,ay:p.getY(a),u:(cz-az)/det,v:(ax-cx)/det,w:(az-bz)/det,t:(bx-ax)/det,
       by:p.getY(b)-p.getY(a),cy:p.getY(c)-p.getY(a)}
    for(let z=z0;z<=z1;z++)for(let x=x0;x<=x1;x++)(cells[z*width+x]??=[]).push(face)
 }
 return (x,z)=>{
    if(x>=left&&z>=near&&x<right&&z<far){
       const faces=cells[floor(z-near)*width+floor(x-left)]
       if(faces)for(const f of faces){
          const dx=x-f.ax,dz=z-f.az,b=dx*f.u+dz*f.v,c=dx*f.w+dz*f.t
          if(b>=-1e-5&&c>=-1e-5&&b+c<=1.00001)return f.ay+b*f.by+c*f.cy
       }
    }
    return fallback(x,z)
 }
}

// Arc-length paths keep stride length constant around bends. Sampling a
// planted foot in path distance holds it still while the body advances.
function trail(points,ground){
 const spline=new T.CatmullRomCurve3(points.map(([x,z])=>new T.Vector3(x,0,z)),true)
 spline.arcLengthDivisions=512
 const length=spline.getLength(),count=Math.max(128,Math.ceil(length*8))
 const line=spline.getSpacedPoints(count)
 const tangent=line.map((p,i)=>line[(i+1)%count].clone().sub(line[(i+count-1)%count]).normalize())
 function at(d,along=0,across=0){
    const u=wrap(d,length)*count/length,i=Math.min(count-1,floor(u)),k=u-i
    const a=line[i],b=line[i+1],p=tangent[i],q=tangent[i+1]
    const dx=lerp(p.x,q.x,k),dz=lerp(p.z,q.z,k)
    const x=lerp(a.x,b.x,k)+dx*along-dz*across,z=lerp(a.z,b.z,k)+dz*along+dx*across
    return {x,z,y:ground(x,z),yaw:atan2(-dz,dx)}
 }
 function foot(d,stride,offset,duty,lift,x,z){
    const phase=wrap(d/stride+offset,1),swing=Math.max(0,(phase-duty)/(1-duty))
    const start=d+(.5*duty-phase)*stride
    const pos=at(start+stride*swing*swing*(3-2*swing),x,z)
    pos.lift=lift*sin(Math.PI*swing)**2
    pos.swing=swing
    return pos
 }
 return {at,foot,length}
}

function local(origin,size,p){
 const dx=p.x-origin.x,dz=p.z-origin.z,c=cos(origin.yaw),s=sin(origin.yaw)
 return [(dx*c-dz*s)/size,(p.y-origin.y+p.lift)/size,(dx*s+dz*c)/size]
}

export function fauna(g,defer){
 Object.assign(g,{animalMaterial:coats(g,defer),creature:name=>creature(g,name),section,footing,trail,local})
}
