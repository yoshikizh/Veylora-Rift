// https://inari.jp/en/map/spot_08/
export const config={
 sky:0x386594,haze:0xcaddac,fog:.0109,soil:0x413a23,clouds:.41,radius:40,focus:[0,3,-6],sun:[.21,.68,.94],
 views:[[.42,2.17,20.34,1.18,3.25,4,57],[1.55,1.79,9,.3,2.34,-1,60],[12,10,14,1,3.1,-3,45]],
 walk:[1.36,16,1.1,2.64,0,-50,50,-51,20]
}
export function build(g){
 const {cos,sin,abs,fractal,s,tint,rnd,loc,box,ball,lathe,tree,cyl,line,plume,surface}=g
 const red=0xe34617,ink=0x212124,granite=0x979486,brass=0xe3af48
 const path=z=>2.36*sin(.066*z)+1.125*cos(.143*z)
 const hill=z=>.144*Math.max(0,9-z)+.085*sin(.71*z)
 const ground=(x,z)=>hill(z)+s(abs(x-path(z)),2.4,7)*(4.95*fractal(x*.23,z*.18)+.16*abs(x)-.61)
 surface(197,126,(x,z)=>[ground(x,z)-.084,g.blend(0x3c321b,0x607833,fractal(x*.39,z*.37))],'mossfloor',0,-22,148)
 g.patch(8,224,(a,b)=>{
    const z=90*b-64
    return [path(z)+(a-.5)*4.38,hill(z),z,tint(granite,.75+.19*rnd()),4.38*a,z]
 },'flagstone')
 function gate(n){
    for(const d of [-1,1]){
       const x=d*1.96
       line([x,0,0],[x*.936,4.46,0],.231,tint(red,.86+.29*rnd()),'lacquer',16,.189)
       for(const h of [.81,.858,3.21,4.14])cyl(x*(1-.0143*h),h,0,.254,.255,.027,0x403024,'bronze',16)
       ball(x*.951,3.47,.219,.043,.043,.019,brass,'brass')
       cyl(x,.42,0,.241,.296,.844,ink,'bronze',16)
       cyl(x,.046,0,.39,.43,.19,granite,'rock')
       cyl(x*.936,4.28,0,.37,.237,.27,ink,'lacquer')
       box(x*1.19,3.56,0,.18,.58,.27,red,'lacquer')
    }
    box(0,3.49,0,5.27,.303,.283,red,'lacquer')
    box(0,3.994,0,.38,.84,.295,red,'lacquer')
    box(0,4.51,0,5.72,.231,.51,red,'lacquer')
    for(let j=-5;j<5;j++){
       const a=.616*(j+.5),high=4.76+.24*(a/3)**4
       box(a,high,0,.633,.244,.639,ink,'lacquer',0,0,.289*(a/3)**3)
    }
    if(n>0&&n%4===0)for(const side of [-1,1]){
       g.panel('votive',side*1.895,2.24,.21,.19,.614)
       for(const y of [1.91,2.576])cyl(side*1.895,y,0,.214,.223,.024,brass,'brass',16)
    }
    if(n%9===0){
       box(0,3.97,.231,.671,1.01,.13,brass,'bronze')
       box(0,3.97,.315,.564,.915,.074,ink,'lacquer')
       g.panel('votive',0,3.97,.363,.547,.9)
    }
 }
 function lamp(x,y,z){
    lathe(x,y,z,[[.522,0],[.6,.13],[.31,.341],[.3,.5],[.142,.61],[.183,1.62],[.482,1.742],[.483,1.91],[.3,1.98]],granite,'ashlar',8)
    box(x,y+2.18,z,.52,.55,.52,0x89431e,'lacquer')
    for(let i=0;i<4;i++)loc(x,y+2.18,z,i*Math.PI/2,()=>g.panel('lantern',0,0,.267,.513,.547))
    for(const a of [-1,1])for(const b of [-1,1])box(x+a*.31,y+2.21,z+b*.31,.107,.674,.093,granite)
    lathe(x,y+2.49,z,[[.981,0],[.663,.15],[.234,.42],[.16,.59],[.174,.73],[0,.95]],0x5f6557,'rock',6)
 }
 for(let i=0;i<48;i++){
    const z=10-i*1.35
    loc(path(z),hill(z),z,Math.atan2(path(z+.25)-path(z-.25),.5),()=>gate(i),i===0?1.45:1-.016*sin(i*.53))
 }
 // A pair of stone kitsune flank the approach. Their turned ears,
 // red bibs, raised tails and key refer to the Inari shrine guardians.
 for(const s of [-1,1]){
    const x=path(13.18)+s*2.367,z=13.18
    loc(x,ground(x,z),z,-s*.368,()=>{
       for(const [y,r,h] of [[.138,.96,.274],[.62,.748,.716],[1.043,.918,.139]])g.dressed(0,y,0,r,h,r*1.296,granite,'lichen')
       ball(0,1.564,0,.269,.494,.419,granite,'basalt',0,.29)
       ball(0,1.952,.247,.229,.46,.214,granite,'basalt',0,.331)
       ball(0,2.292,.357,.264,.231,.268,granite,'basalt')
       line([0,2.252,.43],[0,2.202,.807],.16,granite,'basalt',10,.061)
       ball(0,2.211,.806,.064,.047,.046,ink,'basalt')
       for(const p of [-1,1]){
          line([p*.151,2.391,.336],[p*.193,2.746,.25],.141,granite,'basalt',8,.009)
          line([p*.152,1.844,.277],[p*.149,1.12,.404],.117,granite,'basalt',10,.068)
          ball(p*.136,2.314,.569,.047,.023,.029,ink,'basalt')
       }
       g.pipe([[0,1.217,-.231],[s*.207,1.353,-.41],[s*.25,1.75,-.53],[s*.137,2.07,-.495]],.136,granite,'lichen')
       g.ring(0,2.042,.264,.25,.046,red,'linen')
       box(0,1.878,.513,.432,.344,.043,red,'linen',0,-.133)
       if(s===1){
          line([-.286,2.138,.691],[.292,2.138,.691],.024,brass,'brass')
          g.ring(.314,2.138,.692,.072,.017,brass,'brass',0,0)
          box(-.228,2.092,.692,.073,.086,.052,brass,'brass')
       }
    })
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
    g.rock(x,ground(x,z)-.19,z,.12+.45*rnd(),.24+.23*rnd(),.36,0x728352,'lichen')
 }
 plume(()=>[rnd()*15-9,10,19-36*rnd()],{size:.046,flow:[.41,-1.64,-.18],span:7,spread:.47,color:0xffc2bf,soft:false,count:263,alpha:.91})
 for(let j=0;j<330;j++){
    const z=23-rnd()*71,x=path(z)+(j%2?1:-1)*(2.22+2.45*rnd())
    g.blades(x,ground(x,z)-.05,z,.12+.54*rnd(),g.blend(0x497536,0x91a33d,rnd()),6)
 }
 for(let j=0;j<114;j++){
    const z=20-j*.636,alpha=Math.atan2(path(z+.25)-path(z-.25),.5)
    for(const sign of [-1,1]){
       const x=path(z)+sign*1.58
       g.dressed(x,hill(z)-.013,z,.213,.145,.649,tint(granite,.67+.19*rnd()),'lichen',alpha,Math.atan2(hill(z-.3)-hill(z+.3),.6))
    }
    if(j%4===0)for(const side of [-1,1])g.shrubs(path(z)+side*3.92,z,2.3,2.36,ground,9,.58,j%3?0:0xe56264)
 }
 g.ground=(x,z)=>ground(x,z)
 g.constrain=(x,z)=>[g.clamp(x,path(z)-1.18,path(z)+1.18),z]
}
