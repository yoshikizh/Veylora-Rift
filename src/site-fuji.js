export const config={
 sky:0x1864ae,haze:0xd7e1f8,clouds:.39,soil:0x7a8361,fog:.000927,radius:171,focus:[0,8,-36],sun:[.77,.41,.24],
 views:[[-4,10,103,3,21,0,42],[144,56,123,-14,58,-152,45],[-10.1,2.4,77,3,10,-70,49]],
 walk:[2,87,0,15,-14,-31,32,77,96,1.54]
}
export function build(g){
 const {TAU,sin,cos,abs,noise,fractal,blend,tint,rnd,s,box,tree,grove,plume,surface,patch,water}=g
 const pale=0xe6effc
 // Radial gullies cut a scalloped snowline. The crater lip folds back into the cone.
 patch(g.mobile?173:326,142,(u,v)=>{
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
 },'rock',false,true)
 box(0,-8,-94,1740,9,1510,0x3c5036,'rock')
 surface(126,1439,(x,z)=>{
    const v=fractal(.011*x,.013*z)
    const height=7+54*v-.36*(z+168)
    return [height*(.22+.66*s(abs(x),41,364)),blend(0x163832,0x61703b,v)]
 },'turf',0,-285,179)
 grove(419,375,42,()=>.18,{z:-192,kind:'forest',min:7,max:24})
 water(0,0,-135,1431,616,0x27627e,.46,.041)
 box(0,-.62,141,416,4.19,131,0x586433,'turf')
 box(0,1.45,86,88,.18,22,0x947960,'paving')
 for(const a of [-1,1]){
    for(let j=0;j<15;j++){
       const x=a*(20+7*j),z=77+16*rnd()
       tree(x,1.41,z,5.34+8.86*rnd(),j%4===1?'pine':'sakura')
    }
    for(let i=0;i<178;i++){
       const x=a*(3+116*rnd()),z=69+7*rnd()
       g.rock(x,.03,z,.23+1.2*rnd(),.27+1.21*rnd(),.45+.86*rnd(),0x5a584f)
       if(i%3===0)g.blades(x,.36,z,1.51,0x82904d)
    }
 }
 // A small wooden landing stage between two bands of reeds.
 for(let i=0;i<45;i++)box(2,1.462,74.77-i*.44,3.59,.152,.424,tint(0x875b3b,.74+.41*rnd()),'timber')
 for(let j=0;j<6;j++)for(const x of [.34,3.66])g.cyl(x,.71,74-j*3.39,.139,.184,2.19,0x624635,'timber',8)
 g.walk=[2,81,4,12,-43,-32,32,55.71,96,1.54]
 g.constrain=(x,z,oldX,oldZ)=>{
    if(z>=75)return [x,z]
    if(oldZ>=75&&(oldX<.66||oldX>3.34))return [x,75]
    return [g.clamp(x,.66,3.34),z]
 }
 for(let i=0;i<72;i++){
    const x=-128+256*rnd()
    box(x,4,-168,9+8*rnd(),5+5*rnd(),11,0xc5bb9b,'plaster')
    box(x,9.03,-168,15,1.79,13,0x4d5061,'tile')
 }
 tree(-13.7,1.41,91,10.9,'sakura')
 tree(12,1.41,91,10.6,'sakura')
 plume(()=>[rnd()*71-41,12,75+26*rnd()],{color:0xffc1cb,size:.074,flow:[1.43,-1.51,-.18],spread:.62,alpha:.92,span:9,count:620,soft:false})
 g.birds(26,19,-48,56,10)
}
