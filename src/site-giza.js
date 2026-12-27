// https://egymonuments.gov.eg/monuments/the-great-sphinx/
// https://egymonuments.gov.eg/monuments/pyramid-complex-of-khafre-khefren/
// https://egymonuments.gov.eg/en/monuments/the-great-pyramid/
export const config={
 sky:0x3580b9,haze:0xffda9f,fog:.00157,soil:0xce9252,clouds:.145,radius:198,focus:[-13,9,-50],
 sun:[-.88,.41,.72],views:[[68,29,126,-25,32,-45,46],[-12,13,71,14,11,27,40],[367,338,388,-59,45,-181,50]],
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
       box(x,rise*(i+.5),z,a,rise*1.007,a,tint(i>n-cap?pale:buff,.82+.274*rnd()),'oldstone')
       if(i<9&&!g.low){
          const count=Math.ceil(a/3.36)
          for(let j=0;j<count;j++){
             const offset=(j+.5-count*.5)*a/count
             g.dressed(x+offset,rise*(i+.5),z+a*.5+.06,a/count-.037,rise*.949,.38,tint(buff,.69+.47*rnd()),'sandstone')
          }
       }
    }
    if(cap){
       const side=.5*w*cap/n
       for(let j=0;j<4;j++)loc(x,h-rise*cap,z,j*PI/2,()=>{
          patch(18,15,(u,v)=>[(u-.5)*2*side*(1-v),rise*cap*v,(side+.9)*(1-v),tint(pale,.78+.22*rnd())],'limestone',true)
       })
    }
    box(x,-5,z,w+3,10,w+3,buff)
 }
 // Relative heights, the surviving casing on Khafre, and a diagonal
 // complex rather than three equally spaced pyramids abreast.
 pyramid(-179,-402,230,139,201)
 pyramid(3,-151,215,136,193,27)
 pyramid(193,-99,104,62,65)
 for(let j=0;j<3;j++)pyramid(141+j*47,-12,38,23,31)
 // The causeway joins the lower temple by the Sphinx. The lower courses
 // and the T-shaped granite colonnade survive without their roof.
 for(let i=0;i<43;i++){
    const z=27-i*1.709,x=49-i*.869
    for(const s of [-1,1])g.dressed(x+s*3.4,.18+.026*i,z,1.18,1.26+.045*i,1.94,buff,'limestone',.468)
    box(x,.053+.04*i,z,6.44,.464,1.936,pale,'flagstone',.468)
 }
 for(const sign of [-1,1]){
    box(63+sign*13.41,2.471,32,2.71,5.08,27.4,buff,'oldstone')
    box(63,2.432,32+sign*13.41,27.4,5.1,2.71,buff,'oldstone')
    for(let i=0;i<6;i++){
       g.dressed(63+sign*3.4,2.052,23.218+i*3.52,1.41,4.106,1.43,0xa96d51,'basalt')
       if(i<4)box(63+sign*3.4,4.716,24.949+i*3.52,1.419,1.279,3.479,0xb27759,'basalt')
    }
 }
 g.skyline(720,0,93,0xae7850,'sandstone')
 for(let i=0;i<3;i++)pyramid(-330,-451+55*i,47,30,36)
 for(let j=0;j<16;j++)for(let i=0;i<6;i++){
    box(-62-j*6,rnd()*1.28,17+8*i,5.8,2.4,7.19,tint(buff,.83+.21*rnd()))
 }
 // Limestone strata wrap around the animal and continue down the trench.
 loc(12,0,17,0,()=>{
    const core=0xbb8958,skin=0xd7ac77
    const {exp,abs,max,cos,sin,sqrt,PI}=Math
    const bump=(x,y)=>exp(-x*x-y*y)
    const strata=(y,x)=>.94+.09*cos(y*5.7+.31*sin(.59*x))+.07*cos(y*11.2)+.12*(fractal(x*.39,y*.83)-.5)
    function loft(profile,v){
       const f=v*(profile.length-1),j=Math.min(profile.length-2,Math.floor(f)),q=f-j
       return profile[j].map((p,i)=>g.lerp(p,profile[j+1][i],q))
    }
    const back=[[-26,.06,1],[-24,6.67,4.12],[-18,8.79,6.72],[-9,7.31,6.41],[-3,7.65,7.09],[2,7.31,8.96],[6,6.12,9.01],[9,5.52,6.7],[11,4.8,3.2],[12,.07,1]]
    patch(66,86,(u,v)=>{
       const [z,r,h]=loft(back,v),a=(u-.5)*PI,b=sin(a)
       const y=h*cos(a)**.58-.19+.21*sin(.57*z)
       const x=b*r*strata(y,z)+.104*cos(1.8*z)
       return [x,y,z,tint(core,.79+.17*cos(a)+.14*sin(y*3.9+.16*x))]
    },'sandstone')
    for(const side of [-1,1]){
       patch(38,43,(u,v)=>{
          const z=3.1+22.32*v,arc=(u-.5)*PI
          const w=2.33-.47*sin(v*PI)
          const pad=1-.37*s(v,.92,1)
          const x=side*4.81+sin(arc)*w*pad
          const y=(1.92+3.83*(1-v)**4+.71*s(v,.75,1))*cos(arc)**.44-.24
          return [x,y,z,tint(skin,.88+.12*strata(y,z))]
       },'sandstone')
       for(let j=0;j<4;j++)ball(side*4.84+j*1.02-1.53,.77,24.28,.586,1.26,1.68,skin,'sandstone',0,0,.041*side)
       patch(68,31,(u,v)=>{
          const z=u*63-35,cut=fractal(z*.18,v*3.29)
          return [side*(14.82+3.3*v+1.96*cut),v*(5.65+2.17*sin(z*.16))-.25,z,tint(core,.81+.23*cut)]
       },'sandstone',side>0)
       for(let i=0;i<24;i++)box(side*14.2,.29,-29+i*2.41,1.12,.76+.51*rnd(),2.38,tint(skin,.79+.27*rnd()),'limestone')
    }
    lathe(0,5.71,4.3,[[5.64,0],[4.2,2.91],[3.03,4.6],[2.67,6.22]],core,'sandstone',48)
    // One continuous sculpt. The brow, cheeks, broken bridge, lip planes
    // and chin deform the same surface as the jaw and temples.
    const face=[[9.57,.62,1.08],[9.92,1.41,1.82],[10.66,2.02,2.19],[11.63,2.43,2.417],
       [12.64,2.66,2.55],[13.46,2.78,2.561],[14.31,2.86,2.79],[15.36,2.87,2.66],[16.22,2.51,2.47],[17.33,.081,.11]]
    patch(g.mobile?88:144,g.mobile?64:110,(u,v)=>{
       const [y,w,d]=loft(face,v),a=2*PI*u,x=w*sin(a),h=y-13.5
       const xx=abs(x),gate=s(cos(a),.02,.82)
       const eye=(xx-1.136)/.763
       const brow=.284*bump(eye,(h-.56-.062*cos(eye*3))/.266)
       const socket=-.372*bump(eye,h/.436)+.18*bump(eye*1.08,(h+.05)/.175)
       const bridge=.4*bump(x/.42,(h+.06)/.8)+.19*bump(x/.66,(h+1.13)/.27)
       const fracture=-.145*bump((x+.1)/.48,(h+.78)/.31)
       const cheek=.321*bump((xx-1.37)/.73,(h+1.04)/.72)
       const mouth=h+2.13-.069*x*x
       const pout=.298*bump(x/1.04,(mouth-.165)/.134)+.292*bump(x/1.15,(mouth+.155)/.159)
       const chin=.452*bump(x/1.43,(h+2.94)/.632)
       const z=5.58+d*cos(a)+(brow+socket+bridge+fracture+cheek+pout+chin)*gate
       const shade=1.-gate*(.36*bump(eye,h/.183)+.52*bump(x/1.05,mouth/.061)+.23*bump(x/.53,(h+.86)/.39))
       return [x,y,z,tint(skin,shade)]
    },'sandstone',true,true)
    for(const side of [-1,1]){
       for(const upper of [-1,1]){
          const lid=Array.from({length:13},(_,i)=>{
             const f=i/12,x=.51+1.238*f
             return [side*x,13.456+upper*.148*sin(PI*f)+.086*f,5.624+2.56*sqrt(1-(x/2.78)**2)-.117*sin(PI*f)]
          })
          g.pipe(lid,upper===1?.075:.054,core,'sandstone')
       }
       ball(side*2.811,12.97,5.57,.52,1.016,.505,skin,'sandstone',0,0,-.148*side)
       patch(34,63,(u,v)=>{
          const flap=1.55+u*(3.84-.79*v+1.12*sin(v*PI))
          const y=6.12+v*10.11+.48*cos(u*1.41)
          const z=6.38-3.47*u*u+1.18*sin(v*5.26)+.17*sin(9*u)+.071*sin(72*v)
          return [side*flap,y,z,tint(core,.844+.1*cos(v*72)+.15*u)]
       },'sandstone',side<0)
       ball(side*3.04,12.07,3.43,2.33,4.72,3.29,core,'sandstone')
    }
    const bonnet=[[15.46,3.38,2.82],[15.94,4.1,3.27],[16.61,4.14,3.49],[17.27,3.77,3.26],[17.91,2.91,2.64],[18.27,.04,.05]]
    patch(80,27,(u,v)=>{
       const [y,r,d]=loft(bonnet,v),a=2*PI*u
       return [r*sin(a),y+.079*sin(7*a),4.95+d*cos(a),tint(core,.94+.092*cos(v*52))]
    },'sandstone',true,true)
    g.dressed(0,16.45,8.34,.62,1.55,.42,skin,'sandstone',0,.096)
    g.dressed(0,1.72,20.11,3.47,3.81,.91,0xa67956,'sandstone')
    g.dressed(0,3.36,20.1,3.77,.42,1.1,0x90644a,'sandstone')
 })
 for(let i=0;i<620;i++){
    const x=220*rnd()-110,z=120*rnd()-21,b=.08+.68*rnd()**3
    rock(x,floor(x,z)-.051,z,b,b*.47,b*.79,tint(buff,.67+.37*rnd()))
 }
 g.rubble(12,64,114,64,floor,630,[0xb18058,0xe3b27b],'sandstone',.24)
 for(let j=0;j<32;j++)g.dressed(-43+j*3.23,.49,44.5,3.18,.976,1.69,tint(buff,.81+.28*rnd()),'limestone')
 // The historic and prospective panoramas are interpretations. The casing
 // clears the ledges of the existing stair courses, even at a grazing angle.
 g.era(1,()=>{
    for(const [x,z,w,h] of [[-179,-402,230,139],[3,-151,215,136],[193,-99,104,62]]){
       for(let j=0;j<4;j++)loc(x,0,z,j*PI/2,()=>{
          const face=(start,end,color,k)=>patch(32,33,(u,v)=>{
             const y=start+(end-start)*v,span=(w+4.34)*(1-y/(h+5.91))
             return [(u-.5)*span,y,span*.5,tint(color,.97+.028*cos(13*u+j+56*v))]
          },k,true)
          face(0,h+.77,0xfff4da,'limestone')
          face(h+.77,h+5.91,0xffc067,'gold')
       })
    }
    box(63,5.633,32,29.91,1.062,29.71,pale,'limestone')
    for(let i=0;i<11;i++)loc(49-3.468*i,.154*i,27-6.824*i,.468,()=>{
       for(const d of [-1,1]){
          box(d*3.34,2.41,0,1.59,4.97,7.72,buff,'sandstone')
          box(d*3.34,5,0,1.73,.54,7.71,pale,'limestone')
       }
       box(0,5.39,0,8.42,.51,7.718,pale,'slab')
    })
    for(const x of [-10,34]){
       box(x,.38,16,4,.85,4,0x92462a,'slab')
       g.cyl(x,7.97,16,1.095,1.614,14.49,0xa75a43,'sandstone',4,PI/4)
       g.cyl(x,16.09,16,.03,1.13,1.83,0xeec154,'gold',4,PI/4)
    }
 })
 // An elevated survey traverse and branching pylons frame the plaza.
 g.era(2,()=>{
    const q=(a,y,b=0)=>[3+(193+b)*sin(a),y,-151+(192+b)*cos(a)]
    for(let j=-25;j<=25;j++){
       const a=j*.053
       for(const d of [-1,1])g.beam(q(a,19,2.6*d),q(a+.053,19,2.6*d),.52,1.43,0xe1dccc,'steel')
       g.beam(q(a,18.6),q(a+.053,18.6),5.26,.475,0x4e8895,'glass')
       for(const d of [-1,1])g.line(q(a,21,d*2.6),q(a+.053,21,d*2.6),.153,0xffdb83,'gold')
       if(j%4===0){
          for(const d of [-1,1])g.line(q(a,6),q(a+d*.069,18.6),.636,0xc1c9cf,'steel',10,.423)
          const [x,,z]=q(a,0)
          g.cyl(x,1,z,1.24,1.8,14,0x6b747f,'steel')
          g.ring(x,7.67,z,2.53,.28,0xceb077)
       }
    }
    for(const [x,y,z,r] of [[12,34,17,34],[3,152,-151,70],[-179,166,-402,75]]){
       for(const dy of [-.83,.83])g.ring(x,y+dy,z,r,.48,0xc3cde1,'steel',0,PI/2,96)
       for(let j=0;j<36;j++){
          const a=j*PI/18
          box(x+r*sin(a),y,z+r*cos(a),j%3?.89:3.78,2.25,1.27,j%3?0x448090:0xfac462,j%3?'glass':'gold',a)
       }
    }
 })
 g.plume(()=>[rnd()*292-180,rnd()*2,-92+158*rnd()],{count:513,size:4.7,flow:[7.4,.47,.2],color:0xffd497,spread:.66,alpha:.145,span:6})
}
