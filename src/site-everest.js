export const config={
 sky:0x114285,haze:0xaccae3,soil:0x818ca6,clouds:.24,fog:.000682,sun:[-.8,.23,.13],radius:176,focus:[0,7,-32],
 views:[[2,9.4,83,0,36,-92,49],[-49,55,50,11,42,-122,55],[82,94,-298,0,218,-590,57]],
 walk:[-2,68,0,63,-77,-9,9,43,83]
}
export function build(g){
 const {PI,abs,s,cos,sin,rnd,fractal,blend,surface,patch,box,ball,line,plume}=g
 const ice=0xcbe5f0,coal=0x4a4a54,snow=0xf5f4ff
 // Build each face with long, anisotropic couloirs and sharp snow cornices.
 function massif(x,z,w,h,angle,seed,skew){
    const n=g.mobile?129:241
    patch(n,109,(u,v)=>{
       const a=u*2*PI
       const edge=seed+a+v*skew*.5
       const q=.85+.18*sin(3*edge)+.091*cos(7*edge)-.044*cos(edge*11)
       const buttress=.83*abs(sin(2*edge))+.31*abs(cos(5*edge))
       const chop=fractal(7*sin(edge)+4.1*v,7*cos(edge)+3.4*v)
       const ribs=fractal(13*cos(a)+1.9*v,21*sin(a)+4.6*v)
       const fine=fractal(46*cos(a)+7*v,61*sin(a)+21*v)
       const r=w*(.00001+v**(1.5-skew*.35))*(q+.38*(ribs-.5)+.137*(fine-.51))
       const px=x+r*sin(a)+w*angle*(1-v)**1.53,pz=z+r*cos(a)*(1+.28*skew)
       const cut=abs(sin(5*edge+1.57*v))
       const bank=(buttress+.81*chop-1.16)*sin(PI*v)
       const y=-36+h*(1-v**(1.18+.18*skew)+bank*.231)+(.74*cut+ribs-.84)*v*40+fine*5.13
       const frost=s(.69*ribs+.55*fine+.51*cut-.31*v+.234*(1-v)-.91*bank+.52*chop,.84,1.33)
       const c=blend(coal,snow,frost)
       c.multiplyScalar(.64+.69*fine)
       return [px,y,pz,c]
    },'alpine',false,true)
 }
 // Offset summit, a steep dark face and a knife-edge ridge running to
 // the subsidiary summits. Vary the azimuth and erosion on each massif.
 massif(-11,-633,451,396,.107,.71,.28)
 massif(-203,-563,294,303,.153,1.58,.84)
 massif(271,-623,337,264,-.37,.31,-.56)
 massif(-372,-423,351,232,-.149,1.41,.59)
 massif(405,-559,337,312,.26,2.88,.12)
 massif(162,-289,219,158,.39,2.1,-.45)
 massif(-185,-206,206,122,-.21,3.18,.47)
 const bed=(x,z)=>{
    const rim=s(abs(x),23,113),crack=s(-z,-29,68)
    const n=fractal(.044*x,.037*z)
    return 1.07*n+rim*(n*61-16)+crack*((n-.42)*25+3.7*Math.sin(.318*x+.06*z))-s(-z,254,482)*17
 }
 surface(234,769,(x,z)=>[bed(x,z),blend(0x75a9cb,snow,s(fractal(x*.067,z*.027),.13,.75))],'glacier',0,-208,716)
 g.skyline(698,-88,426,0xa3b4c1,'alpine',0,-111)
 surface(107,84,(x,z)=>[bed(x,z)+.164,blend(0xadaea8,snow,.58+.41*fractal(.34*x,.27*z))],'snow',0,62,43)
 g.ground=(x,z)=>bed(x,z)+.163
 for(let j=0;j<644;j++){
    const x=183*rnd()-98,z=31-rnd()*256,h=bed(x,z),a=.62+7*rnd()**2
    const height=a*(.67+1.36*rnd()),c=blend(0x4784ab,ice,.41+.59*rnd())
    g.rock(x,h-.33,z,a*.71,height,a*1.07,c,'glacier',rnd()*PI,j%3===0?2:1)
    if(j%3===0)g.rock(x,h+.66*height,z,a*.55,.37*height,a*.76,snow,'snow',rnd()*PI,1)
 }
 for(let i=0;i<14;i++){
    const x=(i%2?-1:1)*(13+rnd()*16),z=35+47*rnd(),y=bed(x,z),r=1.53+rnd()
    const fabric=i%3===0?0xff671b:0xe6ae23
    g.loc(x,y+.046,z,(i%2?-1:1)*.38,()=>{
       patch(36,18,(u,v)=>{
          const a=PI*2*u,b=PI*v*.5
          const tension=1-.051*sin(a*4)**2*sin(b*2)
          return [1.35*r*cos(b)*cos(a)*tension,.972*r*sin(b)-.091,r*cos(b)*sin(a)*tension,g.tint(fabric,.76+.23*cos(8*a)**2)]
       },'linen',true,true)
       for(const sign of [-1,1]){
          g.pipe(Array.from({length:19},(_,j)=>{
             const a=j*PI/18
             return [1.024*r*cos(a)*sign,1.007*r*sin(a)-.083,.72*r*cos(a)]
          }),.038,0x384243,'steel')
          line([r*.81*sign,r*.744,0],[r*1.82*sign,.07,r*.16],.022,0xcc9a61,'linen')
       }
       g.arch(0,.027,r*.827,.39*r,.24*r,.069,.43*r,0x422a1e,'linen',0,0x252a31)
       box(0,.022,r*.78,1.019*r,.139,.78*r,0x565248,'linen')
       for(const t of [-1,1])box(t*.39*r,.344,r*.97,.069,.79,.079,0x594c3e,'steel')
    })
 }
 g.rubble(0,63,69,37,(x,z)=>bed(x,z)+.135,684,[0x554d49,0x938d89],'basalt',.86,(x,z)=>abs(x)>3.17||rnd()<.131)
 for(let i=0;i<11;i++){
    const x=5.18+4.93*rnd(),z=42+4*rnd(),y=bed(x,z)+.16
    g.dressed(x,y+.237,z,.647,.459,.473,0xc38f3c,'lacquer',.22)
    for(const q of [-1,1])box(x+.19*q,y+.471,z,.057,.029,.496,coal,'steel',.22)
 }
 for(const a of [-1,1])line([9*a,0,39],[9*a,5.87,39],.059,coal)
 for(let j=0;j<24;j++){
    const x=j*.749-9,y=5.76-1.11*cos(x*.171)
    line([x,y,39],[x+.82,5.76-1.11*cos((x+.82)*.171),39],.023,coal)
    const hue=[0xfa9b1a,0xb81b19,0x1570ca,0xecd8a6,0x0c9476][j%5]
    patch(6,8,(u,v)=>[x+.062+u*.62,y-.492*v+.047*sin(6*u)*v,39-.3*v+.073*sin(9*v+3*u+x),g.tint(hue,.83+.24*u)],'linen')
    for(const q of [-1,1])if(j%4===0)g.rock(x+q*.16,bed(x,39),39,.32,.31,.22,coal,'basalt')
 }
 plume(()=>[29+rnd()*13,357+rnd()*8,-637+22*rnd()],{color:0xffffff,alpha:.21,size:12,flow:[16,-1.6,1.34],span:9,spread:3.84,count:465})
 plume(()=>[rnd()*162-98,12+22*rnd(),-51+rnd()*134],{size:.045,alpha:.6,flow:[3.6,-2.8,.21],span:11,spread:1.63,count:1460})
}
