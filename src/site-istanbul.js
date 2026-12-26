// https://www.ktb.gov.tr/EN-113785/sultanahmet-blue-mosque.html
export const config={
 sky:0x286dae,haze:0xf2ceb0,fog:.00218,clouds:.6,radius:124,focus:[0,16,1],sun:[.83,.369,.18],
 views:[[92,45,132,0,26,6,39],[0,7,69,0,25,-4,49],[-75,77,35,1,21,-3,53]],
 walk:[8,54,0,19,-14,-26,26,21,57,.36]
}
export function build(g){
 const {PI,sin,cos,box,loc,cupola,minaret,arch,column,ring,each,cyl,rnd,tree,houses}=g
 const stone=0xe3ccb0,limestone=0xbba888,lead=0x637588
 box(0,-1,0,870,1.92,850,0x537039,'turf')
 box(0,.01,1,99,.62,146,limestone,'limestone')
 box(0,8.38,-17,61,16.18,59,stone)
 function dome(x,y,z,r){
    cyl(x,y+r*.157,z,.947*r,r,r*.36,stone,'marble',32)
    each(26,a=>box(x+.978*r*sin(a),y+.137*r,z+.978*r*cos(a),.134*r,.211*r,.07*r,0x293538,'glass',a))
    ring(x,y+.298*r,z,r,.034*r,limestone,'marble')
    cupola(x,y+r*.318,z,r,r*.837,lead,'steel')
    each(r>10?24:16,a=>{
       const rib=Array.from({length:9},(_,i)=>{
          const b=i*PI/16,rho=r*1.008*cos(b)
          return [x+rho*sin(a),y+r*(.318+.841*sin(b)),z+rho*cos(a)]
       })
       g.pipe(rib,r*.0095,0x8592a1,'steel',false,1)
    })
    if(r>7)each(26,a=>loc(x,y,z,a,()=>g.panel('screen',0,.139*r,1.019*r,.131*r,.191*r)))
 }
 cyl(0,20.07,-17,16.42,19.17,7.72,stone,'limestone',24)
 each(4,a=>loc(0,0,-17,a,()=>{
    g.arch(0,13.7,11.52,8.87,6.6,1.23,2.94,stone,'limestone',.24,true)
 }))
 // 33.4 m diameter, 43 m to the crown above the prayer floor.
 dome(0,23.71,-17,16.7)
 each(32,a=>loc(0,0,-17,a,()=>{
    g.arch(0,22.211,17.011,1.249,3.798,.272,.471,stone,'marble',.367,0x23384a)
    g.panel('iznik',0,21.796,17.219,3.276,.573,0,0,0,5)
    cyl(1.626,25.654,16.995,.228,.31,6.483,limestone,'marble')
    g.ball(1.626,28.972,16.993,.376,.598,.376,stone,'marble')
 }))
 for(const i of [-1,1])for(const j of [-1,1])dome(i*19.7,16.28,-17+j*19,9.25)
 each(4,a=>loc(0,0,-17,a,()=>{
    dome(0,18.293,16,13.461)
    for(const s of [-1,1]){
       cyl(s*13.1,20.63,14.47,2.14,2.616,10.1,stone,'limestone',12)
       cupola(s*13.1,25.61,14.47,2.54,3.26,lead,'steel')
    }
    for(const j of [-1,0,1])dome(j*8.9,16.62,25.51,5.64)
    const face=29.5+Math.abs(sin(a))
    for(let i=-6;i<=6;i++){
       for(const y of [1.18,9.31])arch(i*4.39,y,face+.458,1.13,3.51,.48,.971,limestone,'marble',.51,true,face)
       for(const h of [1.18,9.31])g.panel('screen',i*4.39,h+1.76,face+.277,2.211,3.492,0,0,0,1,2)
       box(2.162+i*4.39,8.317,face+.28,.81,16,1.41,stone)
    }
 }))
 for(const a of [-1,1]){
    g.shrubs(43.7*a,1,7,124,()=>.33,135,.89,0xb62e39)
    minaret(34.2*a,.36,-47,65,1.83,stone,true)
    minaret(34.2*a,.36,12.6,65,1.83,stone,true)
    minaret(34.2*a,.36,62,60,1.73,stone,true,2)
    for(let j=0;j<9;j++)loc(a*32,.32,16.2+j*5.28,-a*PI/2,()=>{
       column(2.64,0,0,5.41,.35,stone)
       arch(0,0,0,2.27,4.8,.47,1.28,stone,'marble',.4)
       g.archStones(0,4.8,.665,2.295,.415,.167,0xb89d81,'marble',13,.4)
       g.panel('tiles',0,8.358,3.084,5.341,.678,0,0,0,6)
       box(0,8.336,0,5.42,.79,6.14,stone)
       cupola(0,8.59,0,2.51,2.21,lead,'steel')
    })
    for(let j=1;j<6;j++)loc(a*5.58*j,.32,62.91,0,()=>{
       arch(0,0,0,2.31,4.8,.54,1.37,stone,'marble',.46)
       box(0,8.336,0,5.59,.86,6.14,stone)
       cupola(0,8.59,0,2.55,2.27,lead,'steel')
    })
 }
 for(const a of [-1,1])for(let j=0;j<21;j++)tree(a*(55+8*rnd()),0,j*7-77,5.6+8*rnd(),j%3?'cypress':'oak')
 // Octagonal ablution fountain under a lead canopy.
 cyl(0,.5,39,4.3,4.6,.42,limestone,'marble',8)
 cyl(0,1.53,39,2.56,2.84,1.87,stone,'marble',8)
 for(const h of [.98,2.34,2.64])cyl(0,h,39,2.96,2.92,.18,limestone,'marble',8)
 each(8,a=>{
    loc(0,.78,39,a,()=>{
       g.panel('tiles',0,.783,2.773,1.921,1.53,0,0,0,2,2)
       g.panel('screen',0,2.56,2.694,2.09,1.088,0,0,0,2)
       g.dressed(0,.944,2.801,.58,.763,.146,0xc9ac76,'brass')
       g.ring(0,.936,2.924,.223,.033,0xdcb577,'brass',0,0)
    })
    g.plume(()=>[2.969*sin(a),1.526,39+2.969*cos(a)],{size:.057,flow:[sin(a)*.45,-.57,cos(a)*.45],gravity:9,span:.37,count:52,spread:.057,color:0xe6ffff,alpha:.81,soft:false})
    column(3.38*sin(a),.71,39+3.38*cos(a),4.18,.149,stone,'marble')
    g.line([2.63*sin(a),1.69,39+2.63*cos(a)],[2.97*sin(a),1.52,39+2.97*cos(a)],.073,0x97712e,'bronze')
 })
 cyl(0,4.94,39,4.56,4.62,.32,stone,'marble',16)
 cupola(0,5.09,39,4.31,2.28,lead,'steel')
 for(let j=-3;j<=3;j++)for(const q of [-1,1])g.lamp(28.27*q,.33,38+j*5.27,2.84,0x9b743f)
 for(let i=0;i<4;i++)loc(0,0,-17,i*PI/2,()=>{
    box(0,6.32,30.948,8.98,12.07,1.76,stone,'limestone')
    arch(0,.4,31.92,2.91,6.12,.63,1.01,stone,'marble',.45,true,31.828)
    g.archStones(0,6.52,32.47,2.904,.63,.248,limestone,'marble',15,.45)
    g.panel('screen',0,3.389,32.119,5.73,6.096,0,0,0,2,2)
    for(const a of [-1,1])g.panel('tiles',4.02*a,6.341,31.953,.738,11.73,0,0,0,1,12)
 })
 g.constrain=(x,z)=>{
    const r=Math.max(.001,Math.hypot(x,z-39))
    return r<4.88?[4.88*x/r,39+4.88*(z-39)/r]:[x,z]
 }
 houses(570,119,444,14)
 g.birds(41,48,-4,38,13)
}
