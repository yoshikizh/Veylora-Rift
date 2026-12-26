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
 patch(328,93,(a,b)=>{
    const x=a*680-340,y=b*195,z=front(x)-y
    return [x,31+27*fractal(x*.051,z*.024)+y*.29,z,blend(0x88b8d9,snow,noise(x*.17,z*.348))]
 },'ice')
 for(let i=0;i<142;i++){
    const x=i*4.41-312,z=front(x),h=27+38*noise(i*.316,1.67),a=.43*rnd()
    const c=blend(blue,snow,.14+.74*rnd())
    box(x,h*.313,z,6.18,h*1.32,28,c,'ice',a,.074*rnd(),.142*rnd()-.07)
    box(x,h*.926,z,6.46,h*.115,27.94,snow,'ice',a,.259*rnd(),.112*rnd())
    if(i%3!==0)rock(x,h*.48,z+12,3.58,h*.54,11.63,c,'ice',a,2)
 }
 surface(162,1072,(x,z)=>{
    const f=fractal(x*.012,z*.011),y=52+f*198-87*Math.abs(sin(.014*x+f*.7))
    return [y,blend(0x647289,snow,s(f,.37,.73))]
 },'ice',0,-461,369)
 for(let i=0;i<123;i++){
    const x=rnd()*318-159,z=rnd()*76-44,r=1.26+7*rnd()**3
    rock(x,.27,z,r*1.64,r*.36,r,tint(snow,.81+.216*rnd()),'ice',rnd()*PI,2)
 }
 for(const a of [-1,1])for(let j=0;j<9;j++){
    const x=a*58+17*rnd(),z=10+31*rnd()
    rock(x,-3,z,13,7+j*2.19,11,blend(blue,snow,.21+.076*j),'ice',rnd()*PI,2)
 }
 const ground=(x,z)=>.39+.91*fractal(x*.117,z*.207)-3*s(Math.hypot(x,z-71),21,29)
 surface(103,65,(x,z)=>[ground(x,z),blend(0x404656,snow,s(fractal(x*.154,z*.163),.33,.54))],'rock',0,71)
 g.ground=ground
 for(let i=0;i<25;i++){
    const x=-11+22*rnd(),z=51+13*rnd()
    if(z>54&&Math.abs(x)<1.68)continue
    const dark=0x191e26,beak=0xe69528,h=.62+.489*rnd()
    loc(x,ground(x,z),z,rnd()*PI-1.5,()=>{
       ball(0,.528,0,.248,.494,.223,dark,'linen')
       ball(0,.52,.071,.203,.404,.206,0xf8eee1,'linen')
       ball(.011,.925,.02,.186,.189,.171,dark,'linen')
       line([0,.931,.139],[0,.895,.327],.066,beak,'timber',8,.009)
       for(const a of [-1,1]){
          ball(.247*a,.558,0,.062,.263,.086,dark,'linen',0,0,.292*a)
          ball(.105*a,.072,.097,.086,.055,.145,beak,'linen')
          ball(.128*a,.94,.119,.019,.019,.018,0xcfd7da,'glass')
       }
    },h)
 }
 plume(()=>[rnd()*156-85,28+13*rnd(),112-rnd()*212],{color:0xeaffff,size:.082,count:1982,span:14,flow:[1.71,-2.69,-.67],spread:1.44,alpha:.67,soft:false})
}
