export const config={
 sky:0x245e9e,haze:0xffc998,soil:0xae5831,clouds:.04,fog:.00124,sun:[-.95,.209,.297],radius:174,focus:[0,5,-4],
 views:[[-43,37,83,13,10,-80,46],[-8,8.12,1,-23,5.7,-11,54],[127,102,60,9,5,-67,49]],
 walk:[-14,6,-29,5,-9,-42,68,-18,69]
}
export function build(g){
 const {PI,TAU,cos,sin,noise,fractal,lerp,s,rnd,blend,tint,box,rock,water,line,ball,loc,tree,plume}=g
 // Curved crest lines separate a long windward face from the steeper slip face.
 const basin=(x,z)=>Math.hypot(.84*(x-53),z+17)+2.8*(noise(.13*x,.11*z)-.5)
 function terrain(x,z){
    const warp=noise(.0051*x,.0068*z)
    const d=.057*x+.032*z+4.38*warp+1.21*sin(.032*z+.022*x)
    const phase=(d/TAU+45)%1
    const ridges=phase<.728?(phase/.728)**1.81:1-(phase-.728)/.272
    const crest=8.75+24*noise(x*.0071,z*.0098)
    const lip=1.3*Math.exp(-(((phase-.727)*26)**2))*(.43+noise(.13*x,.08*z))
    const primary=crest*ridges+lip+5.72*(sin(.032*z-.034*x)+1)
    const q=fractal(x*.043,z*.021)
    const low=1.03+6.12*q+1.27*sin(x*.088+z*.063)
    const near=s(Math.hypot(x*.88,z*.97),54,118)
    return lerp(-3,lerp(low,primary+q*7.57,near),s(basin(x,z),14,36))
 }
 function surface(n,outer,inner=0){
    const m=g.mobile?Math.round(n*.69):n
    g.patch(m,Math.ceil(m*.55),(u,v)=>{
       const a=TAU*u,d=inner+(outer-inner)*v
       const x=sin(a)*d,z=cos(a)*d,h=terrain(x,z)
       const sand=blend(0xb75d2d,0xffc27b,.32+.39*fractal(x*.047,z*.053)+h*.009)
       const c=blend(sand,0x977443,(1-s(h,-.2,2.94))*(1-s(basin(x,z),20,29)))
       return [x,h-.18*s(d,251,450),z,c]
    },'sand',false,true)
 }
 surface(396,262,.001);surface(320,1241,250)
 g.ground=terrain
 g.skyline(784,6,85,0xcd814b,'sandstone')
 g.constrain=(x,z,ox,oz)=>basin(x,z)<24?[ox,oz]:[x,z]
 water(53,.061,-17,62,54,0x236860,.45,.081)
 for(let j=0;j<41;j++){
    const a=rnd()*TAU,r=27+6*rnd(),x=53+1.19*r*sin(a),z=-17+r*cos(a)
    tree(x,terrain(x,z)-.07,z,4+11*rnd(),'palm')
    g.blades(x+1,terrain(x+1,z),z,.82,0x536024)
 }
 // Dark, water-worn pebbles and clumps of reeds follow the water line.
 g.rubble(53,-17,58,51,terrain,522,[0x734433,0xc99762],'sandstone',.52,(x,z)=>basin(x,z)>19)
 for(let j=0;j<102;j++){
    const a=rnd()*TAU,r=22+3.5*rnd(),x=53+1.19*r*sin(a),z=-17+r*cos(a)
    const h=terrain(x,z)
    if(h>-.19&&h<1.88)g.blades(x,h-.035,z,.5+.98*rnd(),0x787330)
 }
 for(let j=0;j<320;j++){
    const x=116*rnd()-59,z=120*rnd()-42,r=.031+.81*rnd()**4
    if(j%11===0)g.blades(x,terrain(x,z),z,r+.42,0x906927)
    else rock(x,terrain(x,z)-.02,z,r,r*.37,.63*r,tint(0x754630,.53+.67*rnd()),'sandstone')
 }
 // A caravan gives the scale of the nearer ridgeline.
 for(let i=0;i<6;i++){
    const x=-36+4*i,z=2*Math.sin(i*.71)-7,y=terrain(x,z),hide=i%2?0x86401d:0x975326
    const blanket=i%2?0x9e372d:0x214054,cord=0xc19f6f
    loc(x,y,z,.08+.24*sin(i-1),()=>{
       ball(0,1.369,0,1.01,.51,.369,hide,'linen')
       ball(-.1,1.67,0,.577,.538,.31,hide,'linen')
       for(const a of [-1,1])for(const b of [-1,1]){
          const cx=.616*a,shift=.182*sin(i+b*PI*.4+a*1.39)
          ball(cx,1.25,b*.19,.242,.381,.155,hide,'linen',0,0,-.07*a)
          const knee=[cx+shift,.539,b*.204],foot=[cx+shift*1.38,.087,b*.212]
          line([cx,1.18,b*.19],knee,.123,hide,'linen',9,.056)
          ball(...knee,.079,.092,.072,hide,'linen')
          line(knee,foot,.05,hide,'linen',8,.044)
          ball(foot[0]+.032,.038,foot[2],.117,.086,.066,0x553321,'linen')
       }
       g.pipe([[-.86,1.61,0],[-1.07,1.26,.07],[-1.11,.64,.18]],.036,hide,'linen')
       ball(-1.11,.66,.18,.054,.142,.055,0x462e20,'linen')
       line([.64,1.15,0],[1.01,1.47,0],.224,hide,'linen',12,.167)
       line([1.01,1.47,0],[1.19,2.101,0],.168,hide,'linen',12,.112)
       ball(1.016,1.476,0,.165,.174,.171,hide,'linen')
       ball(1.26,2.143,0,.237,.157,.116,hide,'linen')
       ball(1.455,2.089,0,.156,.104,.099,0x9e6738,'linen')
       for(const a of [-1,1]){
          ball(1.12,2.258,a*.086,.051,.108,.049,hide,'linen',0,0,.48)
          ball(1.305,2.187,a*.111,.029,.027,.017,0x251918,'glass')
          ball(1.548,2.123,a*.067,.022,.011,.019,0x35271f,'bronze')
          g.pipe([[-.1,1.89,a*.36],[.705,1.409,a*.39],[1.1,1.49,a*.21],[1.453,2.06,a*.104]],.013,cord,'linen')
          g.pipe([[1.114,2.19,a*.113],[1.42,2.087,a*.113],[1.421,2.217,0]],.012,0x59261b,'linen')
          g.dressed(-.04,1.376,a*.421,.672,.412,.229,blanket,'linen',0,a*.092)
          for(let k=-2;k<=2;k++)box(k*.12-.04,1.38,a*.546,k%2?.026:.041,.399,.013,k%2?0xc79042:0xcab089,'linen',0,a*.092)
          for(let k=-2;k<=2;k++)ball(k*.131-.04,1.153,a*.505,.023,.05,.026,cord,'linen')
       }
       for(const a of [-.42,.29])g.pipe([[a,1.25,-.399],[a,1.84,-.31],[a,2.141,0],[a,1.84,.31],[a,1.25,.399]],.041,0x4f3222,'timber')
    })
 }
 plume(()=>{
    const x=rnd()*221-122,z=rnd()*127-96
    return [x,terrain(x,z)+.11,z]
 },{color:0xffc184,count:876,size:1.61,flow:[6.61,.326,-1.07],spread:.54,span:4.35,alpha:.21})
}
