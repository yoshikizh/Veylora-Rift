export const config={
 sky:0x3971a8,haze:0xc3d9f3,clouds:.65,soil:0x88b1c8,fog:.00242,sun:[-.58,.29,.73],
 radius:163,focus:[0,13,-32],views:[[-15,9.9,92,8,18,-47,46],[12,3.12,67,1,1.37,51,45],[85,61,52,8,16,-51,48]],
 walk:[1,71,-5,3,15,-12,12,57,79]
}
export function build(g){
 const {PI,cos,sin,blend,noise,s,fractal,tint,rnd,box,ball,loc,patch,rock,line,surface,water,plume}=g
 const blue=0x2f9cb9,snow=0xe5f5ff
 water(0,0,18,1521,1184,0x11425e,.782,.135)
 function front(x){
   return -109+38*cos(.025*x)+9*sin(.113*x)+4.71*noise(.27*x,.697)
 }
 // Longitudinal fractures separate the seracs. The shelf and the
 // vertical face meet at exactly the same surveyed lip.
 function brink(x){
    const split=cos(.91*x+1.7*sin(.241*x)+noise(x*.42,.11))
    const fissure=Math.max(0,split)**7
    const nose=front(x)+4.76*sin(x*.398)-8.3*fissure
    const height=31+32*fractal(.045*x,1.52)+4.895*sin(.477*x)-9.71*fissure
    return [nose,height,fissure]
 }
 const slices=g.mobile?392:784
 patch(slices,g.mobile?28:52,(a,b)=>{
    const x=a*680-340,[z,h,cut]=brink(x),q=fractal(x*.19,b*7.86)
    const y=-5+(h+5)*b
    const advance=(1-b)*(4.15*sin(x*.086+b)+2.26*cos(.93*x)-4*cut)+2.3*(q-.5)*sin(PI*b)
    const c=blend(0x145374,blue,.66+.31*b-.57*cut)
    c.lerp(new g.C(snow),s(.81*b+.223*q-.34*cut,.27,.91))
    return [x,y,z+advance,tint(c,.91+.16*q)]
 },'glacier',true)
 patch(slices,g.mobile?31:58,(a,b)=>{
    const x=a*680-340,[frontEdge,h]=brink(x),z=frontEdge-219*b
    const y=h+b*48+(fractal(x*.051,z*.024)-.48)*25*s(b,0,.49)
    return [x,y,z,blend(0x99bcd9,snow,noise(x*.16,z*.051))]
 },'snow',true)
 for(let i=0;i<72;i++){
    const x=628*rnd()-314,[z,h]=brink(x),height=h*(.31+.58*rnd()),w=1.93+6*rnd()
    patch(18,9,(u,v)=>{
       const a=u*2*PI,vx=.68+.28*noise(i+.76*sin(a),cos(a))
       const r=w*vx*(1-.3*v-.69*s(v,.83,1))
       return [x+r*cos(a)-w*.39*v,v*height*(1-.054*sin(2*a))-4.39,z+r*1.73*sin(a)+4.91,
          blend(0x357aa2,snow,s(v,.29,.96))]
    },'glacier',true,true)
 }
 surface(162,1072,(x,z)=>{
    const f=fractal(x*.012,z*.011),y=52+f*198-87*Math.abs(sin(.014*x+f*.7))
    return [y,blend(0x647289,snow,s(f,.37,.73))]
 },'alpine',0,-461,369)
 g.skyline(543,-63,241,0x93abc7,'alpine',0,-112)
 for(let i=0;i<123;i++){
    const x=rnd()*318-159,z=rnd()*76-44,r=1.26+7*rnd()**3
    const pale=tint(snow,.84+.15*rnd())
    patch(g.mobile?11:17,6,(u,v,i,j)=>{
       const a=u*2*PI,extent=[.38,.93,1,1.01,.86,.42,.001][j]
       const radius=extent*r*(.68+.42*noise(.63*cos(a)+x,.94*sin(a)+z))
       const y=r*([-.54,-.21,.014,.089,.146,.16,.174][j]+.034*sin(a*3.14)*extent)
       return [x+1.54*radius*sin(a),y,z+radius*cos(a),blend(blue,pale,s(v,.17,.68))]
    },'glacier',true,true)
 }
 for(const a of [-1,1])for(let j=0;j<9;j++){
    const x=a*58+17*rnd(),z=10+31*rnd()
    rock(x,-3,z,13,7+j*2.19,11,blend(blue,snow,.21+.076*j),'ice',rnd()*PI,2)
 }
 const ground=(x,z)=>.39+.91*fractal(x*.117,z*.207)-3*s(Math.hypot(x,z-71),21,29)
 surface(103,65,(x,z)=>[ground(x,z),blend(0x404656,snow,s(fractal(x*.154,z*.163),.33,.54))],'snow',0,71)
 g.rubble(0,66,37,28,ground,392,[0x39393a,0x6c6667],'basalt',.349,(x,z)=>Math.abs(x)>3||z<58)
 g.splash(-54,2,16,11);g.splash(66,39,16,14)
 g.ground=ground
 for(let i=0;i<25;i++){
    const x=-11+22*rnd(),z=51+13*rnd()
    if(z>54&&Math.abs(x)<1.68)continue
    const dark=0x191e26,beak=0xe69528,h=.62+.489*rnd()
    loc(x,ground(x,z),z,rnd()*PI-1.5,()=>{
       const profile=[[.06,.109],[.14,.2],[.32,.248],[.57,.225],[.74,.203],[.83,.154],[.939,.168],[1.064,.12],[1.111,.012]]
       patch(38,32,(u,v)=>{
          const a=u*PI*2,f=v*7.999,k=Math.floor(f)
          const [Y,r]=profile[k].map((p,i)=>g.lerp(p,profile[k+1][i],f-k))
          const neck=s(Y,.74,1.08),x=r*sin(a),z=r*cos(a)+.07*neck
          const breast=s(cos(a)-.17*s(Y,.58,.85),.01,.32)*(1-s(Y,.73,.823))
          const mark=s(cos(a),-.7,.34)*s(Math.abs(sin(a)),.64,.81)*s(Y,.762,.81)*(1-s(Y,.874,.946))
          const c=blend(dark,0xf7f3df,breast).lerp(new g.C(beak),mark*.94)
          return [x,Y,z,c]
       },'linen',true,true)
       line([0,.945,.192],[0,.917,.368],.056,0x28242a,'linen',10,.006)
       line([0,.913,.196],[0,.902,.359],.031,beak,'linen',8,.004)
       for(const a of [-1,1]){
          patch(9,15,(u,v)=>{
             const b=2*PI*u,r=.079*sin(PI*v)**.57
             return [a*(.197+.085*sin(1.41*v)+r*.32*cos(b)),.728-.527*v,r*sin(b)-.105*v*v,dark]
          },'linen',a>0,true)
          for(let j=-1;j<=1;j++)ball(.094*a+.044*j,.043,.097,.039,.031,.117,beak,'linen',j*.21)
          ball(a*.131,.973,.152,.018,.019,.022,0x100f11,'bronze')
          ball(a*.139,.981,.167,.006,.006,.006,0xe2edf1,'linen')
       }
    },h)
 }
 plume(()=>[rnd()*156-85,28+13*rnd(),112-rnd()*212],{color:0xeaffff,size:.082,count:1982,span:14,flow:[1.71,-2.69,-.67],spread:1.44,alpha:.67,soft:false})
}
