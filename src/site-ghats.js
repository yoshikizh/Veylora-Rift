// https://whc.unesco.org/en/tentativelists/6526
// https://varanasi.nic.in/tourist-place/ganga-ghat/
export const config={
 sky:0x587da0,haze:0xf6bf82,fog:.0045,clouds:.231,soil:0xc59861,radius:116,focus:[0,14,-38],sun:[-.96,.26,.42],
 views:[[-49,10,62,1,15,-19,43],[18,4,19,-21,13,-16,56],[66,43,4,-22,6,-21,48]],
 walk:[14,-6,-17,9,-24,-91,91,-8,-1]
}
export function build(g){
 const {PI,sin,cos,rnd,tint,blend,box,cyl,ball,arch,rail,loc,steps,tree,water,patch,line}=g
 const sand=0xbe9068,red=0xa66448
 box(0,4.31,-115,479,8.56,186,0xb87b4f)
 box(0,-4.7,0,960,1.61,1040,0x765032,'sand')
 water(0,0,217,866,524,0x3a705b,.75,.61)
 for(let j=-7;j<=7;j++){
    const base=16*j
    steps(base,-.78,3.9,16,27,9.47,45,tint(j%3?red:sand,.77+.38*rnd()),'limestone')
    const c=blend(0xb35122,0xfbe08c,rnd()),height=12+rnd()*18
    box(base,8.5+height*.5,-36,15.98,height,25.81,c,j%2?'plasterRed':'plaster')
    for(let i=0;i<Math.floor(height/4.2);i++){
       const y=9.11+4.2*i
       box(base,y-.2,-22.97,16.03,.52,4.43,sand)
       for(let p=-2;p<=2;p++)arch(base+p*3.16,y,-22.36,1.12,1.83,.22,.7,0xe5c98c,'ashlar',.29,true)
       for(let k=-2;k<=2;k++){
          const x=base+k*3.16
          g.panel('lattice',x,y+.92,-22.44,2.18,1.794,0,0,0,1,1,0xe4bd95)
          box(x,y+2.62,-21.74,3.073,.143,1.47,tint(sand,.97),'oldstone',0,.19)
          if(i===0&&k%2===0)g.panel('lantern',x,y+1.246,-22.39,.404,.622)
       }
       rail([base-7.69,y,-20.9],[base+7.69,y,-20.9],1.09,sand,'ashlar')
    }
    box(base,8.56+height,-36,16.64,.62,26.96,sand)
    if(j%2){
       const y=8.917+height
       for(const side of [-1,1]){
          const x=base+side*5.11
          for(const a of [-1,1])for(const b of [-1,1])g.column(x+a*1.42,y,-26.9+b*1.42,3.1,.178,c,'limestone')
          box(x,y+3.12,-26.9,4.13,.41,4.13,0xc18c58,'oldstone')
          g.cupola(x,y+3.27,-26.9,1.91,1.82,0xe9af61,'plaster',true)
       }
    }
    for(const a of [-1,1])for(let k=0;k<3;k++){
       const x=base+7.62*a,z=-.42-k*7.39,y=.8+2.57*k
       g.dressed(x,y-.86,z,.751,1.743,2.32,tint(sand,.8),'limestone')
       g.dressed(x,y+.063,z,.81,.159,2.52,tint(sand,1.22),'sandstone')
    }
    if(j%3===2||j===-1||j===0){
       const x=base+1.87
       cyl(x,6.61,-13,4.3,4.68,5.411,sand,'ashlar',8)
       cyl(x,11.12,-13,3.33,3.8,5,c,'plaster',8)
       arch(x,8.934,-9.51,1.19,2.219,.34,.63,sand,'ashlar',.31,true)
       for(let q=0;q<23;q++){
          const r=4.34*(1-q/26)**.81
          cyl(x,14.116+.66*q,-13,r*.976,r*1.073,.81,tint(c,q%3?.83:1.21),'ashlar',12)
       }
       g.panel('inlay',x,9.93,-9.381,2.147,1.914)
       for(const q of [-1,1])g.dressed(x+2.191*q,10.576,-9.77,.26,4.192,.39,0xe2c597,'sandstone')
       g.each(12,angle=>{
          const dx=sin(angle),dz=cos(angle)
          const ridge=Array.from({length:9},(_,i)=>{
             const R=4.34*(1-i*2.75/26)**.81
             return [x+R*dx,14.16+1.82*i,-13+R*dz]
          })
          g.pipe(ridge,.118,0xe5b566,'limestone',false,1)
          cyl(x+4.34*dx,14.7,-13+4.34*dz,.051,.71,3.27,0xc28343,'oldstone',8)
       })
       ball(x,29.193,-13,1.01,1,1.01,sand)
       cyl(x,30.73,-13,.03,.29,2.361,0xfaba36,'gold')
    }else tree(base,8.5,-22,14+rnd()*6,'oak')
    if(j%3!==1){
       const x=base+3.47
       g.pipe([[x-3.71,10.8,-20.47],[x,9.63,-20.47],[x+3.71,10.8,-20.47]],.032,sand,'linen')
       for(let i=-7;i<=7;i++){
          const X=x+i*.469,y=9.63+1.17*(i/8)**2
          g.ball(X,y,-20.451,.243,.145,.128,i%3?0xef9821:0xb62622,'linen')
       }
    }
    if(j%2===0)for(let k=0;k<3;k++){
       const x=base+3.74*k-5
       cyl(x,4.72,-7,.079,.089,3.93,0x543520,'timber')
       cyl(x,6.78,-7,.19,1.98,1.22,k===1?0xf29531:0xd1bb7c,'linen')
       g.each(12,a=>line([x,7.42,-7],[x+1.98*sin(a),6.144,-7+1.98*cos(a)],.028,0x895230,'timber'))
       if(k!==1)g.dressed(x,3.21,-6.589,1.923,.473,1.01,0xb8824f,'timberDeck')
    }
 }
 // Stepped brass lamp trees, marigold loops and the timber platforms
 // at the water's edge. The river remains visible between the plinths.
 for(let j=-3;j<=3;j++){
    const x=4.81*j
    g.dressed(x,.399,.83,3.17,.782,2.47,0xa3572e,'timberDeck')
    g.panel('rug',x,.81,.843,2.94,2.211,0,-PI/2)
    g.lathe(x,.806,1.347,[[.296,0],[.23,.171],[.092,.258],[.058,1.389],[.027,1.678]],0xd2923c,'brass',16)
    for(let n=0;n<4;n++){
       const r=.491-.092*n,h=1.411+.264*n
       cyl(x,h,1.347,r,r*.41,.096,0xd69243,'brass',16)
       g.each(10-n*2,a=>{
          const X=x+r*.909*sin(a),Z=1.347+r*.909*cos(a)
          g.panel('beacon',X,h+.162,Z,.092,.177)
          ball(X,h+.077,Z,.063,.031,.066,0xd89845,'brass')
       })
    }
    for(const s of [-1,1])for(let i=0;i<21;i++)
       ball(x+s*1.302,.392+.21*(i/10-1)**2,.87+i*.106,.104,.117,.092,i%3?0xfc9c22:0xd34c19,'linen')
 }
 g.ground=(x,z)=>-.78+Math.ceil((3.9-z)/.6)*9.47/45
 for(let j=0;j<17;j++){
    const x=-102+204*rnd(),z=4.3+38*rnd(),hull=blend(0x075973,0xb94329,rnd())
    loc(x,.17,z,rnd()*PI,()=>{
       for(const sign of [-1,1]){
          g.pipe(Array.from({length:11},(_,i)=>[(i/10-.5)*9,.393+.33*cos(.2*PI*i),sign*1.066*sin(PI*i/10)**.63]),.061,0xd7ac5e,'lacquer')
       }
       patch(32,8,(u,v)=>{
          const b=PI*(v-.5)
          return [(u-.5)*9,.39+.33*cos(2*PI*u)-.65*cos(b),sin(b)*1.06*sin(u*PI)**.63,hull]
       },'timber')
       for(let i=-3;i<=3;i++)box(i*.83,.13,0,.288,.091,1.7-.13*Math.abs(i),0xdc9e5b,'timber')
       line([-1,.25,-1],[1,.086,1.82],.058,0xad713c,'timber')
    })
 }
 for(let i=0;i<73;i++){
    const x=53*rnd()-26,z=2.3+4.96*rnd()
    cyl(x,.123,z,.176,.071,.163,0x80472d,'timber')
    ball(x,.19,z,.068,.118,.068,0xffc654,'gold')
    g.panel('beacon',x,.227,z+.036,.075,.117)
 }
 for(const q of [-1,1])g.grove(155,73,82,()=>8.59,{x:188*q,z:-111,min:10,max:23,kind:'forest'})
 g.houses(432,136,328,21,'town',(x,z)=>z<-91,()=>3.44)
 g.skyline(380,-12,87,0xa37850,'sandstone')
 g.birds(28,33,-26,62,27)
}
