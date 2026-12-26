// https://www.toureiffel.paris/en/explore/second-floor
export const config={
 sky:0x4377b2,haze:0xffdbbb,fog:.00112,soil:0x718348,clouds:.49,sun:[-.7,.37,.7],radius:229,
 focus:[0,109,0],views:[[152,109,417,0,136,0,47],[0,6,78,0,53,2,62],[-139,189,123,0,105,0,58]],
 walk:[0,61,0,40,0,-31,31,-46,97,0]
}
export function build(g){
 const {PI,sin,cos,abs,each,loc,box,beam,line,cyl,lerp,houses,rnd}=g
 const iron=0x755545,brass=0xb8966c,black=0x433636
 box(0,-.62,0,1651,1.19,1680,0x6e8a42,'turf')
 box(0,-.031,0,162,.064,192,0xd1bd98,'flagstone')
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
    box(54*sx,2,54*sz,21.1,4.13,21.1,0xaa9887,'limestone')
    loc(54*sx,0,54*sz,0,()=>{
       for(let j=0;j<3;j++)box(0,4.164+j*.359,0,22.44-j*1.06,.374,22.44-j*1.06,0xab9988,'slab')
       each(4,a=>loc(0,0,0,a,()=>{
          g.panel('plates',0,2.12,10.582,19.68,3.09,0,0,0,7,1,0xb4997e)
          for(let j=-2;j<=2;j++)g.dressed(j*4.41,1.92,10.99,.718,3.92,.916,0x968674,'sandstone')
          g.railings(0,5.096,10.09,19.863,1.02)
       }))
    })
    const p=(y,a,b)=>{
       const [m,r]=row(y)
       return [sx*(m+a*r),y,sz*(m+b*r)]
    }
    for(let j=1;j<track.length;j++){
       const y=track[j-1],h=track[j],w=.146+row(y)[1]*.081
       for(const a of [-1,1])for(const b of [-1,1]){
          beam(p(y,a,b),p(h,a,b),w*1.71,w*1.71,iron,'steel')
          if(y<115){
             const foot=p(y,a,b),tip=p(h,a,b)
             box(...foot,w*2.17,w*1.98,w*2.17,black,'steel')
             for(const q of [-1,1])line([foot[0]+q*w,foot[1],foot[2]],[tip[0]+q*w,tip[1],tip[2]],.141,brass,'steel',7)
             if(!g.mobile)for(const t of [.21,.51,.81]){
                const X=lerp(foot[0],tip[0],t),Y=lerp(foot[1],tip[1],t),Z=lerp(foot[2],tip[2],t)
                line([X-w,Y-.56*w,Z+w*.93],[X+w,Y+.56*w,Z+w*.93],.087,iron,'steel')
             }
          }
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
       const low=t=>[51.8*cos(t),8+40.92*sin(t),50.3-16*sin(t)]
       line(low(u),low(v),.231,black,'steel')
       line(q,low(v),.134,brass,'steel')
       line(q,low(u),.137,iron,'steel')
       g.ball(q[0],q[1],q[2]+.86,.194,.194,.149,brass,'brass')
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
 // Twin inclined lift rails follow the leg curvature. Continuously
 // spaced service landings and machinery between levels 1 and 2.
 for(const s of [-1,1])for(const t of [-1,1]){
    for(let j=0;j<17;j++){
       const y=track[j],h=track[j+1],X=row(y)[0],Y=row(h)[0]
       for(const b of [-1,1])beam([s*X+b*1.27,y,t*X],[s*Y+b*1.27,h,t*Y],.24,.24,brass,'steel')
       box(s*X,y,t*X,3.69,.123,3.452,iron,'steel')
    }
    const height=(s>0?92:28)+8*t,m=row(height)[0]
    loc(s*m,height,t*m,PI*.25,()=>{
       box(0,0,0,3.189,4.456,3.041,0x7b3020,'lacquer')
       for(const q of [-1,1])for(let k=-1;k<=1;k++){
          box(k,1.076,1.54*q,.826,1.452,.061,0x94b6bc,'glass')
          box(k,-.978,1.54*q,.826,1.505,.061,0x94b6bc,'glass')
       }
       box(0,2.289,0,3.366,.218,3.371,black,'steel')
    })
 }
 for(const [y,r] of [[57,37],[115,21],[276,9.48]]){
    for(const [dy,h,w] of [[-2.33,1.92,1],[.14,2.978,.96],[2.08,1.13,1.02]])
       box(0,y+dy,0,r*w*2,h,r*w*2,dy===.14?black:iron,dy===.14?'glass':'steel')
    each(4,turn=>loc(0,y,0,turn,()=>{
       g.railings(0,2.692,r*.994,1.97*r,1.74,0,iron)
       g.panel('plates',0,-2.329,r+.032,2*r,1.916,0,0,0,Math.round(r*.67),1,0xd3b597)
       if(y<120)for(let i=-6;i<=6;i++){
          const x=i*r/6.8
          box(x,3.76,r*.888,.203,2.61,.209,brass,'steel')
          box(x,5.113,r*.907,r*.143,.21,4.46,iron,'steel')
       }
    }))
    for(const a of [-1,1])for(let i=-r;i<r;i+=1.9){
       box(i,y+.12,r*.963*a,.284,3.89,.34,brass,'steel')
       box(r*.963*a,y+.12,i,.34,3.89,.284,brass,'steel')
    }
 }
 cyl(0,288,0,3.81,7.19,19.31,iron,'steel',12)
 for(let j=0;j<4;j++)cyl(0,297+j*2,0,6.24-.93*j,6.41-.86*j,1.36,black,'steel',16)
 cyl(0,316,0,.29,1.61,27.22,0xb8b7b5,'steel',12)
 houses(2018,147,724,26,'town',(x,z)=>abs(x)>121||abs(z)>415)
 for(const sign of [-1,1]){
    for(let i=0;i<14;i++)g.lamp(sign*37,.01,-83+13*i,4.78,0x352e28)
    for(const a of [-1,1])g.shrubs(sign*29,a*135,35,8,()=>0,118,1.34,0xdd8a73)
    for(let j=0;j<5;j++){
       const z=48+8.28*j
       box(29*sign,.661,z+.281,.136,.755,3.01,black,'steel')
       for(let k=0;k<4;k++)box(29*sign-.51*sign,.558,z-.43+k*.338,1.015,.093,.31,iron,'timber')
       for(const q of [-1,1])box(28.43*sign,.257,z+q*.541,.853,.511,.095,black,'steel')
    }
 }
 g.birds(92,61,-21,68,18)
}
