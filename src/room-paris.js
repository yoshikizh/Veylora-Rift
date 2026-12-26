// https://www.notredamedeparis.fr/en/understand/architecture/plans/
// https://www.notredamedeparis.fr/en/understand/architecture/interior-architecture/
// https://www.notredamedeparis.fr/en/understand/sculptures/the-vow-of-louis-xviii/
export const config={indoor:true,radius:69,opening:.39,focus:[0,14,6],haze:0xa6a09a,fog:.0037,
 sun:[.88,.39,.26],ambient:0xfff1dc,bounds:[-23.61,23.61,-47.16,59.3],
 views:[[0,1.63,29,0,9,-9,72],[4.7,1.63,0,-24,17,0,68],[-3.5,1.63,-10,0,5,-27,69]]}

export function build(g){
 const {PI,cos,sin,box,cyl,lathe,ball,line,ring,arch,loc,panel}=g
 const {floor,portal,round,block,caustic,lamp,vault,pendant}=g.room
 const stone=0xede1c7,rib=0xd2bea2,oak=0x866442,gilt=0xfbc96e
 floor(37,108,0xcac1b8,'flagstone',0,6)
 g.room.exclude((x,z)=>Math.abs(x)>17.66&&Math.abs(z)>5.69)
 for(const sign of [-1,1]){
    floor(5.5,12,0xcac1b8,'flagstone',21.25*sign,0)
    for(const t of [-1,1])box(21.06*sign,16.71,t*6.16,6.18,33.42,.38,stone,'limestone')
    vault(sign*21,0,23,6,12,10,stone,'limestone',.49,rib)
 }
 for(const x of [-1.53,1.53,-5,5])box(x,.009,9,.115,.014,101,0x524847,'marble')
 function pier(x,z,r){
    round(x,z,r*1.23)
    lathe(x,0,z,[[1.36,0],[1.35,.31],[1.14,.42],[1.21,.59],[1,.67],[.97,5.63],[1.05,5.72],[1.08,5.84],[1.33,6.48],[1.4,6.59]].map(([a,y])=>[a*r,y]),stone,'limestone',24)
    for(let j=0;j<(g.mobile?7:14);j++){
       const a=j*PI/(g.mobile?3.5:7)
       ball(x+1.14*r*sin(a),6.21,z+1.14*r*cos(a),r*.205,.39,r*.24,rib,'slab',a,.32)
    }
    box(x,6.68,z,r*2.83,.24,r*2.83,stone,'slab')
 }
 function wheel(y,r){
    panel('rose',0,y,.06,2*r,2*r)
    for(const [scale,t] of [[.15,.088],[.52,.125],[.965,.17],[1.042,.24]])
       ring(0,y,.29,r*scale,t,stone,'slab',0,0,72)
    for(let i=0;i<(g.mobile?12:24);i++){
       const a=i*PI/(g.mobile?6:12),lo=i%2?.52:.15
       line([r*lo*sin(a),y+r*lo*cos(a),.22],[r*.978*sin(a),y+r*.978*cos(a),.22],.062,rib,'slab')
       ring(.811*r*sin(a+PI/24),y+.811*r*cos(a+PI/24),.23,r*.101,.046,stone,'slab',0,0,g.mobile?10:17)
    }
 }
 // Paired bays share a six-part vault. The intermediate transverse rib
 // branches from the middle pair of shafts, not from the crown.
 for(let i=-2;i<=4;i++){
    const z=i*12
    vault(0,z,23,12,12,10,stone,'limestone',.49,rib)
    arch(0,23,z,5.83,0,.235,.38,rib,'slab',.68)
    arch(0,23,z+5.98,5.72,0,.32,.44,rib,'slab',.705)
    for(const s of [-1,1]){
       if(i===0){
          vault(s*12,0,23,12,12,10,stone,'limestone',.49,rib)
          loc(s*24,0,0,-s*PI/2,()=>{
             box(0,16.7,-.35,14,33.4,.7,stone,'limestone')
             wheel(20.76,6.55)
             for(let j=-3;j<=3;j++){
                panel('stained',j*1.56,9.52,.11,1.41,7.37)
                arch(j*1.56,5.8,.25,.707,6.38,.11,.34,stone,'slab',.48)
             }
             box(0,14,.39,12,.31,.86,rib,'slab')
          })
          caustic(-4*s,0,7,12,s*.29,true)
          continue
       }
       for(const dz of [-3,3]){
          const p=z+dz
          for(const X of [9,15])vault(s*X,p,6.8,6,6,3.7,stone,'limestone',.28,rib)
          for(const X of [6,12]){
             pier(s*X,p-3,X===6?.89:.64)
             loc(s*X,0,p,-s*PI/2,()=>{
                arch(0,0,0,2.65,6.73,.35,1.28,rib,'limestone',.323)
                if(X===6){
                   // Tribunes and the glazed upper register.
                   box(0,16.85,-.34,6,13.52,.68,stone,'limestone')
                   box(0,10.7,.18,6,.46,.64,rib,'slab')
                   for(const a of [-1.16,1.16]){
                      arch(a,11,.37,1,3.78,.17,.39,rib,'slab',.38,0x4a3f34,.02)
                      panel('stained',a,21.11,.06,2.15,8.73)
                      arch(a,16.71,.31,1.08,7.28,.14,.35,stone,'slab',.38)
                   }
                   for(const d of [-.21,0,.21])cyl(3+d,14.77,.69,.143,.143,16.02,rib,'slab')
                   box(0,16.43,.18,6,.23,.62,stone,'slab')
                   box(0,28.4,-.61,6,10.05,.58,stone,'limestone')
                   if(g.mobile)panel('rose',0,27.2,.058,3.18,3.18)
                   else wheel(27.2,1.59)
                }
             })
          }
          loc(18*s,0,p,-s*PI/2,()=>{
             box(0,1.09,-.38,6,2.18,.76,stone,'limestone')
             loc(0,2.18,0,0,()=>portal(6,8.6,1.94,5,.27,.74,stone,'limestone',.36,'stained',rib))
          })
       }
    }
 }
 for(const s of [-1,1])for(const x of [6,12])for(const z of [-6,54])pier(s*x,z,.75)
 // A six-metre deep organ gallery closes the sixty-metre western nave.
 vault(0,57,23,12,6,10,stone,'limestone',.49,rib)
 for(const s of [-1,1]){
    box(12*s,5.3,57,12,10.6,6,stone,'limestone')
    box(6.38*s,21.9,57,.74,22.6,6,stone,'limestone')
    block(12*s,57,12,6)
    for(let j=0;j<6;j++)arch(6.89*s+j*1.98*s,0,53.72,.79,6.29,.173,.55,rib,'limestone',.62,0x382a21)
 }
 loc(0,0,60,PI,()=>{
    box(0,17,-.43,37,34,.86,stone,'limestone')
    wheel(23.5,4.85)
    box(0,7.47,1,12,1.5,2,oak,'timber')
    for(let i=-24;i<=24;i++){
       const h=3+3*cos(i*.268)**2+1.25*cos(i*.15)
       cyl(i*.217,8.21+h/2,1.3,.099,.099,h,0xdad0b8,'steel')
    }
    arch(0,0,.376,2.42,3.27,.35,.53,stone,'limestone',.36,0x533c2a)
 })
 // Radial chevet. The nave side aisles open into a double ambulatory,
 // with independent inner arches, an outer arcade and stained chapels.
 const circle=(a,r,y)=>[r*sin(a),y,-30-r*cos(a)]
 const radial=(a,t)=>circle(a,6.13*t,23+10*(Math.sqrt(1-t*t)+.49*(1-t))/1.49)
 g.patch(50,23,(u,v)=>[...radial(PI*(u-.5),sin(PI*v*.5)),stone],'limestone')
 for(let i=0;i<=5;i++){
    const a=PI*(i/5-.5)
    g.pipe(Array.from({length:22},(_,j)=>radial(a,sin(PI*j/42))),.148,rib,'slab',false,1)
 }
 for(const R of [6,12]){
    const bays=R===6?5:9,dA=PI/bays,rho=R*cos(dA/2),width=2*R*sin(dA/2)
    for(let i=0;i<bays;i++){
       const a=(i+.5)*dA-PI/2,b=a-dA*.5
       if(i)pier(R*sin(b),-30-R*cos(b),R===6?.79:.61)
       loc(rho*sin(a),0,-30-rho*cos(a),-a,()=>{
          const r=width*.5-.23
          arch(0,0,0,r,6.83,.24,.65,rib,'limestone',.43)
          if(R===6){
             box(0,21.12,-.36,width+.32,24.19,.69,stone,'limestone')
             for(const x of [-width*.232,width*.232]){
                panel('stained',x,21.27,.064,width*.419,9.72)
                arch(x,16.39,.269,width*.213,9.72,.116,.278,stone,'slab',.5)
                arch(x,10.58,.231,width*.194,3.261,.172,.353,rib,'limestone',.39,0x503f32)
             }
             for(const y of [9.31,15.78,27.36])box(0,y,.14,width+.25,.263,.32,rib,'slab')
             for(const x of [-width*.5,width*.5])cyl(x,16.14,.133,.148,.156,14.29,rib,'slab')
          }
       })
       // Walking under each bay reveals a radial pointed rib vault.
       const underside=(u,v)=>{
          const r=R+6*v
          const t=Math.min(Math.abs(2*u-1),Math.abs(2*v-1))
          return circle(b+dA*u,r,6.9+3.66*(Math.sqrt(1-t*t)+.39*(1-t))/1.39)
       }
       g.patch(16,16,(u,v)=>[...underside(u,v),stone],'limestone')
       for(const dir of [-1,1])g.pipe(Array.from({length:23},(_,j)=>{
          const t=sin(PI*(j/22-.5))*.5
          return underside(.5+t,.5+dir*t)
       }),.094,rib,'slab',false,1)
    }
 }
 for(let i=0;i<13;i++){
    const a=PI*((i+.5)/13-.5),D=18*cos(PI/26)
    loc(D*sin(a),0,-30-D*cos(a),-a,()=>{
       box(0,1.07,-.43,4.49,2.14,.86,stone,'limestone')
       loc(0,2.14,0,0,()=>portal(4.373,9.1,1.39,5.21,.184,.65,stone,'limestone',.44,'stained',rib))
       cyl(0,4.97,.15,.052,.052,5.673,stone,'slab')
       arch(0,2.14,.19,1.39,5.21,.117,.206,rib,'slab',.44)
    })
 }
 g.room.exclude((x,z)=>z< -30&&Math.hypot(x,z+30)>17.19)
 for(const s of [-1,1]){
    block(3.22*s,30,3.26,41)
    for(let i=0;i<39;i++)for(let j=0;j<6;j++){
       const x=s*(1.98+j*.54),z=10+i*1.02
       box(x,.47,z,.5,.066,.46,0xaf8354,'timberDeck')
       box(x,.819,z+.205,.495,.255,.059,oak,'timber')
       for(const p of [-1,1])for(const b of [-1,1])box(x+p*.185,b>0?.458:.226,z+b*.172,.041,b>0?.915:.45,.042,oak,'timber')
    }
    for(let j=0;j<7;j++)pendant(4.6*s,28,12+j*6,20.5,.62)
    for(let j=0;j<14;j++){
       const z=-13-j*1.19
       loc(4.34*s,0,z,-s*PI/2,()=>{
          box(0,2.397,-.71,1.18,4.66,.27,oak,'timber')
          for(const h of [.57,1.388,4.62])box(0,h,-.434,1.17,.116,.39,0x493322,'timberDeck')
          for(const side of [-1,1])cyl(.504*side,2.982,-.403,.052,.077,3.16,gilt,'brass')
          arch(0,1.61,-.427,.39,1.993,.091,.246,oak,'lacquer',.23,0x50321f)
          g.dressed(0,.619,.227,1.06,.24,.794,0x875136,'timberDeck')
          g.dressed(0,1.08,-.151,1.12,.91,.24,oak,'lacquer')
          for(const side of [-1,1])box(.502*side,.57,.162,.082,1.12,1.02,0x653f25,'timber')
       })
    }
    block(s*4.38,-21,1.62,17.7)
 }
 for(let j=0;j<4;j++)g.dressed(0,.069+j*.14,-24,8.76-j*.58,.144,12-j*.58,0xf4e8d4,'marble')
 block(0,-24,8.79,12)
 box(0,1.12,-20.2,2.52,1.14,1.17,0x574536,'bronze')
 box(0,1.74,-20.2,2.67,.15,1.28,stone,'marble')
 box(0,5.93,-27,.34,10.8,.39,gilt,'gold')
 box(0,8.21,-27,5.32,.35,.42,gilt,'gold')
 for(const z of [45,32,23,12,-10])caustic(0,z,5,10,.31,true)
 lamp(0,7,-21,0xffcc87,156,22)
 lamp(0,9,15,0xffecce,124,26)
}
