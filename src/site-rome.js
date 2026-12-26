// https://colosseo.it/en/marvels/the-underground-levels-of-the-colosseum/
export const config={
 sky:0x3176b7,haze:0xffe5c0,soil:0xbc8c62,fog:.00197,clouds:.42,sun:[-.41,.47,.93],radius:134,focus:[0,12,0],
 views:[[-127,45,158,0,21,3,42],[57,89,76,0,13,-8,63],[7,5,69,0,11,28,69]],
 walk:[0,97,0,18,0,-70,70,67.8,120,0]
}
export function build(g){
 const {PI,TAU,cos,sin,rnd,tint,loc,box,patch,arch,column,each,tree,houses}=g
 const stone=0xc59568,light=0xe4bd88,earth=0x8c644b
 box(0,-1,0,1300,1.97,1300,0xb29a78,'flagstone')
 houses(1087,144,569,25)
 // A narrow ring of paving and an outer band of old stone fragments.
 patch(224,13,(u,v)=>{
    const a=TAU*u
    return [(96+9*v)*sin(a),.018,(79+6*v)*cos(a),tint(light,v<.16||v>.9?.63:1)]
 },'paving',false,true)
 for(let i=0;i<188;i++){
    const a=i*TAU/188,x=105.7*sin(a),z=85*cos(a)
    if(Math.abs(sin(a))<.069)continue
    g.cyl(x,.38,z,.17,.26,.77,tint(earth,.79),'rock',10)
    if(i%6===0)g.ball(x,.744,z,.161,.129,.161,light,'ashlar')
 }
 for(let i=0;i<54;i++){
    const a=3.82+1.31*rnd(),x=113*sin(a),z=93*cos(a)
    g.rock(x,.23,z,2.7*rnd()+.65,.37+1.42*rnd(),1.22+rnd(),tint(light,.61+.39*rnd()))
 }
 for(const side of [-1,1])for(let i=0;i<11;i++){
    const a=(i*.104+.284)*side,x=119*sin(a),z=98*cos(a)
    if(side<0&&i<8)continue
    g.lamp(x,0,z,4.76,0x463d36)
    if(i%2)g.tree(x*1.172,0,z*1.172,7.5+7.46*rnd(),'pine',0x485834)
 }
 g.rubble(0,90,144,44,()=>.03,181,[0x81715d,0xbea18a],'limestone',.21,(x,z)=>Math.abs(x)>6)
 const X=93,Z=76
 function ellipse(a,x,z){return [x*sin(a),z*cos(a),Math.atan2(z*sin(a),x*cos(a))]}
 // The upper storeys survive along one side, exposing the inner galleries.
 each(80,(a,i)=>{
    const [x,z,az]=ellipse(a,X,Z)
    const keep=i>=31&&i<=76
    const level=keep?3:(i<7||i>26?2:1)
    const w=TAU/80*Math.hypot(X*cos(a),Z*sin(a))
    loc(x,0,z,az,()=>{
       for(let j=0;j<level;j++){
          const h=j*12.12
          const c=tint(stone,.81+.33*rnd())
          const r=(w-1.76)*.5
          arch(0,h,0,r,7.19,.88,2.98,c,'limestone')
          // Infill above the springing, with a true intrados on the passage.
          for(const side of [-1,1])patch(17,2,(u,v)=>{
             const X=r*cos(u*PI),y=h+7.19+g.lerp(r*sin(u*PI),3.33,v)
             return [X,y,1.443*side,c,X,y]
          },'limestone',side<0)
          g.archStones(0,h+7.19,1.513,r-.019,.85,.315,light,'sandstone',13)
          for(const t of [-1,1])for(let k=0;k<6;k++){
             const X=t*(r+.44),y=h+(k+.5)*1.194
             box(X,y,1.529,.853,1.168,.186,tint(c,.8+.26*rnd()),'limestone')
             if((i+k+j)%3===0)box(X,y+.19,1.629,.169,.184,.065,0x5c4534,'sandstone')
          }
          box(0,h+10.83,0,w+.11,1.77,3.1,c)
          box(0,h+11.89,0,w+.26,.58,3.96,light)
          column(w*.5,h,1.51,10.57,.412,light,'ashlar')
          if(j===0){
             box(0,.102,-5.98,w-.104,.232,9.52,0x8d7b63,'flagstone')
             patch(19,4,(u,v)=>[r*cos(PI*u),7.19+r*sin(u*PI),-1.31-9.63*v,earth,PI*u*r,9.63*v],'oldstone')
             for(const q of [-1,1])box(q*(r+.325),3.594,-6.18,.65,7.19,9.78,0x987457,'oldstone')
          }
       }
       if(keep){
          box(0,41.04,0,w+.2,9.48,3.15,stone)
          if(i%2===0)box(0,41.5,1.59,2.13,3.51,.12,0x38291d)
          box(0,45.96,0,w+.26,.62,3.83,light,'limestone')
          for(const X of [-1,0,1])box(X*w/3,43.47,1.984,.526,.342,.869,tint(light,.87),'limestone')
          for(let j=-1;j<=1;j++)box(j*w/3,44.38,1.75,.51,.85,.66,light)
          box(-.5*w,41.17,1.71,.61,9.29,.55,light)
       }
    })
    const [a1,b1,turn]=ellipse(a,81,64)
    loc(a1,0,b1,turn,()=>{
       const high=keep?31:14+7*g.noise(i*.43,29)
       box(0,high*.5,-2.75,w*.98,high,6.81,tint(earth,.75+.33*rnd()))
       for(let j=0;j<(keep?3:2);j++)arch(0,j*9.16,1.21,1.86,5.72,.81,2.12,stone,'ashlar',0,true,.655)
       box(0,high-.177,-1,w*1.19,1.21,9,stone)
    })
 })
 // Break up the modern surviving wedges of travertine and keep the
 // exposed underground galleries visible between them.
 const steps=(j,a)=>j<4||Math.cos(a+.39)<-.728||Math.sin(2*a-.171)<-.67&&j<14
 for(let j=0;j<24;j++){
    const a=44+j*1.116,b=27+j*1.116,y=2.1+j*.884
    for(let sector=0;sector<40;sector++){
       const t=(sector+.5)*TAU/40
       if(!steps(j,t))continue
       const point=(u,k)=>{
          const l=TAU*(sector+.038+.924*u)/40,r=[0,0,1.121,1.121][k]
          return [(a+r)*sin(l),y+[-1,0,0,.88][k],(b+r)*cos(l),tint(light,.74+.23*cos(3*j+7*t))]
       }
       patch(5,3,(u,v,i,k)=>point(u,k),'limestone')
       if(j>3){
          const [x,z,turn]=ellipse(TAU*sector/40,a+.629,b+.629)
          box(x,y-.157,z,.637,.408,1.093,stone,'oldstone',turn)
       }
    }
 }
 for(const s of [-1,1])for(let i=-7;i<=7;i++){
    const x=i*5.01,z=s*3.12
    loc(x,.07,z,0,()=>{
       box(0,1.871,0,4.946,3.68,.667,earth,'brick')
       g.arch(0,0,.38,1.139,1.831,.248,.356,stone,'oldstone',0,0x362c25,.342)
       g.archStones(0,1.831,.622,1.127,.232,.317,stone,'limestone',13)
    })
 }
 for(let i=-9;i<=9;i++){
    const x=i*4.31,h=1.53+2.46*rnd(),d=47*Math.sqrt(1-(x/43)**2)
    for(const side of [-1,1])if(d>8)box(x,h/2,side*(d+6)*.25,.991,h,d*.5-3,earth,'brick')
    for(let j=-d*.49;j<d*.49;j+=6.8)if(Math.abs(j)>4.12)box(x+1.9,h*.36,j,4.23,.72*h,1.14,tint(stone,.81),'brick')
 }
 for(let i=0;i<98;i++){
    const a=TAU*rnd()
    if(cos(a)<.64)tree(127*sin(a),0,109*cos(a),6+10*rnd(),'cypress')
 }
 for(let j=-3;j<=3;j++){
    const x=j*11
    if(j!==0)g.lamp(x,0,102+1.1*j,4.87)
 }
 g.skyline(510,-23,72,0x887c62,'lichen')
 g.ground=(x,z)=>z<74.5?.211:0
 g.constrain=(x,z,px,pz)=>{
    if(z>82.49)return [x,z]
    if(pz>=82.49&&Math.abs(x)>2)return [x,82.49]
    return [g.clamp(x,-1.97,1.97),z]
 }
 g.birds(9,48,30,53,16)
}
