// https://science.nasa.gov/earth/earth-observatory/edmund-hillarys-everest-route-8396/
// https://science.nasa.gov/earth/earth-observatory/exploring-mount-everests-ice-81823/
export const config={
 sky:0x114285,haze:0xaccae3,soil:0x818ca6,clouds:.24,fog:.000682,sun:[-.8,.23,.13],radius:176,focus:[0,7,-32],
 views:[[2,9.4,83,-3,42,-92,47],[-49,55,50,11,57,-122,55],[82,222,-298,0,249,-589,54]],
 walk:[-2,68,0,63,-77,-9,9,43,83]
}
export function build(g){
 const {PI,abs,s,cos,sin,rnd,fractal,blend,surface,patch,box,ball,line,plume}=g
 const ice=0xcbe5f0,coal=0x4a4a54,snow=0xf5f4ff
 // The summit, West Ridge, South Col and Lhotse share one measured
 // massif. Keep the glacier camp and icefall traversable at the near edge.
 const join=(x,z)=>Math.max(s(abs(x),53,166),s(-z,93,293))
 g.viewFloor=(x,z)=>(g.opt.relief.at(x,z)+13)*join(x,z)-13
 const ochre=new g.C(0xbb935e)
 g.opt.relief.mesh(g,'alpine',(x,h,z,slope,cut,dx,dz)=>{
    const fine=fractal(.168*x,.12*z),bank=fractal(.032*x,.047*z)
    const plane=h+.092*(x+9)-.041*(z+633)+3*bank
    const frost=s(.74*bank+.58*fine+.32*dx+.24*dz+1.21*cut-.94*slope,-.51,.32)
    const c=blend(coal,snow,frost)
    c.lerp(ochre,.75*s(plane,274,281)*(1-s(plane,294,299))*(1-frost))
    c.multiplyScalar(.74+.44*fine-.13*s(cut,.032,.16))
    const camp=join(x,z)
    return [(h+(fine-.5)*2.126)*camp-13*(1-camp),c]
 })
 const bed=(x,z)=>{
    const rim=s(abs(x),23,113),crack=s(-z,-29,68)
    const n=fractal(.044*x,.037*z)
    return 1.07*n+rim*(n*61-16)+crack*((n-.42)*25+3.7*Math.sin(.318*x+.06*z))-s(-z,254,482)*17
 }
 surface(234,769,(x,z)=>[bed(x,z),blend(0x75a9cb,snow,s(fractal(x*.067,z*.027),.13,.75))],'glacier',0,-208,716)
 surface(107,84,(x,z)=>[bed(x,z)+.164,blend(0xadaea8,snow,.58+.41*fractal(.34*x,.27*z))],'snow',0,62,43)
 g.ground=(x,z)=>bed(x,z)+.163
 // Icefall: coherent bands of compressed seracs, crossing the valley.
 for(let j=0;j<17;j++){
    const z=-101-j*10.514
    for(let k=-5;k<=5;k++){
       const x=k*8.51+sin(j*.25)*11,p=z+7.4*cos(k*.32)+1.17*sin(9*x)
       const h=bed(x,p)+Math.max(0,(-p-111)*.328)
       const q=4+6*fractal(x*.083,z*.072)
       g.rock(x,h-6,p,6.28,q+7,7.028,0x759fc0,'glacier',.173*k,2)
       g.rock(x,h+q*.927,p+.41,6.43,2.724,6.421,ice,'snow',k*.378,2)
    }
 }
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
 plume(()=>[-13+rnd()*11,329+rnd()*6,-642+8*rnd()],{color:0xffffff,alpha:.21,size:12,flow:[16,-1.6,1.34],span:9,spread:3.84,count:465})
 plume(()=>[rnd()*162-98,12+22*rnd(),-51+rnd()*134],{size:.045,alpha:.6,flow:[3.6,-2.8,.21],span:11,spread:1.63,count:1460})
}
