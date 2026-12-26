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
    const cleft=(.5+.5*sin(.22*z+.93*sin(.12*z)+3.19*t))**4
    const x=shore(a,z)+a*t*(56+63*f+296*t*t)+a*t*(13*sin(z*.23)+12*cleft)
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
    },'alpine',a<0)
    patch(g.mobile?171:313,29,(u,t)=>{
       const z=413-u*1351,[x,y]=ridge(a,1,z)
       const crest=fractal(z*.017+3*a,t*3.14)
       const height=y+sin(PI*t)*(91+217*(crest-.31))-t**3*308
       return [x+a*t*226,height,z,blend(0x4b5961,0xddebf2,s(height+.37*crest*100,209,288))]
    },'alpine',a<0)
    for(let j=0;j<365;j++){
       const z=-373+527*rnd(),x=shore(a,z)+a*(17*rnd()-6),size=.62+6.37*rnd()**2
       g.rock(x,.11,z,size,size*(.49+1.82*rnd()),size*1.61,blend(0x43473f,0x767266,rnd()),'lichen',rnd()*PI,2)
    }
    for(let j=0;j<610;j++){
       const z=rnd()*821-594,t=.03+noise(.035*z,1)*.34*rnd()
       const [x,y]=ridge(a,t,z)
       tree(x,y-.46,z,4+12*rnd(),'forest',tint(0x315c32,.59+.66*rnd()))
    }
 }
 g.skyline(732,125,368,0x95a4ad,'alpine',0,-107)
 // Seven narrow falls run along the same shaped cliff that receives them.
 for(let i=0;i<7;i++){
    const z=-209+i*12.37,d=i%3===0?6.22:3.6
    waterfall((u,v)=>{
       const [x,y,p]=ridge(-1,.765*(1-v),z+d*(u-.5)+3*sin(v*6.28+i*6.21))
       return [x+3.16+1.34*v+(2.67+i%3)*sin(PI*v),y,p]
    },d,202,0xc3e1ea)
    plume(()=>[shore(-1,z)+5,0,z+4*rnd()],{count:108,size:3.62,span:3.64,flow:[1.79,1.45,.24],alpha:.29})
 }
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
