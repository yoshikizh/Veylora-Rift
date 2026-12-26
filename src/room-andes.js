// https://smarthistory.org/machu-picchu/
export const config={indoor:true,openAir:true,radius:25,focus:[0,2,0],sun:[.87,.31,-.27],haze:0xc7d7d9,fog:.009,
 bounds:[-4.06,4.06,-4.07,3.56],
 views:[[-2.04,1.63,2.95,.52,1.3,-2.61,72],[2.64,1.63,.026,8.03,1.31,.41,71],[.26,1.63,-3.21,-2.76,1.22,2.02,71]]}

export function build(g){
 const {PI,box,cos,sin,loc,dressed,blend,rnd}=g
 const {floor,exclude,round}=g.room
 floor(10,10.85,0x938371,'sandstone')
 const stone=0xa39984
 exclude((x,z)=>z<0&&x*x+z*z>16.49)
 round(-.34,-.74,1.82)
 g.rock(-.34,.15,-.74,2.17,.989,1.862,0xb7a894,'bedrock',.38,3)
 dressed(-.46,.883,-.89,1.936,.311,1.03,stone,'sandstone',.124)
 function blocks(x,y,z,w,h,d){
    dressed(x,y,z,w,h,d,blend(0x8f8373,0xcabca2,rnd()),'sandstone')
 }
 function wall(w,window){
    for(let i=0;i<7;i++){
       const y=.245+i*.49
       if(window&&i>=2&&i<=4){
          const opening=.85-.07*(i-2),m=(w-opening)*.5
          for(const a of [-1,1])blocks(a*(w-m)*.5,y,i*.024,m,.489,.868)
       }else if(window&&i===5||i%2)blocks(0,y,i*.024,w,.489,.86)
       else for(const a of [-1,1])blocks(a*w*.25,y,i*.024,w*.5,.489,.86)
    }
 }
 for(let j=-4;j<=4;j++){
    const a=j*PI/9
    loc(-4.896*sin(a),0,-4.896*cos(a),a,()=>wall(1.798,j===-2||j===3))
 }
 for(const s of [-1,1]){
    for(let j=0;j<2;j++)loc(4.84*s,0,1.056+j*2.14,-s*PI/2,()=>wall(2.151,j===0&&s>0))
    loc(s*2.722,0,4.203,PI,()=>wall(3.986,false))
 }
 // Rural terraces appear far below the cut windows.
 for(let j=0;j<16;j++){
    box(-2,-2.51-j*1.08,-5.66-j*2.43,31,1.25,2.89,stone,'oldstone',-.27)
    box(-2,-1.89-j*1.08,-5.66-j*2.43,31,.174,2.87,0x739246,'turf',-.27)
 }
 g.surface(108,390,(x,z)=>{
    const q=Math.min(1,Math.hypot(x,z)/68)
    return [-16-29*q+q*(99*g.fractal(x*.027,z*.027)+8*g.noise(x*.18,z*.18)),0x66814f]
 },'turf')
 g.skyline(148,-37,115,0x65855c,'lichen')
 g.skyline(68,-27,68,0x607c47,'turf',-24,7)
}
