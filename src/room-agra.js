// https://www.tajmahal.gov.in/the-taj-interiors.aspx
// https://whc.unesco.org/en/list/252/
export const config={indoor:true,opening:.31,radius:26,focus:[0,10,0],fog:.004,haze:0xf9e2bd,
 sun:[.65,.37,.69],ambient:0xfff5e5,bounds:[-8.31,8.31,-8.31,8.31],
 views:[[.15,1.63,7.92,-.6,3.29,0,66],[4.51,1.63,2.79,-.42,.97,0,64],[-4.1,1.63,-4.72,0,12,0,85]]}

export function build(g){
 const {PI,TAU,cos,sin,abs,box,cyl,panel,ring,loc,lathe,ball,pipe,dressed}=g
 const {floor,portal,exclude,caustic,lamp,pendant}=g.room
 const ivory=0xfffaf2,lapis=0x344350,onyx=0x272a35,cream=0xebdac8
 const R=8.65,W=2*R*Math.tan(PI/8)
 exclude((x,z)=>abs(x)+abs(z)>11.72)
 floor(20,20,ivory,'marble')
 // The black marble stars and crosses are laid into the white pavement.
 for(let i=-9;i<=9;i++)for(let j=-9;j<=9;j++){
    if(abs(i)+abs(j)>13)continue
    for(const a of [0,PI*.25]){
       if((i+j)%2===0)box(.92*i,.003,.92*j,.44,a?.006:.005,.44,onyx,'marble',a)
       else box(.92*i,.004,.92*j,.14,a?.008:.006,.52,onyx,'marble',a*2)
    }
 }
 for(let i=0;i<8;i++){
    const a=i*PI*.25
    loc(-R*sin(a),0,-R*cos(a),a,()=>{
       // Four lit axial openings alternate with the recessed, darker
       // passageways of the corner chambers. No direct view of open sky.
       const axis=i%2===0
       portal(W,11.84,2.35,6.31,.24,1.06,ivory,'marble',.53,axis?'jali':'',cream)
       loc(0,0,-1.18,0,()=>{
          portal(W,11.84,2.12,5.99,.21,1.14,cream,'marble',.53,axis?'':'screen',ivory)
          for(const side of [-1,1]){
             box(side*2.54,5.76,-2.37,.62,11.47,4.64,0xb89d84,'marble')
             box(side*1.94,3.01,-.338,.232,6.02,.698,0xe7d2b8,'slab')
          }
          box(0,-.059,-2.3,5.66,.12,6.04,0xb9a690,'marble')
          box(0,5.62,-4.79,5.46,11.39,.39,axis?0xd5bfa2:0x76604f,'limestone')
          if(!axis){
             g.arch(0,0,-4.414,1.42,3.51,.29,.364,0xc7aa8c,'marble',.51,0x412c24)
             panel('inlay',1.98,2.26,-4.55,.51,4.02)
             panel('inlay',-1.98,2.26,-4.55,.51,4.02)
          }
       })
       box(0,15.98,-1.69,W+.59,8.43,.36,i%2?0x6d5042:0xccad87,'slab')
       loc(0,11.84,0,0,()=>portal(W,8.36,2.1,3.48,.21,1.12,cream,'marble',.57,i%2?'screen':'jali',ivory))
       for(const s of [-1,1]){
          panel('inlay',3.08*s,1.44,.03,.91,2.65)
          panel('inlay',3.08*s,6.9,.024,.68,8.04,0,0,0,1,3)
          for(const d of [2.714,3.43])box(s*d,5.63,.049,.045,11.26,.076,lapis,'marble')
           // Carved dado: dark stone surrounds a repeating run of flowers.
           for(const d of [2.66,3.49])box(s*d,1.429,.088,.051,2.71,.077,lapis,'marble')
           for(const h of [.104,2.8])box(s*3.077,h,.088,.87,.052,.077,lapis,'marble')
           for(let j=0;j<5;j++)ball(s*2.817,10.13+.278*j,.053,.104,.147,.056,j%2?0x33635c:0x8f3a22,'marble')
        }
       g.arch(0,0,.19,2.61,6.31,.064,.16,onyx,'marble',.53)
       panel('rosette',0,11,.044,1.29,1.29)
       for(const y of [11.79,19.09]){
          box(0,y,.15,W,.23,.41,cream,'marble')
          panel('inlay',0,y+.306,.047,.339,W,0,0,PI/2,1,4)
          box(0,y-.21,.125,W,.061,.32,lapis,'marble')
       }
    })
    if(!(i%2))caustic(-sin(a+.17)*5.39,-cos(a+.17)*5.39,4.54,6.5,a-.28,false,0xffdda9,.017)
 }
 // Faceted transition and double-shell dome. This is the inner vault.
 lathe(0,0,0,[[9.9,19.84],[9.64,19.34],[8.59,19.91],[8.39,20.23],[8.46,20.55],[8.09,20.71]],ivory,'marble',16)
 const profile=t=>[8.15*cos(t),20.65+4.62*sin(t)]
 lathe(0,0,0,Array.from({length:31},(_,i)=>profile((30-i)*PI/60)),cream,'marble',64)
 for(let i=0;i<24;i++){
    const a=TAU*i/24
    pipe(Array.from({length:18},(_,j)=>{
       const [r,y]=profile(j*PI/36)
       return [r*cos(a),y-.052,r*sin(a)]
    }),.049,i%2?0xa48962:ivory,'marble',false,1)
 }
 for(const r of [2,3.4,5.8,7.81])ring(0,profile(Math.acos(r/8.15))[1]-.06,0,r,.081,0xaf8044,'brass')
 pendant(0,25.36,0,19.5,.82)
 // Eight openwork faces surround the memorials. An opening on the south
 // axis lets the visitor see both, without walking over either monument.
 for(let i=0;i<8;i++){
    const a=i*PI/4
    loc(-sin(a)*3.64,0,-cos(a)*3.64,a,()=>{
       for(const b of [-1,1])box(0,.012,.067*b,2.99,.015,.039,lapis,'marble')
       panel('inlay',0,.023,0,.088,2.97,0,-PI/2,PI/2,1,6)
    })
 }
 const A=3.25,B=2*A*Math.tan(PI/8)
 exclude((x,z)=>Math.max(abs(x),abs(z),(abs(x)+abs(z))*.7071)<3.58)
 for(let i=0;i<8;i++){
    const a=i*PI/4
    loc(-sin(a)*A,0,-cos(a)*A,a,()=>{
       for(const s of [-1,1]){
          const x=s*(i===4?.985:.671),w=i===4?.698:1.32
          panel('jali',x,.968,0,w,1.489)
          for(const y of [.17,1.789])dressed(x,y,0,w,.214,.192,ivory,'marble')
          panel('inlay',x,1.79,-.105,.164,w,PI,0,PI*.5)
       }
       for(const x of [-B/2,i===4?-.633:0,...(i===4?[.633]:[])]){
          dressed(x,1,0,.17,2,.198,ivory,'marble')
          panel('inlay',x,.956,-.106,.152,1.78,PI)
          cyl(x,2.02,0,.054,.14,.25,cream,'marble')
          ball(x,2.15,0,.072,.114,.072,ivory,'marble')
       }
       if(i===4)g.arch(0,0,0,.598,1.87,.17,.218,ivory,'marble',.52)
       for(let j=0;j<18;j++){
          const x=B*((j+.5)/18-.5)
          if(i!==4||abs(x)>.68)ball(x,1.941,0,.068,.128,.046,cream,'marble')
       }
    })
 }
 for(const [x,S] of [[0,1],[-1.59,1.17]]){
    loc(x,.012,0,0,()=>{
       for(const [y,w,h,d] of [[.1,1.2,.19,2.65],[.23,1.08,.11,2.52],[.41,.78,.279,2.13],[.59,.87,.08,2.22],[.69,.69,.13,2.04],[.78,.77,.059,2.12]])
          dressed(0,y,0,w,h,d,ivory,'marble')
       for(const s of [-1,1]){
          panel('inlay',.398*s,.414,0,.243,2.084,s*PI/2,0,PI/2)
          panel('rosette',0,.416,s*1.074,.56,.24,s>0?0:PI)
       }
       panel('inlay',0,.819,0,.642,1.947,0,-PI/2)
       if(x)dressed(0,.904,-.36,.169,.187,1.045,cream,'marble')
    },S)
 }
 lamp(0,4.25,0,0xffd499,34,11)
 lamp(-2,11,3,0xfff1d9,69,18)
 for(const side of [-1,1])lamp(0,5.9,9.79*side,0xffcc84,85,11)
}
