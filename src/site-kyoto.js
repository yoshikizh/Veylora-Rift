export const config={
 sky:0x386594,haze:0xcaddac,fog:.0109,soil:0x413a23,clouds:.41,radius:40,focus:[0,3,-6],sun:[.37,.52,.925],
 views:[[.14,2.18,19,1.21,3.21,4,58],[1.55,1.79,9,.3,2.34,-1,60],[12,10,14,1,3.1,-3,45]],
 walk:[1.36,16,1.1,2.64,0,-50,50,-51,20]
}
export function build(g){
 const {cos,sin,abs,fractal,s,tint,rnd,loc,box,ball,lathe,tree,cyl,line,plume,surface}=g
 const red=0xe34617,ink=0x212124,granite=0x979486,brass=0xe3af48
 const path=z=>2.36*sin(.066*z)+1.125*cos(.143*z)
 const hill=z=>.144*Math.max(0,9-z)+.085*sin(.71*z)
 const ground=(x,z)=>hill(z)+s(abs(x-path(z)),2.4,7)*(4.95*fractal(x*.23,z*.18)+.16*abs(x)-.61)
 surface(177,126,(x,z)=>[ground(x,z)-.084,g.blend(0x3c321b,0x607833,fractal(x*.39,z*.37))],'turf',0,-22,148)
 g.patch(8,224,(a,b)=>{
    const z=26-90*b
    return [path(z)+(a-.5)*4.38,hill(z),z,tint(granite,.61+.26*rnd())]
 },'paving')
 function gate(n){
    for(const d of [-1,1]){
       const x=d*1.96
       line([x,0,0],[x*.936,4.46,0],.231,tint(red,.86+.29*rnd()),'timber',16,.189)
       cyl(x,.42,0,.241,.296,.844,ink,'bronze',16)
       cyl(x,.046,0,.39,.43,.19,granite,'rock')
       cyl(x*.936,4.28,0,.37,.237,.27,ink,'timber')
       box(x*1.19,3.56,0,.18,.58,.27,red,'timber')
    }
    box(0,3.49,0,5.27,.303,.283,red,'timber')
    box(0,3.994,0,.38,.84,.295,red,'timber')
    box(0,4.51,0,5.72,.231,.51,red,'timber')
    for(let j=-5;j<5;j++){
       const a=.616*(j+.5),high=4.76+.24*(a/3)**4
       box(a,high,0,.633,.244,.639,ink,'timber',0,0,.289*(a/3)**3)
    }
    if(n%9===0){
       box(0,3.97,.231,.671,1.01,.13,brass,'bronze')
       box(0,3.97,.315,.564,.915,.074,ink,'timber')
       for(let j=0;j<3;j++)ball(0,3.71+j*.26,.36,.079,.079,.023,brass,'gold')
    }
 }
 function lamp(x,y,z){
    lathe(x,y,z,[[.522,0],[.6,.13],[.31,.341],[.3,.5],[.142,.61],[.183,1.62],[.482,1.742],[.483,1.91],[.3,1.98]],granite,'ashlar',8)
    box(x,y+2.18,z,.52,.55,.52,0xfb9a35,'gold')
    for(const a of [-1,1])for(const b of [-1,1])box(x+a*.31,y+2.21,z+b*.31,.107,.674,.093,granite)
    lathe(x,y+2.49,z,[[.981,0],[.663,.15],[.234,.42],[.16,.59],[.174,.73],[0,.95]],0x5f6557,'rock',6)
 }
 for(let i=0;i<48;i++){
    const z=10-i*1.35
    loc(path(z),hill(z),z,Math.atan2(path(z+.25)-path(z-.25),.5),()=>gate(i),i===0?1.45:1-.016*sin(i*.53))
 }
 for(const a of [-1,1])for(let j=0;j<11;j++){
    const z=17-j*6.92,x=path(z)+a*3.42
    lamp(x,ground(x,z)-.08,z)
 }
 for(let i=0;i<354*(g.mobile?.52:1);i++){
    const z=27-rnd()*93,x=path(z)+(rnd()<.5?-1:1)*(5.63+rnd()*36)
    tree(x,ground(x,z)-.22,z,6+13*rnd(),i%13===0?'sakura':i%3?'cedar':'oak')
 }
 for(let i=0;i<760;i++){
    const z=21-69*rnd(),x=path(z)+(rnd()<.5?1:-1)*(2.18+8*rnd()**2)
    g.rock(x,ground(x,z)-.19,z,.12+.45*rnd(),.24+.23*rnd(),.36,0x59603a)
 }
 plume(()=>[rnd()*15-9,10,19-36*rnd()],{size:.046,flow:[.41,-1.64,-.18],span:7,spread:.47,color:0xffc2bf,soft:false,count:263,alpha:.91})
 for(let j=0;j<330;j++){
    const z=23-rnd()*71,x=path(z)+(j%2?1:-1)*(2.22+2.45*rnd())
    g.blades(x,ground(x,z)-.05,z,.12+.54*rnd(),g.blend(0x497536,0x91a33d,rnd()),6)
 }
 g.ground=(x,z)=>hill(z)
 g.constrain=(x,z)=>[g.clamp(x,path(z)-1.18,path(z)+1.18),z]
}
