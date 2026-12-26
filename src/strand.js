import * as T from 'three'
import {lattice,scatter} from './landforms.js'
import {seeded} from './dynamics.js'
import {fractal} from './relief.js'
import {islandFloor,islandShore} from './island.js'
import {quality} from './quality.js'
import {fishScales} from './fish-scales.js'
const {cos,sin,abs,hypot,PI}=Math,{smoothstep:s}=T.MathUtils

// Ribbed shell valves. Group them in small drifts, just above the swash line.
function shells(scene,rnd){
 const shell=lattice(26,6,(u,v,i)=>{
    const a=(u-.5)*2.24,r=v*(.96+.04*sin(12.*PI*u))
    const rib=i%2?.94:1.05
    const tint=new T.Color(0xfbf5df).lerp(new T.Color(0xc58255),.47*(1-v)+.19*sin(41*v))
    return [sin(a)*r,Math.sin(.07+r*3.05)*(.23+.1*cos(2*a))*rib+.17*(1-r),cos(a)*r-.38,tint.multiplyScalar(rib)]
 },true,false)
 const list=[]
 for(let i=0;i<420;i++){
    const x=rnd()*80-40,z=-13-31*rnd()
    const r=islandShore(x,z)
    if(r<42||r>62)continue
    for(let j=0;j<1+4*rnd();j++){
       const a=x+rnd()-.5,b=z+rnd()-.5,w=.023+.048*rnd()**2
       const shade=new T.Color(0xfff9ed).lerp(new T.Color(0xe4936c),rnd()**2)
       list.push([a,islandFloor(a,b)-.002,b,w,.86*w,w,rnd()*.59-.27,rnd()*6.28,rnd()*.26-.12,shade])
    }
 }
 const mat=new T.MeshStandardMaterial({vertexColors:true,side:T.DoubleSide,roughness:.41})
 scatter(scene,shell,mat,list,'Tidal shells',false)
}

// Separate ridgelines beyond the reef; leave the view down the channel open.
function headlands(scene){
 const mat=new T.MeshStandardMaterial({vertexColors:true,roughness:1})
 for(const [x,z,span,depth,height,angle] of [[-222,-158,82,46,22,.42],[-270,-142,143,71,38,.26],[184,-169,51,32,11,-.31],[305,38,198,54,28,-1.27]]){
    const g=lattice(97,18,(u,v)=>{
       const a=u*PI*2,b=(1-v),dx=b*cos(a),dz=b*sin(a)
       const face=fractal(dx*4.6+x,dz*3.3)
       const wall=fractal(dx*14,dz*14+z)
       const c=new T.Color(0x264b48).lerp(new T.Color(0x6b8332),.87*wall)
       const h=height*(.49+face*.91+.19*wall)*(.61+.25*cos(dx*8.+.26*x)+.2*sin(dz*6.1))
       const rim=1+.15*sin(6*a)+.12*cos(11*a)+.09*wall
       const y=h*(1-b**2.6)-2.4
       c.lerp(new T.Color(0x635e50),1-s(y+wall*3.,.3,4.6))
       return [span*dx*rim,y,depth*dz*rim,c]
    },true)
    const mesh=new T.Mesh(g,mat)
    mesh.name='Offshore headland';mesh.position.set(x,0,z);mesh.rotation.y=angle;scene.add(mesh)
 }
}

// The gust travels inland, with short flutter above the slower bending motion.
// Attach to the instanced crowns only. Trunks and plants' roots stay anchored.
export function breeze(scene,seconds,gale=false){
 const done=new Set()
 scene.traverse(o=>{
   if(!o.isInstancedMesh||!/^(Pinnate canopy|Sea almond|Pandanus|Dune grasses|Meadow tufts|Coastal bromeliads)/.test(o.name)||done.has(o.material))return
   const m=o.material,palm=o.name==='Pinnate canopy'
   done.add(m)
   m.customProgramCacheKey=()=>(palm?'coast-palm':'coast-leaves')+(gale?'-windward':'')
   m.onBeforeCompile=shader=>{
      shader.uniforms.windSeconds=seconds
      shader.vertexShader='uniform float windSeconds;\n'+shader.vertexShader.replace('#include <project_vertex>',`
        vec4 mvPosition=instanceMatrix*vec4(transformed,1.);
        float phase=.47*mvPosition.x+.61*mvPosition.z-${gale?'3.11':'1.94'}*windSeconds;
        float gust=.54+.29*sin(phase)+.17*sin(1.71*phase+mvPosition.y*1.19);
        float flutter=sin(3.87*windSeconds+3.67*mvPosition.z+mvPosition.x*.64);
        float reach=${palm?'smoothstep(.82,3.13,length(position.xz))*.235':'smoothstep(.0,.62,position.y+.05)*.105'};
        mvPosition.xyz+=vec3(.78*gust,.42*flutter-.19*gust,1.13*gust+.29*flutter)*reach*${gale?'1.78':'1.'};
        mvPosition=modelViewMatrix*mvPosition;
        gl_Position=projectionMatrix*mvPosition;
      `)
   }
 })
}

