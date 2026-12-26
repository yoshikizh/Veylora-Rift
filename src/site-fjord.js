export const config={
 sky:0x367ab8,haze:0xc6d8df,soil:0x4a673c,fog:.001245,sun:[-.31,.52,.86],clouds:.67,
 radius:226,focus:[-47,26,-63],views:[[52,30,149,-37,46,-142,52],[-7,5,74,-83,36,-147,56],[-109,173,72,10,29,-181,57]],
 walk:[41,114,-48,32,-144,8,64,107,130]
}
export function build(g){
 const {PI,cos,sin,s,rnd,tint,blend,fractal,noise,box,loc,tree,patch,surface,waterfall,water,plume}=g
 const channel=z=>87*sin(z*.0066+.49)
 const shore=(a,z)=>channel(z)+a*(119+18*cos(z*.0163))
 const ridge=(a,t,z)=>{
    const f=fractal(z*.018,t*4.76+3*a)
    const x=shore(a,z)+a*t*(56+63*f+296*t*t)+a*t*13*sin(z*.23)
    const height=189+116*fractal(z*.014,3.6*a)
    return [x,-4+t*height+53*t*(f-.58),z]
 }
 water(0,0,-166,1744,1986,0x115c7d,.629,.126)
 for(const a of [-1,1]){
    patch(g.mobile?171:313,86,(u,t)=>{
       const z=413-u*1351
       const [x,y]=ridge(a,t,z)
       const v=fractal(x*.06,z*.048),c=blend(0x4c535c,0x66833a,s(v+sin(t*14)*.15,.32,.69))
       c.lerp(new g.C(0xf5fcff),s(y+41*v,207,254))
       return [x,y,z,c]
    },'rock',a<0)
    for(let j=0;j<480;j++){
       const z=rnd()*821-594,t=.03+noise(.035*z,1)*.34*rnd()
       const [x,y]=ridge(a,t,z)
       tree(x,y-.46,z,4+12*rnd(),'forest',tint(0x315c32,.59+.66*rnd()))
    }
 }
 // Seven narrow falls run along the same shaped cliff that receives them.
 for(let i=0;i<7;i++){
    const z=-209+i*12.37,d=i%3===0?6.22:3.6
    waterfall((u,v)=>{
       const [x,y,p]=ridge(-1,.765*(1-v),z+d*(u-.5)+3*sin(v*6.28+i*6.21))
       return [x+3.16+1.34*v,y,p]
    },d,202,0xc3e1ea)
    plume(()=>[shore(-1,z)+5,0,z+4*rnd()],{count:108,size:3.62,span:3.64,flow:[1.79,1.45,.24],alpha:.29})
 }
 const land=(x,z)=>-5+7.16*s(z+.061*x+2.61*sin(.131*x),82,99)+2.13*fractal(x*.08,z*.11)
 surface(114,280,(x,z)=>[land(x,z),blend(0x587239,0x92a944,fractal(x*.06,z*.18))],'turf',30,159,198)
 g.ground=land
 for(let i=0;i<8;i++){
    const x=-71+i*13.19,z=98+sin(.71*i)*2.1,y=land(x,z)
    loc(x,y,z,PI,()=>{
       const col=i%3===0?0xd0a352:0x93271e
       box(0,.03,0,8,1.25,12,0x6c635c)
       box(0,3,0,7.76,5.15,11.6,col,'timber')
       box(0,2.51,5.88,4.19,4,.246,0x492919,'timber')
       for(let j=0;j<14;j++)box(0,5.41+.196*j,0,7.76-.527*j,.26,11.52,col,'timber')
       for(const a of [-1,1]){
          box(a*2.17,6.64,0,5.33,.44,12.81,0x333638,'tile',0,0,-a*.617)
          box(a*3.89,2.97,5.83,.168,5.26,.183,0xfaf6ee,'timber')
          for(let j=0;j<3;j++){
             box(a*3.91,3.59,-3.11+j*3.51,.13,1.59,1.42,0xffebbd,'timber')
             box(a*3.99,3.59,-3.11+j*3.51,.12,1.29,1.18,0x374955,'glass')
          }
       }
    })
 }
 for(let j=0;j<110;j++){
    const x=rnd()*183-67,z=103+68*rnd()
    if(x>4&&x<70&&z<131)continue
    tree(x,land(x,z),z,5+15*rnd(),'pine')
 }
 g.birds(0,39,-112,84,14)
}
