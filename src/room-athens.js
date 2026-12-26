// https://www.ysma.gr/en/monuments/parthenon/
export const config={indoor:true,rebuilt:true,radius:23,focus:[0,7,0],sun:[-.17,.46,.92],fog:.006,haze:0xe3d4c3,
 bounds:[-9.15,9.15,-14.04,14.04],
 views:[[0,1.63,12.85,0,6,-6,70],[4.65,1.63,1.01,1,6,-6,76],[-8.12,1.63,-10,0,4,1,72]]}

export function build(g){
 const {PI,box,cyl,line,ring,panel,ball,lathe,dressed}=g
 const {floor,round,block,caustic,lamp}=g.room
 const stone=0xede4d1,gold=0xf3be5d,skin=0xffedd3,blue=0x324665
 floor(20,30,stone,'marble')
 for(const s of [-1,1]){
    box(s*9.91,7.19,0,.77,14.38,29.6,stone,'limestone')
    box(s*6.56,7.17,14.61,6.56,14.34,.69,stone,'marble')
    box(s*3.35,4.9,14.18,.38,9.8,.38,blue,'marble')
    panel('frieze',s*9.499,10.52,0,28.98,1.98,-s*PI/2,0,0,10)
 }
 box(0,12.21,14.61,7.29,4.38,.69,stone,'marble')
 box(0,7.26,-14.66,19.2,14.52,.766,stone,'limestone')
 panel('frieze',0,10.52,-14.257,18.97,2,0,0,0,7)
 function doric(x,z){
    round(x,z,.84)
    for(const [y,h,r] of [[0,6.74,.696],[7.38,5.18,.471]]){
       lathe(x,y,z,[[r,0],[r*.989,h*.31],[r*.84,h*.911],[r*.91,h*.922],[r*.919,h*.936],[r*1.17,h*.97]],stone,'marble',60,20)
       box(x,y+h*.984,z,r*2.52,.039*h,r*2.52,stone,'marble')
       for(const a of [.89,.917,.931])ring(x,y+a*h,z,r*.884,.024,stone,'marble')
    }
 }
 for(let j=0;j<9;j++)for(const s of [-1,1])doric(6.23*s,10.94-2.69*j)
 for(let j=-2;j<=2;j++)doric(j*2.077,-10.58)
 for(const y of [7.06,12.87]){
    for(const s of [-1,1]){
       box(6.23*s,y,.19,1.36,.644,22.74,stone,'marble')
       box(6.23*s,y+.21,.19,1.397,.081,22.74,blue,'marble')
    }
    box(0,y,-10.58,11.41,.652,1.37,stone,'marble')
 }
 box(0,14.48,0,20,.391,30,0x973e29,'timber')
 for(let i=-4;i<=4;i++)for(let j=-6;j<=6;j++){
    dressed(i*2.11,14.13,j*2.21,2,.24,2.09,blue,'lacquer')
    panel('rosette',i*2.11,13.99,j*2.21,1.64,1.64,0,PI*.5)
 }
 block(0,-5.85,7.16,4.21)
 dressed(0,.512,-5.85,7.16,1.03,4.2,stone,'marble')
 panel('frieze',0,.513,-3.739,6.83,.783,0,0,0,3)
 // A conjectural chryselephantine Athena with aegis, helm, shield and Nike.
 const z=-5.96
 lathe(0,1.03,z,[[1.82,0],[1.92,.145],[1.89,.28],[1.183,4.65],[1.291,5],[1.118,5.54],[1.472,7.06],[1.312,7.38],[.461,7.61]],gold,'gold',96,24)
 for(const y of [1.196,1.384,6.396,6.561])ring(0,y,z,y<3?1.837:1.152,.066,0xc4934a,'brass')
 ball(0,8.32,z,1.516,.687,.99,0xb09256,'bronze')
 panel('rosette',0,8.21,z+1,.897,.897)
 cyl(0,9,z,.372,.456,1.13,skin,'marble')
 ball(0,9.74,z,.74,1,.706,skin,'marble')
 ball(0,10.41,z,.838,.827,.819,gold,'gold')
 ring(0,10.17,z,.816,.071,0xc49b48,'brass')
 for(const s of [-1,1]){
    ball(s*.303,9.838,z+.65,.114,.051,.038,0x764f33,'bronze')
    ball(s*.693,9.564,z-.098,.218,1.178,.54,gold,'brass')
    for(let j=0;j<12;j++){
       const a=j*.173-.98
       line([s*.32,10.63+.26*Math.cos(a),z+.27*Math.sin(a)],[s*.406,11+.86*Math.cos(a),z+1.22*Math.sin(a)],.141,gold,'gold')
    }
    const end=[2.05*s,6.92,z+.36],hand=s===1?[2.44,5.79,z+1.13]:[-3.073,7.53,z+1.46]
    line([s*1.272,8.16,z],end,.384,skin,'marble',16,.319)
    line(end,hand,.326,skin,'marble',16,.208)
    ball(...hand,.38,.239,.383,skin,'marble')
 }
 ball(0,9.71,z+.709,.094,.203,.099,skin,'marble')
 ball(0,9.405,z+.675,.143,.033,.033,0xc18369,'marble')
 const sx=2.61
 for(const [r,t] of [[2.32,.145],[1.69,.059],[.56,.055]])ring(sx,3.54,z+1.21,r,t,gold,'brass',0,0,60)
 ball(sx,3.54,z+1.063,2.33,2.33,.211,0xb58442,'bronze')
 panel('rosette',sx,3.54,z+1.284,2.52,2.52)
 line([3.84,1,z],[1.76,11.43,z],.065,gold,'brass')
 cyl(-3.08,8.415,z+1.45,.17,.41,1.26,gold,'gold')
 ball(-3.08,9.242,z+1.45,.192,.263,.191,skin,'marble')
 for(const s of [-1,1])ball(-3.076+.413*s,8.95,z+1.3,.243,.776,.113,gold,'gold',0,0,-s*.609)
 caustic(0,7,8,16,.22,false,0xffcd8f)
 lamp(-3.2,9.47,.54,0xffdeaf,102,23)
}