// In the clear channel the shoal scatters away from boots and lift fans.
// The bed camera also draws the fish, so refraction moves the whole silhouette.
function shoals(scene,u,rnd){
 if(quality.modest)return ()=>{}
 const n=quality.mobile?18:36
 const uv=[]
 const fish=lattice(12,22,(u,v)=>{
    const a=u*PI*2,w=Math.pow(sin(v*PI),.65)*(.73+.39*v)*(.21+.79*s(v,.08,.42))
    const tint=new T.Color(0x3e8786).lerp(new T.Color(0xd4e8dd),s(-sin(a),-.19,.67))
    const y=sin(a),tail=1-s(v,.02,.194)
    tint.multiplyScalar(1-.52*(1-s(abs(v-.32),.036,.081)))
    if(hypot((v-.865)*6.8,y-.009)<.137)tint.setHex(0x11212a)
    uv.push(1.46*v,.5+.45*y)
    return [cos(a)*w*.107,y*(.168*w+.187*tail),v-.5+.082*tail*(1-abs(y)),tint]
 })
 fish.setAttribute('uv',new T.Float32BufferAttribute(uv,2))
 const mat=new T.MeshStandardMaterial({vertexColors:true,side:T.DoubleSide,roughness:.29,metalness:.22})
 if(globalThis.document){
    const map=mat.map=new T.CanvasTexture(fishScales(quality.mobile?128:256))
    map.colorSpace=T.SRGBColorSpace;map.wrapS=map.wrapT=T.RepeatWrapping
    mat.addEventListener('dispose',()=>map.dispose())
 }
 mat.onBeforeCompile=shader=>{
    shader.uniforms.shoalTime=u.seconds
    shader.vertexShader='uniform float shoalTime;\n'+shader.vertexShader.replace('#include <begin_vertex>',`
       #include <begin_vertex>
       float wave=shoalTime*12.8+instanceMatrix[3].x+position.z*6.3;
       transformed.x+=.139*(1.-smoothstep(-.49,.03,position.z))*sin(wave);
    `)
 }
 const mesh=new T.InstancedMesh(fish,mat,n)
 mesh.name='Lagoon shoals';mesh.frustumCulled=false;scene.add(mesh)
 const obj=new T.Object3D(),coords=Array.from({length:n},()=>[rnd()*4-2,rnd()*3-1.5,.137+rnd()*.174,rnd()*6.28,0,0])
 return (t,dt,focus)=>{
   mesh.visible=focus.y<11&&focus.z<6
   if(!mesh.visible)return
   const jet=u.jet.value
   for(let i=0;i<n;i++){
      const group=i%3,p=coords[i],k=t*(.246+group*.043)+group*2+.072*p[3]
      const x=-6+group*4+p[0]+5.1*sin(k),z=-39-4*group+p[1]-2.5*cos(k)+.42*sin(t+p[3])
      const dx=x-focus.x,dz=z-focus.z,dist=Math.max(.03,hypot(dx,dz))
      const flee=(1-s(dist,.7,4.1))*(jet.z>.02?6.9:3.42)
      const blend=1-Math.exp(-dt*(flee>1?4.5:1.12))
      const vx=dx*flee/dist-p[4],vz=dz*flee/dist-p[5]
      p[4]+=vx*blend;p[5]+=vz*blend
      const a=x+p[4],b=z+p[5]
      const y=islandFloor(a,b)+.124+.045*sin(t*2+p[3])
      obj.position.set(a,y,b)
      obj.rotation.y=Math.atan2(1.36*cos(k)+3*vx,.84*sin(k)+3*vz)+.12*sin((10+flee)*t+p[3])
      obj.scale.setScalar(p[2]*s(-y,.481,.61))
      obj.updateMatrix();mesh.setMatrixAt(i,obj.matrix)
   }
   mesh.instanceMatrix.needsUpdate=true
 }
}

export function strand(scene,u){
 const rnd=seeded(8361)
 shells(scene,rnd)
 headlands(scene)
 breeze(scene,u.seconds)
 return shoals(scene,u,rnd)
}
