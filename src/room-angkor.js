// https://apsaraauthority.gov.kh/2021/06/14/angkor-wat/
export const config={indoor:true,radius:32,focus:[0,3,0],fog:.008,ambient:0xffecd5,haze:0xcddac7,sun:[.83,.353,.42],
 bounds:[-2.215,2.35,-23,23],
 views:[[-.2,1.63,16.5,-2,1.92,6.4,72],[.163,1.63,1.12,-2.51,1.53,.177,65],[-1.56,1.63,-15.832,6,1.12,-10.43,77]]}

export function build(g){
 const {PI,box,dressed,panel}=g
 const {floor,block,caustic}=g.room
 const stone=0x9e8e70
 floor(7.5,48,0x938367)
 box(-2.942,2.412,0,.792,4.866,48,stone,'mosswall')
 for(let j=-7;j<=7;j++){
    const z=3.18*j
    for(const h of [.313,2.988,3.683]){
       dressed(-2.462,h,z,.377,.163,3.164,stone,'oldstone')
       panel('khmer',-2.244,h,z,3.078,.152,PI/2,0,0,9)
    }
    panel('procession',-2.487,1.652,z,3.162,2.44,PI/2,0,0,1,1,j%2?0xd8d8c7:0xffffff)
    panel('khmer',-2.485,3.345,z,3.175,.443,PI/2,0,0,6)
    for(const s of [-1,1]){
       const x=s<0?-2.134:2.375
       block(x,z+1.57,.63,.69)
       box(x,2.064,z+1.57,.556,4.128,.585,stone,'oldstone')
       panel('khmer',x-s*.293,2.141,z+1.57,.571,2.564,-s*PI/2,0,0,1,5)
       for(let i=0;i<4;i++){
          const w=.623+i*.125
          for(const y of [.671-i*.18,3.566+i*.181])dressed(x,y,z+1.57,w,.205,w,stone,'sandstone')
       }
    }
    if(j%2===0)caustic(.058,z,6.413,2.41,.464)
 }
 for(let j=0;j<6;j++)for(const s of [-1,1])box(s*(2.311-j*.392),4.276+j*.331,0,.785,.334,48,stone,'oldstone')
 box(.11,6.164,0,1.417,.297,48,stone,'lichen')
 floor(220,220,0x58713e,'turf',0,0,-2.81)
 for(let i=0;i<90;i++){
    const x=9+g.rnd()*54,z=g.rnd()*90-45
    g.tree(x,-2.82,z,7+g.rnd()*14,i%8?'jungle':'palm')
 }
 g.water(31,-2.51,-.2,35.5,197,0x335038,.24)
 for(const s of [-1,1]){
    box(0,1.034,26*s,12.44,7.83,4.45,stone,'oldstone')
    panel('khmer',0,2,23.754*s,4.41,3.732,s<0?0:PI)
 }
}
