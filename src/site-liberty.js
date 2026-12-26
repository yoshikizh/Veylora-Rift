export const config={
 sky:0x408bc0,haze:0xd9e7e9,fog:.00119,clouds:.47,soil:0x887a6c,sun:[-.39,.69,.92],radius:98,focus:[0,37,0],
 views:[[-55,53,142,0,46,0,42],[22,80,41,-.82,74.4,0,46],[125,109,154,0,28,-18,45]],
 walk:[0,67,0,48,0,-30,30,50,72,3.16]
}
export function build(g){
 const {PI,TAU,sin,cos,abs,s,box,loc,lathe,ring,line,cyl,ball,patch,tint,rnd,each,water,houses,rail,tree}=g
 const stone=0xae9374,bronze=0x4a9484,dark=0x2d685c,green=0x70b1a0,gold=0xfbb442
 water(0,0,0,2790,2480,0x22536b,1.32,.46)
 cyl(0,1.09,0,95,102,2.41,0x8c7c66,'rock',18)
 cyl(0,2.51,0,91,94,1.12,0x5f8035,'turf',18)
 box(0,3.12,51,12,.147,47,0xc0b19c,'paving')
 // Star-shaped fort and granite pedestal, with the harbour behind.
 each(11,(a,i)=>{
    const p=(t,r)=>[r*sin(t),5.11,r*cos(t)]
    for(const b of [-1,1])g.beam(p(a,48),p(a+PI/11*b,31),3.9,5.4,stone,'ashlar')
 })
 for(const [y,h,r] of [[5.1,4.4,31],[8.6,3,18.6],[11,1.8,17],[14.58,5.46,14.56],[18.4,2.18,14.84],
    [21.11,3.28,11.94],[26.12,6.76,10.29],[32.6,6.3,9.29],[36.11,1.4,10.61],[39.64,5.8,8.26],
    [43.73,2.67,10.78],[46.14,2.37,8.21]])box(0,y,0,r*2,h,r*2,tint(stone,.81+.017*y))
 each(4,a=>loc(0,0,0,a,()=>{
    for(let j=-2;j<=2;j++)box(j*2.96,39.74,8.299,1.14,3.89,.161,0x4e4334)
    g.arch(0,11.9,14.73,1.61,2.41,.59,1.19,stone,'ashlar',0,true)
    rail([-10.5,44.93,10.44],[10.5,44.93,10.44],1.04,stone)
 }))
 // Drapery is a loft, with the direction and amplitude of the folds varying
 // from the plinth to the shoulders. Separate swags cross over the robe.
 const robe=[[47,6.31,4.36,0],[49,5.93,4.09,-.21],[53,5.46,3.82,.183],[58,5.01,3.24,.371],[62,4.56,2.96,.461],
   [65,4.23,2.71,.23],[68,4.78,3.06,.07],[70.81,5.31,2.8,-.49],[72.39,4.74,2.36,-.4],[73.73,1.86,1.51,0]]
 patch(104,72,(u,v)=>{
    const a=u*TAU,b=Math.min(robe.length-1.0001,v*(robe.length-1)),i=Math.floor(b)
    const [y,w,d,x]=robe[i].map((p,j)=>g.lerp(p,robe[i+1][j],b-i))
    const phase=17*a+1.56*sin(5*a+v*4)+v*v*7.81
    const fold=sin(phase)*.066+.038*sin(2*phase+1.83)+.056*cos(a*7+v*4.21)
    return [x+w*(1+fold)*sin(a),y+fold*.51,d*(1+fold)*cos(a),tint(bronze,.91+1.33*fold)]
 },'bronze',true,true)
 for(let j=0;j<7;j++){
    const p=t=>[4.43-9.4*t,68.79-1.11*j+3.71*t-1.92*sin(PI*t),3.76*sin(t*PI)**.56+.34]
    for(let i=0;i<18;i++)line(p(i/18),p((i+1)/18),.327,tint(bronze,.85+.35*rnd()),'bronze',9,.34)
 }
 line([0,71,0],[0,76,0],1.56,bronze,'bronze',18,1.24)
 const bump=(a,b)=>Math.exp(-a*a-b*b)
 patch(96,56,(u,v)=>{
    const b=v*PI-PI*.5,a=u*TAU,h=2.77*sin(b),x=2.047*cos(b)*sin(a),z=1.98*cos(b)*cos(a)
    const face=.57*bump(x/.31,(h+.36)/.66)-.31*bump((abs(x)-.89)/.51,(h-.24)/.34)
       +.21*bump(x/.87,(h+.98)/.194)+.32*bump(x/1.01,(h+1.75)/.72)
    return [x*(1-.25*s(-h,.87,2.4)),76.46+h,z+.62+face*s(z,0,.84),bronze]
 },'bronze',true,true)
 for(const a of [-1,1]){
    line([a*.23,76.95,2.48],[a*1.56,76.99,1.92],.125,dark,'bronze',8,.055)
    ball(a*.81,76.61,2.21,.49,.109,.116,dark,'bronze',.28*a)
    for(let j=0;j<9;j++)ball(a*(1.73+.25*sin(j)),77.11-j*.354,-.22,.64,.836,.878,bronze,'bronze',0,0,.38*a)
 }
 line([-.53,75.44,2.61],[.52,75.44,2.61],.043,dark,'bronze')
 cyl(0,78.44,.02,2.68,2.54,1.27,green,'bronze',27)
 for(let i=-9;i<=9;i++){
    const a=.219*i
    box(2.62*sin(a),78.43,2.62*cos(a),.339,.657,.139,dark,'bronze',a)
 }
 ball(0,79,.15,2.46,.89,2.35,bronze,'bronze')
 for(let i=-3;i<=3;i++){
    const a=i*.465
    line([2.18*sin(a),78.62,1.31*cos(a)],[5.92*sin(a),78.83+3.27*cos(a),1.91*cos(a)],.43,green,'bronze',7,.015)
 }
 // Raised right arm and torch, tablet cradled against the other arm.
 line([-3.6,70.76,0],[-6.07,76.27,1.23],2.54,bronze,'bronze',24,1.86)
 line([-6.07,75.91,1.23],[-6.77,85.01,2.73],1.19,green,'bronze',18,.74)
 ball(-6.59,85.25,2.74,1,1.21,.91,bronze,'bronze')
 lathe(-6.64,83.6,2.78,[[.55,0],[.59,2.76],[1.56,3.62],[1.74,3.79],[1.12,4.69],[1.26,5.11],[.47,5.35]],bronze,'bronze')
 ring(-6.64,88.22,2.78,1.85,.096,green,'bronze')
 each(14,a=>cyl(-6.64+1.85*sin(a),87.77,2.78+1.85*cos(a),.044,.057,.98,green,'bronze',6))
 for(let i=0;i<5;i++)ball(-6.7+i*.234,90.08+i*.47,2.78,1.24-i*.24,1.44-i*.167,1.11-i*.19,gold,'gold',0,0,-.29)
 line([3.92,70,.3],[5.27,62.55,1.33],2.33,bronze,'bronze',18,1.69)
 box(5.06,66.62,3.29,4.38,6.33,.76,dark,'bronze',.43,0,-.27)
 line([5.48,62.48,1.77],[6.99,65.14,3.89],1.23,bronze,'bronze',14,.684)
 for(let i=0;i<4;i++)ball(6.94,65.14+i*.33,3.97,.71,.21,.269,green,'bronze')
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
      g.patch(8,5,(a,b)=>[.65*sin(a*PI),1+17*b,(a-.4)*(1-b)*8,0xe9dcdc],'linen')
      cyl(0,9,0,.057,.086,19,0xc8c7bf,'steel')
   })
 }
 for(let i=0;i<77;i++){
    const a=TAU*rnd()
    if(cos(a)<.87)tree(74*sin(a),3,74*cos(a),6+9*rnd(),'oak')
 }
 g.birds(24,68,-19,43,10)
}
