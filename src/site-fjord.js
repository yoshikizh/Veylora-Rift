// https://whc.unesco.org/en/list/1195/
// https://www.visitnorway.com/listings/the-seven-sisters/234880/
// https://www.visitnorway.com/listings/friaren/234636/
export const config={
 sky:0x367ab8,haze:0xc6d8df,soil:0x4a673c,fog:.001245,sun:[-.31,.52,.86],clouds:.67,
 radius:226,focus:[-47,26,-63],views:[[52,30,149,-52,64,-142,52],[-7,5,74,-126,45,-167,44],[-39,129,14,-41,66,-194,71]],
 walk:[41,114,-48,32,-144,8,64,107,130]
}
export function build(g){
 const {PI,cos,sin,s,rnd,tint,blend,fractal,noise,box,loc,tree,patch,surface,waterfall,water,plume}=g
 // Terrain from the Geiranger channel. Trace the contours at each
 // cascade, rather than draping a vertical quad across the entire bank.
 const ribbons=[[-218,4.46,100],[-209,2.31,84],[-199,3.19,94],[-183,6.31,105],[-177,1.56,68],[-159,4.41,89],[-146,2.36,76]]
 const course=(i,v)=>ribbons[i][0]+1.96*sin(v*6.28+i*.37)+.56*cos(v*23+i*3.1)
 const dem=g.opt.relief
 g.viewFloor=(x,z)=>dem.at(x,z)-1.3
 function contour(a,z,h){
    let r=0
    while(r<588&&dem.at(a*r,z)<h)r+=8
    let lo=r-8
    for(let j=0;j<6;j++){
       const mid=(lo+r)*.5
       if(dem.at(a*mid,z)<h)lo=mid
       else r=mid
    }
    return a*r
 }
 const shore=(a,z)=>contour(a,z,1.92)
 function ridge(a,t,z){
    const height=115*t
    const x=contour(a,z,height+1.92)
    return [x,height,z]
 }
 dem.mesh(g,'alpine',(x,h,z,slope,cut)=>{
    const v=fractal(x*.06,z*.048),f=fractal(x*.021,z*.017)
    const c=blend(0x46505b,0x587735,s(v-.34*slope+.05*sin(h*.244),.07,.49))
    c.lerp(new g.C(0xf5fcff),s(h+59*f-38*slope+27*cut,246,297))
    if(x<0&&h<138&&z> -247&&z< -113){
       // Dark, water-stained channels continue above the visible spray.
       let wet=0
       for(let i=0;i<7;i++){
          const [,d,high]=ribbons[i]
          wet=Math.max(wet,1-s(Math.abs(z-course(i,1-h/high)),d*.46,d*1.34+4.2))
       }
       c.lerp(new g.C(0x20333c),wet*.61*(1-s(h,94,135)))
    }
    const detail=(v-.5)*1.97*s(h,126,205)
    return [h-1.92+detail,c.multiplyScalar(.72+.48*v-.15*s(cut,.03,.13))]
 })
 water(0,0,-166,1744,1986,0x115c7d,.629,.126)
 for(const a of [-1,1]){
    for(let j=0;j<365;j++){
       const z=-373+527*rnd(),x=shore(a,z)+a*(17*rnd()-6),size=.62+6.37*rnd()**2
       g.rock(x,.11,z,size,size*(.49+1.82*rnd()),size*1.61,blend(0x43473f,0x767266,rnd()),'lichen',rnd()*PI,2)
    }
    for(let j=0;j<610;j++){
       const z=rnd()*713-594,t=.03+noise(.035*z,1)*.5*rnd()
       const [x,y]=ridge(a,t,z)
       tree(x,y-.46,z,4+12*rnd(),'forest',tint(0x315c32,.59+.66*rnd()))
    }
 }
 // The head of the valley recedes around the measured bend.
 // Seven narrow falls run along the same shaped cliff that receives them.
 for(let i=0;i<7;i++){
    const [z,d,high]=ribbons[i]
    waterfall((u,v)=>{
       const w=d*(.39+.63*s(v,0,.17)+.43*v+.126*sin(v*21+i))
       const [x,y,p]=ridge(-1,high/115*(1-v),course(i,v)+w*(u-.5))
       return [x+.29+s(v,0,.08)*(2.27+1.34*v+(1.94+i%3)*sin(PI*v)),y,p]
    },d,high,0xc3e1ea)
    const [mx,my,mz]=ridge(-1,high*.00337,course(i,.612))
    plume(()=>[mx+4+rnd()*3,my+4.1*rnd(),mz+(rnd()-.5)*d],{count:39,size:2.17,span:2.54,flow:[1.71,-4.7,1.23],alpha:.113})
    plume(()=>[shore(-1,z)+5,0,z+4*rnd()],{count:108,size:3.62,span:3.64,flow:[1.79,1.45,.24],alpha:.29})
 }
 // Friaren faces the Seven Sisters on the opposite bank. A central
 // rock splits the falling stream, leaving a bottle-shaped dark island.
 for(const side of [-1,1])waterfall((u,v)=>{
    const split=sin(PI*s(v,.32,.96))**.482,spray=sin(PI*v)
    const Z=-181+side*(u*(4.38+4.77*v)+6.86*split)+3.64*sin(v*4.71)
    const [x,y,z]=ridge(1,.897*(1-v),Z)
    return [x-3.31-6.49*spray,y,z]
 },9,103,0xe0f6f7)
 plume(()=>[shore(1,-181)-4,.12,-187+14*rnd()],{count:226,size:4.37,flow:[-1.43,2.13,.91],alpha:.33,span:4.1})
 const land=(x,z)=>-5+7.16*s(z+.033*x+2.61*sin(.131*x),82,99)+2.13*fractal(x*.08,z*.11)
 surface(114,280,(x,z)=>[land(x,z),blend(0x587239,0x92a944,fractal(x*.06,z*.18))],'turf',30,159,198)
 g.ground=land
 for(let i=0;i<8;i++){
    const x=-27+i*12.74+(i>3?33:0),z=98+sin(.71*i)*2.1,y=land(x,z)
    loc(x,y,z,PI,()=>{
       const col=i%3===0?0xd0a352:0x93271e
       box(0,-2.47,0,8,6.13,12,0x6c635c,'oldstone')
       box(0,3,0,7.76,5.15,11.6,col,'lacquer')
       box(1.72,7.54,-2,.77,3.29,.81,0x614d41,'brick')
       g.dressed(1.72,9.19,-2,.92,.17,.94,0x53514e,'slab')
       for(const b of [-1,1]){
          for(let k=-11;k<=11;k++)box(k*.331,3,b*5.809,.064,5.014,.062,tint(col,.76),'timber')
          box(0,6.31,b*5.85,1.39,1.29,.11,0xf6e8d1,'timber')
          box(0,6.31,b*5.921,1.16,1.06,.066,0x213848,'glass')
          for(const r of [-1,1])box(r*2.19,6.67,b*6.39,5.39,.206,.17,0xeee3d3,'timber',0,0,-r*.617)
       }
       for(const a of [-1,1])for(const b of [-1,1]){
          const z=b*5.88,x=a*(b>0?2.98:1.87),w=b>0?1.04:1.87
          box(x,3.31,z,w+.19,1.85,.114,0xf2e8d7,'timber')
          box(x,3.31,z+.08*b,w,1.63,.071,0x1e3442,'glass')
          box(x,3.31,z+.13*b,.051,1.72,.047,0xece4d0,'timber')
          box(x,3.31,z+.13*b,w+.15,.056,.047,0xece4d0,'timber')
          box(x,2.383,z+.081*b,w+.37,.145,.39,0xffffff,'timber')
       }
       box(0,2.51,5.88,4.19,4,.246,0x492919,'timber')
       for(let j=0;j<14;j++)box(0,5.41+.196*j,0,7.76-.527*j,.26,11.52,col,'timber')
       for(const a of [-1,1]){
          box(a*2.17,6.64,0,5.33,.44,12.81,0x444649,'shingle',0,0,-a*.617)
          box(a*3.89,2.97,5.83,.168,5.26,.183,0xfaf6ee,'timber')
          for(let j=0;j<3;j++){
             box(a*3.91,3.59,-3.11+j*3.51,.13,1.59,1.42,0xffebbd,'timber')
             box(a*3.99,3.59,-3.11+j*3.51,.12,1.29,1.18,0x374955,'glass')
          }
       }
    })
 }
 // A stone beach, mooring posts, sloping gangway and two skiffs.
 g.rubble(29,92,117,13,land,542,[0x474638,0x8e856e],'lichen',.97)
 g.rubble(33,116,53,19,land,192,[0x5b6351,0x8a8b72],'strata',.27)
 for(const x of [3.61,62.63]){
    for(let j=0;j<87;j++){
       const z=72+.34*j,y=.721+2.54*s(z,86,101)
       box(x,y,z,3.47,.17,.327,tint(0x957255,.77+.35*rnd()),'timberDeck')
       if(j%8===0)for(const side of [-1,1]){
          const X=x+side*1.57
          g.cyl(X,(y-4.68)*.5,z,.114,.138,y+6.32,0x483927,'timber')
          for(let k=0;k<4;k++)g.ring(X,y+.56+.036*k,z,.129,.021,0xb79468,'linen',0,PI*.5,12)
       }
    }
    g.hull(x+2.97,.076,77.04,.036,6.44,1.73,0x9c4230,0xe6d6b9)
    g.pipe([[x+1.57,1.36,74.72],[x+2.23,.59,74.28],[x+2.98,.43,73.99]],.038,0xcba67e,'linen')
 }
 for(let i=0;i<77;i++){
    const x=5+61*rnd(),z=102+31*rnd()
    g.blades(x,land(x,z),z,.41+.27*rnd(),0x899238,10)
 }
 for(let j=0;j<110;j++){
    const x=rnd()*183-67,z=103+68*rnd()
    if(x>4&&x<70&&z<131)continue
    tree(x,land(x,z),z,5+15*rnd(),'pine')
 }
 g.birds(0,39,-112,84,14)
}
