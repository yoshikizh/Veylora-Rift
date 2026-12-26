export const config={
 sky:0x2584c6,haze:0xdfecd5,clouds:.59,fog:.0028,radius:74,focus:[0,7,0],sun:[-.87,.57,.47],
 views:[[-47,17,67,0,11.6,0,46],[14,4,37,0,15,2,58],[63,49,40,3,8,1,55]],
 walk:[0,53,0,11,10,-53,53,36,72,0]
}
export function build(g){
 const {PI,rnd,fractal,blend,tint,box,steps,column,patch,surface,loc,grove,ball}=g
 const limestone=0xc4ab7c,grey=0x948468
 surface(129,480,(x,z)=>[-.058,blend(0x787432,0xa4ae53,fractal(x*.097,z*.121))],'turf')
 for(let i=0;i<9;i++){
    const b=27.97-2.24*i
    for(let j=0;j<4;j++)loc(0,2.66*i,0,PI*.5*j,()=>{
       patch(48,7,(u,v,m,k)=>{
          const r=b-[0,.42,.47,.82,.83,.96,.82,2.28][k]
          return [r*(u*2-1),[0,1.21,1.67,2.11,2.41,2.48,2.66,2.66][k],r,tint(limestone,.74+.32*rnd())]
       },'ashlar',true)
       box(0,2.39,b-.94,2*b-1.5,.23,.34,grey)
       const n=Math.max(3,13-i)
       for(let k=0;k<n;k++){
          const x=(k+.5-n/2)*(b-.97)*2/n
          if(Math.abs(x)>5.1)box(x,1.16,b-.32,2*b/n-.51,1.09,.108,grey,'ashlar',0,-.31)
       }
    })
 }
 for(let i=0;i<4;i++)loc(0,0,0,i*PI/2,()=>{
    steps(0,0,32.1,6.73,24.12,23.94,91,limestone,'ashlar',.914)
    for(const a of [-1,1]){
       const x=4.09*a
       ball(x,.93,32.1,1.03,.95,1.27,grey)
       box(x,.579,32.79,1.617,.72,2.12,limestone)
       ball(x,.505,33.722,.774,.262,.722,grey)
       ball(x,1.069,32.71,.378,.29,.174,0x5a4b34)
    }
 })
 box(0,23.78,0,18.17,.49,18.17,grey)
 box(0,26.27,-1,13.96,5.41,10.87,limestone)
 for(let i=-1;i<=1;i++)box(3.14*i,25.847,4.468,2.18,3.8,.34,0x211e16)
 for(const x of [-6.16,-1.68,1.68,6.16])column(x,23.97,5.56,4.29,.48,grey,'ashlar')
 for(const a of [-1,1])for(let i=0;i<3;i++)box(6.981*a,26.26,-3.41+i*3.46,.34,2.65,1.66,grey)
 for(let j=0;j<5;j++)box(0,28.46+.427*j,0,15.76-.92*(j%2),.44,13.34-.8*(j%2),j%2?grey:limestone)
 for(let i=0;i<115;i++)column(59+(i%14)*3.31,0,-41+Math.floor(i/14)*3,2.48+2*rnd(),.46,grey,'ashlar')
 grove(971,174,164,()=>-.26,{min:7,max:19,kind:'forest',keep:(x,z)=>Math.hypot(x,z)>81})
 grove(69,113,109,()=>-.2,{min:6,max:14,keep:(x,z)=>Math.hypot(x,z)>69})
 g.birds(8,37,-34,31,9)
}
