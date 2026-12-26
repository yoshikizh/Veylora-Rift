export const config={
 sky:0x4377b2,haze:0xffdbbb,fog:.00112,soil:0x718348,clouds:.49,sun:[-.7,.37,.7],radius:229,
 focus:[0,109,0],views:[[152,109,417,0,136,0,47],[0,6,78,0,53,2,62],[-139,189,123,0,105,0,58]],
 walk:[0,61,0,40,0,-31,31,-46,97,0]
}
export function build(g){
 const {PI,sin,cos,abs,each,loc,box,beam,line,cyl,lerp,houses,rnd}=g
 const iron=0x755545,brass=0xb8966c,black=0x433636
 box(0,-.62,0,1651,1.19,1680,0x6e8a42,'turf')
 box(0,-.031,0,162,.064,192,0xd1bd98,'paving')
 for(const a of [-1,1]){
    box(0,-.04,a*252,16,.081,315,0xc7b597,'paving')
    for(const b of [-1,1]){
       box(53*b,-.04,a*252,9,.084,315,0xc9af88,'paving')
       for(let j=0;j<27;j++)for(const i of [1,2])g.tree(b*(49+21*i),0,a*(88+j*10),10+4*rnd(),'oak')
    }
 }
 // Each leg is a tapered truss. The corners continue through both platforms.
 const stations=[[0,54,8.31],[13,48.07,7.74],[31,39.61,7.27],[57,29.77,6.47],[83,21.9,5.84],[115,14.27,4.735],
   [149,9.36,3.32],[190,6.27,2.19],[232,4.69,1.29],[276,3.67,1.11]]
 const row=y=>{
    const i=stations.findIndex((p,j)=>j>0&&p[0]>=y),a=stations[i-1],b=stations[i],v=(y-a[0])/(b[0]-a[0])
    return [lerp(a[1],b[1],v),lerp(a[2],b[2],v)]
 }
 const track=[0,7,13,19,25,31,38,45,51,57,63,69,76,83,91,99,107,115,124,133,141,149,159,169,179,190,200,211,221,232,243,254,265,276]
 for(const sx of [-1,1])for(const sz of [-1,1]){
    box(54*sx,2,54*sz,21.1,4.13,21.1,0xaa9887)
    const p=(y,a,b)=>{
       const [m,r]=row(y)
       return [sx*(m+a*r),y,sz*(m+b*r)]
    }
    for(let j=1;j<track.length;j++){
       const y=track[j-1],h=track[j],w=.146+row(y)[1]*.081
       for(const a of [-1,1])for(const b of [-1,1]){
          beam(p(y,a,b),p(h,a,b),w*1.71,w*1.71,iron,'steel')
          for(const f of [0,1]){
             const pt=(y,a,b)=>f?p(y,b,a):p(y,a,b)
             if(b===1)line(pt(y,a,1),pt(y,a,-1),w*.72,iron,'steel')
             line(pt(y,a,b),pt(h,a,-b),w*.46,b===1?brass:iron,'steel')
          }
       }
    }
 }
 each(4,a=>loc(0,0,0,a,()=>{
    function curve(b){return [53*cos(b),8+43*sin(b),50-16*sin(b)]}
    for(let i=0;i<36;i++){
       const u=i*PI/36,v=(i+1)*PI/36,q=curve(u)
       line(q,curve(v),.942,iron,'steel',8)
       line(q,[q[0]*.699,56,34],.356,black,'steel')
       line(q,[q[0]*.696+3.6,56,34],.196,brass,'steel')
    }
    for(let j=18;j<track.length;j++){
       const a=track[j-1],b=track[j],q=row(a),p=row(b)
       for(const d of [-1,1]){
          line([d*(q[0]-q[1]),a,q[0]],[-d*(p[0]-p[1]),b,p[0]],.226,iron,'steel')
       }
       box(0,b,p[0],p[0]*2.11,.584,.48,iron,'steel')
    }
 }))
 for(const [y,r] of [[57,37],[115,21],[276,9.48]]){
    for(const [dy,h,w] of [[-2.33,1.92,1],[.14,2.978,.96],[2.08,1.13,1.02]])
       box(0,y+dy,0,r*w*2,h,r*w*2,dy===.14?black:iron,dy===.14?'glass':'steel')
    for(const a of [-1,1])for(let i=-r;i<r;i+=1.9){
       box(i,y+.12,r*.963*a,.284,3.89,.34,brass,'steel')
       box(r*.963*a,y+.12,i,.34,3.89,.284,brass,'steel')
    }
 }
 cyl(0,288,0,3.81,7.19,19.31,iron,'steel',12)
 for(let j=0;j<4;j++)cyl(0,297+j*2,0,6.24-.93*j,6.41-.86*j,1.36,black,'steel',16)
 cyl(0,316,0,.29,1.61,27.22,0xb8b7b5,'steel',12)
 houses(2018,147,724,26,'town',(x,z)=>abs(x)>121||abs(z)>415)
 g.birds(92,61,-21,68,18)
}
