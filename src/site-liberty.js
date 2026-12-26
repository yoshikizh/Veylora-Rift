// https://www.nps.gov/thingstodo/visit-liberty-crown.htm
// https://www.nps.gov/stli/learn/historyculture/statue-statistics.htm
export const config={
 sky:0x408bc0,haze:0xd9e7e9,fog:.00119,clouds:.47,soil:0x887a6c,sun:[-.39,.69,.92],radius:98,focus:[0,37,0],
 views:[[-55,53,142,0,46,0,42],[10.7,80,26,-.96,79.41,1.13,47],[125,109,154,0,28,-18,45]],
 walk:[0,67,0,48,0,-30,30,50,72,3.16]
}
export function build(g){
 const {PI,TAU,sin,cos,abs,s,box,loc,lathe,ring,line,cyl,ball,patch,tint,rnd,each,water,houses,rail,tree}=g
 const stone=0xae9374
 water(0,0,0,2790,2480,0x22536b,1.32,.46)
 cyl(0,1.09,0,95,102,2.41,0x8c7c66,'limestone',64)
 cyl(0,2.51,0,91,94,1.12,0x5f8035,'turf',64)
 box(0,3.12,51,12,.147,47,0xc0b19c,'paving')
 // Star-shaped fort and granite pedestal, with the harbour behind.
 each(11,(a,i)=>{
    const p=(t,r)=>[r*sin(t),5.11,r*cos(t)]
    for(const b of [-1,1])g.beam(p(a,48),p(a+PI/11*b,31),3.9,5.4,stone,'limestone')
 })
 for(const [y,h,r] of [[5.1,4.4,31],[8.6,3,18.6],[11,1.8,17],[14.58,5.46,14.56],[18.4,2.18,14.84],
    [21.11,3.28,11.94],[26.12,6.76,10.29],[32.6,6.3,9.29],[36.11,1.4,10.61],[39.64,5.8,8.26],
    [43.73,2.67,10.78],[46.14,2.37,8.21]])box(0,y,0,r*2,h,r*2,tint(stone,.81+.017*y),'limestone')
 each(4,a=>loc(0,0,0,a,()=>{
    for(let j=-2;j<=2;j++)box(j*2.96,39.74,8.299,1.14,3.89,.161,0x4e4334)
    g.arch(0,11.9,14.73,1.61,2.41,.59,1.19,stone,'ashlar',0,true,14.56)
    rail([-10.5,44.93,10.44],[10.5,44.93,10.44],1.04,stone)
 }))
 // The cropped Metron3D sculpture seats directly on the observation deck.
 g.liberty(0,47.284,0,45.86,-.064)
 each(4,a=>loc(0,0,0,a,()=>{
    for(const y of [20.49,22.67,29.73,35.23]){
       const z=y<22.8?11.98:y<30?10.31:9.34
       g.dressed(0,y,z,2*z+.42,.301,.58,0xc7b49d,'sandstone')
    }
    for(let j=-3;j<=3;j++){
       const x=j*2.54
       box(x,32.42,9.314,1.44,3.868,.19,0x554738,'sandstone')
       g.panel('lattice',x,32.42,9.423,1.407,3.714,0,0,0,1,2,0x99756b)
       g.dressed(x,34.469,9.491,2.166,.268,.546,stone,'sandstone')
       g.dressed(x,30.481,9.484,2.164,.208,.574,stone,'sandstone')
    }
    for(let i=-3;i<=3;i++)g.column(i*2.53,36.68,8.614,5.89,.292,stone,'limestone')
    g.railings(0,44.99,10.672,21.28,1.32)
    g.archStones(0,14.31,15.353,1.604,.546,.152,0xc2a690,'sandstone',15)
 }))
 for(const side of [-1,1]){
    box(side*20.5,3.062,61.91,28.76,.179,34.11,0xb3a389,'flagstone')
    g.shrubs(21*side,77.21,23,2.28,()=>3.12,88,1.17,0xdbbfa3)
    for(let i=0;i<5;i++)g.lamp(side*(5.14+i*6.07),3.09,75,3.87,0x293734)
    for(let j=0;j<4;j++){
       g.railings(side*(11.424+j*6),3.16,50.26,5.89)
       g.dressed(side*(11.424+j*6),3.306,50.26,5.982,.374,.508,stone,'sandstone')
    }
 }
 // Liberty Island ferry landing, with floating pontoons, a ramp
 // and a colonnaded shelter on the west edge of the sea wall.
 loc(-79.91,0,-27.1,PI*.428,()=>{
    box(0,2.418,-21,8.788,.812,40,0x9a8d76,'timberDeck')
    for(const s of [-1,1]){
       g.railings(s*4.081,2.831,-21,39.66,1.204,PI*.5,0x55696a)
       for(let j=0;j<12;j++){
          cyl(s*4.542,1.417,-2-j*3.509,.267,.321,4.364,0x5c4c3d,'timber')
          if(j<6)cyl(s*3.433,4.674,-3-j*3.509,.114,.144,3.973,0xe7dbcd,'steel')
       }
       box(s*1.832,6.979,-12,4.12,.291,20.173,0x45625a,'copper',0,0,-s*.204)
    }
    box(0,.987,-46,32.411,1.293,10.759,0x83715c,'timberDeck')
    for(let j=-6;j<=6;j++)g.ring(j*2.47,1.043,-51.557,.511,.186,0x27292a,'steel',0,0,17)
 })
 for(let i=0;i<88;i++){
    const a=i*TAU/88
    loc(94.7*sin(a),2.29,94.7*cos(a),a,()=>{
       box(0,-.68,0,6.942,1.74,2.62,0x806e5d,'limestone')
       g.dressed(0,.24,0,6.867,.197,2.91,0xb2a998,'slab')
    })
 }
 box(0,.5,-722,1980,3,641,0x7a756a)
 houses(1324,298,995,141,'city',(x,z)=>z<-438,()=>1)
 // The harbour separates the monument from the downtown skyline.
 for(let i=0;i<16;i++){
    const x=156
    box(x,7.5+i*14,-636,49-i,14.23,49-i,0x6f9ba7,'glass',i*.033)
 }
 cyl(156,246,-636,.54,.94,51,0xe3eded,'steel')
 for(let j=0;j<10;j++)box(220*j-1120,1.34,-418,17,4,64,0x855336,'timber')
 for(let j=0;j<12;j++){
   const x=(rnd()-.4)*456,z=-137-rnd()*244
   loc(x,.29,z,rnd()*2,()=>{
      box(0,.37,0,5,2,16,0xf1e9d2,'steel')
      g.patch(8,10,(a,b)=>[.65*sin(a*PI)*(1-b),1+17*b,(a-.4)*(1-b)*8,0xe9dcdc],'linen')
      g.hull(0,0,0,0,19,5.3,0x54727b,0xf6f2e3)
      cyl(0,9,0,.057,.086,19,0xc8c7bf,'steel')
   })
 }
 for(let i=0;i<77;i++){
    const a=TAU*rnd()
    if(cos(a)<.87)tree(74*sin(a),3,74*cos(a),6+9*rnd(),'oak')
 }
 g.birds(24,68,-19,43,10)
}
