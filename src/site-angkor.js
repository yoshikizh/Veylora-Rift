// https://apsaraauthority.gov.kh/2021/06/14/angkor-wat/
// https://apsaraauthority.gov.kh/2025/06/24/prepares-the-risk-map-of-the-naga-balustrades-around-angkor-wat/
export const config={
 sky:0x2977a7,haze:0xf8c08e,clouds:.72,fog:.00237,soil:0x536540,sun:[-.86,.336,.48],
 radius:127,focus:[0,14,-2],views:[[-28,9.45,156,0,22,-1,40],[4.6,5.8,66,0,30,-21,45],[55,68,65,0,22,-7,59]],
 walk:[0,114,0,26,-1,-4,4,57,148,3.1]
}
export function build(g){
 const {sin,cos,loc,box,steps,column,cyl,lathe,each,tree,tint,rnd,water,grove,blend}=g
 const stone=0x947f62,ochre=0xab906d,moss=0x465134
 box(0,-2.03,0,820,3.62,694,0x717b40,'turf')
 box(0,.41,-11,344,1.17,131,moss,'turf')
 box(0,.41,172,331,1.18,76,0x68703c,'turf')
 water(0,.61,101,300,99,0x2e5247,.236,.053)
 box(0,1,101,12,4.12,113,stone,'mosswall')
 for(let i=0;i<44;i++)for(let k=0;k<5;k++)g.dressed((k-2)*2.371,3.004,45.79+i*2.56,2.362,.24,2.55,tint(0x97886f,.8+.27*rnd()),'lichen')
 for(const a of [-1,1]){
    box(5.17*a,3.67,102,.78,.66,113,ochre,'mosswall')
    g.line([a*5.17,4.17,47],[a*5.17,4.17,158],.294,0x8b7353,'lichen',14)
    for(const z of [57,103,149]){
       for(let i=-3;i<=3;i++){
          const angle=i*.419,x=5.17*a
          const end=[x+1.519*sin(angle),4.52+1.83*cos(angle),z]
          g.pipe([[x,3.98,z-1.95],[x,4.18,z-1.36],[x,4.51,z-.91],end],.157,stone,'lichen')
          g.ball(...end,.22,.32,.357,ochre,'sandstone')
          const [hx,hy,hz]=end
          for(const b of [-1,1]){
             g.ball(hx+.172*b,hy+.018,hz+.197,.076,.068,.089,stone,'basalt')
             g.line([hx+.11*b,hy+.119,hz-.182],[hx+.29*b,hy+.669,hz-.213],.091,ochre,'sandstone',7,.013)
          }
          g.dressed(hx,hy-.197,hz+.232,.328,.084,.423,ochre,'lichen')
          if(i<3){
             const u=angle+.419
             g.line([hx,hy-.21,hz-.119],[x+1.519*sin(u),4.31+1.83*cos(u),hz-.119],.169,ochre,'lichen')
          }
       }
    }
    for(let i=0;i<55;i++){
       const X=a*(56+rnd()*74),Z=55+rnd()*6
       g.blades(X,.44,Z,1.77+rnd()*1.66,0x716f31,8)
    }
    for(let j=0;j<39;j++)box(a*5.17,3.32,46+j*2.85,.64,1.01,.63,stone)
    for(let j=0;j<14;j++)tree(a*(57+68*rnd()),.9,34+21*rnd(),14+rnd()*12,'palm')
 }
 function sanctuary(x,y,z,h){
    loc(x,y,z,0,()=>{
       for(let i=0;i<6;i++)box(0,i*.6+.3,0,17-.53*i,.6,17-.53*i,tint(ochre,.89+.24*rnd()))
       box(0,8.21,0,12.1,9.7,12.1,stone,'mosswall')
       each(4,a=>loc(0,0,0,a,()=>{
          box(0,7.22,6.11,3.43,7.38,.56,0x281f16,'timber')
          g.panel('khmer',0,11.134,8.119,9.61,.598,0,0,0,6)
          for(const q of [-1,1])g.panel('khmer',q*5.316,7.19,6.067,.976,7.06,0,0,0,1,5)
          for(const sign of [-1,1])for(let j=0;j<3;j++)column(sign*(2.11+j*.861),3.6,7.06-.54*j,7.36,.371,ochre,'mosswall')
          for(let j=0;j<4;j++)box(0,11.09+.64*j,6.6,9.72-1.02*j,.65,3,ochre)
       }))
       for(let i=0;i<11;i++){
          const y=13.33+1.65*i,r=7.316*(1-(i/12)**1.92)
          cyl(0,y,0,r*.939,r,1.69,tint(stone,.81+.32*rnd()),'mosswall',12)
          cyl(0,y+.71,0,r*1.12,r,.43,ochre,'sandstone',12)
          cyl(0,y-.53,0,r*1.035,r*1.091,.237,tint(ochre,.86),'lichen',12)
          each(12,a=>{
             const bump=.798+.21*rnd()
             const X=r*sin(a),Z=r*cos(a)
             cyl(X,y+.87,Z,.123,bump,2.67,blend(stone,moss,rnd()*.47),'mosswall',5,a)
             if(i<8&&!g.low)g.ball(1.074*X,y+.423,1.074*Z,.348,.598,.337,tint(ochre,.91),'sandstone',a,.35)
          })
       }
       lathe(0,30,0,[[2.7,0],[2.24,1.67],[1.57,2.1],[1.05,3.51],[0,5.19]],stone,'mosswall',8)
    },h/35)
 }
 for(let i=0;i<4;i++)box(0,2.71+4.28*i,-15,117-19*i,4.34,118-19*i,stone)
 for(const a of [-1,1])for(const b of [-1,1])sanctuary(23*a,17.73,-15+b*23,34.52)
 sanctuary(0,18.2,-15,47.14)
 for(const sign of [-1,1]){
    for(let j=0;j<15;j++){
       const x=sign*(9.31+j*4.37)
       g.panel('khmer',x,9.669,45.351,4.336,1.12,0,0,0,3)
       box(x,6.189,42.44,4.43,5.804,.735,stone,'mosswall')
       for(let p=-2;p<=2;p++)g.cyl(x+p*.651,6.11,42.979,.117,.178,4.93,ochre,'lichen',8)
       column(x,3.17,44,5.91,.52,ochre,'mosswall')
       if(j%3===2)g.panel('procession',x+2.15,6.269,43.232,3.283,3.665)
       for(let n=0;n<4;n++){
          const size=1.019+n*.184
          g.dressed(x,8.435+n*.169,44,size,.161,size,tint(ochre,.95),'lichen')
       }
       box(x,9.68,40,4.48,1.23,10.65,stone)
       box(x,10.7,40,4.48,1.1,7.97,ochre)
       box(x,11.71,40,4.48,1.1,4.74,stone)
       box(x,12.61,40,4.48,.92,1.93,ochre)
    }
 }
 // Slender corbelled pediments above the outer galleries.
 for(const x of [-65,-39,0,39,65]){
    loc(x,8.97,40.31,0,()=>{
       for(let i=0;i<12;i++){
          const r=6.41*(1-i/13)
          box(0,1.19+.571*i,0,2*r,.602,12.81,ochre,'mosswall')
          if(i%2===0)g.dressed(0,1.38+.571*i,6.52,2*r+.364,.284,.43,0xbaa487,'sandstone')
       }
       g.panel('khmer',0,3.66,6.747,5.4,2.443,0,0,0,3,2)
       for(const side of [-1,1]){
          const points=[[side*7.05,2.72,6.633],[side*6.87,1.54,6.633],[side*4.23,3.78,6.633],[0,8.88,6.633]]
          g.pipe(points,.332,stone,'lichen')
          g.ball(...points[0],.381,.676,.379,ochre,'sandstone')
       }
    })
 }
 steps(0,3.06,51,13.51,38.47,15.08,63,ochre,'mosswall',.74)
 grove(590,186,124,()=>-.6,{max:26,min:7,kind:'forest',z:-31,keep:(x,z)=>Math.abs(x)>92||z<-83})
 g.skyline(366,-14,69,0x515e45,'lichen')
 g.birds(-28,42,21,53,18)
}
