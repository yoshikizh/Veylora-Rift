import * as T from 'three'
import {GLTFLoader} from 'three/addons/loaders/GLTFLoader.js'
import {MeshoptDecoder} from 'meshoptimizer/meshopt_decoder.module.js'
import {readSiteModel} from './resources.js'

// The statue and the original ship use the same offline mesh decoder.
// Split the torch at the bowl and let weathered copper and gilding take
// the local sun and moving shadows independently.
async function liberty(g,x,y,z,height,heading){
 const bytes=await readSiteModel('liberty')
 const stream=new Blob([bytes]).stream().pipeThrough(new DecompressionStream('gzip'))
 const loader=new GLTFLoader().setMeshoptDecoder(MeshoptDecoder)
 const gltf=await loader.parseAsync(await new Response(stream).arrayBuffer(),'')
 const sculpt=gltf.scene.children[0]
 const geo=sculpt.geometry
 geo.computeVertexNormals()
 const p=geo.attributes.position,n=geo.attributes.normal,indices=geo.index.array
 const foil=[],skin=[],wear=new Float32Array(3*p.count)
 for(let i=0;i<p.count;i++){
    const az=.91+.17*n.getY(i)
    const glaze=.55*g.noise(p.getX(i)*.09,p.getY(i)*.13)+.45*g.noise(p.getZ(i)*.5,p.getY(i)*.4)
    new T.Color(0x417e73).lerp(new T.Color(0x95c4a2),glaze).multiplyScalar(az).toArray(wear,i*3)
 }
 for(let i=0;i<indices.length;i+=3){
    const [a,b,c]=[indices[i],indices[i+1],indices[i+2]]
    const hot=(p.getY(a)+p.getY(b)+p.getY(c))>3*167.6
    const out=hot?foil:skin
    out.push(a,b,c)
 }
 const scale=height/178.41
 for(const [idx,mat,tone] of [[skin,'copper',0xffffff],[foil,'gold',0xffc048]]){
    const model=new T.BufferGeometry()
    model.setAttribute('position',p);model.setAttribute('normal',n);model.setIndex(idx)
    if(idx===skin)model.setAttribute('color',new T.BufferAttribute(wear,3))
    g.stamp(model,x,y,z,scale,scale,scale,tone,mat,heading)
 }
 geo.dispose();sculpt.material.dispose()
}

