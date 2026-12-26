// https://www.dpm.org.cn/explore/building/236465.html
export const config={indoor:true,radius:42,focus:[0,6,0],sun:[-.47,.35,.8],fog:.006,haze:0xb7a179,
 bounds:[-31.7,31.7,-17.17,17.17],
 views:[[0,1.63,11.7,0,3.47,-4,65],[3.12,1.63,2.54,0,3.66,-4.8,77],[-1.57,1.63,3.33,0,11.9,-4,84]]}

export function build(g){
 const {PI,TAU,cos,sin,box,ball,ring,pipe,panel,cyl,loc,dressed}=g
 const {floor,round,block,lamp,pendant,caustic}=g.room
 const red=0xa6321e,gold=0xe9b245,azure=0x224849
 // Eleven bays by five. Six gilded shafts frame the raised throne.
 floor(66,36,0x524b46,'marble')
 for(let j=-5;j<=5;j++)for(let i=-2;i<=2;i++){
    const x=j*5.88,z=i*7.08
    if(i!==0||j!==0)panel('imperial',x,12.04,z,5.875,7.074,0,PI*.5,0,3,3)
    for(const s of [-1,1]){
       if(i===-2)loc(x,0,s*17.72,s>0?PI:0,()=>{
          box(0,1,-.18,5.89,2,.36,red,'lacquer')
          panel('imperial',0,1,.02,5.69,1.62,0,0,0,3)
          if(Math.abs(j)>1||s<0)panel('lattice',0,5.27,0,5.82,6.52,0,0,0,3,3)
          box(0,10.26,-.16,5.89,3.54,.34,red,'lacquer')
          for(let u=-3;u<=3;u++)box(u*.964,4.38,.023,.089,8.59,.191,red,'lacquer')
       })
       if(j===5)panel('lattice',s*32.36,6,z,7.1,12.06,-s*PI/2,0,0,4,6)
    }
 }
 for(let i=-2;i<=3;i++){
    const z=(i-.5)*7.08
    box(0,10.46,z,65,1.11,.844,azure,'lacquer')
    for(const s of [-1,1])panel('imperial',0,10.45,z+s*.429,64.86,1.031,s>0?0:PI,0,0,17)
    for(let j=-5;j<=6;j++){
       const x=(j-.5)*5.88,dragon=(j===0||j===1)&&i>=-1&&i<=1
       round(x,z,.665)
       cyl(x,.273,z,.61,.817,.544,0xb4aaa0,'marble',24)
       cyl(x,5.43,z,.472,.528,10.12,dragon?0xc38934:red,dragon?'brass':'lacquer',24)
       for(const y of [.548,9.31,9.69])ring(x,y,z,.517,.078,gold,'brass')
       for(let m=0;m<4;m++){
          const w=1.25+m*.47
          box(x,9.61+m*.547,z,w,.38,1,azure,'lacquer',m%2*PI/2)
          box(x,9.41+m*.547,z,w,.062,1.057,gold,'brass',m%2*PI/2)
       }
       if(!dragon)continue
       for(let n=0;n<2;n++){
          const points=Array.from({length:69},(_,p)=>{
             const f=p/68,a=f*TAU*1.96+n*PI
             return [x+.53*sin(a),.69+8.48*f+.11*sin(a*4),z+.53*cos(a)]
          })
          pipe(points,.089,n?0xbc6a23:gold,'brass',false,1)
          for(let m=3;m<68;m+=2){
             const [X,y,Z]=points[m]
             ball(X,y,Z,.128,.084,.121,gold,'brass')
          }
          ball(x,8.98,z+.51,.196,.21,.234,gold,'brass')
       }
    }
 }
 for(let j=-5;j<=6;j++)box((j-.5)*5.88,11.63,0,.44,.71,36,red,'lacquer')
 for(let j=0;j<8;j++){
    const r=3.86-j*.411
    cyl(0,12.29+j*.251,0,r-.27,r,.265,azure,'lacquer',8,PI/8)
    ring(0,12.137+j*.251,0,r,.071,gold,'brass',0,PI/2,8)
 }
 for(let i=0;i<8;i++)loc(0,0,0,i*PI/4,()=>panel('imperial',0,12.23,2.87,2.02,1.54,0,PI/2))
 ball(0,11.43,0,.452,.452,.452,0xb2aba6,'steel')
 cyl(0,12.37,0,.093,.096,1.22,gold,'brass')
 block(0,-5,5.45,10)
 for(let i=0;i<7;i++)dressed(0,i*.164+.093,-4.53,5.34-i*.31,.169,8.85-i*.72,0x9f5434,'lacquer')
 for(let j=-3;j<=3;j++){
    const h=4.58-Math.abs(j)*.32
    loc(.64*j,1.17,-6.13+Math.abs(j)*.121,-j*.086,()=>{
       dressed(0,h*.5,0,.676,h,.19,gold,'brass')
       panel('imperial',0,h*.49,.103,.578,h-.42,0,0,0,1,3,0xffd57a)
       ball(0,h+.089,0,.161,.211,.161,gold,'brass')
    })
 }
 for(const s of [-1,1]){
    for(const z of [-5.5,-4.58])cyl(.79*s,1.546,z,.106,.16,.82,gold,'brass')
    dressed(.93*s,2.37,-5,.181,.213,1.29,gold,'brass')
    pendant(6*s,10,4.2,4.61,.701)
    caustic(5.34*s,10,8.3,12,-.25)
 }
 dressed(0,1.971,-5,2.04,.26,1.52,gold,'brass')
 dressed(0,2.74,-5.63,1.96,1.463,.184,gold,'brass')
 panel('imperial',0,2.76,-5.527,1.643,1.195)
 lamp(0,6.4,-.8,0xffca7c,127,17)
}
