// https://www.ktb.gov.tr/EN-113785/sultanahmet-blue-mosque.html
export const config={indoor:true,radius:52,focus:[0,20,0],sun:[.61,.48,.53],fog:.0061,haze:0xc9d8df,
 bounds:[-30.61,30.61,-30.52,30.52],
 views:[[0,1.63,23,0,10,-6,83],[7,1.63,1,-.5,28,0,83],[-5.85,1.63,-24,.37,3.7,-30,77]]}

export function build(g){
 const {PI,TAU,cos,sin,box,panel,loc,ring,line,patch,cyl}=g
 const {floor,round,block,portal,lamp,caustic,pendant}=g.room
 const cream=0xf0ece2,ink=0x1a5581,bronze=0xb5884d
 floor(64,64,0x7e3026,'linen')
 panel('rug',0,.011,0,63,63,0,-PI/2,0,56,35)
 function dome(x,y,z,r,rise,half,angle=0){
    loc(x,y,z,angle,()=>{
       const arc=half?PI:TAU,n=half?20:40
       patch(n*3,28,(u,v)=>{
          const a=u*arc+(half?PI/2:0),b=v*PI*.5
          return [r*sin(a)*cos(b),rise*sin(b),r*cos(a)*cos(b),0xffffff,u*n,1+v*6]
       },'art/iznik')
       for(let j=0;j<n;j++){
          const a=j*arc/n+(half?PI/2:0)
          g.pipe(Array.from({length:18},(_,i)=>{
             const b=i*PI/34
             return [(r-.06)*sin(a)*cos(b),(rise-.054)*sin(b),(r-.06)*cos(a)*cos(b)]
          }),.091,ink,'tile',false,1)
       }
       if(!half)for(const s of [.12,.44,.94,1.47])ring(0,(rise-.18)*sin(s),0,r*cos(s),.174,bronze,'brass',0,PI/2,84)
    })
 }
 dome(0,27.33,0,16.7,15.67,false)
 for(let i=0;i<4;i++){
    const a=i*PI/2
    loc(0,0,0,a,()=>{
       box(0,5,-31.7,63,10,1.062,cream,'marble')
       panel('iznik',0,4.947,-31.147,62,9.37,0,0,0,30,5)
       for(let j=-8;j<=8;j++){
          loc(j*3.65,10,-31.23,0,()=>portal(3.65,8.82,1.19,5.47,.18,.776,cream,'marble',.52,'stained'))
          if(Math.abs(j)>4)box(j*3.65,20.95,-31.637,3.65,4.44,.821,cream,'marble')
       }
       g.arch(0,0,-12.15,10.81,12.5,.877,3.77,cream,'marble',.29)
       g.arch(0,12.56,-10.11,10.77,0,.18,.27,ink,'tile',.29)
       dome(0,18.72,-14.95,16.68,12.49,true)
       for(let j=-3;j<=3;j++){
          loc(0,0,0,j*.19635,()=>{
             panel('stained',0,25.68,-16.764,2.884,3.497)
             box(1.599,25.58,-16.752,.421,4.1,.49,cream,'marble')
          })
       }
       dome(22.766,19,-22.79,11.87,6.21,false)
       panel('iznik',21.8,18.596,-19.64,13.5,3.33,0,0,0,6,1)
    })
    const x=12.15*cos(a)+12.15*sin(a),z=12.15*cos(a)-12.15*sin(a)
    round(x,z,2.81)
    g.lathe(x,0,z,[[2.86,0],[2.85,.87],[2.612,.925],[2.431,10.09],[2.54,10.28],[2.503,12],[3.24,12.86],[3.42,13.69],[1.76,21.06],[.88,27.6]],cream,'marble',96,24)
    for(const y of [.74,9.997,11.84,13.48])ring(x,y,z,y>12?3.424:2.624,.16,bronze,'brass')
    loc(x,0,z,a,()=>{
       patch(48,1,(u,v)=>[2.685*cos(u*TAU),10.12+v*1.63,2.685*sin(u*TAU),0xffffff,u*12,v],'art/iznik')
    })
    caustic(x*1.61,z*1.48,10,16,a+.72,true,0xffffff,.022)
 }
 for(const [r,n,h] of [[4.57,20,6.74],[10.476,46,5.633]]){
    ring(0,h,0,r,.096,bronze,'brass',0,PI/2,100)
    for(let j=0;j<n;j++){
       const a=TAU*j/n,x=r*sin(a),z=r*cos(a)
       pendant(x,h,z,.341,.285)
       if(!(j%3))line([x,h,z],[x,42.7-r*.338,z],.023,bronze,'brass')
    }
 }
 g.arch(0,.045,-30.42,1.941,4.276,.421,.914,cream,'marble',.48,0x526176)
 panel('screen',0,2.346,-30.553,3.77,4.484,0,0,0,2,2)
 block(6.121,-27.84,2.191,6.576)
 g.steps(6.121,0,-27.32,1.838,5.74,4.683,17,cream,'marble')
 for(const x of [5.136,7.098])g.rail([x,0,-24.46],[x,4.654,-30.11],1,cream,'marble',.512)
 cyl(6.121,7.971,-30,.013,1.132,3.865,ink,'tile',12)
 lamp(0,6.247,0,0xffe1aa,167,22)
 lamp(0,7,-24,0xffddb6,95,15)
}
