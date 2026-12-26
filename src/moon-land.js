import * as T from 'three'
import {block,scatter,stone} from './landforms.js'
import {moonHeight,laneDistance,shoreDistance,tigerLine,rille} from './moon-sites.js'
import {noise,fractal} from './relief.js'
import {quality} from './quality.js'

const {abs,cos,sin,sqrt,PI,hypot}=Math,{smoothstep:s}=T.MathUtils
const C=T.Color,tau=2*PI
const stains={
 hadley:0x313139,loki:0x382722,linea:0x9d4328,tiger:0x155779,ligeia:0x382919
}

// Beyond the walkable terrain, continuous relief replaces the old ring of
// boulders. Vary height, direction and skyline without loading a heightmap.
function skyline(w,x,z,r,h,mask){
 const p=w.profile,u=x*cos(p.summit)+z*sin(p.summit),v=x*sin(p.summit)-z*cos(p.summit)
 const ridge=fractal(u*.013/p.scale+w.seed,v*.023/p.scale)
 const range=1-abs(ridge-.47)*1.85
 const folds=fractal(x*.044,z*.053+w.seed)
 const wall=s(r,68,211)
 mask[0]+=wall*(.15+.19*(folds-.54))
 switch(w.feature){
   case 'hadley':{
      // Broad basalt floor west of the Apennine front, fractured slopes to the east.
      const face=s(x-.48*z+27*(folds-.5),26,121)
      return h+wall*(5+12*folds+face*(29*range+22*folds)+15*s(-z,120,220)*ridge)
   }
   case 'loki':return h+wall*(8*ridge+6*folds+30*s(ridge,.54,.71)+12*s(folds,.52,.65))
   case 'linea':return h+wall*(2+5*range+6*s(ridge,.44,.59)+4*folds)
   case 'tiger':return h+wall*(4+11*range+14*folds)
   case 'ligeia':return h+wall*4.8*range*s(shoreDistance(w,x,z),0,21)
   default:{
      let rim=range
      if(w.terrain==='scarp')rim=s(ridge,.44,.63)
      if(w.terrain==='terrace')rim=Math.round(4*ridge)*.25
      if(w.terrain==='pits'||w.terrain==='chaos')rim=folds*s(range,.54,.87)
      const flank=s(u,-123,147)
      return h+wall*((3+12*folds+rim*(4+27*flank))*p.rise+p.slope*r)
   }
 }
}

export function moonGround(scene,w){
 const res=quality.mobile?264:364
 const geo=new T.PlaneGeometry(2,2,res,res).rotateX(-PI/2)
 const p=geo.attributes.position,colors=new Float32Array(3*p.count),mask=[0,0]
 const c=new C(),palette=w.soil.map(v=>new C(v)),seam=new C(stains[w.feature]??w.soil[0])
 const sulfur=new C(0xb53f0e),salts=new C(0xffe9b7),rust=new C(0x993c23)
 const warp=v=>v*(51+60*v*v+360*v**8)
 for(let i=0;i<p.count;i++){
    const x=warp(p.getX(i)),z=warp(p.getZ(i)),r=sqrt(x*x+z*z)
    let h=moonHeight(w,x,z,r,mask)
    if(r>68)h=skyline(w,x,z,r,h,mask)
    p.setXYZ(i,x,h,z)
    const tone=mask[0],line=mask[1]
    c.copy(palette[0]).lerp(palette[1],s(tone,-.1,.51)).lerp(palette[2],s(tone,.39,.98))
    if(w.feature==='loki'){
       const deposit=noise(x*.13,z*.096)+.18*sin(x*.53-z*.12)
       c.lerp(sulfur,s(deposit,.43,.83)).lerp(salts,1-s(deposit,.06,.48))
    }else if(w.feature==='linea'){
       const ochre=s(line+.18*noise(.31*x,.32*z),.14,.46)
       c.lerp(rust,ochre*.81)
    }else if(w.feature==='hadley'){
       const edge=abs(x-rille(z))
       c.multiplyScalar(.96+.25*s(h,1,23)-.23*(1-s(edge,3,6)))
    }
    c.lerp(seam,Math.min(1,line)).toArray(colors,3*i)
 }
 geo.setAttribute('color',new T.BufferAttribute(colors,3))
 geo.computeVertexNormals()
 const mat=stone(w.type,true,true,4,w),mesh=new T.Mesh(geo,mat)
 mesh.name=w.name+' / '+w.site
 mesh.castShadow=mesh.receiveShadow=true
 scene.add(mesh)
 return mat
}

