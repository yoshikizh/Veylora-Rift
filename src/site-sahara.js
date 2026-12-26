export const config={
 sky:0x245e9e,haze:0xffc998,soil:0xae5831,clouds:.04,fog:.00124,sun:[-.95,.209,.297],radius:174,focus:[0,5,-4],
 views:[[-43,37,83,13,10,-80,46],[28,10,49,4,6,-41,55],[127,102,60,9,5,-67,49]],
 walk:[-3,41,-11,4,-22,-41,18,17,69]
}
export function build(g){
 const {PI,TAU,cos,sin,noise,fractal,lerp,s,rnd,blend,tint,box,rock,water,line,ball,loc,tree,plume}=g
 // Curved crest lines separate a long windward face from the steeper slip face.
 const basin=(x,z)=>Math.hypot(.84*(x-53),z+17)
 function terrain(x,z){
    const warp=noise(.0051*x,.0068*z)
    const d=.057*x+.032*z+4.38*warp+1.21*sin(.032*z+.022*x)
    const phase=(d/TAU+45)%1
    const ridges=phase<.728?(phase/.728)**1.81:1-(phase-.728)/.272
    const crest=8.75+24*noise(x*.0071,z*.0098)
    const primary=crest*ridges+5.72*(sin(.032*z-.034*x)+1)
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
       const c=blend(0xb75d2d,0xffc27b,.36+.37*fractal(x*.047,z*.053)+h*.009)
       return [x,h-.18*s(d,251,450),z,c]
    },'sand',false,true)
 }
 surface(396,262,.001);surface(320,1241,250)
 g.ground=terrain
 water(53,.061,-17,62,54,0x236860,.45,.081)
 for(let j=0;j<41;j++){
    const a=rnd()*TAU,r=27+6*rnd(),x=53+1.19*r*sin(a),z=-17+r*cos(a)
    tree(x,terrain(x,z)-.07,z,4+11*rnd(),'palm')
    g.blades(x+1,terrain(x+1,z),z,.82,0x536024)
 }
 for(let j=0;j<320;j++){
    const x=116*rnd()-59,z=120*rnd()-42,r=.031+.81*rnd()**4
    if(j%11===0)g.blades(x,terrain(x,z),z,r+.42,0x906927)
    else rock(x,terrain(x,z)-.02,z,r,r*.37,.63*r,tint(0x754630,.53+.67*rnd()))
 }
 // A caravan gives the scale of the nearer ridgeline.
 for(let i=0;i<6;i++){
    const x=-36+4*i,z=2*Math.sin(i*.71)-7,y=terrain(x,z),hide=i%2?0x86401d:0x975326
    loc(x,y,z,.32,()=>{
       ball(0,1.369,0,1.01,.51,.369,hide,'linen')
       ball(-.1,1.67,0,.577,.538,.31,hide,'linen')
       line([.74,1.43,0],[1.04,2.1,0],.237,hide,'timber',10,.117)
       ball(1.19,2.138,0,.296,.134,.116,hide,'linen')
       for(const a of [-1,1])for(const b of [-1,1]){
          const cx=.62*a,shift=.23*sin(i+b*PI*.4)
          line([cx,1.21,b*.19],[cx+shift,.56,b*.204],.108,hide,'timber',7,.057)
          line([cx+shift,.56,b*.204],[cx+shift*1.3,-.126,b*.21],.062,hide,'timber')
       }
       box(0,1.64,0,.77,.431,.79,i%2?0x882621:0x263e56,'linen')
    })
 }
 plume(()=>{
    const x=rnd()*221-122,z=rnd()*127-96
    return [x,terrain(x,z)+.11,z]
 },{color:0xffc184,count:876,size:1.61,flow:[6.61,.326,-1.07],spread:.54,span:4.35,alpha:.21})
}
