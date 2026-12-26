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
 },'rock',0,-358,198)
 const path=z=>8.51*sin(z*.061)+4.16*cos(.163*z)+1.39*sin(.24*z)
 const vent=(x,z)=>Math.hypot(x+3,z+91)
 function land(x,z){
    const r=vent(x,z)
    const d=abs(x-path(z)),field=fractal(x*.067,z*.072)
    const flank=s(d,7,37)*(s(-z,23,144)*28*fractal(x*.019,z*.027)+1.26)
    return -.44+field*1.36+flank+27*Math.exp(-(((r-15)/12.4)**2))-1.91*(1-s(d,3,7))
 }
 surface(276,472,(x,z)=>[land(x,z),blend(0x262021,0x6e5f4f,fractal(.123*x,.13*z))],'rock',0,-88)
 g.ground=land
 const n=g.mobile?190:318
 const stream=g.grid(30,n,(a,b)=>{
    const z=166*b-87,x=path(z)+(a-.5)*(11.76+2.81*sin(.23*z))
    return [x,.028+.062*sin(x*1.9+z)+.036*cos(z*.78)+21.8*s(-z,64,79),z,new T.Color(a,b,0)]
 })
 const mat=new T.ShaderMaterial({uniforms:g.u,side:T.DoubleSide,
    vertexShader:`attribute vec3 color; varying vec2 at;
    void main(){at=color.xy; gl_Position=projectionMatrix*modelViewMatrix*vec4(position,1.);}`,
    fragmentShader:`
       varying vec2 at;
       uniform float earthTime;uniform sampler2D detailMap;
       void main(){
          vec2 p=at*vec2(.66,8.79)-vec2(0.,.053*earthTime);
          vec4 fold=texture2D(detailMap,p);
          vec4 r=texture2D(detailMap,p*1.43+.147*fold.rb);
          float wet=1.-smoothstep(.22,.56,abs(at.x-.5));
          float heat=(1.-smoothstep(.02,.17,r.g+.096*fold.r))*wet;
          heat+=smoothstep(.31,.84,.57*r.r+.44*fold.r)*wet*.89;
          vec3 c=vec3(.029,.02,.017)*(.1+fold.b)+vec3(3.68,.22,.008)*heat+vec3(4.18,1.91,.28)*pow(heat,3.);
          gl_FragColor=vec4(c,1.);
          #include <tonemapping_fragment>
          #include <colorspace_fragment>
       }`})
 const lava=new T.Mesh(stream,mat);lava.name='Lava / shifting crust';g.scene.add(lava)
 for(let i=0;i<596;i++){
    const z=rnd()*151-79,x=path(z)+(i%2?-1:1)*(5.34+37*rnd()**2)
    const r=.11+1.83*rnd()**3
    rock(x,land(x,z)-.12,z,r,r*.863,r*1.19,tint(soil,.64+.77*rnd()),abs(x-path(z))<8?'lava':'rock')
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
 plume(()=>[-5+rnd()*8,30,-87+3*rnd()],{count:749,flow:[1.3,22.7,3],gravity:9.81,size:.5,alpha:.92,color:0xff5d11,spread:9,soft:false})
}
