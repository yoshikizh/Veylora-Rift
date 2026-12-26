export const config={
 sky:0x277db6,haze:0xd1e0d9,soil:0x5b7936,clouds:.76,fog:.0024,radius:136,focus:[0,6,-13],
 sun:[.66,.46,.54],views:[[-29,52,89,0,29,-44,53],[31,22,57,-8,10,-7,53],[84,82,-9,4,11,-20,57]],
 walk:[-6,72,-5,19,-50,-32,24,-52,81,28]
}
export function build(g){
 const {abs,sin,fractal,tint,rnd,box,blend,loc,rock,surface,s}=g
 const wall=0x716b56,turf=0x90a344
 const base=(x,z)=>7.4-.043*z-1.46*Math.max(0,abs(x+11*sin(.051*z))-16)-1.8*Math.max(0,abs(z)-79)
 const hill=(x,z,cx,cz,w,h,d)=>{
   const a=(x-cx)/w,b=(z-cz)/d
   return h*Math.exp(-1.22*(a*a+b*b))
 }
 surface(258,810,(x,z)=>{
    const a=fractal(.021*x,.019*z),b=fractal(.132*x,.041*z)
    const cut=fractal(x*.036+sin(z*.047)*.44,z*.027)
    const main=hill(x,z,26,-221,58,155,55)+hill(x,z,-12,-197,83,96,68)
      +hill(x,z,-73,-203,47,74,61)+hill(x,z,108,-255,64,116,66)
    const far=122*s(abs(x),80,247)+97*s(-z,241,328)
    const level=-101+main*(.87+.24*cut)+far+55*(a-.34)+17*(b-.52)
    const meadow=26.7-1.4*Math.max(0,abs(x+4)-29)-1.13*Math.max(0,71-z, z-84)
    const top=Math.max(level,base(x,z)-6.7+6*(b-.4),meadow-2.46*cut)
    return [top,blend(0x34372f,0x59852e,s(.52*cut+.42*b+.31*a,.32,.8))]
 },'rock',0,-107)
 // A continuous stone stair descends through the terraced fields.
 const stair=z=>8+20.06*g.clamp((z-26.2)/38.4,0,1)
 for(let i=0;i<12;i++){
    const z=63-i*3.23,y=26.19-i*1.68
    for(const [x,w] of [[-22.39,27.92],[13.47,33.68]]){
       const end=.46+.78*rnd()
       box(x,y-3.61,z,w+end,7.18,3.49,wall)
       box(x,y,z,w-.18+end,.21,3.38,tint(turf,.63+.42*rnd()),'turf')
       for(let j=0;j<11;j++){
          const px=x+(rnd()-.5)*w
          box(px,y-.36,z-1.74,1.11+rnd(),.76,.28,tint(wall,.77+.53*rnd()),'ashlar',.07*rnd())
          if(j%2)g.blades(px,y+.03,z,.37+.49*rnd(),0x6f8a34,5)
       }
    }
 }
 for(let i=0;i<81;i++){
    const z=26.2+(i+.5)*38.4/81,h=stair(z)
    box(-6,h-1.7,z,3.49,3.4,.491,tint(0x908678,.73+.29*rnd()))
 }
 box(-4,21.9,76,71,12,22.8,wall)
 box(-4,28,76,70,.11,22.8,turf,'turf')
 g.ground=(x,z)=>stair(z)
 g.constrain=(x,z,oldX,oldZ)=>{
    if(z>=65.4)return [x,z]
    if(oldZ>=65.4&&abs(oldX+6)>1.06)return [x,65.4]
    return [g.clamp(x,-7.06,-4.94),z]
 }
 for(const a of [-1,1])for(let j=0;j<13;j++){
    const x=a*(18+j*3.57),y=8-j*2.29
    box(x,y-5,-23,3.84,10,117,wall)
    box(x,y+.07,-23,3.62,.17,117,tint(turf,.65+.43*rnd()),'turf')
 }
 box(0,4,-25,42,8,111,turf,'turf')
 function hut(x,z,w,d,h,az){
   loc(x,8,z,az,()=>{
      for(const sign of [-1,1]){
         box(sign*w*.5,h*.5,0,.69,h,d,wall)
         for(const b of [-1,1])box(b*w*.327,h*.5,sign*d*.5,w*.34,h,.74,tint(wall,.78+.38*rnd()))
         box(0,h-.32,sign*d*.5,w+.52,.73,.8,wall)
         for(let j=0;j<6;j++)box(0,h+.07+j*.43,d*.5*sign,w*(1-j/6),.45,.61,wall)
      }
   })
 }
 for(let i=0;i<10;i++)for(let j=0;j<4;j++){
    const x=-16+j*10.61,z=-68+i*9.62
    if((i>0&&j===1)||rnd()<.14)continue
    hut(x,z,5+3*rnd(),6+1.79*rnd(),2.07+rnd()*2.64,rnd()*.32-.16)
 }
 for(let i=0;i<137;i++){
    const x=50*rnd()-25,z=-74+97*rnd()
    if(abs(x+6)<2.63)continue
    rock(x,8,z,.34+.87*rnd(),.38+.66*rnd(),1.08,tint(wall,.87+.21*rnd()))
 }
 for(const side of [-1,1]){
    for(let j=0;j<49;j++){
       const z=76+rnd()*9,x=side*(23+12*rnd())
       g.blades(x,28,z,.23+.65*rnd(),0x859833)
    }
    for(let j=0;j<22;j++){
       const z=38-rnd()*121
       g.tree(side*(28+15*rnd()),-5,z,5+8*rnd(),'forest')
    }
 }
 g.plume(()=>[rnd()*360-202,rnd()*44-11,-144-rnd()*104],{flow:[5,.6,.41],span:16,count:282,size:26,spread:2.5,alpha:.137})
 g.birds(25,45,-111,68,8)
}