export function details(g,defer){
 const {PI,TAU,cos,sin,loc,box,line,lathe,stamp,shape,grid,rnd,blend,tint,mobile,low}=g
 function panel(kind,x,y,z,w,h,yaw=0,rx=0,rz=0,repeat=1,rows=1,col=0xffffff){
    const geo=shape('panel/'+repeat+'/'+rows,()=>{
       const plane=new T.PlaneGeometry(),uv=plane.attributes.uv
       for(let i=0;i<uv.count;i++)uv.setXY(i,uv.getX(i)*repeat,uv.getY(i)*rows)
       plane.userData.metric=true
       return plane
    })
    stamp(geo,x,y,z,w,h,1,col,'art/'+kind,yaw,rx,rz)
 }
 function dressed(x,y,z,w,h,d,c,k='slab',yaw=0,rx=0,rz=0){
    const geo=shape('dressed',()=>new g.T.RoundedBoxGeometry(1,1,1,1,.048))
    stamp(geo,x,y,z,w,h,d,c,k,yaw,rx,rz)
 }
 function pipe(points,r,c,k='bronze',closed=false,smooth=2){
    const spline=new T.CatmullRomCurve3(points.map(p=>new T.Vector3(...p)),closed)
    const tube=new T.TubeGeometry(spline,Math.max(5,points.length*smooth),r,mobile?5:8,closed)
    stamp(tube,0,0,0,1,1,1,c,k)
 }
 // Tapered voussoirs with narrow recessed joints and a projecting keystone.
 function archStones(x,y,z,r,w,d,c,k='slab',n=15,point=0){
    const key='wedge/'+r+'/'+w+'/'+d+'/'+n+'/'+point
    for(let i=0;i<n;i++){
       const geom=shape(key+'/'+(point?i:0),()=>grid(3,8,(u,v,l,j)=>{
          const [a,b]=[[0,-1],[.94,-1],[1,-.81],[1,.73],[.95,1],[.07,1],[0,.74],[0,-.68],[0,-1]][j]
          const angle=PI*((point?i:0)+.009+.982*u)/n,q=r+w*a
          return [q*cos(angle),q*(sin(angle)+point*(1-Math.abs(cos(angle)))),b*d*.5]
       }))
       const keyStone=i===(n-1)/2
       stamp(geom,x,y,z,1,1,keyStone?1.28:1,tint(c,keyStone?1.19:.87+.2*rnd()),k,0,0,point?0:i*PI/n)
    }
 }
 function lamp(x,y,z,height=3.6,c=0x373e41,kind='lantern'){
    loc(x,y,z,0,()=>{
       lathe(0,0,0,[[.107,0],[.106,.038],[.067,.049],[.053,.218],[.028,.24],[.017,.712],[.047,.745],[.066,.757]],c,'bronze',10)
       for(let i=0;i<4;i++)loc(0,0,0,PI*.5*i,()=>{
          panel(kind,0,.835,.062,.125,.154)
          box(.061,.837,.06,.011,.168,.012,c,'bronze')
       })
       g.cyl(0,.929,0,.026,.122,.074,c,'bronze',4,PI/4)
       g.ball(0,.989,0,.021,.042,.021,0xe2ae61,'brass')
    },height)
 }
 function rubble(x,z,w,d,y,count,palette=[0x665649,0xd7c3af],finish='sandstone',size=.51,keep=()=>true){
    for(let i=0;i<count*(low?.32:mobile?.58:1);i++){
       const X=x+(rnd()-.5)*w,Z=z+(rnd()-.5)*d
       if(!keep(X,Z))continue
       const h=size*(.063+.974*rnd()**3)
       g.rock(X,y(X,Z)-h*.128,Z,h,h*(.31+.54*rnd()),h*(.5+.76*rnd()),blend(...palette,rnd()),finish,rnd()*TAU,h>.5?2:1)
    }
 }
 // Layered flowering shrubs, with a few clusters at different heights.
 function shrubs(x,z,w,d,ground,count,h=.94,blooms=0){
    for(let i=0;i<count*(low?.38:mobile?.71:1);i++){
       const X=x+w*(rnd()-.5),Z=z+d*(rnd()-.5),y=ground(X,Z),r=h*(.32+.77*rnd())
       g.crown(X,y+.42*r,Z,r,.675*r,r*.94,blend(0x304326,0x76853a,rnd()),TAU*rnd(),false)
       if(blooms&&!low)for(let j=0;j<4;j++){
          const a=TAU*rnd(),b=rnd()*.72*r
          g.crown(X+sin(a)*b,y+r*(.945+.09*rnd())-.37*b,Z+cos(a)*b,r*.14,r*.095,r*.12,tint(blooms,.89+.36*rnd()),a,false)
       }
    }
 }
 function railings(x,y,z,w,h=1.13,a=0,c=0x343d3e){
    loc(x,y,z,a,()=>{
       const n=Math.max(1,Math.round(w/1.56))
       for(let i=0;i<=n;i++){
          const X=w*(i/n-.5)
          g.cyl(X,h*.5,0,.041,.057,h,c,'steel',8)
          g.cyl(X,.086,0,.079,.101,.173,c,'steel',8)
       }
       for(const t of [.31,.61,1])line([-w*.5,t*h,0],[w*.5,t*h,0],t===1?.073:.024,c,t===1?'timber':'steel',8)
    })
 }
 function hull(x,y,z,yaw,len,width,paint,trim){
    loc(x,y,z,yaw,()=>{
       const key='craft/'+len+'/'+width
       const geom=shape(key,()=>grid(9,20,(a,b)=>{
          const t=2*b-1,flare=Math.sin(PI*b)**.43
          return [(a-.5)*width*flare,len*(.061*Math.abs(2*a-1)**3+.037*t**4-.021),t*len*.5]
       }))
       stamp(geom,0,0,0,1,1,1,paint,'timber')
       for(const sign of [-1,1]){
          const rail=Array.from({length:11},(_,k)=>[sign*.5*width*Math.max(0,sin(PI*k/10))**.43,len*(.04+.037*(k/5-1)**4),len*(k/10-.5)])
          pipe(rail,.043,trim,'lacquer')
       }
       for(let i=-2;i<=2;i++)box(0,len*.025,len*i*.128,width*(.93-.038*i*i),.062,len*.05,0x966438,'timberDeck')
    })
 }
 // Broken ridgelines in the far field. All skirts run down into the
 // valley floor so the full orbit remains closed on the back side.
 function skyline(radius,base,high,c,k='strata',x=0,z=0){
    const n=low?86:mobile?144:224
    for(let layer=0;layer<2;layer++){
       const R=radius*(1+.51*layer)
       g.patch(n,18,(u,v)=>{
          const a=u*TAU,dx=sin(a),dz=cos(a),q=Math.sin(v*PI)
          const mountain=g.fractal(dx*6+19*layer,dz*6+17),tooth=g.noise(dx*26+71*layer,dz*26)
          const along=g.fractal(dx*12-v,dz*11+v*7)
          const r=R*(.78+v*.61+.092*(along-.5))
          const y=base-high*.31+high*(.17+mountain*.91+.15*tooth+.48*layer+.23*(along-.5))*q**1.27
          return [x+r*dx,y,z+r*dz,tint(c,.72+.46*along+.13*layer)]
       },k,true,true)
    }
 }
 Object.assign(g,{panel,dressed,pipe,archStones,lamp,rubble,shrubs,railings,hull,skyline,
   liberty:(...args)=>defer(()=>liberty(g,...args))})
}
