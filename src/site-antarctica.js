// https://www.bas.ac.uk/news/brunt-ice-shelf-in-antarctica-calves-giant-iceberg/
// https://www.bas.ac.uk/about/education-and-schools/antarctic-wildlife/
export const config={
 sky:0x3971a8,haze:0xc3d9f3,clouds:.65,soil:0x88b1c8,fog:.00242,sun:[-.58,.29,.73],
 radius:163,focus:[0,13,-32],views:[[-15,9.9,92,8,18,-47,46],[1.39,.93,2.48,0,.527,0,34],[85,61,52,8,16,-51,48]],
 walk:[1,71,-5,3,15,-12,12,57,79]
}
export function build(g){
 const {PI,cos,sin,blend,noise,s,fractal,tint,rnd,patch,surface,water,plume}=g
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
 // A recently separated, flat-topped slab among the low brash ice.
 for(const [x,z,width,height,depth,az] of [[-95,-44,49,13.4,28,-.21],[118,-58,31,11.7,15,.51],[-103,-5,28,9.3,19,.235]]){
    g.loc(x,0,z,az,()=>{
       patch(112,22,(u,v)=>{
          const a=u*2*PI,dx=sin(a),dz=cos(a)
          const square=n=>Math.sign(n)*Math.abs(n)**.53
          const notch=Math.abs(sin(11*a+.211*sin(5*a)))**42
          const split=sin(63*a+v*2.31)*.28+1.44*fractal(dx*9,dz*11)-notch*2
          const r=1-.061*s(v,.06,.27)+.048*s(v,.29,.62)-s(v,.9,1)
          const X=square(dx)*width*r,Z=square(dz)*depth*r
          const h=Math.min((v-.22)/.683,1)*height+.426*noise(X*.32,Z*.15)
          const melt=s(v,.61,.864)*s(v,.969,.998)
          const c=blend(0x1f7290,snow,s(v,.24,.76)-notch*.34*(1-melt))
          return [X+dx*split*r,h-r*1.43*notch,Z+dz*split*r,c]
       },'glacier',true,true)
       for(let i=-6;i<=6;i++){
          const X=i*width/7
          g.pipe(Array.from({length:13},(_,k)=>{
             const z=depth*(.81-.072*k)
             return [X+sin(i*1.31+k*.487),height+.199+.26*noise(z,i),z]
          }),.088,0x578ea2,'ice',false,1)
       }
    })
 }
 // Scalloped calving faces, a blue waterline undercut and a rounded
 // snow shelf. The same crevices continue from the wall onto the cap.
 const edges=[[-.219,.854],[-.026,.817],[.025,.839],[.088,1],[.293,.971],[.61,.906],[.818,.842],[.904,.773],[.954,.637],[.994,.335],[1,0]]
 for(const side of [-1,1])for(let j=0;j<8;j++){
    const x=side*(34.2+15.4*(j%3)+5.6*rnd()),z=34-9.56*j+4.13*rnd()
    const height=7.6+2.31*j+3.2*rnd(),w=9.11+5.12*rnd(),id=side*17+j
    patch(g.mobile?36:64,g.mobile?16:28,(u,v)=>{
       const a=u*2*PI,dx=cos(a),dz=sin(a),[h,f]=g.section(edges,v)
       const shear=noise(id+dx*1.54,dz*1.54+h*.51)
       const ridge=sin(9*a+.8*shear+3*noise(4*dx+id,dz*4))
       const slit=s(ridge,.76,.998)
       const top=.71+.42*fractal(id+dx*1.7,dz*1.7)
       const reach=f*w*(.792+.37*shear-.119*slit+.057*sin(4*a))
       const y=height*(h+h*h*f*(top-.826-.132*slit+.119*dx)+.024*shear*f)
       const X=x+reach*dx+w*.17*h,Z=z+reach*dz*.86-w*.134*h
       const layer=.5+.5*cos(y*2.19+3.8*shear+dx)
       const frozen=blend(0x1e7899,0xace5f3,.36+.38*layer-.67*slit+.31*shear)
       return [X,y,Z,frozen.lerp(new g.C(snow),s(h+shear*.136-.311*slit*f,.46,.933))]
    },'glacier',false,true)
 }
 const ground=(x,z)=>.39+.91*fractal(x*.117,z*.207)-3*s(Math.hypot(x,z-71),21,29)
 const shore=surface(g.mobile?113:159,65,(x,z)=>[ground(x,z),blend(0x404656,snow,s(fractal(x*.154,z*.163),.33,.54))],'snow',0,71)
 g.rubble(0,66,37,28,ground,392,[0x39393a,0x6c6667],'basalt',.317,(x,z)=>Math.abs(x)>11.1||z<54||z>71.13)
 g.splash(-54,2,16,11);g.splash(66,39,16,14)
 g.ground=g.footing(shore,[-14,14,52,80],ground)
 // Gentoo penguins. One continuous feathered skin blends from the
 // barrel-shaped trunk into a swivelling head, with an individual jaw.
 const bird=g.creature('Gentoo penguin')
 const {joint,surface:skin,oval,tube}=bird
 const black=0x202938,ivory=0xfffcf4,bill=0xdd5618
 joint('trunk','root',[0,.38,0])
 joint('head','trunk',[.031,.69,0])
 joint('jaw','head',[.137,.793,0])
 const profile=[
    [.064,-.033,.058,.077],[.104,-.02,.157,.145],[.18,-.017,.21,.183],
    [.327,-.012,.232,.196],[.493,.004,.21,.173],[.62,.019,.17,.147],
    [.707,.041,.136,.12],[.783,.078,.143,.126],[.856,.079,.128,.116],
    [.919,.071,.089,.082],[.945,.066,.052,.045],[.954,.065,.001,.001]
 ]
 const body=(x,y)=>['trunk','head',s(y,.614,.795)]
 skin(body,'feather',g.mobile?32:52,g.mobile?38:65,(u,v)=>{
    const a=2*PI*(u-.5),f=cos(a),b=sin(a),[y,cx,d,w]=g.section(profile,v)
    const Y=y+.0032*sin(6*a+15*y)*sin(v*PI),X=cx+d*f,Z=w*b
    const edge=.074+.27*s(y,.42,.71)+.031*sin(y*27+2*b)
    const bib=s(f-edge,-.058,.06)*(1-s(Y,.641+.055*f,.66+.055*f))
    // White bonnet widens behind the eye, then runs across the crown.
    const bonnet=s(Y,.817,.856)*(1-s(Math.abs(f*.118-.011+.022*sin(31*Y)),.047,.065))
    const cap=Math.max(bonnet,s(Y,.932,.948))
    const c=blend(black,ivory,Math.max(bib,cap))
    return [X,Y,Z,tint(c,1.21+.2*f+.18*noise(v*23,4*f)),u*3.0,y*2.91]
 },false)
 const beak=[
    [.153,.806,.046,.062],[.203,.81,.041,.052],[.246,.812,.028,.041],
    [.319,.804,.022,.028],[.352,.79,.012,.017],[.358,.778,.002,.003]
 ]
 skin('head','hide',18,21,(u,v)=>{
    const a=2*PI*u,[x,y,h,w]=g.section(beak,v)
    const c=blend(bill,0x201e22,s(cos(a),.21,.56)+s(v,.78,.98))
    return [x,y+h*cos(a),w*sin(a),c]
 })
 oval('jaw','hide',.252,.783,0,.092,.014,.033,0xf47620,0,0,.022)
 oval('jaw','hide',.26,.791,0,.087,.004,.035,0x4a241e)
 oval('trunk','feather',-.197,.125,0,.168,.048,.066,black,0,0,.331)
 for(let sign of [-1,1]){
    const wing='wing'+sign,foot='foot'+sign,eye='eye'+sign
    const x=.142,y=.835,z=.105*sign
    joint(eye,'head',[x,y,z])
    oval(eye,'hide',x,y,z,.021,.019,.009,0x49505b,.49*sign)
    oval(eye,'iris',x+.002,y,z+.006*sign,.016,.015,.009,0x130e0c,.49*sign)
    oval(eye,'iris',x+.009,y+.006,z+.013*sign,.0046,.0038,.0028,0xf7faf4)
    oval('head','hide',.252,.818,.039*sign,.0163,.0041,.0027,0x362d2b,sign*.16)
    joint(wing,'trunk',[.005,.604,.131*sign])
    skin(wing,'feather',16,24,(u,v)=>{
       const a=2*PI*u,m=sin(PI*v)**.54
       const X=.016-.214*v**1.62+.083*cos(a)*m*(1.08-.33*v)
       const Y=.635-.403*v
       const Z=sign*(.133+.107*sin(v*1.96)+.025*sin(a)*m)
       const edge=1-s(sin(a),-.21,-.04)
       return [X,Y,Z,blend(black,ivory,edge),u,1.5*(1-v)]
    },sign<0)
    joint(foot,'root',[0,.051,sign*.08])
    const F=sign*.08
    oval(foot,'feather',-.029,.097,F,.06,.072,.059,black)
    oval(foot,'hide',.027,.04,F,.094,.027,.056,0xb44b1b)
    skin(foot,'hide',15,8,(u,v)=>{
       const k=2*u-1
       return [.018+(.149-.018*Math.abs(k))*v-.021*v*v*Math.abs(sin(k*PI)),
         .025+.013*(1-v)+.005*cos(k*2*PI),F+k*(.036+.035*v),0xe56822]
    },false,false)
    for(const t of [-1,0,1]){
       const end=[t?.149:.169,.021,F+t*.068]
       tube(foot,'hide',[[.02,.053,F+.021*t],[.086,.038,F+.048*t],end],.0136,0xd0682d)
       oval(foot,'hide',end[0]+.009,.018,end[2],.023,.008,.009,0x493128,-t*.34,0,-.28)
    }
 }
 const routes=[
    [[0,62.8],[3.72,61.4],[3.12,58.02],[.56,56.68],[-3.63,57.91],[-3.59,61.46]],
    [[5.34,58.47],[7.57,54.68],[10.36,57.94],[9.36,63.08],[6.29,62.3]],
    [[-6.18,62.39],[-9.77,61.48],[-10.076,57.31],[-7.89,54.221],[-5.72,57.19]],
    [[2.17,65.46],[5.014,67.22],[3.48,69.42],[-2.17,69.34],[-4.3,67.12],[-2.68,65.02]]
 ]
 for(let j=0;j<routes.length;j++){
    const trail=g.trail(routes[j],g.ground),count=[5,5,6,4][j]
    // Pauses have eased starts and stops, with no discontinuity on a lap.
    const stride=.403,period=12.4+1.68*j
    function advance(t){
       const cycle=t/period,f=(cycle-Math.floor(cycle))/.814
       return (Math.floor(cycle)+s(f,0,1))*(3.55+.49*j)
    }
    for(let i=0;i<count;i++){
       const phase=rnd()*PI*2,size=j===0&&i===0?1.09:.841+rnd()*.24
       const {root,bones}=bird.spawn(size,{feather:i%3===1?0xe7efff:0xffffff})
       const distance=t=>advance(t+2.16+j)-advance(2.16+j)+i*trail.length/count
       if(j===0&&i===0)g.track={shot:1,at:t=>trail.at(distance(t))}
       g.animate(t=>{
          const d=distance(t),p=trail.at(d),speed=s((distance(t+.04)-d)*25,.021,.29)
          const cycle=d/stride+i*.384,roll=sin(2*PI*cycle-.286)
          const sway=(.008+.034*speed)*roll
          root.position.set(p.x,p.y,p.z);root.rotation.y=p.yaw
          const a=bones.trunk
          a.position.z=sway
          a.position.y=.381+.018*speed*roll*roll+.0031*sin(3.63*t+phase)
          a.rotation.set(.097*roll*speed,-.068*roll*speed,-.077*speed+.016*sin(3.62*t+phase))
          const idle=1-speed,blink=.13+.87*s(Math.abs(sin(.91*t+phase)),.011,.084)
          bones.head.rotation.set(-.052*speed*roll,(.146+.467*idle)*sin(1.83*t+phase)+.071*roll,
             .043*sin(4*PI*cycle)+(.064+.16*idle)*sin(2.46*t+phase))
          bones.jaw.rotation.z=-.157*s(sin(1.69*t+phase),.924,.993)
          for(const sign of [-1,1]){
             const foot=bones['foot'+sign],step=trail.foot(d,stride,i*.384+(sign>0?.5:0),.614,.082*size,-.018*size,.078*sign*size)
             if(speed<1){
                // Set both feet down during the pause, even halfway through a stride.
                const rest=trail.at(d,-.018*size,.078*sign*size)
                step.x=g.lerp(rest.x,step.x,speed);step.z=g.lerp(rest.z,step.z,speed)
                step.y=g.ground(step.x,step.z);step.lift*=speed
                step.yaw=p.yaw+speed*Math.atan2(sin(step.yaw-p.yaw),cos(step.yaw-p.yaw))
             }
             const [x,y,z]=g.local(p,size,step)
             foot.position.set(x,y+.051,z)
             const pitch=Math.atan2(g.ground(step.x+.129*size*cos(step.yaw),step.z-.129*size*sin(step.yaw))-step.y,.129*size)
             foot.rotation.set(0,step.yaw-p.yaw-.127*sign,pitch-.316*speed*sin(step.swing*2*PI),'YXZ')
             bones['wing'+sign].rotation.set(-sign*(.073+.15*speed+.049*sin(2.56*t+phase))+.071*roll,.071*sign,.212*roll*speed*sign)
             bones['eye'+sign].scale.y=blink
          }
       })
    }
 }
 plume(()=>[rnd()*156-85,28+13*rnd(),112-rnd()*212],{color:0xeaffff,size:.082,count:1982,span:14,flow:[1.71,-2.69,-.67],spread:1.44,alpha:.67,soft:false})
}
