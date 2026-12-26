// https://www.dpm.org.cn/explore/building/236465.html
export const config={
 sky:0x2677bd,haze:0xffe2b8,soil:0x967553,fog:.00215,clouds:.27,radius:116,focus:[0,9,-4],sun:[.72,.59,.67],
 views:[[57,27,101,0,16,-4,42],[-36,18,36,-17,20,9,54],[1,68,117,0,9,-44,53]],
 walk:[3.91,54,0,19,5,-69,69,17.56,113,0]
}
export function build(g){
 const {box,loc,wall,rail,steps,eaves,cyl,lathe,ball,houses,birds}=g
 const white=0xe0d8c4,red=0xa72d18,ox=0x752119,tile=0xe09a18,jade=0x127471,gild=0xf7b834
 box(0,-.68,0,650,1.35,620,0x918e82,'limestone')
 box(0,.021,49,5.38,.057,175,white,'marble')
 function palace(w,d,large){
    box(0,5.1,0,w-5.91,10.2,d-7.73,ox,'timber')
    const n=large?11:7,pitch=w/n
    for(const sign of [-1,1]){
       for(let i=0;i<=n;i++){
          const x=-w*.5+pitch*i,z=d*.5*sign
          cyl(x,5.34,z,.66,.74,10.68,red,'lacquer',20)
          cyl(x,.52,z,1.12,1.21,1.04,white,'marble')
          for(const j of [8.81,9.27,9.73]){
             box(x,j,z,2.23+(j-8.81),.51,1.61+(j-8.81)*1.49,j===9.27?0x28648a:jade,'timber')
             box(x,j+.25,z,1.24,.102,1.92+(j-8.81)*1.71,gild,'gold')
          }
          if(i===n)continue
          const a=x+pitch*.5
          box(a,4.57,z*.807,pitch-.46,8.19,.52,red,'lacquer')
          box(a,5.52,z*.838,pitch-.87,4.92,.28,0x361a14,'timber')
          g.panel('lattice',a,5.52,sign*(d*.419+.15),pitch-.92,4.89,sign>0?0:Math.PI,0,0,2,2)
          g.panel('imperial',a,9.07,z+sign*.804,pitch-.06,1.57,sign>0?0:Math.PI,0,0,2)
          for(const v of [-1,1]){
             g.beam([x,8.23,z],[x+v*.76,9.48,z+sign*1.86],.26,.257,0x1b5b58,'lacquer')
             g.beam([x,9.35,z],[x+v*1.36,10.32,z+sign*2.73],.26,.36,0x184564,'lacquer')
          }
          for(let j=-4;j<=4;j++)box(a+(pitch-.91)*j/8,5.5,z*.852,.095,5,.12,0xc08432,'timber')
          for(let j=0;j<=6;j++)box(a,3.03+.82*j,z*.856,pitch-.86,.115,.125,0xc08432,'timber')
          for(let j=0;j<3;j++)box(a,8.4+.66*j,z,pitch,.56,1.49,j===0?gild:jade,'timber')
          if(large)for(let j=-2;j<3;j++)ball(a+j*.63,2.21,z*.828,.108,.108,.108,gild,'gold')
       }
       if(large)for(let j=-2;j<=2;j++)cyl(sign*w*.5,5.12,j*d/6,.648,.72,10.2,red,'lacquer')
    }
    for(const sign of [-1,1]){
       g.panel('imperial',0,15.22,sign*(d*.391+.04),.78*w,1.83,sign<0?Math.PI:0,0,0,large?14:10)
       for(let j=-5;j<=5;j++)box(j*w*.071,15.28,d*.407*sign,.27,2.4,1.37,red,'lacquer')
       if(large){
          box(0,13.84,sign*d*.522,3.62,5.03,.45,ox,'lacquer')
          g.panel('plaque',0,13.88,sign*(d*.522+.24),3.53,4.91,sign<0?Math.PI:0)
       }
    }
    eaves(0,10,0,w+7.7,d+7.7,6.4,tile,red,.42)
    box(0,14.12,0,w*.78,5.72,d*.75,ox,'timber')
    for(let j=0;j<5;j++)box(0,14.02+.611*j,0,w*.81,.512,d*.782,j===2?gild:j%2?0x144374:jade,'timber')
    eaves(0,16.53,0,w*.966,d*1.06,8.2,tile,red,.53)
    for(const a of [-1,1]){
       const x=a*w*.262
       lathe(x,24.45,0,[[.74,0],[.78,.68],[.44,1.3],[.48,1.81],[.15,2.5]],gild,'tile',12)
       if(large)for(const b of [-1,1])for(let j=0;j<10;j++){
          // Follow the actual slope of the hip, including the raised lip.
          const v=.055+.048*j,X=a*w*.483*(1-.47*v),Z=b*d*.53*(1-v)
          const Y=16.53+8.2*(.53*v+.47*v*v+.295*(1-v)**1.78)+.42
          loc(X,Y,Z,Math.atan2(a*w*.227,b*d*.53),()=>{
             ball(0,.209,0,.22,.289,.377,gild,'tile')
             ball(0,.517,.263,.215,.217,.21,tile,'tile')
             for(const s of [-1,1]){
                cyl(s*.109,.108,0,.067,.091,.316,tile,'tile',7)
                g.line([s*.094,.612,.215],[s*.137,.81,.078],.073,gild,'tile',6,.011)
             }
             g.pipe([[0,.16,-.256],[0,.34,-.48],[0,.55,-.378]],.059,gild,'tile')
          })
       }
    }
 }
 for(let j=0;j<3;j++){
    const w=102-8*j,d=62-9*j,y=j*2.75
    box(0,y+1.38,0,w,2.76,d,white,'marble')
    for(const a of [-1,1]){
       for(const b of [[7,22],[33,w*.5]])rail([a*b[0],y+2.76,d*.5],[a*b[1],y+2.76,d*.5],1.27,white)
       rail([a*w*.5,y+2.76,d*.5],[a*w*.5,y+2.76,-d*.5],1.27,white)
    }
    for(const x of [-27.5,0,27.5])steps(x,y,d*.5+4.5,x===0?12:9.7,4.5,2.76,14,white,'marble',.49)
 }
 // Dragon relief on the central marble ramp. The two side lanes
 // remain usable as actual stairways up to the carved balustrade.
 const grade=Math.atan2(8.25,13.5)
 box(0,4.276,28.75,3.73,.21,15.91,white,'marble',0,grade)
 for(const sign of [-1,1]){
    box(sign*1.82,4.465,28.75,.181,.28,15.93,white,'slab',0,grade)
    const spine=Array.from({length:38},(_,i)=>{
       const a=i/37
       return [sign*(.81+.472*Math.sin(17.4*a)),.574+8.25*a,35.5-13.5*a]
    })
    g.pipe(spine,.138,g.tint(white,.82),'marble')
    for(let i=2;i<37;i+=3){
       const [x,y,z]=spine[i]
       g.pipe([[x,y,z],[x-.32*sign,y+.03,z+.07],[x-.36*sign,y+.21,z-.26],[x-.21*sign,y+.16,z-.23]],.081,white,'marble')
    }
    for(let i=0;i<2;i++){
       const x=sign*(10.1+i*6.32)
       lathe(x,8.26,19.4,[[1.1,0],[1.23,.2],[.78,.72],[.84,1.47],[1.29,1.86],[1.19,2.2],[1.41,2.35],[.43,2.84],[.25,3.29],[0,3.54]],0x75614a,'bronze',18)
       for(let k=-1;k<2;k++)cyl(x+k*.69,8.61,19.4,.157,.229,.86,0x6b573e,'bronze')
    }
 }
 g.ground=(x,z)=>z>=35.5?.036:Math.min(42,Math.ceil((35.5-z)*14/4.5))*2.75/14
 g.constrain=(x,z,oldX,oldZ)=>{
    const side=oldX<0?-1:1
    if(z>=36)return [x,z]
    if(oldZ>=36&&(Math.abs(x)<2.13||Math.abs(x)>5.45))return [x,36]
    return [side*g.clamp(Math.abs(x),2.13,5.45),z]
 }
 loc(0,8.25,0,0,()=>palace(62,31,true))
 for(const a of [-1,1]){
    loc(89*a,0,-8,-a*Math.PI/2,()=>palace(65,22,false),.69)
    wall(105*a,0,0,5,10,303,red,'plasterRed')
    for(let j=-4;j<5;j++)eaves(104*a,10,j*32,12,33,2.7,tile)
    for(const z of [21,51]){
       const x=a*(z===21?41:17),y=z===21?8.2:0
       lathe(x,y,z,[[1.1,0],[.88,.58],[1.61,1.41],[1.42,2.13],[1.69,2.28],[1.68,2.51],[1.24,2.51],[.68,1.88]],0x87612d,'bronze')
       for(const b of [-1,1])g.ring(x+b*1.59,y+1.78,z,.48,.11,gild,'bronze',0,0)
    }
 }
 for(const z of [-67,-121])loc(0,1,z,0,()=>palace(53,25,false),.8)
 houses(395,122,339,14,'palace')
 for(const side of [-1,1]){
    for(let i=0;i<11;i++){
       const z=-37+14*i
       g.tree(side*95,0,z,8+g.rnd()*6,'cypress')
       if(i%2===0)g.lamp(side*65,0,z,3.2,0x675538)
    }
 }
 birds(3,37,-57,34,9)
}
