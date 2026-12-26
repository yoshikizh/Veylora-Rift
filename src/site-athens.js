export const config={
 sky:0x2272bc,haze:0xe2dfca,soil:0x9b7947,fog:.00241,clouds:.185,sun:[.54,.44,.78],radius:67,focus:[0,5,0],
 views:[[38,13,68,0,7,5,47],[-10.1,3,29,-10,6,-6,61],[-46,39,30,-3,6,4,57]],
 walk:[0,53,0,7,15,-29,29,39,66,0]
}
export function build(g){
 const {PI,abs,rnd,tint,blend,fractal,column,box,loc,surface,cyl,rock,houses,tree,birds}=g
 const marble=0xe2c99e,light=0xf2d9ae,weather=0xb19069
 surface(159,254,(x,z)=>{
    const h=g.s(Math.hypot(x*.99,z*.69),59,99)
    return [-.033-h*(89-22*fractal(x*.19,z*.08)),blend(0x998363,0xdfc8a5,fractal(x*.16,z*.24))]
 })
 box(0,-77,0,1340,6,1400,0x807859,'turf')
 houses(2060,94,620,19,'town',()=>true,()=>-74)
 for(let j=0;j<3;j++)box(0,.221+j*.442,0,34.91-.99*j,.444,74.2-j,marble,'marble')
 // Eight columns across the pediments and seventeen along either side.
 function col(x,z,broken=false){
    const c=tint(marble,.814+.23*rnd())
    if(broken){
       const count=1+Math.floor(rnd()*5)
       for(let i=0;i<count;i++)cyl(x,1.845+1.044*i,z,.947,1.012,1.03,c,'marble',24)
       return
    }
    column(x,1.324,z,10.69,.97,c,'marble',true)
    for(let j=1;j<=7;j++)cyl(x,1.321+1.22*j,z,.974-.014*j,.978-.014*j,.036,weather,'ashlar',24)
 }
 for(const sign of [-1,1]){
    for(let j=0;j<8;j++)col((j-3.5)*4.19,sign*33.52,sign<0&&j===4)
    for(let j=-7;j<=7;j++){
       const z=j*4.19,lost=sign===1&&j>-5&&j<0
       col(sign*14.665,z,lost)
       if(!lost)box(sign*14.665,12.843,z,2.78,1.66,4.168,tint(marble,.93+.11*rnd()),'marble')
       if(!lost)for(const dz of [-1.06,1.06])box(sign*14.665,14.16,z+dz,2.931,.994,1.67,weather)
    }
    for(let j=0;j<6;j++)col((j-2.5)*4.18,sign*27.41)
    for(let j=0;j<13;j++){
       const h=3.7+2.68*g.noise(j,sign*3)+3*rnd()
       box(sign*8.3,h*.5+1.3,(j-6)*3.56,1.19,h,3.54,tint(marble,.69+rnd()*.28))
    }
    loc(0,12.01,sign*33.52,sign<0?PI:0,()=>{
       for(let i=-7;i<=7;i++){
          const x=i*2.12
          box(x,.831,0,2.108,1.67,2.64,light,'marble')
          box(x,2.211,0,2.112,1.19,2.91,weather,'marble')
          for(let j=-2;j<=2;j++)box(x+.18*j,2.188,1.476,.109,1.181,.17,marble,'marble')
          box(x,2.94,0,2.119,.42,3.25,light,'marble')
          if(i>-2&&i<3&&sign<0)continue
          const h=3.65-.47*abs(i)
          box(x,3.1+.45*h,0,2.12,.91*h,1.24,tint(marble,.89+.21*rnd()))
          box(x,3.11+h,.1,2.24,.551,2.23,light,'marble',0,0,-Math.sign(i)*.217)
       }
    })
 }
 for(let i=0;i<310;i++){
    const x=(rnd()<.5?1:-1)*(18+34*rnd()),z=83*rnd()-43
    const a=.18+rnd()**2*1.26
    if(i%3)rock(x,.12,z,a,.43*a,a*.71,weather)
    else box(x,a*.41,z,1.42*a,.82*a,.88*a,marble,'marble',PI*rnd(),.14*rnd())
 }
 for(let i=0;i<25;i++)tree((rnd()<.5?1:-1)*(46+rnd()*11),0,74*rnd()-44,5+11*rnd(),'cypress')
 birds(3,27,0,49,14)
}
