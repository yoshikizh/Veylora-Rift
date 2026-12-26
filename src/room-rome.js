// https://colosseo.it/en/marvels/the-underground-levels-of-the-colosseum/
export const config={indoor:true,rebuilt:true,radius:28,focus:[0,3,0],sun:[-.4,.67,.29],fog:.015,haze:0xcfb792,
 bounds:[-6.64,6.64,-20.54,20.54],
 views:[[0,1.63,13,.72,2,1,74],[-3.59,1.63,5,-5.1,3,.17,78],[4.24,1.63,-8,0,2.2,-4,72]]}

export function build(g){
 const {PI,cos,sin,box,cyl,ring,line,loc}=g
 const {floor,block,portal,lamp,caustic}=g.room
 const brick=0xad7758,rock=0xc59973,wood=0x795538,rope=0xb98753
 floor(15,44,0x967c65)
 for(const s of [-1,1]){
    box(s*7.21,3,0,.69,6.12,42,brick,'brick')
    box(0,3,s*21.3,15.16,6.12,.68,brick,'brick')
    for(let j=-3;j<=3;j++){
       const z=6*j
       loc(2.586*s,0,z,-s*PI/2,()=>{
          portal(6,6,1.89,2.56,.291,.8,brick,'brick',0,'',rock)
          g.archStones(0,2.56,.19,1.89,.306,.19,rock,'slab',19)
       })
       block(3*s,z+2.454,1.02,1.11)
       block(3*s,z-2.454,1.02,1.11)
       if((j===0&&s<0)||(j===2&&s>0)){
          for(const a of [-1,1])for(const b of [-1,1]){
             box(5.121*s+a*1.173,2.959,z+b*1.36,.197,5.921,.197,wood,'timber')
             line([5.121*s+a*.974,2.436,z+b*1.18],[5.121*s+a*.974,6.11,z+b*1.18],.034,rope,'linen')
          }
          for(let n=0;n<9;n++)box(5.121*s,2.37,z-1.19+.3*n,2.16,.164,.289,wood,'timberDeck')
          for(const a of [-1,1]){
             box(5.121*s+a*1.051,3.04,z,.106,1.3,2.438,wood,'timber')
             line([5.121*s+a*1.03,6.04,z-1.43],[5.121*s+a*1.03,6.04,z+1.43],.099,wood,'timber')
             for(const b of [-1,1])ring(5.121*s+a*1.03,5.82,z+b*1.13,.223,.074,0x494035,'bronze',PI/2,0)
          }
          block(5.12*s,z,2.62,3.01)
          caustic(4.12*s,z,4.3,6.1,.46)
       }else{
          box(5.16*s,6.236,z,3.8,.456,6,wood,'timberDeck')
          if(j%2===0)continue
          block(5.25*s,z,2.18)
          cyl(5.251*s,1.074,z,.233,.285,2.136,wood,'timber')
          for(let n=0;n<13;n++)ring(5.251*s,.458+.066*n,z,.286,.036,rope,'linen')
          for(let n=0;n<3;n++){
             const a=n*PI/3
             line([5.251*s-cos(a),1.45,z-sin(a)],[5.251*s+cos(a),1.45,z+sin(a)],.059,wood,'timber')
          }
       }
    }
 }
 for(let j=-15;j<=15;j++){
    box(0,5.762,j*1.365,7.09,.48,.329,wood,'timber')
    if(j%6)box(0,6.154,j*1.365,6.78,.313,1.366,wood,'timberDeck')
    else caustic(.74,j*1.365-.51,6.8,2.71,.18)
 }
 lamp(-3.72,3.13,.68,0xffdfae,29,10)
 lamp(2.86,4.42,11.4,0xffdec7,52,14)
}
