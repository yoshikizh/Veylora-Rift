// https://www.ysma.gr/en/monuments/parthenon/
export const config={
 sky:0x2272bc,haze:0xe2dfca,soil:0x9b7947,fog:.00241,clouds:.185,sun:[.54,.44,.78],radius:67,focus:[0,5,0],
 views:[[38,13,68,0,7,5,47],[-10.1,3,29,-10,6,-6,61],[-46,39,30,-3,6,4,57]],
 walk:[0,53,0,7,15,-29,29,26,66,0]
}
export function build(g){
 const {PI,abs,rnd,tint,blend,fractal,column,box,loc,surface,cyl,rock,houses,tree,birds}=g
 const marble=0xe2c99e,light=0xf2d9ae,weather=0xb19069
 surface(159,254,(x,z)=>{
    const h=g.s(Math.hypot(x*.99,z*.69),59,99)
    return [-.033-h*(89-22*fractal(x*.19,z*.08)),blend(0x998363,0xdfc8a5,fractal(x*.16,z*.24))]
 })
 g.skyline(565,-69,182,0x786f5d,'strata')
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
    // The Doric order has no Attic base and a slight entasis.
    g.lathe(x,1.324,z,[[.975,0],[.959,2.33],[.944,3.46],[.773,9.72],[.795,9.79],[.811,9.94],[1.067,10.31],[1.076,10.379]],c,'marble',g.mobile?60:100,20)
    g.dressed(x,11.849,z,2.171,.317,2.171,marble,'marble')
    for(let j=1;j<=9;j++){
       const h=1.043*j,r=h<3.46?.976-.009*h:.951-.027*(h-3.46)
       g.ring(x,1.324+h,z,r,.013,weather,'limestone',0,PI/2,40)
    }
 }
 for(const sign of [-1,1]){
    for(let j=0;j<8;j++)col((j-3.5)*4.19,sign*33.52,sign<0&&j===4)
    for(let j=-7;j<=7;j++){
       const z=j*4.19,lost=sign===1&&j>-5&&j<0
       col(sign*14.665,z,lost)
       if(!lost)box(sign*14.665,12.843,z,2.78,1.66,4.168,tint(marble,.93+.11*rnd()),'marble')
       if(!lost)for(const dz of [-1.046,1.046]){
          box(sign*14.665,14.16,z+dz,2.931,1.013,2.073,weather,'marble')
          loc(sign*16.146,14.18,z+dz,sign*PI/2,()=>{
             for(const u of [-.206,0,.206])box(u,0,.048,.131,1.147,.161,light,'marble')
             for(let u=-2;u<=2;u++)cyl(u*.141,-.666,.103,.054,.038,.124,marble,'marble',8)
             box(.91,-.006,.011,.994,1.007,.047,marble,'marble')
             for(const a of [-1,1]){
                g.ball(.893+a*.19,.167,.079,.128,.21,.088,weather,'limestone',0,0,a*.49)
                g.line([.89+a*.109,.1,.083],[.89+a*.391,-.376,.117],.075,light,'marble')
             }
          })
       }
       if(!lost)g.dressed(sign*14.665,14.964,z,3.23,.477,4.186,light,'marble')
    }
    for(let j=0;j<6;j++)col((j-2.5)*4.18,sign*27.41)
    for(let j=0;j<13;j++){
       const h=3.7+2.68*g.noise(j,sign*3)+3*rnd()
       box(sign*8.3,h*.5+1.3,(j-6)*3.56,1.19,h,3.54,tint(marble,.79+rnd()*.31),'limestone')
    }
    loc(0,12.01,sign*33.52,sign<0?PI:0,()=>{
       for(let i=-7;i<=7;i++){
          const x=i*2.12
          box(x,.831,0,2.108,1.67,2.64,light,'marble')
          box(x,2.211,0,2.112,1.19,2.91,weather,'marble')
          for(let j=-2;j<=2;j++)box(x+.18*j,2.188,1.476,.109,1.181,.17,marble,'marble')
          box(x,2.94,0,2.119,.42,3.25,light,'marble')
          g.panel('frieze',x,2.94,1.641,2.116,.39,0,0,0,3)
          for(let d=-2;d<=2;d++){
             cyl(x+.181*d,1.568,1.409,.049,.037,.141,marble,'marble',8)
             g.dressed(x+.286*d,2.716,1.467,.156,.151,.493,marble,'slab')
          }
          if(i>-2&&i<3&&sign<0)continue
          const h=3.65-.47*abs(i)
          g.patch(4,3,(u,v)=>{
             const d=x+(u-.5)*2.12
             return [d,3.117+v*(3.65-.221*abs(d)),.574,tint(light,.79+.14*rnd()),d,v*h]
          },'limestone',true)
          if(abs(i)>1&&abs(i)<6){
             const head=g.tint(marble,.86+.16*rnd()),d=(i%2?1:-1)
             g.ball(x,3.38,.826,.84,.327,.36,head,'sandstone')
             g.ball(x-.14*d,3.64,.793,.31,.46,.255,head,'sandstone',0,0,.47*d)
             if(i%3)g.ball(x-.29*d,4.079,.804,.182,.234,.191,head,'sandstone')
             g.line([x-.11*d,3.76,.83],[x+.588*d,3.43,1.01],.099,head,'sandstone',9,.131)
          }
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
 for(const q of [-1,1])for(let j=0;j<13;j++){
    const z=38+j*1.92,x=q*(9.68+8*rnd())
    if(j%3){
       const r=.71+rnd()*.33
       g.lathe(x,.096,z,[[r*.92,0],[r,.042],[r,.65],[.91*r,.671]],tint(marble,.77+.21*rnd()),'limestone',40,20)
    }else g.dressed(x,.42,z,2.04,.926,1.337,weather,'sandstone',rnd()*2,.07*rnd(),-.111*rnd())
 }
 g.rubble(0,47,64,32,()=>0,398,[0x97765a,0xe1c694],'sandstone',.37,(x,z)=>Math.abs(x)>3.67)
 g.ground=(x,z)=>z<37.1?Math.min(3,1+Math.floor((37.1-z)/.5))*.443:0
 g.constrain=(x,z,px,pz)=>{
    if(z>37.64)return [x,z]
    if(pz>=37.64&&abs(x)>1.2)return [x,37.64]
    return [g.clamp(x,-.86,.86),z]
 }
 birds(3,27,0,49,14)
}
