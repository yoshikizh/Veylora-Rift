// https://whc.unesco.org/en/list/998
// https://science.nasa.gov/earth/earth-observatory/meeting-of-the-waters-79111/
export const config={
 sky:0x559dd0,haze:0xd0e2a6,soil:0x475929,clouds:.735,fog:.0092,sun:[.58,.64,-.431],
 radius:79,focus:[0,8,-12],views:[[-4,4.2,38,4,5,-19,54],[18,24,42,-7,7,-16,56],[-4,2.34,19,4,1,7,51]],
 walk:[-1.5,32,0,2.7,-6,-2.74,-.11,15.21,39,1.21]
}
export function build(g){
 const {TAU,PI,sin,cos,abs,s,rnd,tint,blend,noise,fractal,cyl,ring,box,ball,line,blades,tree,grove,plume,water}=g
 const mid=z=>5.7*sin(z*.061)+3.81*sin(z*.12)
 const gap=z=>11.65+1.76*cos(.214*z)
 const bank=(x,z)=>abs(x-mid(z))-gap(z)
 const forest=(x,z)=>-1.33+s(bank(x,z),-1,3)*(1.83+1.72*noise(.13*x,.14*z))+14*s(bank(x,z),3,62)*fractal(.037*x,.062*z)
 g.surface(g.mobile?177:245,282,(x,z)=>[forest(x,z),blend(0x54361e,0x476022,fractal(.31*x,.28*z))],'mossfloor',0,-44,371)
 // Blackwater flooded forest near Manaus. A sediment-free, tannin-rich
 // side channel has dark still water right under the high water line.
 water(0,0,-48,304,388,0x30271e,.38,.28)
 for(let j=0;j<19;j++){
    const z=21-j*3.35,x=mid(z)+(gap(z)-1.397)*(j%2?-1:1),h=5+rnd()*9
    tree(x,-1.18,z,h,'jungle')
    for(let k=0;k<7;k++){
       const a=TAU*k/7
       g.pipe([[x,h*.236,z],[x+.272*sin(a),1.041,z+.24*cos(a)],[x+1.24*sin(a),.27,z+1.02*cos(a)],[x+1.77*sin(a),-1.189,z+1.47*cos(a)]],.094,0x62452b,'timber',false,2)
    }
    if(j<5)g.splash(x,z,1.46,1.35)
    for(let k=0;k<9;k++){
       const yaw=TAU*k/9,Y=h*.32+.164*sin(yaw)
       ball(x+.367*sin(yaw),Y,z+.367*cos(yaw),.113,.548,.049,0x69852d,'leaf',yaw,.89)
       if(k%3===1)ball(x+.221*sin(yaw),Y+.18,z+.221*cos(yaw),.064,.269,.051,0xce4a24,'leaf',yaw,.63)
    }
 }
 // Overhanging lianas weave between opposite layers of the canopy.
 for(let j=0;j<14;j++){
    const z=-36+j*3.25,s=j%2?1:-1,X=mid(z),h=10+5*sin(.482*z)
    g.pipe(Array.from({length:20},(_,k)=>{
       const u=k/19
       return [X+s*(14-u*9+sin(u*7.34)),h+4.1*cos(6.28*u),z+14*u]
    }),.052,0x4f5425,'timber',false,2)
 }
 grove(871,104,135,forest,{kind:'forest',max:32,min:14,z:-9,keep:(x,z)=>bank(x,z)>11})
 for(const a of [-1,1])for(let j=0;j<62;j++){
    if(g.mobile&&j%3===2)continue
    const z=48-2.19*j,x=mid(z)+a*(gap(z)+1.6+17*rnd()**2),y=forest(x,z),h=8+19*rnd()
    tree(x,y-.21,z,h,j>39||bank(x,z)>12?'forest':j%3?'jungle':'palm')
    for(let i=0;i<4;i++){
       const px=x-a*2.6*rnd(),pz=z+2.9*rnd()
       blades(px,forest(px,pz),pz,1.51+rnd(),tint(0x74942a,.68+.56*rnd()),7)
    }
    // Smooth buttress roots fan out below the high-water mark.
    if(j<40&&j%3&&bank(x,z)<12){
       const c=blend(0x463b1d,0x64452b,rnd())
       g.each(g.mobile?3:5,(angle,i)=>{
          const a=angle+.66*rnd(),span=h*(.128+.082*rnd()),top=h*(.175+.22*rnd())
          const dx=sin(a)*span,dz=cos(a)*span
          const tip=forest(x+dx,z+dz)-.31
          g.patch(9,6,(u,v)=>{
             const w=(v-.5)*(.13+.67*(1-u)),bark=.45+.5*cos(PI*(v-.5))
             const bend=.43*sin(3.14*u)*sin(i+6*u)
             const X=x+u*dx+(w+bend)*cos(a),Z=z+u*dz-(w+bend)*sin(a)
             const Y=g.lerp(y-.21,tip,u)+bark*top*(1-u)**3-1.31*(2*v-1)**4
             return [X,Y,Z,tint(c,.74+.3*bark)]
          },'timber',true)
          if(i%2===0)g.pipe([[x,y+top*.76,z],[x+dx*.52,y+1.09,z+dz*.42],[x+dx,y+.58,z+dz],[x+dx*1.41,tip-.31,z+dz*1.1]],.087,0x55432d,'timber')
       })
    }
    // Rope vines, hanging roots and submerged knees.
    if(j%4===1)for(let i=0;i<6;i++){
       const high=h*(.6+rnd()*.23),end=8*rnd(),r=(3+2.3*rnd())*a
       let point=[x,y+high,z]
       for(let k=1;k<=10;k++){
          const v=k/10,q=[x-r*sin(v*2.04),high*(1-v)+v*end+y,z+.54*sin(6*v+i)]
          line(point,q,.043,0x3d521d,'timber',5);point=q
       }
    }
 }
 // Raised margins, the drain slit and branching ribs on the floating leaves.
 const lily=g.shape('royal-lily',()=>g.grid(30,9,(u,v)=>{
    const a=u*(TAU-.06),r=.004+.996*Math.min(1,v*1.22)
    const y=.021*sin(5*a)*r+.107*g.s(v,.8,1)+.011*sin(13*a)*r*r
    return [r*sin(a),y,r*cos(a),blend(0x88ae43,0xbc6431,g.s(v,.78,1))]
 }))
 for(let j=0;j<217;j++){
    const z=-44+rnd()*94,x=mid(z)+(j%2?1:-1)*(gap(z)-5.27*rnd()),r=.22+.647*rnd()**1.5
    if(x>-4.4&&x<2&&z>12)continue
    g.loc(x,.032+.017*rnd(),z,rnd()*TAU,()=>{
       g.stamp(lily,0,0,0,r,r,r,blend(0x86aa79,0xf5ffbb,rnd()),'leaf')
       if(z>0&&!g.low)g.each(11,a=>{
          const p=[.818*r*sin(a),r*(.013+.02*sin(5*a)),.818*r*cos(a)]
          line([0,.003,0],p,.013*r,0x9db352,'leaf',4,.006*r)
       })
       if(j%6===0){
          const bloom=j%12?0xfff1de:0xf5708a
          for(let L=0;L<2;L++)g.each(L?6:10,a=>{
             const offset=L?.071:.124,b=a+.37*L
             ball(offset*sin(b),.126+.059*L,offset*cos(b),.061,.126,.031,bloom,'linen',b,L?.39:1.08)
          })
          ball(0,.201,0,.053,.076,.053,0xf0ba2b,'linen')
       }
    })
 }
 for(let j=0;j<149;j++){
    const z=41-79*rnd(),x=mid(z)+(j%2?-1:1)*(gap(z)+1.6+rnd()*3.81)
    const y=forest(x,z),h=.41+.96*rnd()
    if(y<.03)continue
    const c=blend(0x305325,0x87a624,rnd())
    g.each(g.low?4:8,a=>{
       const w=h*(.36+.57*rnd()),u=.49*w*sin(a),v=.49*w*cos(a)
       ball(x+u,y+h*.48,z+v,w*.18,w*.91,w*.051,c,'leaf',a,.967+rnd()*.26)
    })
 }
 for(let j=0;j<66;j++)box(-1.41,1.119,15.12+j*.382,3.39,.178,.36,tint(0x845738,.73+.41*rnd()),'timberDeck')
 for(let j=0;j<9;j++)for(const a of [-1,1]){
    const x=-1.41+a*1.62,z=15.1+j*2.97
    cyl(x,.329,z,.14,.17,3.29,0x5d3f25,'timber')
    if(j<8){
       for(const y of [1.512,1.89])g.pipe([[x,y,z],[x,y-.128,z+1.48],[x,y,z+2.98]],.035,0xb29363,'linen')
       line([x,.31,z],[x,1.013,z+2.97],.089,0x634332,'timber')
    }
    for(let n=0;n<4;n++)ring(x,1.83+n*.043,z,.153,.022,0x9f8058,'linen',0,PI*.5,14)
 }
 for(const x of [-2.82,.01]){
    box(x,.872,27.55,.142,.339,25,0x382d23,'timber')
    for(let j=0;j<66;j++)cyl(x,1.21,15.12+j*.382,.019,.019,.007,0x352b23,'bronze',8)
 }
 g.hull(5.77,.029,-3,.29,7.1,1.51,0x79411f,0x382218)
 g.hull(1.57,.026,19.76,.147,5.75,1.12,0x663622,0xbe783b)
 g.pipe([[.21,1.75,18.07],[.82,.39,18.01],[1.18,.3,17.15]],.027,0xb29062,'linen')
 line([1.18,.284,18.02],[2.05,.323,20.77],.032,0xc69353,'timber')
 ball(2.072,.31,20.86,.115,.026,.328,0xc69353,'timber',.292)
 plume(()=>[rnd()*62-29,.13+rnd(),48-rnd()*143],{alpha:.12,count:229,size:5.72,flow:[.55,.41,.14],color:0xe5eed0,span:8,spread:.24})
 plume(()=>[rnd()*31-14,.47,37-rnd()*76],{alpha:.89,count:342,size:.056,span:5,flow:[.513,.66,.31],spread:2.137,color:0xffdc56,soft:false})
 g.birds(0,17,-32,16,11,0x9d2521)
}