// Distinct erosional profiles per body. A handful of welded shapes per site
// can furnish hundreds of aligned slabs, ejecta fragments and rounded stones.
export function moonRocks(scene,w,solids,rnd){
 const p=w.profile,f=w.feature,sea=f==='ligeia',lava=f==='loki'
 const shattered=['fault','chaos','rift','groove','terrace'].includes(w.terrain)
 const primary=w.soil.map(v=>new C(v)),charcoal=new C(0x211b22),frost=new C(0xdceff2)
 const batches=[[],[],[],[]],gravel=[],mat=stone(w.type,false,true,4,w)
 const exponent=sea?.98:lava?.45:shattered?.33+.18*p.weather:.48+.43*p.weather
 const wear=sea?.07:shattered?.47+.32*p.fracture:.48+.73*p.weather
 const cap=sea?.81:lava?.32:shattered?.43+.24*p.weather:.64+.29*p.weather
 const sightX=sin(w.view[0]),sightZ=cos(w.view[0])
 function place(x,z,r,h,d,angle,tilt,rock){
    const dist=hypot(x,z),large=r>.24
    if(dist>78||dist<(large?9.3+r:4.2))return
    if(z<1&&z>w.beacon[1]-4-r&&laneDistance(w,x,z)<r+(large?1.96:.55))return
    if(large&&z>0&&abs(x*sightZ-z*sightX)<r+4.5)return
    if(w.pools&&shoreDistance(w,x,z)<r*.48-.13)return
    const ground=moonHeight(w,x,z,dist)
    const slot=large?batches[Math.floor(rnd()*batches.length)]:gravel
    const tint=rock||primary[0].clone().lerp(primary[1],rnd()).lerp(primary[2],rnd()**2*.57)
    if(lava)tint.lerp(charcoal,rnd()*.78)
    if(w.icy)tint.lerp(frost,rnd()*.38)
    const roll=(rnd()-.5)*(sea?.14:.54)
    if(large||!quality.mobile||sin(11.3*x+3.6*z)<.61)slot.push([x,ground-.14*h,z,r,h,d,roll,angle,tilt,tint])
    if(large&&h>.2&&dist<65)solids.push([x,z,.92*Math.max(r,d)])
 }
 if(w.pools)solids.push(...w.pools)
 // Concentrate outcrops where the respective processes have exposed them.
 const count=Math.round(121*p.scatter)
 for(let j=0;j<count;j++){
    const angle=rnd()*tau,range=11+56*rnd()
    let x=cos(angle)*range,z=sin(angle)*range,heading=p.alignment
    let r=(.26+rnd()**3*(shattered?3.42:2.37))*p.mass
    let h=r*(.48+.64*rnd()),d=r*(.48+.48*rnd()),tilt=(rnd()-.5)*.6
    let rock
    if(f==='hadley'||['impact','frost','pits'].includes(w.terrain)){
       const [cx,cz,size]=w.craters[j%w.craters.length]
       const edge=size*(1.05+rnd()*.63)
       if(j%3){x=cx+edge*cos(angle);z=cz+edge*sin(angle)}
       if(f==='hadley'){
          if(j%5===0)x=rille(z)+Math.sign(cos(angle))*7.7
          r*=.58;d*=.58;h*=.49
       }
       heading=angle
    }else if(lava){
       heading=.26+.36*rnd()
       h=r*(.19+.31*rnd());d=r*.71
       rock=charcoal.clone().lerp(primary[1],.09+.25*rnd())
    }else if(f==='linea'){
       // Angular tilted plates, concentrated in the zone of broken ice.
       if(j%3)x=-18-rnd()*29
       r=1.1+2.56*rnd();h=r*(.21+.23*rnd());d=r*(.31+.48*rnd())
       heading=.47+(rnd()-.5)*1.38;tilt=.18+.55*rnd()
       rock=new C(0x7193a2).lerp(frost,rnd())
    }else if(f==='tiger'){
       if(j%3)z=tigerLine(x)+(j%2?1:-1)*(2.45+3*rnd())
       heading=-.29+(rnd()-.5)*.74
       h=r*(.63+.8*rnd());d=.39*r
       rock=new C(0x4486a9).lerp(frost,.16+.76*rnd())
    }else if(sea){
       if(j%2){const [a,b,size]=w.pools[j%w.pools.length];x=a+(size+.75)*cos(angle);z=b+(size+.75)*sin(angle)}
       r=.13+.52*rnd()**2;h=r*.56;d=r*.84;heading=angle
    }else{
       heading+=(rnd()-.5)*(.46+p.fracture*2.6)
       if(shattered){d*=.59;h*=.56+1.13*p.fracture}
       if(w.terrain==='scarp'||w.terrain==='terrace'){h*=.44;tilt*=.35;d*=1.17}
       if(w.terrain==='rubble')h*=1.29
    }
    place(x,z,r,h,d,heading,tilt,rock)
    const spread=1.45+1.64*r
    for(let i=0;i<10;i++){
       const a=rnd()*tau,b=rnd()*spread,size=.031+rnd()**3*(sea?.19:.21)
       place(x+cos(a)*b,z+sin(a)*b,size,size*(.28+.6*rnd()),size*(.45+.49*rnd()),heading+a,tilt*.33)
    }
 }
 // Fine clasts near the camera. Keep the landing gear and egress clear.
 for(let i=0;i<(quality.mobile?320:590);i++){
    const a=rnd()*tau,dist=4.2+(.4+.6*rnd())*rnd()*34
    const x=dist*cos(a),z=dist*sin(a),size=.021+.125*rnd()**3
    if(abs(z)<4.65&&abs(x)<7.7||noise(x*.18+w.seed,z*.18)<.24)continue
    place(x,z,size,size*(.23+rnd()*.57),size*(.46+.46*rnd()),a,0)
 }
 // Concentrate rounded shingle along the accessible lip of the inlet.
 if(sea){
    for(let i=0;i<240;i++){
       const [cx,cz,r]=w.pools[2+i%4],a=(.56+1.18*rnd())*PI
       const d=r+.08+2*rnd()**2,size=.04+.24*rnd()**3
       place(cx+cos(a)*d,cz+sin(a)*d,size,size*.51,size*.78,a,.12)
    }
 }
 const shape=(i,detail)=>block(1203+67*w.seed+i,detail,w.type,{exponent:exponent*(.93+.04*i),wear,cap,round:sea})
 batches.forEach((items,i)=>{
    if(items.length)scatter(scene,shape(i,quality.mobile?4:7),mat,items,'Moon outcrop / '+w.terrain)
 })
 scatter(scene,shape(4,sea?2:1),mat,gravel,'Moon gravel',false)
}
