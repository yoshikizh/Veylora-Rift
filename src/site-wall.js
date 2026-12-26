// A chain of beacon towers straddling the crest of the ridge.
export const config={
 sky:0x2161a8,haze:0xe6e8cd,fog:.00285,soil:0x685a36,clouds:.51,radius:86,focus:[0,4,-21],
 sun:[-.75,.52,.4],views:[[-24,21,43,6,4,-18,47],[19,11,-12,4,6,-48,49],[57,61,-39,-7,2,-33,53]],
 walk:[0,16,0,6,-32,-300,300,-141,49]
}

export function build(g){
 const {sin,cos,abs,PI}=Math
 const {fractal,noise,tint,blend,rnd,box,loc,arch,eaves,grove,surface,patch,birds}=g
 const center=z=>13*sin(z*.036)+6.6*sin(z*.076)
 const az=z=>Math.atan2(center(z+.25)-center(z-.25),.5)
 const ridge=z=>3.6*sin(.049*z)+4.81*cos(z*.07)+7.9*sin(.015*z-.8)
 const ground=(x,z)=>{
    const d=abs(x-center(z)),n=fractal(.042*x,.035*z)
    return ridge(z)-.62*d+(11.6*n-6.7)*g.s(d,1.8,11)+42*g.s(d,40,200)*noise(x*.014,z*.013)
 }
 surface(244,480,(x,z)=>[ground(x,z),blend(0x424331,0x99a23e,fractal(x*.081,z*.093))],'turf',0,-44,520)
 for(const sign of [-1,1]){
    surface(96,1100,(x,z)=>{
       const a=fractal(x*.009+14,z*.009)
       return [-75+146*a+11*sin(x*.05),blend(0x284f50,0x778b4f,a)]
    },'rock',0,sign*411,348)
 }
 const stone=0x8e8370,pale=0xbcb194,shade=0x70695e
 const edge=(z,o,y)=>[center(z)+o/Math.cos(az(z)),ridge(z)+y,z]
 for(const d of [-1,1]){
   patch(3,384,(u,v)=>edge(111-v*391,d*(3.06+.74*u),6.09),'paving')
   patch(8,384,(u,v)=>edge(111-v*391,d*(3.8+.57*(1-u)),-8+u*14.15).concat(tint(stone,.71+.29*u)),'ashlar')
 }
 patch(12,420,(u,v)=>edge(111-v*391,6.14*(u-.5),5.97).concat(tint(pale,.72+.25*rnd())),'paving')
 for(let z=-272;z<108;z+=1.5){
    const angle=az(z)
    const w=1.54/cos(angle)
    for(const d of [-1,1]){
       const x=center(z)+d*3.4/cos(angle)
       box(x,ridge(z)+6.38,z,.74,1.01,w,stone,'ashlar',angle)
       box(x,ridge(z)+7.18,z,.77,.78,w*.63,tint(stone,.91+.13*rnd()),'ashlar',angle)
       box(x,ridge(z)+7.6,z,.86,.105,w*.69,pale,'paving',angle)
       box(x,ridge(z)+5.92,z,.91,.19,w,shade,'ashlar',angle)
    }
 }
 for(const z of [-259,-188,-108,-42,57,101]){
    loc(center(z),ridge(z)+5.94,z,az(z),()=>{
       box(0,-6.5,0,11.4,12.97,10,stone)
       for(const sign of [-1,1]){
          box(sign*3.77,2.4,0,3.54,4.8,9.6,stone)
          box(0,4.46,sign*4.43,4.19,.78,.83,stone)
          loc(0,0,4.4*sign,sign<0?PI:0,()=>{
             arch(0,0,0,1.66,2.1,.54,.92,shade)
             for(const q of [-3.9,3.9])arch(q,1.2,.54,.51,1.25,.14,.24,pale,'ashlar',0,0x1b1d17)
          })
          for(let i=-3;i<=3;i++)box(sign*5.14,5.86,i*1.47,.71,1.37,.98,pale)
       }
       for(let i=-3;i<=3;i++)for(const d of [-1,1])box(i*1.41,5.85,d*4.71,.91,1.31,.59,pale)
       box(0,5.01,0,11.65,.53,10.32,pale)
       if(z!==-108){
          box(0,6.81,0,6.42,3.45,5.91,0x90765a)
          for(let i=-1;i<=1;i++)arch(i*1.82,5.97,3.03,.48,1.35,.127,.17,stone,'ashlar',0,true)
          eaves(0,8.46,0,8.69,7.38,2.48,0x435051,0x884126)
       }
    })
 }
 // A walking corridor follows the ridge under the towers.
 g.ground=(x,z)=>ridge(z)+5.97
 g.constrain=(x,z)=>[g.clamp(x,center(z)-1.16,center(z)+1.16),z]
 g.walk=[center(16),16,center(1),ridge(1)+7.5,1,-300,300,-141,49]
 grove(1730,169,178,ground,{z:-46,kind:'forest',min:3.7,max:15,keep:(x,z)=>abs(x-center(z))>9})
 grove(68,39,68,ground,{z:-21,kind:'oak',min:4,max:10,keep:(x,z)=>abs(x-center(z))>12})
 birds(25,29,-67,48,11)
}
