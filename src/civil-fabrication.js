import * as T from 'three'

const forward=new T.Vector3(0,0,1)
const point=p=>p.isVector3?p:new T.Vector3(...p)
const tau=2*Math.PI

// Sections are [station, half beam, half height, rise, lateral offset].
// A hard chine, sloped shoulders and an unbroken waterline replace the
// stairs left by scaling a succession of boxes. UVs follow the keel.
function frameGeometry(rows,repeat){
 const pos=[],uv=[],idx=[],a=rows[0][0],b=rows.at(-1)[0]
 const loops=rows.map(([z,w,h,y=0,x=0])=>[
    [-.73,-1],[.73,-1],[1,-.44],[1,.26],[.59,1],[-.59,1],[-1,.26],[-1,-.44]
 ].map(([u,v])=>[x+u*w,y+v*h,z]))
 for(let i=1;i<loops.length;i++)for(let j=0;j<8;j++){
    const p=loops[i-1],q=loops[i],k=(j+1)%8,l=pos.length/3
    const u=repeat*(p[j][2]-a)/(b-a),v=repeat*(q[j][2]-a)/(b-a)
    const h=repeat===1?1:Math.max(.088,repeat*point(p[j]).distanceTo(point(p[k]))/(b-a))
    pos.push(...p[j],...p[k],...q[k],...q[j])
    uv.push(u,h,u,0,v,0,v,h)
    idx.push(l,l+1,l+2,l,l+2,l+3)
 }
 for(const i of [0,loops.length-1]){
    const l=pos.length/3,[,w,h,y=0,x=0]=rows[i]
    for(const p of loops[i]){
       pos.push(...p);uv.push(.5+(p[0]-x)/w*.496,.5+(p[1]-y)/h*.496)
    }
    for(let j=1;j<7;j++)idx.push(l,l+j+(i?0:1),l+j+(i?1:0))
 }
 const geom=new T.BufferGeometry()
 geom.setAttribute('position',new T.Float32BufferAttribute(pos,3))
 geom.setAttribute('uv',new T.Float32BufferAttribute(uv,2))
 geom.setIndex(idx);geom.computeVertexNormals()
 return geom
}
export function fabrication({mesh,group,box,rod,hoop,paint,batch,mat:m}){
 function loft(parent,mat,profile,at,rotation,repeat=1){
    return mesh(parent,frameGeometry(profile,repeat),mat,at,rotation)
 }
 function beam(parent,material,from,to,w,h=w){
    const a=point(from),b=point(to),d=b.clone().sub(a),length=d.length()
    return box(parent,material,a.clone().lerp(b,.5),[w,h,length],new T.Quaternion().setFromUnitVectors(forward,d.normalize()))
 }
 // Flatten fixed subassemblies in their parent's coordinate system before
 // batching. Articulated joints, lights and reused meshes stay separate.
 function pack(root){
    const collected=[]
    function flatten(node,matrix){
       for(const part of node.children){
          part.updateMatrix()
          const local=matrix.clone().multiply(part.matrix)
          if(part.isGroup)flatten(part,local)
          else collected.push([part,local])
       }
    }
    flatten(root,new T.Matrix4())
    root.clear()
    for(const [part,matrix] of collected){
       matrix.decompose(part.position,part.quaternion,part.scale)
       root.add(part)
    }
    return batch(root)
 }
 // Repeated machinery shares its geometry, including its trim UVs.
 function stamp(parent,template,locations,shadows=false){
    pack(template)
    const out=group(parent),pose=new T.Object3D(),matrix=new T.Matrix4()
    for(const part of template.children){
       part.updateMatrix()
       const set=new T.InstancedMesh(part.geometry,part.material,locations.length)
       set.castShadow=shadows&&part.castShadow;set.receiveShadow=part.receiveShadow
       for(const [i,[x,y,z,rx=0,ry=0,rz=0,k=1]] of locations.entries()){
          pose.position.set(x,y,z);pose.rotation.set(rx,ry,rz,'YXZ');pose.scale.setScalar(k)
          pose.updateMatrix()
          set.setMatrixAt(i,matrix.multiplyMatrices(pose.matrix,part.matrix))
       }
       out.add(set)
    }
    return out
 }
 // Radial section around the local +Z axis, including recessed inner faces.
 function turned(parent,mat,profile,at,segments=32){
    return mesh(parent,new T.LatheGeometry(profile.map(([r,z])=>new T.Vector2(r,z)),segments),mat,at,[Math.PI/2,0,0])
 }
 function dish(parent,at,r,rot){
    const o=group(parent,at,rot)
    o.scale.setScalar(r)
    turned(o,m.steel,[[.001,0],[.36,.034],[.72,.13],[1,.25],[1,.292],[.718,.168],[.34,.071],[.001,.043]],undefined,40)
    hoop(o,m.white,[0,0,.275],1,.025)
    for(let i=0;i<12;i++){
       const a=i*tau/12,x=Math.sin(a),y=Math.cos(a)
       rod(o,m.dark,[0,0,-.033],[x*.98,y*.98,.21],.021,.017,6)
       if(i%4===0)rod(o,m.dark,[x*.92,y*.92,.249],[0,0,.74],.019,.012,6)
    }
    rod(o,m.dark,[0,0,-.38],[0,0,.05],.16,.205)
    rod(o,m.gold,[0,0,.659],[0,0,.854],.123,.089)
    return o
 }
 const screens=new Map()
 function consolePanel(parent,at,w,h,rot,key){
    const body=group(parent,at,rot)
    box(body,m.black,[0,0,0],[1.087*w,1.18*h,.12*h],null,.048*h)
    if(!screens.has(key)){
       const map=paint(512,256,c=>{
          c.fillStyle='#061620';c.fillRect(0,0,512,256)
          c.lineWidth=1;c.strokeStyle='#34505a'
          for(let i=0;i<31;i++){c.beginPath();c.moveTo(i*17,36);c.lineTo(i*17,226);c.stroke()}
          for(let i=0;i<13;i++){c.beginPath();c.moveTo(0,i*16+36);c.lineTo(512,i*16+36);c.stroke()}
          c.fillStyle='#b8dadc';c.font='bold 19px monospace';c.fillText(key,15,25)
          c.fillStyle='#6fb4bc';c.fillRect(15,34,480,2)
          c.fillStyle='#e6a054';c.fillRect(406,9,86,14)
          for(let j=0;j<4;j++){
             c.strokeStyle=j===2?'#cd9251':'#69bbc4';c.lineWidth=2
             c.beginPath();c.ellipse(109,131,22+j*19,14+j*18,-.52,0,tau);c.stroke()
          }
          c.beginPath();c.arc(142,81,6,0,tau);c.fill()
          for(let i=0;i<39;i++){
             const p=.5+.23*Math.sin(.61*i)+.23*Math.sin(.19*i+key.length*.7)
             c.fillStyle=i===18?'#ffbd70':'#89dce3';c.fillRect(221+i*7,136-71*p,4,71*p)
             c.fillStyle='#9accd4';c.fillRect(221+i*7,161+Math.sin(.31*i)*9,5,3)
          }
          c.font='15px monospace';c.fillText('THR  08   /   BUS  04    •    ECLIPTIC   + 062.07',13,244)
          for(let j=0;j<7;j++){c.fillStyle=j%3?'#d4d89e':'#52ccef';c.fillRect(222+39*j,198,32,11)}
       })
       screens.set(key,m.flat(0xe4f5ff,{map}))
    }
    mesh(body,new T.PlaneGeometry(w,h),screens.get(key),[0,0,.063*h])
    for(let i=0;i<4;i++)box(body,i===2?m.warm:m.dark,[w*(.23+.066*i),-.541*h,.065*h],[w*.048,h*.034,.025*h])
    return body
 }
 return {loft,beam,pack,stamp,turned,dish,consolePanel}
}
