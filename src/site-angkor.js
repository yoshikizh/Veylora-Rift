export const config={
 sky:0x2977a7,haze:0xf8c08e,clouds:.72,fog:.00237,soil:0x536540,sun:[-.93,.21,-.3],
 radius:127,focus:[0,14,-2],views:[[-41,14,150,0,25,-1,42],[4.6,5.8,66,0,30,-21,45],[55,68,65,0,22,-7,59]],
 walk:[0,114,0,26,-1,-4,4,57,148,3.1]
}
export function build(g){
 const {sin,cos,loc,box,steps,column,cyl,lathe,each,tree,tint,rnd,water,grove,blend}=g
 const stone=0x82684b,ochre=0x967b56,moss=0x465134
 box(0,-2.03,0,820,3.62,694,0x717b40,'turf')
 box(0,.41,-11,344,1.17,131,moss,'turf')
 box(0,.41,172,331,1.18,76,0x68703c,'turf')
 water(0,.61,101,300,99,0x2e5247,.236,.053)
 box(0,1,101,12,4.2,113,stone,'paving')
 for(const a of [-1,1]){
    box(5.17*a,3.67,102,.78,.66,113,ochre)
    for(let j=0;j<39;j++)box(a*5.17,3.32,46+j*2.85,.64,1.01,.63,stone)
    for(let j=0;j<14;j++)tree(a*(57+68*rnd()),.9,34+21*rnd(),14+rnd()*12,'palm')
 }
 function sanctuary(x,y,z,h){
    loc(x,y,z,0,()=>{
       for(let i=0;i<6;i++)box(0,i*.6+.3,0,17-.53*i,.6,17-.53*i,tint(ochre,.89+.24*rnd()))
       box(0,8.21,0,12.1,9.7,12.1,stone)
       each(4,a=>loc(0,0,0,a,()=>{
          box(0,7.22,6.11,3.43,7.38,.56,0x281f16)
          for(const sign of [-1,1])for(let j=0;j<3;j++)column(sign*(2.11+j*.861),3.6,7.06-.54*j,7.36,.371,ochre,'ashlar')
          for(let j=0;j<4;j++)box(0,11.09+.64*j,6.6,9.72-1.02*j,.65,3,ochre)
       }))
       for(let i=0;i<11;i++){
          const y=13.33+1.65*i,r=7.92*(1-(i/12)**1.41)
          cyl(0,y,0,r*.939,r,1.69,tint(stone,.81+.32*rnd()),'ashlar',12)
          cyl(0,y+.71,0,r*1.12,r,.43,ochre,'rock',12)
          each(12,a=>{
             const bump=.798+.21*rnd()
             cyl(r*sin(a),y+.87,r*cos(a),.123,bump,2.67,blend(stone,moss,rnd()*.47),'ashlar',5,a)
          })
       }
       lathe(0,30,0,[[2.7,0],[2.24,1.67],[1.57,2.1],[1.05,3.51],[0,5.19]],stone,'ashlar',8)
    },h/35)
 }
 for(let i=0;i<4;i++)box(0,2.71+4.28*i,-15,117-19*i,4.34,118-19*i,stone)
 for(const a of [-1,1])for(const b of [-1,1])sanctuary(23*a,17.73,-15+b*23,34.52)
 sanctuary(0,18.2,-15,47.14)
 for(const sign of [-1,1]){
    for(let j=0;j<15;j++){
       const x=sign*(9.31+j*4.37)
       column(x,3.17,44,5.91,.52,ochre,'ashlar')
       box(x,9.68,40,4.48,1.23,10.65,stone)
       box(x,10.7,40,4.48,1.1,7.97,ochre)
       box(x,11.71,40,4.48,1.1,4.74,stone)
       box(x,12.61,40,4.48,.92,1.93,ochre)
    }
 }
 steps(0,3.06,51,13.51,38.47,15.08,63,ochre,'ashlar',.74)
 grove(590,186,124,()=>-.6,{max:26,min:7,kind:'forest',z:-31,keep:(x,z)=>Math.abs(x)>92||z<-83})
 g.birds(-28,42,21,53,18)
}
