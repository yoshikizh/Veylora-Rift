export const config={
 sky:0x286cbc,haze:0xd5b49c,fog:.001178,soil:0xa45230,clouds:.294,sun:[-.93,.312,.27],
 radius:447,focus:[0,64,-120],views:[[7,170,147,-13,61,-168,55],[-124,58,23,54,47,-181,50],[36,331,36,4,19,-112,65]],
 walk:[5,124,-42,43,-173,-24,23,101,139]
}
export function build(g){
 const {TAU,sin,cos,abs,s,noise,fractal,rnd,blend,tint,rock,patch,surface,water,blades}=g
 const hues=[0x975342,0xc77d58,0xa45239,0xdba780,0x9a5447,0xb97651,0x935548,0xd09973,0xa56049]
 const river=x=>-52+56*sin(.0098*x-.2)+31*sin(.021*x+.5)
 function bed(x,z){
    const d=abs(z-river(x)),n=fractal(.009*x,.011*z)
    const b=(d+76*n-32)*.65
    const shelves=Math.floor(b/26)+s(b%26,15,21)
    return -12+s(d,11,86)*(12+shelves*9+5*n)+s(d,116,390)*96*n
 }
 function mineral(x,y,z){
    const a=(y+109.05+.036*x+.021*z+4*fractal(x*.031,z*.019))
    const band=Math.floor(a*.083+.135*sin(a*.118))
    const dusty=blend(hues[band%hues.length],0xc29a78,.13+.34*fractal(.019*x,.027*z))
    return tint(dusty,.65+.45*noise(.038*x,.052*z)+.078*sin(2.77*a)+.041*cos(5.92*a))
 }
 surface(291,1410,(x,z)=>{
    const y=bed(x,z)
    return [y,mineral(x,y,z)]
 },'strata',0,-126,1021)
 g.skyline(602,38,174,0xb86e4c,'strata',0,-123)
 water(0,0,-42,1360,296,0x266257,.56,1.34)
 // Build alternating resistant ledges and sloping talus from a stack of
 // irregular contour rings. Bedding is continuous across neighbouring mesas.
 function mesa(x,z,w,h,d){
    const n=g.mobile?52:108
    const grooves=Math.floor(16+w*.13)
    patch(n,88,(u,v,i,j)=>{
       const a=u*TAU,b=sin(a),e=cos(a)
       const flute=fractal(b*5+x,e*5+z)*.37+noise(15*b+v,15*e+v)*.091
       // Layer heights follow worn sediment beds rather than contour indices.
       const erode=fractal(9*b+v*1.67,11*e+v*.73)
       const fault=.13*Math.pow(.5+.5*sin(grooves*a+4.8*flute+sin(v*3.8+3*a)),3.4)
       const level=v*1.053*(h+7)-7+.019*x+.031*z+4.9*(erode-.47)
       const bench=1.043-.409*s(v,0,.38)-.24*s(v,.54,.79)-.096*v
       const ledge=.036*noise(1.65,level*.14)+.009*sin(level*1.37)-.017*s(level,57,65)
       const r=Math.max(.034,bench+(flute-.215)*1.124+ledge-fault*s(v,0,.32)+.147*(erode-.52))*(1-s(j,84,88))
       const px=x+r*w*b,pz=z+r*d*e
       const y=-7+(h+7)*Math.min(1,v*1.053)+2.86*fractal(px*.081,pz*.083)
       return [px,y,pz,tint(mineral(px,y,pz),1-.08*noise(2.16,level*.23)-fault*1.73)]
    },'strata',true,true)
 }
 for(const a of [[-178,-18,87,136,55],[158,-146,99,121,81],[10,-244,94,158,104],
    [88,-219,62,92,48],[-121,-241,103,171,87],[-32,182,126,149,61],[197,126,93,113,66]])mesa(...a)
 for(let i=0;i<14;i++){
    const x=rnd()*967-504
    mesa(x,-312-218*rnd(),83+56*rnd(),96+131*rnd(),81)
 }
 // Freestanding spurs and talus give the cliff a broken outer edge.
 for(const [x,z,r,h] of [[-84,-167,24,84],[-69,-156,13,70],[84,-106,26,88],[103,-92,18,62],[-151,46,24,104]]){
    mesa(x,z,r,h,r*1.17)
    for(let i=0;i<39;i++){
       const X=x+r*(rnd()-.5)*3.3,Z=z+(rnd()-.5)*r*3.2,y=bed(X,Z),a=1+4.61*rnd()**2
       rock(X,y,Z,a,a*(.38+.54*rnd()),a*.86,mineral(X,y+17,Z),'strata')
    }
 }
 const floor=(x,z)=>137.4+2.61*fractal(.082*x,.077*z)-s(Math.hypot(x*.88,z-142)+4*noise(.177*x,.118*z),47,59)*138
 surface(112,148,(x,z)=>[floor(x,z),blend(0xc47747,0xe8b078,noise(.21*x,.16*z))],'sandstone',0,138,138)
 g.ground=floor
 for(let i=0;i<177;i++){
    const x=78*rnd()-39,z=99+42*rnd(),a=.12+1.63*rnd()**3
    rock(x,floor(x,z),z,a,a*.35,a*.73,tint(0xb7613a,.67+.41*rnd()),'strata')
    if(i%6===0)blades(x,floor(x,z),z,1.16,0x666035)
 }
 g.rubble(0,117,47,36,floor,435,[0xa35a37,0xebb77e],'sandstone',.43)
 for(const a of [-1,1]){
    g.shrubs(a*18,118,10,33,floor,22,1.14)
    for(let i=0;i<7;i++){
       const x=a*(17+18*rnd()),z=111+29*rnd()
       g.tree(x,floor(x,z)-.18,z,2.25+3*rnd(),'pine',0x536336)
    }
 }
 // Overlook fence follows the ledge along the path.
 let last
 for(let j=-13;j<=13;j++){
    const x=j*1.67,z=102+.014*x*x,y=floor(x,z)
    g.cyl(x,y+.38,z,.068,.091,1.45,0x413b31,'steel',10)
    g.dressed(x,y,z,.32,.24,.32,0xab704c,'sandstone')
    if(last)for(const d of [.37,.72,1.07])g.line([last.x,last.y+d,last.z],[x,y+d,z],d>1?.07:.029,0x51372b,d>1?'timber':'steel',9)
    last={x,y,z}
 }
 g.birds(67,122,-50,106,7)
}
