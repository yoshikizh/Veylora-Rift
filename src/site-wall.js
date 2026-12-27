// https://english.beijing.gov.cn/travellinginbeijing/attractions/202603/t20260325_4566115.html
// Mutianyu study. All dimensions are in local metres. The same alignment
// drives the masonry, its running texture coordinates and the walking path.
export const config={
 sky:0x327abc,haze:0xc1d4dc,fog:.00242,soil:0x71644d,clouds:.39,radius:69,focus:[0,11,-29],
 sun:[-.73,.57,.41],views:[[-22,23,18,5,12,-33,46],[9.2,14.2,-8,0,13.2,-26,48],[74,65,-30,8,18,-58,52]],
 walk:[0,-2,0,12,-26,-120,120,-232,105]
}

export function build(g){
 const {sin,cos,abs,PI,max,min,hypot,floor,ceil}=Math
 const {s,clamp,lerp,fractal,noise,tint,blend,rnd,box,loc,arch,eaves,patch,line,stamp,shape,grid,mobile,low}=g
 const sides=[-1,1]
 const towers=[-298,-222,-154,-89,-26,59,126]
 // A short level landing on both sides of each gate keeps the passage clear.
 const knots=[[-367,29,45],[-298,-36,68],[-222,-19,37],[-154,8,46],[-89,32,31],
   [-26,0,8.46],[2,0,6.06],[59,-23,18],[126,5,28],[172,19,23]]
 function course(z){
    let j=1
    while(j<knots.length-1&&knots[j][0]<z)j++
    const [a,x,y]=knots[j-1],[b,X,Y]=knots[j]
    const f=s(z,a+6,b-6)
    if(a===-26)return [0,8.46-2.4*clamp((z+15.5)/6,0,1)]
    return [lerp(x,X,f),lerp(y,Y,f)]
 }
 const center=z=>course(z)[0],floorY=z=>course(z)[1]
 const az=z=>Math.atan2(center(z+.25)-center(z-.25),.5)
 const pitch=z=>-Math.atan2((floorY(z+.26)-floorY(z-.26))*cos(az(z)),.52)
 const start=-365,end=170,steps=(end-start)*2
 const lengths=[0]
 for(let i=1;i<=steps;i++){
    const z=start+i*.5
    lengths.push(lengths[i-1]+hypot(.5,center(z)-center(z-.5),floorY(z)-floorY(z-.5)))
 }
 const arc=z=>{
    const f=clamp((z-start)*2,0,steps),i=min(steps-1,floor(f))
    return lerp(lengths[i],lengths[i+1],f-i)
 }
 const edge=(z,o,y=0)=>[center(z)+o/cos(az(z)),floorY(z)+y,z]
 const brick=0x84847e,shadow=0x656660,cap=0xa8a292,kerb=0x8a8b83
 const stone=0x9a9384,slate=0x47515a,wood=0x744030
 const warm=()=>tint(cap,.82+.26*rnd())
 const bevel=shape('cut coping',()=>new g.T.RoundedBoxGeometry(1,1,1,1,.047))
 function block(x,y,z,w,h,d,c,k='slab',yaw=0,tilt=0,roll=0){
    stamp(bevel,x,y,z,w,h,d,c,k,yaw,tilt,roll)
 }

 // Continuous valley floor and ridges, extending far beyond the visible
 // haze in every direction. Spend most vertices around the walking trail.
 function height(x,z){
    const lateral=x-center(z),d=abs(lateral)
    const crag=fractal(x*.042,z*.039)
    const valley=floorY(z)-6.65-.64*d+(crag-.46)*13*s(d,3,14)
    const bed=-60+48*fractal(x*.016+74,z*.019)
    const a=1-abs(2*fractal(x*.0081,z*.0063)-1)
    const crest=.67*fractal(x*.0043+3,z*.005)+.33*a*a
    const mountains=-88+300*crest+27*crag+44*sin(z*.019+.42*sin(x*.026))
    const ends=max(-355-z,z-161)
    const rim=s(max(d,ends),75,255)
    return lerp(lerp(valley,bed,s(d,34,130)),mountains,rim)+max(0,ends)*.39*(1-s(ends,0,85))
 }
 const nr=low?140:mobile?202:284,nz=low?192:mobile?248:342
 const spread=q=>q*76+q**3*212+q**7*762
 patch(nr,nz,(u,v)=>{
    const b=2*v-1,z=-94+312*b+789*b**11
    const off=spread(2*u-1),x=center(z)+off
    const y=height(x,z)
    const green=fractal(x*.051+6,z*.071)
    const valley=blend(0x233b29,0x849043,green)
    const far=blend(0x1a4141,0x52694f,.45*green+.55*fractal(x*.014,z*.02))
    const color=blend(valley,far,s(abs(off),65,185))
    return [x,y,z,color]
 },'turf')
 // Irregular exposed rock faces punctuate the forest below the ramparts.
 for(let i=0;i<(mobile?100:196);i++){
    const z=-170+251*rnd(),x=center(z)+(rnd()>.5?1:-1)*(9+42*rnd())
    const w=1.7+4*rnd()
    g.rock(x,height(x,z)-.78,z,w,w*(.81+.56*rnd()),1.53*w,blend(0x514f43,0x807869,rnd()),'lichen',rnd()*PI,2)
 }

 // Running masonry with its own metre-space UVs. No intersecting wall
 // segments or independent texture restarts at every change of heading.
 function strip(z0,z1,a,b,y0,y1,c,k,flip=false,across=1){
    patch(across,ceil((z1-z0)*1.6),(u,v)=>{
       const z=lerp(z0,z1,v),d=lerp(a,b,u),h=lerp(y0,y1,u)
       const L=arc(z)+d*sin(az(z))
       const shade=y1===y0?.91+.09*sin(PI*u):lerp(.67,1,u)
       const uv=y0===y1?[d,L]:[L,h]
       return [...edge(z,d,h),tint(c,shade),...uv]
    },k,flip)
 }
 for(const [from,to] of [[start,-15.5],[-9.5,end]]){
    strip(from,to,-2.82,2.82,0,0,0x918f86,'paving',false,18)
 }
 // Individually worn stair treads, with staggered joints and a deep riser.
 for(let j=0;j<15;j++){
    const y=8.46-j*.16,z=-15.5+j*.4
    const n=5+j%2
    for(let k=0;k<n;k++)block(-2.82+5.64*(k+.5)/n,y-.118,z+.21,5.64/n-.003,.236,.43,tint(kerb,.89+.17*rnd()))
 }
 for(const sign of sides){
    strip(start,end,sign*4.25,sign*3.61,-12,-3.18,0x80786a,'ashlar',sign>0,4)
    strip(start,end,sign*3.61,sign*3.39,-3.18,.01,brick,'brick',sign>0,3)
 }
 const spans=[]
 let z0=start
 for(const z of towers){spans.push([z0,z-5.15]);z0=z+5.15}
 spans.push([z0,end])
 // Narrow stone sills keep the notches open between the merlons. Break the
 // uniform skyline with individual capstones, arrow slits and drain outlets.
 function merlon(x,y,z,a,c,detail,slit){
    if(detail&&slit){
       for(const q of sides){
          box(x+q*.291*cos(a),y+.331,z-q*.291*sin(a),.417,.682,.555,c,'brick',a)
       }
       box(x,y+.107,z,.172,.236,.56,c,'brick',a)
       box(x,y+.598,z,.172,.169,.56,c,'slab',a)
    }else box(x,y+.332,z,1,.683,.556,c,'brick',a)
    if(detail)block(x,y+.733,z,1.079,.134,.632,warm(),'slab',a)
    else box(x,y+.733,z,1.056,.13,.621,cap,'slab',a)
 }
 for(const [from,to] of spans)for(const sign of sides){
    const right=sign>0
    strip(from,to,sign*2.735,sign*2.735,-.22,.748,brick,'brick',!right,3)
    strip(from,to,sign*3.39,sign*3.39,0,.748,brick,'brick',right,3)
    strip(from,to,sign*2.696,sign*3.43,.808,.808,cap,'slab',!right)
    strip(from,to,sign*2.696,sign*2.696,.709,.808,cap,'slab',!right)
    strip(from,to,sign*3.43,sign*3.43,.709,.808,cap,'slab',right)
    strip(from,to,sign*2.697,sign*3.43,.709,.709,shadow,'slab',right)
    strip(from,to,sign*2.55,sign*2.75,.056,.056,kerb,'slab',!right)
    strip(from,to,sign*2.55,sign*2.55,-.18,.056,kerb,'slab',!right)
    const n=Math.round((arc(to)-arc(from))/1.66)
    for(let i=0;i<n;i++){
       const z=lerp(from,to,(i+.5)/n),a=az(z),p=pitch(z)
       const [x,y]=edge(z,sign*3.06,.78)
       const close=abs(z+24)<(mobile?47:105)
       const angle=a+PI*.5
       // Level crenels on a grade need a small skirt on the downhill side.
       if(abs(p)>.07)box(x,y-.01,z,.99,abs(Math.tan(p))*.98+.031,.548,shadow,'brick',angle)
       merlon(x,y,z,angle,tint(brick,.8+.29*rnd()),close,i%3!==1)
       if(i%3===0){
          const [u,v]=edge(z,sign*3.54,-.39)
          box(u,v,z,.61,.178,.226,shadow,'slab',a)
          box(u,v+.097,z,.615,.028,.127,0x383836,'slab',a)
       }
       if(close&&i%3===2){
          const [u,v]=edge(z,sign*2.46)
          g.blades(u,v-.021,z,.12+rnd()*.25,blend(0x61602f,0x839547,rnd()),8)
       }
    }
 }
 // The portal has an actual vaulted passage with an arch ring laid from
 // tapered stone blocks. Its spandrels fill the corners above the spring.
 const opening=1.52,spring=2.17
 const count=19,angle=PI/count
 const voussoir=shape('vault stone',()=>grid(3,8,(u,v,i,j)=>{
    const [r,z]=[[0,-.1],[.97,-.1],[1,-.083],[1,.075],[.965,.09],[.035,.09],[0,.072],[0,-.1],[0,-.1]][j]
    const a=angle*(u-.5)*.989,d=opening-.046+.38*r
    return [d*cos(a),d*sin(a),z]
 }))
 function portal(){
    patch(42,3,(a,b)=>{
       const theta=PI*a
       const x=opening*cos(theta),y=lerp(spring+opening*sin(theta),4.92,b)
       return [x,y,5.20,brick,x,y]
    },'brick')
    arch(0,0,5.207,opening-.01,spring,.381,.096,shadow,'slab')
    for(let j=0;j<count;j++){
       const key=j===floor(count/2)
       stamp(voussoir,0,spring,5.268,1,key?1.036:1,key?1.29:1,key?0xbab5a4:warm(),'slab',0,0,(j+.5)*angle)
    }
    for(const q of sides){
       const x=q*(opening+.146)
       for(let j=0;j<6;j++)block(x,(j+.5)*spring/6,5.264,.378,spring/6-.005,.194,warm())
       block(x,spring-.011,5.286,.525,.118,.255,0xb4ae9e)
       block(x,.14,5.26,.502,.29,.32,stone)
    }
 }
 function openingFrame(x,y,z,r,h,k){
    const width=r*.31
    arch(x,y,z,r,h,width,.242,0x9b978d,'slab',0,0x15191a)
    block(x,y-.046,z,r*2.96,.156,.377,stone)
    g.archStones(x,y+h,z+.139,r+.022,width-.023,.091,0xa49f91,'slab',11)
    if(k){
       g.panel('lattice',x,y+h*.506,z+.004,1.94*r,h*.94,0,0,0,1,1,0xc7b6a7)
       for(let i=-2;i<=2;i++){
          const dx=i*r*.352
          const top=h+Math.sqrt(r*r-dx*dx)-.026
          box(x+dx,y+top*.5,z+.076,.037,top,.064,0x503327,'timber')
       }
       box(x,y+h*.71,z+.126,r*1.99,.062,.092,wood,'timber')
    }
 }
 function pavilion(){
    box(0,6.991,0,6.21,3.295,5.82,tint(brick,.88),'brick')
    box(0,5.532,0,6.55,.326,6.14,kerb,'slab')
    for(let face=0;face<4;face++)loc(0,0,0,face*PI*.5,()=>{
       const w=face%2?2.91:3.105,z=face%2?3.105:2.91
       for(let i=-1;i<=1;i++)openingFrame(i*w*.596,5.97,z+.196,.477,1.235,true)
       box(0,8.196,z+.097,2*w+.28,.187,.286,wood,'timber')
       box(0,8.427,z+.217,2*w+.68,.097,.471,shadow,'slab')
       for(let i=-3;i<=3;i++){
          const x=i*w*.306
          box(x,8.34,z+.293,.194,.23,.571,0x62331c,'timber')
          box(x,8.493,z+.451,.391,.113,.488,wood,'timber')
          line([x,8.236,z+.11],[x,8.625,z+.887],.077,0x603724,'timber',7)
       }
    })
    box(0,8.584,0,7.93,.148,7.27,0x422d23,'timber')
    eaves(0,8.621,0,8.57,7.96,2.249,slate,wood,.49)
    box(0,11.078,0,4.532,.182,.355,0x55616b,'tile')
    for(const t of sides){
       line([2.11*t,11.11,0],[2.36*t,11.437,0],.22,slate,'tile',8,.077)
       g.ball(2.3*t,11.372,0,.12,.081,.136,0x64717a,'tile')
       for(let j=0;j<12;j++){
          const x=t*(j+.5)*.174
          g.ring(x,11.083,0,.181,.02,0x606670,'tile',PI*.5,0,16)
       }
    }
 }
 function gate(z){
    const near=z===-26||z===-89||z===59
    loc(center(z),floorY(z),z,0,()=>{
       box(0,-5.012,0,11.68,9.95,10.38,shadow,'mosswall')
       // Stone thresholds, iron hinge plates and recessed door leaves inside the pass.
       for(const t of sides){
          for(let j=0;j<11;j++)block(t*1.481,1.618,t*(4.94-j*.219),.079,3.221,.211,0x603d27,'timber')
          for(const h of [.294,1.07,2.049,2.95]){
             box(t*1.428,h,3.85*t,.045,.094,2.39,0x44382d,'bronze')
             for(let j=0;j<6;j++)g.ball(t*1.395,h,t*(4.89-j*.415),.028,.037,.037,0x7d7060,'steel')
          }
          g.ring(t*1.393,1.56,2.94*t,.099,.018,0x6d5639,'bronze',PI*.5,0,16)
          block(0,-.072,5.11*t,2.89,.176,.398,0xacaa9b)
       }
       for(const q of sides){
          box(q*3.66,2.41,0,4.28,5.02,10.4,brick,'brick')
          // Recessed arched openings on all exterior faces.
          loc(0,0,0,q===1?0:PI,()=>{
             portal()
             for(const t of sides)openingFrame(t*3.78,1.24,5.398,.54,1.17,false)
          })
          loc(0,0,0,q*PI*.5,()=>{
             for(let i=-1;i<=1;i++)openingFrame(i*3.08,1.24,5.998,.54,1.17,false)
          })
       }
       patch(42,17,(a,b)=>{
          const phi=PI*a
          return [opening*cos(phi),spring+opening*sin(phi),10.4*(b-.5),0x69675f,a*PI*opening,b*10.4]
       },'brick',true)
       if(near)for(const pos of [-3.12,-.96,1.19,3.36]){
          // Projecting transverse voussoirs tie the walls of the pass.
          g.archStones(0,spring,pos,opening-.115,.212,.268,kerb,'slab',23)
          for(const side of sides){
             for(let j=0;j<9;j++)g.dressed((opening-.014)*side,(j+.5)*spring/9,pos,.193,spring/9-.012,.274,tint(kerb,.917+.053*cos(j*1.52)),'slab')
          }
       }
       box(0,4.873,0,11.84,.224,10.62,kerb,'slab')
       box(0,5.124,0,12.13,.332,10.84,stone,'slab')
       box(0,5.334,0,12.29,.122,10.96,cap,'slab')
       for(let f=0;f<4;f++)loc(0,0,0,f*PI*.5,()=>{
          const w=f%2?5.05:5.65,z=f%2?5.65:5.05
          box(0,5.703,z,w*2+.56,.67,.561,brick,'brick')
          box(0,6.044,z,w*2+.602,.105,.612,stone,'slab')
          const n=f%2?6:7
          for(let i=0;i<n;i++)merlon((i-n*.5)*w*2/n,6.075,z,0,tint(brick,.9+.17*rnd()),near,false)
          if(near)for(let i=0;i<n;i++){
             const x=(i+.5-n*.5)*w*2/n
             block(x,5.489,z+.394,.466,.189,.894,kerb)
             block(x,5.548,z+.862,.224,.062,.031,0x4b4742)
             for(const sign of sides)block(x+sign*.171,5.604,z+.442,.098,.112,.937,cap)
          }
       })
       if(z===-26||z===-154||z===59)pavilion()
    })
 }
 for(const z of towers)gate(z)
 g.era(1,()=>{
    // Two-sided curved banners, with a separate brass finial and lacing.
    for(const z of towers)for(const sign of sides)loc(center(z)+sign*5.19,floorY(z)+5.32,z+4.3,sign*.211,()=>{
       g.cyl(0,4.31,0,.081,.127,8.87,0x65352a,'timber')
       g.cyl(0,8.96,0,.002,.182,.612,0xe6bd75,'bronze')
       for(const [lo,hi,c] of [[0,.073,0xffc36a],[.073,.934,0x9e2419],[.934,1,0xe3a35f]]){
          patch(30,10,(u,v)=>{
             const w=lo+v*(hi-lo)
             return [u*sign*(3.83-.99*sin(PI*w)*u**4),8.31-2.583*w-.441*u+.17*sin(9*u+w)*u,
                u*(.641*sin(7*u+z+.56*w)-1.53),tint(c,.89+.14*cos(u*9+w))]
          },'linen')
       }
       for(let j=0;j<6;j++)g.ring(0,5.76+.51*j,0,.129,.028,0xd69d4d,'bronze',0,PI*.5,12)
    })
    for(let z=-193;z<86;z+=9.4){
       if(towers.some(p=>abs(p-z)<7))continue
       for(const sign of sides)loc(center(z)+2.69*sign/cos(az(z)),floorY(z)+.27,z,az(z),()=>{
          g.cyl(0,1.17,0,.093,.113,2.74,0x6b4427,'timber')
          g.cyl(0,2.58,0,.261,.124,.396,0x322717,'bronze')
          for(let j=0;j<5;j++)g.line([.25*cos(j*1.257),2.63,.25*sin(j*1.257)],[.096*cos(j*1.257),3.42,.096*sin(j*1.257)],.037,0x53341a,'timber')
          g.ball(0,2.971,0,.255,.354,.255,0xf0ae59,'linen')
       })
    }
 })
 g.era(2,()=>{
    // A cable railway runs beside the ridge without changing the walk mesh.
    const q=(z,d=0,y=0)=>[center(z)-22-6*sin(.034*z)+d,floorY(z)+23+y,z]
    for(let z=-240;z<=90;z+=3){
       g.beam(q(z),q(z+3),3.741,.57,0xb2c1ce,'steel')
       for(const d of [-1,1])line(q(z,d*1.68,.413),q(z+3,d*1.68,.413),.113,0xedbc6f,'gold')
       if(z%24===0){
          for(const d of [-1,1])line(q(z,0,-8.37),q(z+6*d),.572,0xe1e2ed,'steel',10,.321)
          line(q(z,0,-81),q(z,0,-7),1.22,0x92a0ac,'steel',10,.837)
       }
       if(z===-54||z===-114||z===6){
          const [x,y]=q(z)
          loc(x,y,z,Math.atan2(q(z+1)[0]-q(z-1)[0],2),()=>{
             for(const a of [-1,1])g.ball(0,2.166+1.14*a,0,2.17,.612,7.99,0xefecec,'steel')
             g.ball(0,2.161,0,2.083,1.354,7.748,0x6aa3ae,'glass')
             for(let i=-2;i<=2;i++)g.ring(0,2.183,i*2.17,2.11-.093*i*i,.095,0x676862,'bronze',0,0,24)
          })
       }
    }
 })

 // Mix low scrub, dense intermediate trees and a few individually branched
 // specimens. Tree roots follow the same height field as the valley floor.
 const dry=blend(0x4d6630,0x937635,.5)
 for(let i=0;i<(low?850:mobile?1560:3010);i++){
    const z=-265+412*rnd(),dx=(rnd()>.5?1:-1)*(8.2+155*rnd()**1.42),x=center(z)+dx
    const grove=noise(x*.027,z*.03)
    const c=blend(0x234432,0x82953e,grove*.66+.34*rnd())
    c.lerp(dry,.39*noise(12+x*.079,z*.12))
    const h=(.64+.72*rnd())*min(abs(dx)*.86,14.4)
    g.tree(x,height(x,z)-1.18,z,h,'forest',c)
 }
 for(let i=0;i<(mobile?44:92);i++){
    const z=-95+149*rnd(),dx=(rnd()>.5?1:-1)*(8+24*rnd()),x=center(z)+dx
    const c=blend(0x385933,0x8a993f,rnd())
    g.tree(x,height(x,z)-.74,z,7.2+7.2*rnd(),'oak',c)
 }
 for(let i=0;i<(mobile?57:136);i++){
    const z=-93+129*rnd(),dx=(i%2?-1:1)*(6.91+8.42*rnd()),x=center(z)+dx
    g.crown(x,height(x,z)+.26,z,1.89,1.018,1.55,blend(0x375328,0x819446,rnd()),rnd()*PI,false)
 }
 g.birds(23,39,-78,48,9)
 g.ground=(x,z)=>{
    if(abs(x-center(z))>6)return height(x,z)
    if(z>=-15.5&&z<=-9.5){
       const n=(z+15.5)/.4
       return 8.46-.16*(floor(n)+s(n-floor(n),.56,1))
    }
    return floorY(z)
 }
 g.constrain=(x,z)=>{
    const gap=min(...towers.map(t=>abs(z-t)))
    const width=lerp(1.14,2.34,s(gap,5.81,8.7))/cos(az(z))
    return [clamp(x,center(z)-width,center(z)+width),z]
 }
}
