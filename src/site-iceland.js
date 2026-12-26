// https://en.vedur.is/about-imo/news/one-month-since-the-start-of-the-eruption-at-the-sundhnukur-crater-row
export const config={
 sky:0x283a59,haze:0x908581,soil:0x4a3434,clouds:.89,fog:.0031,sun:[-.836,.086,-.48],radius:114,
 focus:[0,8,-29],views:[[32,31,87,-8,4,-34,50],[-17,8,49,4,3,-6,53],[44,94,-5,-8,0,-48,59]],
 walk:[-17,58,1,4,-7,-37,-11,44,68]
}
export function build(g){
 const {T,sin,cos,abs,fractal,s,blend,rnd,tint,surface,plume,rock}=g
 const soil=0x373434
 // Low, torn lava ridges on the far side of the fissure.
 surface(159,1130,(x,z)=>{
    const y=fractal(x*.012,z*.018)
    return [-7+109*y**1.8+27*fractal(.053*x,.059*z),blend(0x211f25,0x6a6053,y)]
 },'basalt',0,-358,198)
 g.skyline(289,3,85,0x413b3a,'basalt')
 const path=z=>8.51*sin(z*.061)+4.16*cos(.163*z)+1.39*sin(.24*z)
 const vent=(x,z)=>Math.hypot(x+3,z+91)
 const lip=z=>21.8*s(-z,60,80)
 const width=z=>11.76+2.81*sin(.23*z)+1.13*cos(.61*z)
 function land(x,z){
    const r=vent(x,z)
    const d=abs(x-path(z)),field=fractal(x*.067,z*.072)
    const flank=s(d,7,37)*(s(-z,23,144)*28*fractal(x*.019,z*.027)+1.26)
    const crown=(26.5+8.1*(fractal(x*.22,z*.15)-.5))*Math.exp(-(((r-15)/12.4)**2))
    const cone=-.44+field*1.36+flank+crown
    const channel=d/width(z)
    return g.lerp(lip(z)-2.41+.43*field,cone,Math.max(s(channel,.28,.51),s(-z,84,91)))
 }
 surface(295,326,(x,z)=>[land(x,z),blend(0x2a2729,0x6a6058,fractal(.123*x,.13*z))],'basalt',0,-54)
 g.ground=land
 const n=g.mobile?190:318
 const stream=g.grid(g.mobile?28:48,n,(a,b)=>{
    const z=166*b-87,x=path(z)+(a-.5)*width(z)
    return [x,.028+.062*sin(x*1.9+z)+.036*cos(z*.78)+lip(z),z,new T.Color(a,b,0)]
 })
 const mat=new T.ShaderMaterial({uniforms:g.u,side:T.DoubleSide,
    vertexShader:`attribute vec3 color; varying vec2 at;
    uniform float earthTime;
    void main(){
       at=color.xy;
       vec3 p=position;
       p.y+=.108*sin(1.72*p.z+.82*p.x-2.31*earthTime)+.074*cos(3.12*p.x-p.z+earthTime);
       gl_Position=projectionMatrix*modelViewMatrix*vec4(p,1.);
    }`,
    fragmentShader:`
       varying vec2 at;
       uniform float earthTime;uniform sampler2D detailMap;
       void main(){
          float advance=earthTime*.058;
          vec2 p=at*vec2(.66,8.79)-vec2(0.,advance+.022*cos(11.*at.x+advance));
          p.x+=.016*sin(7.41*p.y+at.x*8.)+.01*cos(19.*p.y+advance);
          vec4 fold=texture2D(detailMap,p);
          vec4 r=texture2D(detailMap,p*1.43+.147*fold.rb);
          float wet=1.-smoothstep(.22,.56,abs(at.x-.5));
          float heat=(1.-smoothstep(.02,.17,r.g+.096*fold.r))*wet;
          heat+=smoothstep(.31,.84,.57*r.r+.44*fold.r)*wet*.89;
          vec3 c=vec3(.029,.02,.017)*(.1+fold.b)+vec3(3.68,.22,.008)*heat+vec3(4.18,1.91,.28)*pow(heat,3.);
          float fissure=1.-smoothstep(.012,.054+fwidth(fold.g),fold.g+.07*r.g);
          float light=.51+.29*cos(4.74*earthTime+18.61*p.y+7.15*p.x)+.2*cos(3.*advance+33.*p.y);
          vec3 crust=texture2D(detailMap,3.21*p+.134*r.rg).rrr;
          c+=wet*vec3(4.19,1.25,.23)*fissure*light+.064*crust*crust;
          gl_FragColor=vec4(c,1.);
          #include <tonemapping_fragment>
          #include <colorspace_fragment>
       }`})
 const lava=new T.Mesh(stream,mat);lava.name='Lava / shifting crust';g.scene.add(lava)
 // Crater row along a fissure, fed by several coalescing lava fountains.
 // The smaller vents share the moving crust and throw spatter at different heights.
 const row=x=>-85-.218*x+1.08*sin(.27*x)
 for(const [x,k] of [[-61,.47],[-42,.86],[-25,.53],[19,.82],[38,.63],[57,.49]]){
    const z=row(x),y=land(x,z),n=32
    const crater=(a,r)=>{
       const X=x+sin(a)*r*k,Z=z+cos(a)*r*k
       return [X,Z,land(X,Z)]
    }
    const rim=y+k*10
    g.patch(54,12,(u,v)=>{
       const a=u*Math.PI*2,r=v<.714?15-12.37*v:6.18-6.47*(v-.714)
       const [X,Z,h]=crater(a,r)
       const flow=s(v,0,.713),p=rim+k*(.91*sin(a*11)+1.41*sin(7*a))
       return [X,g.lerp(h-1.82,p,flow)-s(v,.71,1)*4.27*k,Z,blend(0x322b2e,0x8c4233,v**4)]
    },'basalt',false,true)
    const bed=g.grid(n,9,(u,v)=>{
       const [X,Z]=crater(u*Math.PI*2,5.119*v)
       return [X,rim-2.382*k,Z,new T.Color(.5+.33*v*cos(u*6.283),v*.71,0)]
    },true,true)
    const pool=new T.Mesh(bed,mat)
    pool.name='Sundhnúkur / vent pool';g.scene.add(pool)
    for(const side of [-1,1]){
       const X=x+side*k
       plume(()=>[X+(rnd()-.5)*k,rim-k*2,z+1.26*rnd()],{
          count:g.mobile?59:133,span:4.66*k,gravity:9.81,size:.247*k,flow:[side*2,21.81*k,2.1],
          alpha:.94,color:side<0?0xff7c1f:0xff430e,spread:3.227*k,soft:false})
    }
    plume(()=>[x,rim+.23,z],{count:61,size:6.16*k,flow:[3.37,6.1,.623],grow:2.3,span:8.19,alpha:.191,spread:4.6,color:0xa4857b})
 }
 for(let i=0;i<596;i++){
    const z=rnd()*151-79,x=path(z)+(i%2?-1:1)*(5.34+37*rnd()**2)
    const r=.11+1.83*rnd()**3
    rock(x,land(x,z)-.12,z,r,r*.863,r*1.19,tint(soil,.64+.77*rnd()),abs(x-path(z))<8?'lava':'basalt')
 }
 // Broken columnar joints have offset caps, cooling ledges and scoria at their feet.
 for(const [x,z,k] of [[-33,37,1.12],[-28,9,1.42],[24,-12,.96],[36,-19,1.54],[-29,-44,1.02]]){
    for(let row=0;row<4;row++)for(let i=0;i<11;i++){
       const X=x+Math.sign(x)*row*1.37*k,Z=z+(i-5+.5*(row%2))*1.56*k,Y=land(X,Z)
       const h=k*(1.98+.84*row+4.32*fractal(X*.27,Z*.24)-.056*(i-5)**2)
       const tone=blend(0x272629,0x4d4541,rnd())
       g.cyl(X,Y+h*.5-1.36,Z,.881*k,.938*k,h+2.72,tone,'basalt',6,Math.PI/6)
       g.cyl(X,Y+h+.078*k,Z,.751*k,.876*k,.156*k,tint(tone,1.29),'basalt',6,Math.PI/6)
    }
    g.rubble(x-Math.sign(x)*3,z,6,19,land,51,[0x2d2d2c,0x604943],'basalt',1.3)
 }
 g.rubble(-23,53,24,24,land,370,[0x211f23,0x66514c],'basalt',.46)
 // Floating breaks of black crust define the boundary of the molten stream.
 for(let i=0;i<201;i++){
    const z=148*rnd()-74,x=path(z)+(i%2?-1:1)*width(z)*(.3+.17*rnd())
    const w=.16+.85*rnd()**2
    rock(x,lip(z)-.11,z,w,w*.44,1.65*w,tint(soil,.7+.27*rnd()),i%4?'basalt':'lava',.41*rnd(),2)
 }
 for(let i=0;i<3;i++){
    const z=-34+i*38
    const q=new T.PointLight(0xff460d,311,23,1.65)
    q.position.set(path(z),1.36,z);g.scene.add(q)
    g.animate(t=>q.intensity=312+61*sin(3.89*t+i))
 }
 for(const [x,z] of [[-15,14],[21,-34],[13,29],[-12,-63],[-33,-7],[-3,-93]]){
    const y=land(x,z)
    plume(()=>[x+2*rnd(),y,z+2*rnd()],{count:153,color:0xddc6b8,flow:[2.74,2.84,.54],span:7.8,size:2.34,grow:2.32,spread:3.82,alpha:.092})
 }
 const ventLight=new T.PointLight(0xff5516,3974,65,1.87)
 ventLight.position.set(path(-84),30,-83);g.scene.add(ventLight)
 g.animate(t=>ventLight.intensity=4210+1142*sin(t*1.8)+512*sin(t*7.2))
 for(const z of [-57,-22,29])plume(()=>[path(z)+2.4*rnd(),.28,z+rnd()*3],{count:90,span:1.8,gravity:8.4,flow:[.46,4.92,.81],spread:2.21,size:.061,alpha:.75,color:0xff8b29,soft:false})
 plume(()=>[path(-84)+(rnd()-.5)*8,22,-84+3*rnd()],{count:749,flow:[1.3,22.7,3],gravity:9.81,size:.5,alpha:.92,color:0xff5d11,spread:9,soft:false})
}
