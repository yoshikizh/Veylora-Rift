// https://science.nasa.gov/earth/earth-observatory/sandy-sculptures-in-moroccos-erg-chebbi-153562/
// https://science.nasa.gov/photojournal/star-dunes-morocco/
export const config={
 sky:0x245e9e,haze:0xffc998,soil:0xae5831,clouds:.04,fog:.00124,sun:[-.95,.209,.297],radius:174,focus:[0,5,-4],
 views:[[-43,37,83,13,10,-80,46],[2.394,1.662,4.526,0,1.197,0,38],[127,102,60,9,5,-67,49]],
 walk:[-16.3,1.1,-17.66,5.34,-6.72,-42,68,-18,69]
}
export function build(g){
 const {PI,TAU,cos,sin,noise,fractal,lerp,s,rnd,blend,tint,rock,water,tree,plume}=g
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
    // Slip faces converge into irregular star dunes at Erg Chebbi.
    // The straight lee slopes give way to longer, curved windward aprons.
    const star=(dx,dz,R,H,rot)=>{
       const r=Math.hypot(dx,dz)/R
       if(r>=1)return 0
       const a=3*Math.atan2(dz,dx)+rot+1.4*r+.39*warp
       const spur=(.5+.5*cos(a))**2.8
       return H*Math.max(0,(1-r)*(1-r*(.42-.89*spur)))
    }
    const high=star(x-36,z+225,173,72,.3)+star(x+201,z+151,129,66,1.51)+star(x-261,z+316,141,64,-1.7)
    const q=fractal(x*.043,z*.021)
    const low=1.03+6.12*q+1.27*sin(x*.088+z*.063)
    const near=s(Math.hypot(x*.88,z*.97),54,118)
    const dunes=lerp(primary+q*7.57,high+9+.22*primary,s(high,0,33))
    return lerp(-3,lerp(low,dunes,near),s(basin(x,z),14,36))
 }
 function surface(n,outer,inner=0){
    const m=g.mobile?Math.round(n*.69):n
    return g.patch(m,Math.ceil(m*.55),(u,v)=>{
       const a=TAU*u,d=inner+(outer-inner)*v
       const x=sin(a)*d,z=cos(a)*d,h=terrain(x,z)
       const sand=blend(0xb75d2d,0xffc27b,.32+.39*fractal(x*.047,z*.053)+h*.009)
       // Sand ripples fade before they become subpixel on the far escarpments.
       const swept=x+.49*z+1.31*sin(z*.32)+.69*noise(.41*x,.28*z)
       const c=blend(sand,0x977443,(1-s(h,-.2,2.94))*(1-s(basin(x,z),20,29)))
       c.multiplyScalar(1+.067*sin(2.64*swept)*(1-s(d,32,83)))
       return [x,h-.18*s(d,251,450),z,c]
    },'sand',false,true)
 }
 const sand=surface(442,262,.001);surface(320,1241,250)
 g.ground=g.footing(sand,[-45,18,-16,25],terrain)
 const path=[[-14,-6],[-1,-5],[8.4,1.3],[4.7,11.9],[-11.92,18],[-26.4,14.2],[-38.26,8.2],[-40.64,-2],[-33.6,-10.2]]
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
    if(x>-44&&x<10&&z>-13&&z<22&&r>.116)continue
    if(j%11===0)g.blades(x,terrain(x,z),z,r+.42,0x906927)
    else rock(x,terrain(x,z)-.02,z,r,r*.37,.63*r,tint(0x754630,.53+.67*rnd()),'sandstone')
 }
 // Sculpted single-hump dromedary. Forward is +X. Each ring has
 // independent dorsal, ventral and lateral radii, including the hump.
 const camel=g.creature('Dromedary'),{joint,surface:skin,oval,tube}=camel
 const leather=0x4e2f21,linen=0xe4bf83,brass=0xd2a365
 joint('body','root',[0,1.431,0])
 joint('neck','body',[.712,1.419,0])
 joint('head','neck',[1.167,2.011,0])
 joint('jaw','head',[1.324,1.998,0])
 joint('tail','body',[-.941,1.548,0])
 const barrel=[
    [-1.014,1.462,.003,.002,.003],[-.961,1.471,.184,.156,.161],[-.829,1.449,.302,.267,.263],
    [-.642,1.437,.389,.349,.315],[-.51,1.416,.47,.326,.328],[-.314,1.418,.611,.343,.379],
    [-.145,1.416,.786,.389,.395],[-.032,1.421,.829,.411,.407],[.128,1.409,.73,.428,.407],
    [.289,1.409,.54,.429,.396],[.445,1.412,.419,.417,.378],[.612,1.41,.386,.412,.331],
    [.762,1.415,.317,.358,.28],[.894,1.391,.216,.24,.186],[.972,1.37,.001,.002,.003]
 ]
 function coat(x,y,z,r=1){
    const tone=.76+.376*fractal(x*3+6*y,z*4+.31*x)+.21*noise(x*11+y*7,z*9+y)
    return tint(0xfff1d8,r*tone)
 }
 skin('body','coat',g.mobile?30:52,g.mobile?46:74,(u,v)=>{
    const a=TAU*(u-.5),f=cos(a),z0=sin(a)
    const [x,cy,high,low,w]=g.section(barrel,v)
    const hump=s(high,.421,.82)*s(f,.11,.96)
    const y=cy+(f<0?low:high)*f,z=w*z0*(1-.467*hump)
    const c=coat(x,y,z,1-.22*hump+.131*f)
    return [x,y,z,c,x*1.86+.117*cos(a),1.53*y+.37*f]
 })
 // Throat and neck have a separate flexible skin. The upper rings follow
 // the head, the lower rings blend into the shoulders.
 const neck=[
    [1.12,.668,.17,.143],[1.242,.819,.203,.212],[1.385,.918,.235,.22],
    [1.512,.987,.204,.187],[1.676,1.049,.143,.135],[1.829,1.079,.137,.116],
    [1.942,1.109,.138,.112],[2.081,1.174,.152,.121],[2.175,1.189,.084,.081],
    [2.201,1.201,.004,.006]
 ]
 const bend=(x,y)=>y>1.804?['neck','head',s(y,1.833,2.101)]:['body','neck',s(y,1.25,1.59)]
 skin(bend,'coat',30,39,(u,v)=>{
    const a=TAU*(u-.5),[y,c,r,w]=g.section(neck,v)
    const x=c+r*cos(a),z=w*sin(a)
    return [x,y,z,coat(x,y,z,.965+.26*cos(a)),u*2,y*1.87]
 },false)
 for(let i=0;i<16;i++){
    const [y,c,r]=g.section(neck,.42+.472*i/16),X=c-r
    oval(bend,'coat',X-.016,y,-.039+.077*rnd(),.063,.041+.021*rnd(),.041,0xb59d88,0,0,.83)
 }
 const head=[
    [.995,2.112,.013,.032,.018],[1.083,2.122,.095,.122,.094],[1.194,2.114,.143,.138,.132],
    [1.273,2.123,.128,.136,.139],[1.345,2.12,.09,.117,.122],[1.418,2.096,.078,.081,.094],
    [1.516,2.065,.095,.052,.099],[1.577,2.044,.089,.041,.101],[1.624,2.04,.052,.029,.072],
    [1.639,2.036,.009,.009,.009]
 ]
 skin('head','coat',32,41,(u,v)=>{
    const a=TAU*(u-.5),[x,y,h,d,r]=g.section(head,v)
    const c=blend(0xfff0d2,0x755948,s(v,.564,.964)*(.86-.21*cos(a)))
    return [x,y+(cos(a)<0?d:h)*cos(a),r*sin(a),tint(c,1.21+.18*cos(a)),x*3.08,u*1.53]
 })
 oval('jaw','coat',1.391,1.992,0,.212,.062,.097,0xf4dec8,0,0,.047)
 oval('jaw','hide',1.544,1.984,0,.081,.027,.093,leather)
 oval('head','hide',1.543,2.013,0,.104,.016,.096,0x2d2118,0,0,.083)
 for(const side of [-1,1]){
    const eye='blink'+side,ear='ear'+side
    joint(eye,'head',[1.29,2.157,.131*side])
    joint(ear,'head',[1.111,2.198,.071*side])
    oval(ear,'coat',1.083,2.261,.103*side,.048,.104,.046,0xe7d0ba,0,.384*side,.423)
    oval(ear,'hide',1.107,2.273,.126*side,.027,.067,.029,0x6e432c,0,.374*side,.423)
    oval('head','coat',1.284,2.164,.126*side,.084,.051,.029,0x876852,.191*side)
    oval(eye,'iris',1.299,2.154,.147*side,.041,.023,.016,0x422819,.18*side)
    oval(eye,'iris',1.308,2.153,.159*side,.022,.018,.009,0x110e0e,.18*side)
    oval(eye,'iris',1.321,2.16,.164*side,.0063,.005,.0041,0xf1e3cd)
    tube(eye,'hide',[[1.247,2.157,.143*side],[1.283,2.178,.155*side],[1.32,2.173,.15*side],[1.349,2.149,.136*side]],.006,0x382319)
    for(let i=-3;i<=3;i++){
       const x=1.293+i*.012,y=2.179-.0018*i*i
       tube(eye,'hide',[[x,y,.149*side],[x-.004,y+.004,.16*side],[x-.012,y+.016,.173*side]],.00155,0x261b15)
    }
    oval('head','coat',1.568,2.033,.041*side,.071,.037,.067,0xc9ab95)
    oval('head','hide',1.598,2.074,.074*side,.037,.013,.011,0x392519,.44*side,0,-.43)
    tube('head','hide',[[1.421,2.015,.089*side],[1.503,2.012,.097*side],[1.597,2.004,.087*side]],.006,0x301e14)
 }
 // A fitted noseband, cheek pieces, brass rings and woven lead.
 tube('head','hide',Array.from({length:16},(_,k)=>{
    const a=k*TAU/16
    return [1.437+.018*cos(a),2.063+.121*cos(a),.112*sin(a)]
 }),.014,leather,true)
 for(const a of [-1,1]){
    tube('head','hide',[[1.101,2.204,a*.101],[1.158,2.098,a*.143],[1.316,2.046,a*.129],[1.437,2.049,a*.113]],.013,leather)
    tube('head','iris',Array.from({length:12},(_,k)=>[1.459+.035*cos(k*PI/6),2.031+.035*sin(k*PI/6),a*.119]),.0054,brass,true)
    const lead=(x,y)=>x<.79?['body','neck',s(x,.38,.77)]:['neck','head',s(y,1.715,2.01)]
    tube(lead,'hide',[[.141,1.721,a*.453],[.603,1.326,a*.418],[.912,1.27,a*.288],[1.14,1.402,a*.216],[1.458,2.01,a*.116]],.0124,linen)
 }
 const tail=[[-.925,1.598,0],[-1.037,1.493,.027],[-1.069,1.27,.056],[-1.071,.918,.074]]
 tube('tail','coat',tail,.024,0xffd8af)
 oval('tail','coat',-1.071,.871,.078,.042,.156,.052,0x805e45)
 // The saddle blanket is cut on the same sections as the animal's back.
 // Its woven border wraps over the hump and drops below the ribs.
 function cloth(u,v){
    const a=(v*2-1)*1.976,f=cos(a)
    const [x,y,high,low,w]=g.section(barrel,.291+.423*u)
    const hump=s(high,.421,.82)*s(f,.11,.96)
    const edge=.039+.008*cos(41*u+1.54*v)
    return [x,y+(f<0?low+.198:high+edge)*f,(w+edge)*sin(a)*(1-.445*hump)]
 }
 skin('body','weave',33,46,(u,v)=>[...cloth(u,v),0xffffff,u,v*2.64],false,false)
 for(const v of [0,1]){
    const edge=Array.from({length:21},(_,k)=>cloth(k/20,v))
    tube('body','hide',edge,.0133,linen)
    for(let j=0;j<19;j++){
       const [x,y,z]=cloth((j+.5)/19,v)
       oval('body','hide',x,y-.045,z,.012,.054+.013*cos(j*5.5),.014,j%2?linen:0x912e1d)
    }
 }
 for(const u of [.008,.994])tube('body','hide',Array.from({length:23},(_,k)=>cloth(u,k/22)),.0167,leather)
 const legs=[]
 for(const sign of [1,-1])for(const side of [-1,1]){
    const index=legs.length,A='upper'+index,B='cannon'+index,C='pad'+index
    const x=sign*(sign>0?.613:.661),z=.197*side
    const hip=1.386,knee=sign>0?.723:.668,ankle=.111
    const kx=x+sign*(sign>0?.112:.161),ax=x-.028*sign
    joint(A,'root',[x,hip,z]);joint(B,A,[kx,knee,z]);joint(C,B,[ax,ankle,z])
    const segments=[
       [1.636,x,.098,.092],[1.517,x,.194,.136],[1.332,x,.226,.149],
       [1.122,x-sign*.052,.17,.113],[.974,x-sign*.037,.106,.085],
       [.841,g.lerp(x,kx,.61),.077,.062],[knee+.048,kx-.019*sign,.077,.065],
       [knee,kx,.084,.067],[knee-.086,kx-.018*sign,.069,.055],
       [.281,g.lerp(kx,ax,.76),.048,.044],[.147,ax-.019,.062,.053],[.091,ax,.072,.057],
       [.048,ax+.022,.054,.046]]
    const bind=(X,Y)=>{
       if(Y>1.24)return [A,'body',s(Y,1.24,1.561)]
       if(Y>.294)return [B,A,s(Y,knee-.104,knee+.142)]
       return [C,B,s(Y,.076,.209)]
    }
    skin(bind,'coat',g.mobile?14:23,g.mobile?27:41,(u,v)=>{
       const a=TAU*(u-.5),[Y,c,w,d]=g.section(segments,v)
       const X=c+cos(a)*w,Z=z+sin(a)*d
       const c0=coat(X,Y,Z,.78+.318*s(Y,.147,.924))
       return [X,Y,Z,c0,u*(.58+.495*s(Y,.93,1.36)),Y*1.96]
    })
    oval(C,'hide',ax+.019,.051,z,.122,.052,.087,0x72523c)
    for(const b of [-1,1]){
       oval(C,'hide',ax+.101,.053,z+.035*b,.083,.049,.047,0x83593a,-.11*b)
       oval(C,'hide',ax+.159,.058,z+.041*b,.031,.027,.033,0x4d392d,-.172*b)
    }
    legs.push({A,B,C,x,z,hip,ax,ankle,side,sign,
       one:Math.hypot(kx-x,hip-knee),two:Math.hypot(ax-kx,knee-ankle),
       first:Math.atan2(kx-x,hip-knee),second:Math.atan2(ax-kx,knee-ankle)})
 }
 // The four feet move in a lateral sequence. During stance, their world
 // targets stay put. A two-link solve bends each carpus or hock in the
 // proper direction and lets the pad rotate independently on the sand.
 const trail=g.trail(path,g.ground),incline=new g.T.Object3D().quaternion
 const travel=t=>1.106*t+.473*sin(.57*t)+.161*sin(1.143*t)
 for(let i=0;i<6;i++){
    const size=[1.03,.951,1.086,.978,1.015,.916][i],phase=i*1.763
    const actor=camel.spawn(size,{coat:[0xfff4e7,0xc4b6ab,0xffe1cc][i%3],weave:[0xf6ede4,0x92ccff,0xffda94][i%3]})
    const {root,bones}=actor
    const distance=t=>travel(t)-i*4.12
    const stride=1.729*size
    if(i===0)g.track={shot:1,at:t=>trail.at(distance(t))}
    g.animate(t=>{
       const d=distance(t),p=trail.at(d),cycle=d/stride+i*.411
       const step=cycle*TAU,roll=.043*sin(step+.81),bob=.024*sin(2*step-1.34)
       const fore=trail.at(d,.684*size),aft=trail.at(d,-.682*size)
       const slope=Math.atan2(fore.y-aft.y,size*1.366)
       root.position.set(p.x,p.y,p.z);root.rotation.y=p.yaw
       const body=bones.body
       body.position.y=1.431+bob+(.5*(fore.y+aft.y)-p.y)/size
       body.rotation.set(roll,.027*cos(step),slope+.023*cos(2*step))
       body.position.z=.026*sin(step)
       bones.tail.rotation.set(.23*sin(1.914*t+phase)+.152*sin(4.2*t+phase),0,-.071+.066*cos(step))
       bones.neck.rotation.set(0,.092*sin(.714*t+phase),-.067*sin(2*step+.37)-.37*slope-.045*cos(.58*t+phase))
       bones.head.rotation.set(.036*sin(t+phase),.137*sin(.926*t+phase),.059*cos(2*step+.16)-.34*slope)
       bones.jaw.rotation.z=-.073*(.5+.5*cos(4.51*t+phase))
       for(const sign of [-1,1]){
          bones['blink'+sign].scale.y=.104+.896*s(Math.abs(sin(.749*t+phase)),.009,.068)
          bones['ear'+sign].rotation.x=sign*(.092*sin(.76*t+phase)+.38*s(sin(2.49*t+sign+i),.937,1))
       }
       for(const L of legs){
          const {x,z,side,sign,ankle,hip,one,two,ax}=L
          const offset=i*.411+(side>0?.5:0)+(sign>0?-.162:0)
          const foot=trail.foot(d,stride,offset,.62,.163*size,ax*size,z*size)
          const [tx,ty,tz]=g.local(p,size,foot)
          const A=bones[L.A],B=bones[L.B],C=bones[L.C]
          const dx=tx-x,dz=tz-z,Y=ty+ankle
          const target=hip+(body.position.y-1.431)+x*sin(slope)-z*roll
          const limit=Math.sqrt(Math.max(0,(one+two-.001)**2-dx*dx-dz*dz))
          const y=A.position.y=Math.min(target,Y+limit)
          const drop=Math.hypot(y-Y,dz),r=Math.hypot(drop,dx)
          const direction=Math.atan2(dx,drop)
          const a=direction+sign*Math.acos(g.clamp((r*r+one*one-two*two)/(2*r*one),-1,1))
          const b=direction-sign*Math.acos(g.clamp((r*r+two*two-one*one)/(2*r*two),-1,1))
          A.rotation.set(-Math.atan2(dz,y-Y),0,a-L.first,'XYZ')
          B.rotation.z=b-L.second-A.rotation.z
          const front=g.ground(foot.x+.168*size*cos(foot.yaw),foot.z-.168*size*sin(foot.yaw))
          const pitch=Math.atan2(front-foot.y,.168*size)-.366*sin(TAU*foot.swing)
          incline.copy(A.quaternion).multiply(B.quaternion).invert()
          C.rotation.set(0,foot.yaw-p.yaw,pitch,'YXZ')
          C.quaternion.premultiply(incline)
       }
    })
 }
 plume(()=>{
    const x=rnd()*221-122,z=rnd()*127-96
    return [x,terrain(x,z)+.11,z]
 },{color:0xffc184,count:876,size:1.61,flow:[6.61,.326,-1.07],spread:.54,span:4.35,alpha:.21})
}
