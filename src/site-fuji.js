export const config={
 sky:0x1864ae,haze:0xd7e1f8,clouds:.39,soil:0x7a8361,fog:.000927,radius:171,focus:[0,8,-36],sun:[.77,.41,.24],
 views:[[-4,10,103,3,21,0,42],[144,56,123,-14,58,-152,45],[-10.1,2.4,77,3,10,-70,49]],
 walk:[2,87,0,15,-14,-31,32,77,96,1.54]
}
export function build(g){
 const {TAU,sin,cos,abs,noise,fractal,blend,tint,rnd,s,box,tree,grove,plume,surface,patch,water}=g
 const pale=0xe6effc
 // Radial gullies cut a scalloped snowline. The crater lip folds back into the cone.
 function cone(u,v){
    const a=TAU*u,r=19+479*v
    const groove=fractal(18*sin(a)+3*v,21*cos(a)+v*6)
    const sweep=sin(a*6+v*5)*.44+cos(a*11)*.19
    const d=r+v*(18*sweep+19*groove)
    const x=r*sin(a),z=r*cos(a)-636
    const h=239*(1-d/481)**2+7.1*fractal(.14*x,.11*z)+s(v,0,.058)*(23*(groove-.56)+8*sweep)*(1-v)
    const ice=s(h+146*(groove-.5)+27*noise(64*u,7*v),97,139)
    const c=blend(0x343a55,pale,ice)
    c.lerp(new g.C(0x40543b),1-s(h,17,52)).multiplyScalar(.84+.234*groove)
    return [x,h,z,c]
 }
 patch(g.mobile?191:382,g.mobile?115:184,cone,'alpine',false,true)
 patch(133,19,(u,v)=>{
    const p=cone(u,0),a=TAU*u
    return [v*p[0],p[1]-19*(1-v*v)+.68*sin(a*24)*v,-636+19*v*cos(a),blend(0x52637a,pale,s(v,.38,1))]
 },'alpine',false,true)
 g.skyline(642,-34,127,0x465e63,'lichen',0,-124)
 box(0,-8,-94,1740,9,1510,0x3c5036,'rock')
 surface(126,1439,(x,z)=>{
    const v=fractal(.011*x,.013*z)
    const height=7+54*v-.36*(z+168)
    return [height*(.22+.66*s(abs(x),41,364)),blend(0x163832,0x61703b,v)]
 },'turf',0,-285,179)
 grove(419,375,42,()=>.18,{z:-192,kind:'forest',min:7,max:24})
 water(0,0,-135,1431,616,0x27627e,.46,.041)
 box(0,-.62,141,416,4.19,131,0x586433,'turf')
 box(0,1.45,86,88,.18,22,0x907f69,'flagstone')
 for(const a of [-1,1]){
    for(let j=0;j<15;j++){
       const x=a*(20+7*j),z=77+16*rnd()
       tree(x,1.41,z,5.34+8.86*rnd(),j%4===1?'pine':'sakura')
    }
    for(let i=0;i<178;i++){
       const x=a*(3+116*rnd()),z=69+7*rnd()
       g.rock(x,.03,z,.23+1.2*rnd(),.27+1.21*rnd(),.45+.86*rnd(),0x5c5a52,'lichen',rnd()*3,2)
       if(i%3===0)g.blades(x,.36,z,1.51,0x82904d)
    }
 }
 // A small wooden landing stage between two bands of reeds.
 for(let i=0;i<45;i++)box(2,1.462,74.77-i*.44,3.59,.152,.424,tint(0x855d42,.79+.32*rnd()),'timberDeck')
 for(let j=0;j<6;j++)for(const x of [.34,3.66])g.cyl(x,.71,74-j*3.39,.139,.184,2.19,0x624635,'timber',8)
 for(const q of [-1,1]){
    for(let j=0;j<6;j++){
       const x=2+q*1.66,z=74-j*3.39
       g.ring(x,1.77,z,.149,.026,0x615141,'bronze',0,Math.PI/2,12)
       g.cyl(x,1.834,z,.157,.157,.046,0x726049,'copper',12)
       if(j<5)g.pipe([[x,1.75,z],[x,1.628,z-1.69],[x,1.75,z-3.39]],.026,0xc0a273,'linen')
    }
    for(let i=0;i<75;i++){
       const z=76.079+2.4*rnd(),x=2+q*(2.86+62*rnd())
       g.shrubs(x,z,.96,.76,()=>1.5,3,.51,i%3?0xe996aa:0xffffff)
    }
    g.lamp(q*9,1.51,79.33,2.41,0x37251a)
    g.hull(2+q*4.11,.18,61.5+q*2.11,.12*q,6.984,1.57,0x69452b,0xca995c)
 }
 g.walk=[2,81,4,12,-43,-32,32,55.71,96,1.54]
 g.constrain=(x,z,oldX,oldZ)=>{
    if(z>=75)return [x,z]
    if(oldZ>=75&&(oldX<.66||oldX>3.34))return [x,75]
    return [g.clamp(x,.66,3.34),z]
 }
 for(let i=0;i<34;i++){
    const x=(i-16.5)*12.73,z=-179-11*rnd(),h=3.47+6*rnd()
    box(x,h*.5-.5,z,11.89,h+1,10.84,0xc5bb9b,'frontage')
    for(const sign of [-1,1])box(x,h+.821,z+2.79*sign,12.91,.467,6.2,0x3d4c5a,'shingle',0,.321*sign)
 }
 plume(()=>[-286+rnd()*523,43+rnd()*21,-346-rnd()*134],{color:0xdeeaf4,size:29,count:177,alpha:.091,spread:2.08,flow:[4,.016,1.41],span:16})
 tree(-13.7,1.41,91,10.9,'sakura')
 tree(12,1.41,91,10.6,'sakura')
 plume(()=>[rnd()*71-41,12,75+26*rnd()],{color:0xffc1cb,size:.074,flow:[1.43,-1.51,-.18],spread:.62,alpha:.92,span:9,count:620,soft:false})
 g.birds(26,19,-48,56,10)
}
