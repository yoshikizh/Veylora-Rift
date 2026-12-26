export const config={
 sky:0x3580b9,haze:0xffda9f,fog:.00157,soil:0xce9252,clouds:.145,radius:198,focus:[-13,9,-50],
 sun:[-.88,.41,.72],views:[[68,29,126,-25,32,-45,46],[-12,13,71,14,11,27,40],[169,207,286,-69,40,-140,52]],
 walk:[12,65,12,13,24,-46,59,46,93,0]
}
export function build(g){
 const {PI,sin,cos,s,fractal,tint,blend,rnd,box,loc,lathe,ball,rock,surface,patch}=g
 const buff=0xd3a46b,pale=0xecd2a3
 const floor=(x,z)=>s(Math.hypot(x,z),112,240)*(18*fractal(x*.013,z*.015)+3*sin(x*.043)-8)
 surface(186,1860,(x,z)=>[floor(x,z)-.036,blend(0xb87941,0xe8bf84,fractal(x*.037,z*.028))],'sand',0,-122)
 function pyramid(x,z,w,h,n,cap=0){
    const rise=h/n
    for(let i=0;i<n;i++){
       const a=w*(1-i/n)
       box(x,rise*(i+.5),z,a,rise*1.007,a,tint(i>n-cap?pale:buff,.78+.336*rnd()),'ashlar')
    }
    if(cap){
       const side=.5*w*cap/n
       for(let j=0;j<4;j++)loc(x,h-rise*cap,z,j*PI/2,()=>{
          patch(18,15,(u,v)=>[(u-.5)*2*side*(1-v),rise*cap*v,(side+.9)*(1-v),tint(pale,.78+.22*rnd())],'plaster',true)
       })
    }
    box(x,-5,z,w+3,10,w+3,buff)
 }
 pyramid(-92,-146,193,122,155)
 pyramid(75,-124,116,79,116,18)
 pyramid(-256,-141,89,55,70)
 for(let i=0;i<3;i++)pyramid(-112-39*i,1,31,20,24)
 for(let j=0;j<16;j++)for(let i=0;i<6;i++){
    box(-62-j*6,rnd()*1.28,17+8*i,5.8,2.4,7.19,tint(buff,.83+.21*rnd()))
 }
 // The body is cut from a limestone ridge, with an enclosing trench.
 loc(12,0,17,0,()=>{
    const core=0xb78651,skin=0xdca974
    for(let i=0;i<19;i++){
       const y=i*.409,sz=1-.029*i
       ball(0,y,-10+4*sz,7.9*sz+.79,1.04,sz*18+3,tint(core,.78+.27*rnd()))
    }
    for(const sign of [-1,1]){
       box(sign*5,1.2,12,4.01,2.41,24,skin)
       ball(sign*5,1.82,9,2.01,1.21,13,core)
       for(let j=0;j<4;j++)ball(sign*5+j-1.5,1.24,23,.602,.94,2.37,skin)
       ball(sign*5,3.41,-12,3.48,3.55,8.18,core)
       box(sign*14,1.35,-4,1.8,4.2,61,tint(core,1.13))
    }
    lathe(0,4.91,3,[[5.78,0],[4.46,3.48],[2.85,5.67],[3.5,7.94]],skin,'rock',22)
    // Flared headdress with alternating weathered bands.
    for(const sign of [-1,1]){
       patch(19,37,(u,v)=>[sign*(1.48+u*(3.67-.86*v+1.25*sin(v*PI))),6+v*10.3,
          6.51-4.3*u*u+1.07*sin(v*5.8),tint(core,.82+.124*cos(v*95))])
       ball(sign*3.3,12,3,1.98,4.27,3.37,core)
       ball(sign*2.52,13.28,6.17,.54,1.019,.41,skin)
    }
    ball(0,13.176,4.93,3.21,4.23,2.92,skin)
    ball(0,11.99,6.86,2.02,2.12,.97,skin)
    for(const a of [-1,1]){
       ball(a*1.08,13.8,7.51,.902,.26,.334,0x946438,'rock',0,0,.11*a)
       ball(a*1.08,13.96,7.56,.855,.184,.37,skin)
       ball(a*1.68,12.94,7.19,.865,.697,.55,0xc09057)
    }
    ball(0,13.03,7.84,.368,.645,.26,core)
    ball(0,11.88,7.71,1.04,.239,.245,core)
    ball(0,11.62,7.75,.96,.164,.18,skin)
    ball(0,16.043,4.42,4.37,1.86,3.94,core)
    box(0,16.31,7.87,.68,1.29,.42,skin)
 })
 for(let i=0;i<620;i++){
    const x=220*rnd()-110,z=120*rnd()-21,b=.08+.68*rnd()**3
    rock(x,floor(x,z)-.051,z,b,b*.47,b*.79,tint(buff,.67+.37*rnd()))
 }
 g.plume(()=>[rnd()*292-180,rnd()*2,-92+158*rnd()],{count:513,size:4.7,flow:[7.4,.47,.2],color:0xffd497,spread:.66,alpha:.145,span:6})
}
