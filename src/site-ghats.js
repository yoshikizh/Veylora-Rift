export const config={
 sky:0x587da0,haze:0xf6bf82,fog:.0045,clouds:.231,soil:0xc59861,radius:116,focus:[0,14,-38],sun:[-.96,.26,.42],
 views:[[-49,10,62,1,15,-19,43],[18,4,19,-21,13,-16,56],[66,43,4,-22,6,-21,48]],
 walk:[14,-6,-17,9,-24,-91,91,-8,-1]
}
export function build(g){
 const {PI,sin,cos,rnd,tint,blend,box,cyl,ball,arch,rail,loc,steps,tree,water,patch,line}=g
 const sand=0xc18b54,red=0x9e482c
 box(0,4.31,-115,479,8.56,186,0xb87b4f)
 box(0,-4.7,0,960,1.61,1040,0x765032,'sand')
 water(0,0,217,866,524,0x3a705b,.75,.61)
 for(let j=-7;j<=7;j++){
    const base=16*j
    steps(base,-.78,3.9,16.01,27,9.47,45,tint(j%3?red:sand,.77+.38*rnd()))
    const c=blend(0xb35122,0xfbe08c,rnd()),height=12+rnd()*18
    box(base,8.5+height*.5,-36,15.98,height,25.81,c,'plaster')
    for(let i=0;i<Math.floor(height/4.2);i++){
       const y=9.11+4.2*i
       box(base,y-.2,-22.97,16.03,.52,4.43,sand)
       for(let p=-2;p<=2;p++)arch(base+p*3.16,y,-22.36,1.12,1.83,.22,.7,0xe5c98c,'ashlar',.29,true)
       rail([base-7.69,y,-20.9],[base+7.69,y,-20.9],1.09,sand,'ashlar')
    }
    box(base,8.56+height,-36,16.64,.62,26.96,sand)
    if(j%3===2||j===-1||j===0){
       const x=base+1.87
       cyl(x,6.61,-13,4.3,4.68,5.411,sand,'ashlar',8)
       cyl(x,11.12,-13,3.33,3.8,5,c,'plaster',8)
       arch(x,8.934,-9.51,1.19,2.219,.34,.63,sand,'ashlar',.31,true)
       for(let q=0;q<23;q++){
          const r=4.34*(1-q/26)**.81
          cyl(x,14.116+.66*q,-13,r*.976,r*1.073,.81,tint(c,q%3?.83:1.21),'ashlar',12)
       }
       ball(x,29.193,-13,1.01,1,1.01,sand)
       cyl(x,30.73,-13,.03,.29,2.361,0xfaba36,'gold')
    }else tree(base,8.5,-22,14+rnd()*6,'oak')
    if(j%2===0)for(let k=0;k<3;k++){
       const x=base+3.74*k-5
       cyl(x,4.72,-7,.079,.089,3.93,0x543520,'timber')
       cyl(x,6.78,-7,.19,1.98,1.22,k===1?0xf29531:0xd1bb7c,'linen')
    }
 }
 g.ground=(x,z)=>-.78+Math.ceil((3.9-z)/.6)*9.47/45
 for(let j=0;j<17;j++){
    const x=-102+204*rnd(),z=4.3+38*rnd(),hull=blend(0x075973,0xb94329,rnd())
    loc(x,.17,z,rnd()*PI,()=>{
       patch(32,8,(u,v)=>{
          const b=PI*(v-.5)
          return [(u-.5)*9,.39+.33*cos(2*PI*u)-.65*cos(b),sin(b)*1.06*sin(u*PI)**.63,hull]
       },'timber')
       for(let i=-3;i<=3;i++)box(i*.83,.13,0,.288,.091,1.7-.13*Math.abs(i),0xdc9e5b,'timber')
       line([-1,.25,-1],[1,.086,1.82],.058,0xad713c,'timber')
    })
 }
 g.birds(28,33,-26,62,27)
}
