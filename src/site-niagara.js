export const config={
 sky:0x2a79b3,haze:0xc3dae2,fog:.00248,soil:0x506c38,clouds:.29,radius:166,focus:[0,26,-19],
 sun:[.58,.78,.61],views:[[58,82,128,-9,28,-49,52],[-24,22,48,6,28,-74,61],[-138,156,53,-11,37,-48,53]],
 walk:[108,26,-39,39,-58,103,119,6,57,56.34]
}
export function build(g){
 const {PI,sin,cos,abs,blend,rnd,fractal,noise,box,ball,rail,waterfall,water,plume,patch,grove}=g
 const rim=u=>{
    const a=PI*(u-.5),r=95+4.3*sin(a*5)+3.6*noise(u*29,8)
    return [sin(a)*r,-cos(a)*r]
 }
 water(0,0,71,634,664,0x076778,1.76,1.73)
 // The upper river feeds the same irregular edge used by the falling sheet.
 patch(258,51,(u,v)=>{
    const [a,b]=rim(u),x=a*(1+v*3.4),z=b*(1+v*3.14)-v*57
    const n=fractal(x*.24,z*.23)
    return [x,54.7+1.54*v+n*1.14,z,blend(0x138f90,0xefefea,g.s(n,.38,.684))]
 },'ice',true)
 waterfall((u,v)=>{
    const [x,z]=rim(u),curl=9.64*Math.sqrt(v)+4.43*v+noise(u*78,8)*v*6
    return [x*(1-curl*.01),55.32+.47*noise(u*108,1)-58.41*v,z*(1-curl*.01)]
 },303,55,0x26857d,true)
 for(const a of [-1,1]){
    g.surface(156,211,(x,z)=>{
       const edge=(abs(x)-95+4.4*sin(z*.051)+2.61*noise(.16*x,.13*z))
       const h=-3+59*g.s(edge,-4,2.73)+13*g.s(edge,31,108)*fractal(.08*x,.11*z)
          -2.7*g.s(-z,0,12)
       return [h,blend(0x444341,0x687d42,g.s(h,51,60))]
    },'rock',188*a,22,451)
    grove(510,99,163,()=>52,{x:197*a,z:-31,min:9,max:27,kind:'forest',keep:(x,z)=>abs(x)>136})
    for(let i=0;i<186;i++){
       const z=180*rnd()-11,x=a*(93+22*rnd()),r=1.61+5.2*rnd()
       g.rock(x,.86,z,r,r*.68,r*.784,0x4c5045,'rock',rnd()*PI,2)
    }
 }
 box(111,55.89,31,23,.81,58,0xa18e76,'paving')
 rail([100,56.31,2],[100,56.31,60],1.31,0x474b46,'steel')
 rail([100,56.31,2],[122,56.31,2],1.31,0x474b46,'steel')
 // Fine rainbow in droplets, visible only near the antisolar angle.
 const mist=new g.T.ShaderMaterial({
    transparent:true,depthWrite:false,side:g.T.DoubleSide,uniforms:g.u,
    vertexShader:`varying vec3 ray;
       void main(){
          ray=(modelMatrix*vec4(position,1.)).xyz-cameraPosition;
          gl_Position=projectionMatrix*modelViewMatrix*vec4(position,1.);
       }`,
    fragmentShader:`varying vec3 ray;uniform vec3 dayDir;
       void main(){
          float a=dot(normalize(ray),-dayDir);
          vec3 d=(a-vec3(.739,.748,.757))*124.;vec3 band=exp(-d*d);
          float m=max(max(band.x,band.y),band.z);
          gl_FragColor=vec4(band,.19*m*smoothstep(.08,.42,dayDir.y));
          #include <tonemapping_fragment>
          #include <colorspace_fragment>
       }`
 })
 const bow=new g.T.Mesh(new g.T.SphereGeometry(79,36,14),mist)
 bow.position.set(0,0,-4);bow.scale.y=.64;bow.renderOrder=5
 g.scene.add(bow)
 const source=v=>{
    const [x,z]=rim(rnd())
    return [x*v,.34,z*v]
 }
 plume(()=>source(.838),{alpha:.57,count:2510,size:3.41,span:2.64,spread:8,flow:[1.77,10.1,1.45],gravity:8.3})
 plume(()=>source(.663),{alpha:.124,count:739,size:11.7,span:6.27,spread:5,flow:[1.7,5.23,2.9],color:0xd6f5f6})
 plume(()=>source(.51),{alpha:.65,count:1124,size:2.21,span:5.1,spread:5,flow:[.21,.056,5.9],color:0xebfffe})
 // A small two-deck excursion boat in the foreground of the gorge.
 g.loc(-23,0,13,-.73,()=>{
    box(0,.64,0,6,1.77,19,0x214477,'steel')
    ball(0,.71,-9.39,3,.96,3.26,0x214477,'steel')
    box(0,1.67,0,6.09,.49,18.5,0xeeeeee,'steel')
    box(0,2.82,0,4.45,2.18,14,0x22718f,'glass')
    box(0,4,0,5.05,.35,14.52,0xf4f4ec,'steel')
    box(0,5.17,-3,3.62,2,4.32,0xdceaf6,'steel')
    for(const side of [-1,1])for(let j=0;j<9;j++)g.cyl(side*2.37,2.86,j*1.72-6,.064,.072,2.16,0xffffff,'steel')
 })
 g.birds(6,67,12,55,24)
}
