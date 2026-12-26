// https://smarthistory.org/machu-picchu/
export const config={
 sky:0x277db6,haze:0xd1e0d9,soil:0x5b7936,clouds:.57,fog:.00216,radius:136,focus:[0,6,-13],
 sun:[.74,.59,.27],views:[[-24,59,82,1,16,-46,55],[24,17,34,9,11,5,51],[84,82,-9,4,11,-20,57]],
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
 surface(318,810,(x,z)=>{
    const a=fractal(.021*x,.019*z),b=fractal(.132*x,.041*z)
    const cut=fractal(x*.036+sin(z*.047)*.44,z*.027)
    // Rounded shoulders below the broken summit of Huayna Picchu.
    const main=hill(x,z,25,-204,53,97,49)+hill(x,z,-2,-194,109,96,84)
      +hill(x,z,-68,-193,51,72,63)+hill(x,z,109,-253,81,107,72)
      +hill(x,z,-62,-173,39,23,20)+hill(x,z,59,-209,26,35,29)
    const far=98*s(abs(x),87,243)+79*s(-z,246,341)
    const gullies=13*Math.max(0,.58-fractal(.099*x+sin(z*.06),z*.034))
    const level=-102+main*(.916+.144*cut)+far+43*(a-.34)+14*(b-.52)-gullies
    const meadow=26.7-1.4*Math.max(0,abs(x+4)-29)-1.13*Math.max(0,71-z, z-84)
    const top=Math.max(level,base(x,z)-6.7+6*(b-.4),meadow-2.46*cut)
    const tufts=s(.52*cut+.42*b+.31*a+.088*sin(x*.16+z*.017),.49,.78)
    const crag=blend(0x384139,0x8c8b72,s(.7*b+.34*a,.27,.83))
    return [top,blend(crag,0x547332,tufts)]
 },'strata',0,-107)
 g.skyline(375,-104,174,0x425748,'strata',0,-41)
 // A continuous stone stair descends through the terraced fields.
 const stair=z=>8+20.06*g.clamp((z-26.2)/38.4,0,1)
 for(let i=0;i<12;i++){
    const z=63-i*3.23,y=26.19-i*1.68
    for(const [x,w] of [[-22.39,27.92],[13.47,33.68]]){
       const end=.46+.78*rnd()
       box(x,y-3.61,z,w+end,7.18,3.49,wall,'mosswall')
       box(x,y,z,w-.18+end,.21,3.38,tint(turf,.63+.42*rnd()),'turf')
       for(let j=0;j<11;j++){
          const px=x+(rnd()-.5)*w
          box(px,y-.36,z-1.74,1.11+rnd(),.76,.28,tint(wall,.77+.53*rnd()),'lichen',.07*rnd())
          if(j%2)g.blades(px,y+.03,z,.37+.49*rnd(),0x6f8a34,5)
       }
    }
 }
 for(let i=0;i<81;i++){
    const z=26.2+(i+.5)*38.4/81,h=stair(z)
    box(-6,h-1.7,z,3.49,3.343,.49,tint(0x71675b,.73+.29*rnd()),'mosswall')
    const split=1.36+.72*rnd()
    for(const [o,w] of [[(split-3.51)*.5,split],[split*.5,3.51-split]]){
       g.dressed(-6+o,h-.069,z,w-.012,.217,.517,tint(0x9d967f,.76+.29*rnd()),'lichen')
    }
    for(const sign of [-1,1]){
       const X=-6+sign*1.842
       if(i%2)g.dressed(X,h+.14,z,.463,.59,1.03,tint(wall,.72+.51*rnd()),'mosswall')
       if(i%5===0)g.blades(X,h+.44,z,.394,0x557437,8)
    }
 }
 box(-4,21.9,76,71,12,22.8,wall,'mosswall')
 box(-4,28,76,70,.11,22.8,turf,'turf')
 g.ground=(x,z)=>stair(z)
 g.constrain=(x,z,oldX,oldZ)=>{
    if(z>=65.4)return [x,z]
    if(oldZ>=65.4&&abs(oldX+6)>1.06)return [x,65.4]
    return [g.clamp(x,-7.06,-4.94),z]
 }
 for(const a of [-1,1])for(let j=0;j<13;j++){
    const x=a*(18+j*3.57),y=8-j*2.29
    box(x,y-5,-23,3.84,10,117,wall,'mosswall')
    box(x,y+.07,-23,3.62,.17,117,tint(turf,.65+.43*rnd()),'turf')
 }
 box(0,4,-25,42,8,111,turf,'turf')
 function hut(x,z,w,d,h,az){
   loc(x,8,z,az,()=>{
      for(const sign of [-1,1]){
         box(sign*w*.5,h*.5,0,.69,h,d,wall,'mosswall')
         for(const b of [-1,1])box(b*w*.327,h*.5,sign*d*.5,w*.34,h,.74,tint(wall,.78+.38*rnd()),'mosswall')
         box(0,h-.32,sign*d*.5,w+.52,.73,.8,wall,'mosswall')
         for(const q of [-1,1])box(q*w*.148,h*.459,sign*d*.5,.34,h*.923,.834,tint(wall,1.12),'lichen',0,0,q*.072)
         g.dressed(0,h-.525,sign*d*.5,w*.412,.425,1.04,tint(wall,1.16),'lichen')
         for(let j=0;j<6;j++)box(0,h+.07+j*.43,d*.5*sign,w*(1-j/6),.45,.61,wall)
      }
   })
 }
 // Torreón, where the fitted wall follows the summit of a natural rock.
 loc(14.65,8,7.98,.029,()=>{
    rock(0,.76,0,5.78,2.937,5.77,wall,'lichen',.25,3)
    for(let j=-5;j<=5;j++)loc(0,0,0,j*Math.PI/11,()=>{
       for(let k=0;k<7;k++){
          if(k>=2&&k<5&&(j===-2||j===3))continue
          g.dressed(0,2.184+k*.447,4.614-k*.04,1.423-.013*k,.445,.79,tint(0xb7a996,.791+.18*rnd()),'sandstone')
       }
    })
    for(const s of [-1,1])for(let j=0;j<3;j++)for(let i=0;i<7;i++)g.dressed(s*(4.51-i*.042),2.184+i*.447,-.87-j*1.54,.81,.45,1.537,tint(0xb4a68d,.81+.18*rnd()),'sandstone')
    box(0,3.333,-4.57,9.44,3.19,.824,wall,'oldstone')
 })
 for(let i=0;i<10;i++)for(let j=0;j<4;j++){
    const x=-16+j*10.61,z=-68+i*9.62
    if((i>0&&j===1)||rnd()<.14||i===8&&j===3)continue
    const w=5+3*rnd(),d=6+1.79*rnd(),h=2.07+rnd()*2.64,angle=rnd()*.32-.16
    hut(x,z,w,d,h,angle)
    if(j===2&&i===8||j===0&&i===7||j===3&&i===4){
       loc(x,8+h,z,angle,()=>{
          const angle=Math.atan2(5.21,w),length=.5*Math.hypot(w,5.21)+.89
          for(const side of [-1,1]){
             box(side*w*.254,1.27,0,length,.41,d+1.81,0x9c7746,'timber',0,0,-side*angle)
             for(let k=0;k<=19;k++){
                const Z=(d+1.71)*(k/19-.5)
                g.line([0,2.74,Z],[side*(w*.5+.58),-.27,Z],.202,0xb09253,'linen',7)
             }
          }
          g.line([0,2.82,-d*.5-.87],[0,2.82,d*.5+.87],.253,0x846641,'timber',10)
       })
    }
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
 g.rubble(-2,74,54,16,()=>28.04,237,[0x4a5139,0x8f855c],'lichen',.5,x=>abs(x+6)>3.16)
 for(const t of [-1,1]){
    for(let i=0;i<12;i++)g.shrubs(t*23,61.93-i*3.23,15,1.7,()=>26.35-i*1.68,8,.648)
    g.shrubs(t*17,-11,4,94,()=>8,83,1.11)
 }
 g.plume(()=>[rnd()*360-202,rnd()*44-11,-144-rnd()*104],{flow:[5,.6,.41],span:16,count:282,size:26,spread:2.5,alpha:.137})
 g.birds(25,45,-111,68,8)
}
