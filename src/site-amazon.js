export const config={
 sky:0x559dd0,haze:0xd0e2a6,soil:0x475929,clouds:.735,fog:.0092,sun:[.58,.64,-.431],
 radius:79,focus:[0,8,-12],views:[[-4,4.2,38,4,5,-19,54],[18,24,42,-7,7,-16,56],[-4,2.34,19,4,1,7,51]],
 walk:[-1.5,32,0,2.7,-6,-2.74,-.11,15.21,39,1.21]
}
export function build(g){
 const {TAU,PI,sin,cos,abs,s,rnd,tint,blend,noise,fractal,cyl,ring,box,ball,line,blades,tree,grove,plume,water}=g
 const mid=z=>5.7*sin(z*.061)+3.81*sin(z*.12)
 const gap=z=>11.65+1.76*cos(.214*z)
 const bank=(x,z)=>abs(x-mid(z))-gap(z)
 const forest=(x,z)=>-1.33+s(bank(x,z),-1,3)*(1.83+1.72*noise(.13*x,.14*z))+14*s(bank(x,z),3,62)*fractal(.037*x,.062*z)
 g.surface(178,282,(x,z)=>[forest(x,z),blend(0x54361e,0x476022,fractal(.31*x,.28*z))],'turf',0,-44,371)
 water(0,0,-48,304,388,0x2c5945,.718,.591)
 grove(871,104,135,forest,{kind:'forest',max:32,min:14,z:-9,keep:(x,z)=>bank(x,z)>11})
 for(const a of [-1,1])for(let j=0;j<62;j++){
    if(g.mobile&&j%3===2)continue
    const z=48-2.19*j,x=mid(z)+a*(gap(z)+1.6+17*rnd()**2),y=forest(x,z),h=8+19*rnd()
    tree(x,y-.21,z,h,j>39||bank(x,z)>12?'forest':j%3?'jungle':'palm')
    for(let i=0;i<4;i++){
       const px=x-a*2.6*rnd(),pz=z+2.9*rnd()
       blades(px,forest(px,pz),pz,1.51+rnd(),tint(0x74942a,.68+.56*rnd()),7)
    }
    // Rope vines, hanging roots and submerged knees.
    if(j%4===1)for(let i=0;i<6;i++){
       const high=h*(.6+rnd()*.23),end=8*rnd(),r=(3+2.3*rnd())*a
       let point=[x,y+high,z]
       for(let k=1;k<=10;k++){
          const v=k/10,q=[x-r*sin(v*2.04),high*(1-v)+v*end+y,z+.54*sin(6*v+i)]
          line(point,q,.043,0x3d521d,'timber',5);point=q
       }
    }
 }
 for(let j=0;j<179;j++){
    const z=-44+rnd()*94,x=mid(z)+(j%2?1:-1)*(gap(z)-5.27*rnd()),r=.23+.553*rnd()
    if(x>-4.4&&x<2&&z>12)continue
    const c=blend(0x315724,0x9ebc43,rnd())
    cyl(x,.023,z,r,r,.038,c,'leaf',24)
    ring(x,.071,z,r,.044,0x795730,'timber',0,PI*.5,24)
    if(j%8===0)g.each(9,a=>ball(x+.125*sin(a),.167,z+.125*cos(a),.081,.17,.064,0xffceb5,'linen',a,.72))
 }
 for(let j=0;j<66;j++)box(-1.41,1.119,15.12+j*.382,3.39,.178,.36,tint(0x845738,.73+.41*rnd()),'timber')
 for(let j=0;j<9;j++)for(const a of [-1,1]){
    const x=-1.41+a*1.62,z=15.1+j*2.97
    cyl(x,.329,z,.14,.17,3.29,0x5d3f25,'timber')
    if(j<8)line([x,1.75,z],[x,1.75,z+2.99],.046,0xa28959,'timber')
 }
 g.patch(24,8,(a,b)=>{
    const v=(b-.5)*PI
    return [5.77+.86*sin(v)*sin(PI*a),.476-.82*cos(v)+.34*cos(a*TAU),-6+7*a,0x7e3e1b]
 },'timber')
 plume(()=>[rnd()*62-29,.13+rnd(),48-rnd()*143],{alpha:.12,count:229,size:5.72,flow:[.55,.41,.14],color:0xe5eed0,span:8,spread:.24})
 plume(()=>[rnd()*31-14,.47,37-rnd()*76],{alpha:.89,count:342,size:.056,span:5,flow:[.513,.66,.31],spread:2.137,color:0xffdc56,soft:false})
 g.birds(0,17,-32,16,11,0x9d2521)
}
