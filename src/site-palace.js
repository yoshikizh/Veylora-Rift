export const config={
 sky:0x2677bd,haze:0xffe2b8,soil:0x967553,fog:.00215,clouds:.27,radius:116,focus:[0,9,-4],sun:[.72,.59,.67],
 views:[[57,27,101,0,16,-4,42],[-36,18,36,-17,20,9,54],[1,68,117,0,9,-44,53]],
 walk:[0,72,0,16,0,-69,69,50,113,0]
}
export function build(g){
 const {box,loc,wall,rail,steps,eaves,cyl,lathe,ball,houses,birds}=g
 const white=0xe0d8c4,red=0xa72d18,ox=0x752119,tile=0xe09a18,jade=0x127471,gild=0xf7b834
 box(0,-.68,0,650,1.35,620,0xa69983,'paving')
 box(0,.021,49,5.38,.057,175,white,'marble')
 function palace(w,d,large){
    box(0,5.1,0,w-5.91,10.2,d-7.73,ox,'timber')
    const n=large?11:7,pitch=w/n
    for(const sign of [-1,1]){
       for(let i=0;i<=n;i++){
          const x=-w*.5+pitch*i,z=d*.5*sign
          cyl(x,5.34,z,.66,.74,10.68,red,'timber',20)
          cyl(x,.52,z,1.12,1.21,1.04,white,'marble')
          for(const j of [8.81,9.27,9.73]){
             box(x,j,z,2.23+(j-8.81),.51,1.61+(j-8.81)*1.49,j===9.27?0x28648a:jade,'timber')
             box(x,j+.25,z,1.24,.102,1.92+(j-8.81)*1.71,gild,'gold')
          }
          if(i===n)continue
          const a=x+pitch*.5
          box(a,4.57,z*.807,pitch-.46,8.19,.52,red,'timber')
          box(a,5.52,z*.838,pitch-.87,4.92,.28,0x361a14,'timber')
          for(let j=-4;j<=4;j++)box(a+(pitch-.91)*j/8,5.5,z*.852,.095,5,.12,0xc08432,'timber')
          for(let j=0;j<=6;j++)box(a,3.03+.82*j,z*.856,pitch-.86,.115,.125,0xc08432,'timber')
          for(let j=0;j<3;j++)box(a,8.4+.66*j,z,pitch,.56,1.49,j===0?gild:jade,'timber')
          if(large)for(let j=-2;j<3;j++)ball(a+j*.63,2.21,z*.828,.108,.108,.108,gild,'gold')
       }
       if(large)for(let j=-2;j<=2;j++)cyl(sign*w*.5,5.12,j*d/6,.648,.72,10.2,red,'timber')
    }
    eaves(0,10,0,w+7.7,d+7.7,6.4,tile,red,.42)
    box(0,14.12,0,w*.78,5.72,d*.75,ox,'timber')
    for(let j=0;j<5;j++)box(0,14.02+.611*j,0,w*.81,.512,d*.782,j===2?gild:j%2?0x144374:jade,'timber')
    eaves(0,16.53,0,w*.966,d*1.06,8.2,tile,red,.53)
    for(const a of [-1,1]){
       const x=a*w*.262
       lathe(x,24.45,0,[[.74,0],[.78,.68],[.44,1.3],[.48,1.81],[.15,2.5]],gild,'tile',12)
       for(let j=0;j<6;j++)cyl(a*(w*.469-j*1.09),19+j*.26,d*.5-j*1.36,.079,.28,.82,gild,'gold')
    }
 }
 for(let j=0;j<3;j++){
    const w=102-8*j,d=62-7*j,y=j*2.75
    box(0,y+1.38,0,w,2.76,d,white,'marble')
    for(const a of [-1,1]){
       for(const b of [[7,22],[33,w*.5]])rail([a*b[0],y+2.76,d*.5],[a*b[1],y+2.76,d*.5],1.27,white)
       rail([a*w*.5,y+2.76,d*.5],[a*w*.5,y+2.76,-d*.5],1.27,white)
    }
    for(const x of [-27.5,0,27.5])steps(x,y,d*.5+4.52,x===0?12:9.7,4.97,2.76,14,white,'marble',.49)
 }
 loc(0,8.25,0,0,()=>palace(62,31,true))
 for(const a of [-1,1]){
    loc(89*a,0,-8,-a*Math.PI/2,()=>palace(65,22,false),.69)
    wall(105*a,0,0,5,10,303,red,'plaster')
    for(let j=-4;j<5;j++)eaves(104*a,10,j*32,12,33,2.7,tile)
    for(const z of [21,51]){
       const x=a*(z===21?41:17),y=z===21?8.2:0
       lathe(x,y,z,[[1.1,0],[.88,.58],[1.61,1.41],[1.42,2.13],[1.69,2.28],[1.68,2.51],[1.24,2.51],[.68,1.88]],0x87612d,'bronze')
       for(const b of [-1,1])g.ring(x+b*1.59,y+1.78,z,.48,.11,gild,'bronze',0,0)
    }
 }
 for(const z of [-67,-121])loc(0,1,z,0,()=>palace(53,25,false),.8)
 houses(395,122,339,14,'palace')
 birds(3,37,-57,34,9)
}
