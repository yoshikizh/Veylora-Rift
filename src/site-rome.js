export const config={
 sky:0x3176b7,haze:0xffe5c0,soil:0xbc8c62,fog:.00197,clouds:.42,sun:[-.41,.47,.93],radius:134,focus:[0,12,0],
 views:[[-117,39,144,0,20,7,40],[57,89,76,0,13,-8,63],[7,5,69,0,11,28,69]],
 walk:[0,97,0,18,0,-70,70,86,120,0]
}
export function build(g){
 const {PI,TAU,cos,sin,rnd,tint,loc,box,patch,arch,column,each,tree,houses}=g
 const stone=0xc59568,light=0xe4bd88,earth=0x8c644b
 box(0,-1,0,1300,1.97,1300,0xbea382,'paving')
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
          arch(0,h,0,r,7.19,.88,2.98,c)
          box(0,h+10.83,0,w+.11,1.77,3.1,c)
          box(0,h+11.89,0,w+.26,.58,3.96,light)
          column(w*.5,h,1.51,10.57,.412,light,'ashlar')
          for(let v=0;v<10;v++){
             const b=(v+.5)*PI/10
             box(cos(b)*(r+.4),7.19+h+sin(b)*(r+.4),1.52,r*.276,.72,.23,tint(light,.82+.25*rnd()),'ashlar',0,0,b-PI*.5)
          }
       }
       if(keep){
          box(0,41.04,0,w+.2,9.48,3.15,stone)
          if(i%2===0)box(0,41.5,1.59,2.13,3.51,.12,0x38291d)
          box(0,45.96,0,w+.26,.62,3.83,light)
          for(let j=-1;j<=1;j++)box(j*w/3,44.38,1.75,.51,.85,.66,light)
          box(-.5*w,41.17,1.71,.61,9.29,.55,light)
       }
    })
    const [a1,b1,turn]=ellipse(a,81,64)
    loc(a1,0,b1,turn,()=>{
       const high=keep?31:14+7*g.noise(i*.43,29)
       box(0,high*.5,-2.75,w*.98,high,6.81,tint(earth,.75+.33*rnd()))
       for(let j=0;j<(keep?3:2);j++)arch(0,j*9.16,1.21,1.86,5.72,.81,2.12,stone,'ashlar',0,true)
       box(0,high-.177,-1,w*1.19,1.21,9,stone)
    })
 })
 // Travertine seats and radial aisles around the exposed hypogeum.
 for(let j=0;j<24;j++){
    const a=44+j*1.116,b=27+j*1.116,y=2.1+j*.884
    patch(112,3,(u,v,i,k)=>{
       const l=u*TAU,r=[0,0,1.14,1.14][k]
       const c=i%7===1?earth:tint(stone,.74+.35*rnd())
       return [(a+r)*sin(l),y+[-1,0,0,.94][k],(b+r)*cos(l),c]
    },'ashlar',false,true)
 }
 for(let i=-9;i<=9;i++){
    const x=i*4.31,h=1.53+2.46*rnd(),d=47*Math.sqrt(1-(x/43)**2)
    box(x,h/2,0,.991,h,d,earth)
    for(let j=-d*.49;j<d*.49;j+=6.8)box(x+1.9,h*.36,j,4.23,.72*h,1.14,tint(stone,.81))
 }
 for(let i=0;i<98;i++){
    const a=TAU*rnd()
    if(cos(a)<.64)tree(127*sin(a),0,109*cos(a),6+10*rnd(),'cypress')
 }
 g.birds(9,48,30,53,16)
}
