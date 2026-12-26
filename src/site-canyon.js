export const config={
 sky:0x286cbc,haze:0xf0b590,fog:.000923,soil:0xa45230,clouds:.294,sun:[-.93,.312,.27],
 radius:447,focus:[0,64,-120],views:[[26,173,142,-16,57,-163,56],[-124,58,23,54,47,-181,50],[36,331,36,4,19,-112,65]],
 walk:[5,124,-42,43,-173,-24,23,101,139]
}
export function build(g){
 const {TAU,sin,cos,abs,s,noise,fractal,rnd,blend,tint,rock,patch,surface,water,blades}=g
 const hues=[0x913821,0xd68046,0xb24e28,0xedaf7a,0xa84224,0xc76f3c,0x924734,0xe29e61,0x984f3c]
 const river=x=>-52+56*sin(.0098*x-.2)+31*sin(.021*x+.5)
 function bed(x,z){
    const d=abs(z-river(x)),n=fractal(.009*x,.011*z)
    const b=(d+76*n-32)*.65
    const shelves=Math.floor(b/26)+s(b%26,15,21)
    return -12+s(d,11,86)*(12+shelves*9+5*n)+s(d,116,390)*96*n
 }
 function mineral(x,y,z){
    const a=(y+109.05+.036*x+.021*z+4*fractal(x*.031,z*.019))
    const band=Math.floor(a*.239)
    return tint(hues[band%hues.length],.58+.5*noise(.038*x,.052*z)+.163*sin(2.77*a)+.071*cos(5.92*a))
 }
 surface(291,1410,(x,z)=>{
    const y=bed(x,z)
    return [y,mineral(x,y,z)]
 },'rock',0,-126,1021)
 water(0,0,-42,1360,296,0x266257,.56,1.34)
 // Build alternating resistant ledges and sloping talus from a stack of
 // irregular contour rings. Bedding is continuous across neighbouring mesas.
 function mesa(x,z,w,h,d){
    const n=g.mobile?48:92
    patch(n,88,(u,v,i,j)=>{
       const a=u*TAU,b=sin(a),e=cos(a)
       const flute=fractal(b*5+x,e*5+z)*.37+noise(15*b+v,15*e+v)*.091
       const r=(1.21-.79*v+flute-.227-.026*Math.floor(j/14)+.083*s(j%14,0,8))*(1-s(j,84,88))
       const px=x+r*w*b,pz=z+r*d*e
       const y=-7+(h+7)*Math.min(1,v*1.053)+2.86*fractal(px*.081,pz*.083)
       return [px,y,pz,mineral(px,y,pz)]
    },'rock',true,true)
 }
 for(const a of [[-178,-18,87,136,55],[158,-146,99,121,81],[10,-244,94,158,104],
    [88,-219,62,92,48],[-121,-241,103,171,87],[-32,182,126,149,61],[197,126,93,113,66]])mesa(...a)
 for(let i=0;i<18;i++){
    const x=rnd()*967-504
    mesa(x,-312-218*rnd(),83+56*rnd(),96+131*rnd(),81)
 }
 const floor=(x,z)=>137.4+2.61*fractal(.082*x,.077*z)-s(Math.hypot(x*.88,z-142),47,56)*138
 surface(112,148,(x,z)=>[floor(x,z),blend(0xc47747,0xe8b078,noise(.21*x,.16*z))],'rock',0,138,138)
 g.ground=floor
 for(let i=0;i<177;i++){
    const x=78*rnd()-39,z=99+42*rnd(),a=.12+1.63*rnd()**3
    rock(x,floor(x,z),z,a,a*.35,a*.73,tint(0xb7613a,.67+.41*rnd()))
    if(i%6===0)blades(x,floor(x,z),z,1.16,0x666035)
 }
 g.birds(67,122,-50,106,7)
}
