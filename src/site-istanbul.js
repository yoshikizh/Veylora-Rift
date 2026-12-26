export const config={
 sky:0x286dae,haze:0xf2ceb0,fog:.00218,clouds:.6,radius:124,focus:[0,16,1],sun:[.83,.369,.18],
 views:[[92,45,132,0,26,6,39],[0,7,69,0,25,-4,49],[-75,77,35,1,21,-3,53]],
 walk:[8,54,0,19,-14,-26,26,21,57,.36]
}
export function build(g){
 const {PI,sin,cos,box,loc,cupola,minaret,arch,column,ring,each,cyl,rnd,tree,houses}=g
 const stone=0xe3ccb0,limestone=0xbba888,lead=0x637588
 box(0,-1,0,870,1.92,850,0x537039,'turf')
 box(0,.01,1,99,.62,146,limestone,'paving')
 box(0,8.38,-17,61,16.18,59,stone)
 function dome(x,y,z,r){
    cyl(x,y+r*.157,z,.947*r,r,r*.36,stone,'marble',32)
    each(26,a=>box(x+.978*r*sin(a),y+.137*r,z+.978*r*cos(a),.134*r,.211*r,.07*r,0x293538,'glass',a))
    ring(x,y+.298*r,z,r,.034*r,limestone,'marble')
    cupola(x,y+r*.318,z,r,r*.837,lead,'steel')
 }
 dome(0,28.7,-17,12.48)
 for(const i of [-1,1])for(const j of [-1,1])dome(i*19.7,16.28,-17+j*19,9.25)
 each(4,a=>loc(0,0,-17,a,()=>{
    dome(0,21,16,11.88)
    for(const j of [-1,0,1])dome(j*8.9,16.62,25.51,5.64)
    for(let i=-6;i<=6;i++){
       for(const y of [1.18,9.31])arch(i*4.39,y,29.87,1.13,3.51,.48,.971,limestone,'marble',.51,true)
       box(2.162+i*4.39,8.317,29.78,.81,16,1.41,stone)
    }
 }))
 for(const a of [-1,1]){
    minaret(34.2*a,.36,-47,65,1.83,stone,true)
    minaret(34.2*a,.36,12.6,65,1.83,stone,true)
    minaret(34.2*a,.36,62,60,1.73,stone,true,2)
    for(let j=0;j<9;j++)loc(a*32,.32,16.2+j*5.28,-a*PI/2,()=>{
       column(2.64,0,0,5.41,.35,stone)
       arch(0,0,0,2.27,4.8,.47,1.28,stone,'marble',.4)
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
    column(3.38*sin(a),.71,39+3.38*cos(a),4.18,.149,stone,'marble')
    g.line([2.63*sin(a),1.69,39+2.63*cos(a)],[2.97*sin(a),1.52,39+2.97*cos(a)],.073,0x97712e,'bronze')
 })
 cyl(0,4.94,39,4.56,4.62,.32,stone,'marble',16)
 cupola(0,5.09,39,4.31,2.28,lead,'steel')
 g.constrain=(x,z)=>{
    const r=Math.max(.001,Math.hypot(x,z-39))
    return r<4.88?[4.88*x/r,39+4.88*(z-39)/r]:[x,z]
 }
 houses(570,119,444,14)
 g.birds(41,48,-4,38,13)
}
