// https://english.beijing.gov.cn/travellinginbeijing/attractions/202603/t20260325_4566115.html
export const config={indoor:true,radius:26,focus:[0,3,0],haze:0xeae5cc,fog:.008,sun:[.75,.36,-.38],
 bounds:[-5.62,5.62,-4.82,4.82],
 views:[[0,1.63,4.24,0,1.34,-8,70],[4,1.63,-1.07,18,1,3,73],[-3.67,1.63,1,1,2,-2,74]]}

export function build(g){
 const {PI,box,loc,archStones,cos,sin}=g
 const {floor,portal,block,lamp,pendant}=g.room
 const brick=0xaaa693,cap=0xc2baa2
 floor(14,12,0xb3ab97)
 for(const s of [-1,1]){
    for(let i=-1;i<=1;i++){
       loc(4*i,0,5.12*s,s>0?PI:0,()=>{
          const h=i===0?2.19:1.29,y=i===0?0:.91
          if(i)box(0,y/2,-.51,4,y,1.02,brick,'oldstone')
          loc(0,y,0,0,()=>portal(4,4.98-y,.869,h,.29,1.02,brick,'oldstone',0,'',cap))
          archStones(0,h+y,.212,.867,.285,.192,cap,'slab',17)
       })
       loc(5.96*s,0,3.41*i,-s*PI*.5,()=>{
          box(0,.474,-.45,3.41,.948,.9,brick,'oldstone')
          loc(0,.948,0,0,()=>portal(3.41,4.08,.75,1.25,.238,.9,brick,'oldstone'))
          box(0,.954,.034,1.94,.092,.33,cap,'slab')
       })
    }
    for(const x of [-2,2])loc(x,0,s*2.56,PI/2,()=>{
       portal(5.11,4.86,1.42,1.83,.24,.85,brick,'oldstone')
       archStones(0,1.83,.21,1.42,.248,.204,cap,'slab',19)
    })
    for(const z of [-4.53,0,4.53])block(s*2-.425,z,.89,z?1.12:2.31)
    // Follow the exposed curtain wall to the next beacon.
    for(let i=0;i<14;i++)loc(4.6*sin(i*.19)**2,-.59*i,6*s+3.9*i*s,s*.2*sin(i*.38),()=>{
       box(0,-4,0,4.88,8,4.31,brick,'oldstone')
       for(const a of [-1,1]){
          box(2.31*a,.41,0,.52,.83,4,brick,'limestone')
          for(const j of [-1,1])box(2.31*a,1.143,j,.56,.67,1.09,brick,'oldstone')
       }
    })
    box(.7,-5.31,60*s,9,9.9,10,brick,'oldstone')
    g.eaves(.7,-.37,60*s,10,11,2.92,0x364551)
 }
 for(const x of [-4.16,-.42,3.76]){
    g.patch(22,1,(u,v)=>[x+2.24*cos(PI*u),2.58+1.76*sin(PI*u),v*10.36-5.18,brick,u*6,v*10.36],'oldstone')
    for(const z of [-4.81,0,4.81])g.arch(x,2.58,z,1.836,0,.34,.51,cap,'slab',-.086)
 }
 box(0,4.86,0,14,.84,12,brick,'oldstone')
 pendant(-.43,4.32,0,1.13,.235)
 lamp(-.43,2.74,0,0xffc584,6.8,6)
 g.surface(70,380,(x,z)=>[-13+g.fractal(x*.039,z*.039)*6+Math.min(34,Math.abs(x)*.31),0x71834d],'turf')
 g.skyline(138,-14,45,0x6e7f59,'turf')
 for(let i=0;i<92;i++){
    const x=g.rnd()*90-45,z=g.rnd()*90-45
    if(Math.abs(x)>9)g.tree(x,-15+Math.abs(x)*.31,z,7+g.rnd()*8,'oak')
 }
}
