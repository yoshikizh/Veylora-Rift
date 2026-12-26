export const config={
 sky:0x376cb4,haze:0xf8cf9e,clouds:.165,fog:.000579,soil:0xb09a7a,
 radius:413,focus:[0,276,0],sun:[.86,.235,.17],
 views:[[473,383,893,0,361,0,51],[-192,631,229,0,498,-10,53],[24,26,399,0,198,0,57]],
 walk:[16,367,0,221,0,-137,137,351,384,2.12]
}
export function build(g){
 const {PI,TAU,sin,cos,rnd,loc,box,cyl,water,tree,tint,houses}=g
 const steel=0xbac7c6,glass=0x608eac
 box(0,-5.64,0,4110,9.6,3840,0xb6a893,'paving')
 water(0,0,212,908,264,0x047189,.62,.12)
 box(0,.84,365,1246,2.46,57,0xdabe9f,'paving')
 box(0,.82,-8,450,3.61,217,0xc8b597,'paving')
 // A stepped Y plan with alternating setbacks and curved curtain walls.
 for(let k=0;k<19;k++){
    const y=2+k*32.24,r=16.41-.646*k
    cyl(0,y+16.15,0,r*1.38,r*1.38,32.3,glass,'glass',24)
    for(let j=0;j<3;j++){
       const q=k+(k+3-j)%3
       const length=90-4.42*q
       if(length<r)continue
       loc(0,y,0,j*TAU/3+.419,()=>{
          box(0,16.19,length*.5,r*2.22,32.33,length,glass,'glass')
          cyl(0,16.14,length,r*1.106,r*1.106,32.31,tint(glass,.8+.29*j),'glass',20)
          for(const a of [-1,1])for(let i=0;i<3;i++){
             box(a*r*1.12,16.19,length*(i+1)/3,.41,32.4,.71,steel,'steel')
          }
          for(let i=0;i<=8;i++){
             const b=i*PI/8
             cyl(r*1.119*cos(b),16.19,length+r*1.12*sin(b),.28,.28,32.42,steel,'steel',6)
          }
          for(const h of [1,16.23,31.38]){
             box(0,h,length*.5,2.28*r,1.03,length,steel,'steel')
             cyl(0,h,length,r*1.14,r*1.14,1.03,steel,'steel',20)
          }
       })
    }
 }
 cyl(0,657,0,4.09,9.96,92,steel,'steel',16)
 for(let j=0;j<9;j++)cyl(0,617.68+j*9.8,0,9.88-.57*j,9.91-.57*j,2.59,glass,'glass',16)
 cyl(0,764,0,.41,4.51,128,steel,'steel',14)
 houses(387,184,990,216,'city',(x,z)=>Math.abs(x)>181+.31*z||z<-152||z>633)
 for(let j=0;j<5;j++){
    const z=106+j*69
    box(-275,2,z,82,12,66,0xbaad99)
    box(-275,9,z,66,4,54,glass,'glass')
 }
 for(let j=0;j<67;j++)if(Math.abs(j-33)>6)tree((j-33)*8.45,2.03,348,8+3*rnd(),'palm')
 for(let j=0;j<3;j++)g.plume((v,i)=>{
    const a=rnd()*TAU
    return [90*(j-1)+42*sin(a),.42,191+19*cos(a)]
 },{count:394,alpha:.53,flow:[.26,21.31,0],span:4.6,gravity:9.81,size:1.65,spread:1.98})
}
