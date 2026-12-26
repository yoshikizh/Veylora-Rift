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
 const lip=u=>55.32+.47*noise(u*108,1)
 // Current converges on the brink. Shared vertices at the lip prevent a
 // gap between the rapids and the curved curtain at oblique angles.
 const sheet=g.grid(g.mobile?146:274,61,(u,b)=>{
    const v=b*b,[a,d]=rim(u),x=a*(1+v*3.4),z=d*(1+v*3.14)-v*57
    const y=lip(u)+v*1.91+g.s(v,0,.12)*1.76*(fractal(x*.17,z*.21)-.5)
    return [x,y,z,new g.T.Color(u,v,0)]
 },true)
 const rapids=new g.T.ShaderMaterial({
    side:g.T.DoubleSide,uniforms:g.u,
    vertexShader:`attribute vec3 color;varying vec2 flow;varying vec3 p;uniform float earthTime;
       void main(){
          flow=color.xy;p=position;
          p.y+=smoothstep(0.,.04,flow.y)*.12*sin(1.52*position.x+position.z+earthTime*3.);
          gl_Position=projectionMatrix*modelViewMatrix*vec4(p,1.);
       }`,
    fragmentShader:`varying vec2 flow;varying vec3 p;uniform float earthTime;
       uniform vec3 dayDir,skyFog;uniform sampler2D detailMap;
       void main(){
          vec2 path=vec2(flow.x*22.*(1.+.59*flow.y),flow.y*23.1+.333*earthTime);
          vec4 roll=texture2D(detailMap,path*vec2(.41,.49));
          vec4 thread=texture2D(detailMap,path*vec2(1.69,.87)+.17*roll.rb);
          float comb=texture2D(detailMap,vec2(19.*flow.x,.028*earthTime)).r;
          float froth=smoothstep(.47,.73,roll.r*.42+thread.r*.38+.24*comb+.067*(1.-smoothstep(.0,.049,flow.y)));
          vec3 rgb=mix(vec3(.019,.248,.224)*(.48+.96*thread.r),vec3(.84,1.1,1.18),froth);
          vec3 N=normalize(vec3((thread.rg-.5)*.59,1.).xzy);
          float sun=pow(max(0.,dot(reflect(normalize(p-cameraPosition),N),dayDir)),81.);
          float d=length(p-cameraPosition);
          rgb=(rgb+sun*1.6)*(.33+.73*smoothstep(-.09,.41,dayDir.y));
          gl_FragColor=vec4(mix(rgb,skyFog,1.-exp(-d*d*.00000615)),1.);
          #include <tonemapping_fragment>
          #include <colorspace_fragment>
       }`})
 const current=new g.T.Mesh(sheet,rapids);current.name='Horseshoe / rapids';g.scene.add(current)
 patch(166,39,(u,v)=>{
    const [x,z]=rim(u),q=1.007+.023*fractal(67*u,v*7)
    return [x*q,(lip(u)-1)*(1-v)-3*v,z*q,blend(0x302e26,0x868974,noise(u*56,v*13))]
 },'strata')
 waterfall((u,v)=>{
    const [x,z]=rim(u),curl=9.64*Math.sqrt(v)+4.43*v+noise(u*78,8)*v*6
    return [x*(1-curl*.01),lip(u)-58.41*v,z*(1-curl*.01)]
 },303,55,0x26857d,true)
 for(let i=0;i<(g.mobile?7:18);i++){
    const p=.031+.923*rnd(),span=.008+.034*rnd(),accel=22.82+6.68*rnd()
    waterfall((u,v)=>{
       const q=p+span*u,[x,z]=rim(q)
       const curl=(accel*Math.sqrt(v)+1.62*sin(11*v+q*431)*v)*.01
       return [x*(1-curl),lip(q)+.18-56.7*v,z*(1-curl)]
    },span*303,55,0x86c4b0)
 }
 g.skyline(412,18,86,0x46623c,'turf')
 for(const a of [-1,1]){
    g.surface(156,211,(x,z)=>{
       const edge=(abs(x)-95+4.4*sin(z*.051)+2.61*noise(.16*x,.13*z))
       const h=-3+59*g.s(edge,-4,2.73)+13*g.s(edge,31,108)*fractal(.08*x,.11*z)
          -2.7*g.s(-z,0,12)
       return [h,blend(0x444341,0x687d42,g.s(h,51,60))]
    },'strata',188*a,22,451)
    grove(510,99,163,()=>52,{x:197*a,z:-31,min:9,max:27,kind:'forest',keep:(x,z)=>abs(x)>136})
    for(let i=0;i<186;i++){
       const z=180*rnd()-11,x=a*(93+22*rnd()),r=1.61+5.2*rnd()
       g.rock(x,.86,z,r,r*.68,r*.784,0x525852,'lichen',rnd()*PI,2)
    }
 }
 box(111,55.89,31,23,.81,58,0xb4a594,'flagstone')
 rail([100,56.31,2],[100,56.31,60],1.31,0x474b46,'steel')
 rail([100,56.31,2],[122,56.31,2],1.31,0x474b46,'steel')
 // Iron balusters, granite coping, lamps and the wooded river trail.
 for(let i=0;i<=24;i++){
    const z=2+2.42*i
    g.dressed(99.65,56.32,z,.65,.29,2.39,0x958c82,'slab')
    if(i%6===0)g.lamp(119.93,56.29,z,4.26,0x26413c)
    if(i<24)for(let j=1;j<8;j++)g.cyl(100,56.94,z+j*.301,.019,.019,1.176,0x284943,'steel',6)
 }
 g.shrubs(123,30,4.3,59,()=>56,57,1.04,0xeacd85)
 for(let i=0;i<22;i++){
    const z=2+5.4*i
    g.tree(126+7*rnd(),53.1,z,7+8*rnd(),'oak')
 }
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
 plume(()=>source(.838),{alpha:.52,count:2510,size:3.41,span:2.64,spread:8,flow:[1.77,10.1,1.45],gravity:8.3})
 plume(()=>source(.663),{alpha:.124,count:739,size:11.7,span:6.27,spread:5,flow:[1.7,5.23,2.9],color:0xd6f5f6})
 plume(()=>source(.51),{alpha:.65,count:1124,size:2.21,span:5.1,spread:5,flow:[.21,.056,5.9],color:0xebfffe})
 // A small two-deck excursion boat in the foreground of the gorge.
 g.loc(-23,0,13,-.73,()=>{
    g.dressed(0,.64,0,6,1.77,19,0x214477,'steel')
    ball(0,.71,-9.39,3,.96,3.26,0x214477,'steel')
    box(0,1.67,0,6.09,.49,18.5,0xeeeeee,'steel')
    box(0,2.82,0,4.45,2.18,14,0x22718f,'glass')
    box(0,4,0,5.05,.35,14.52,0xf4f4ec,'steel')
    box(0,5.17,-3,3.62,2,4.32,0xdceaf6,'steel')
    g.dressed(0,6.16,-3,4.12,.271,4.82,0xfbfbf6,'steel')
    box(0,5.37,-5.19,3.27,.92,.11,0x173e57,'glass')
    g.cyl(0,7.59,-3,.053,.116,3.12,0xeeeeee,'steel')
    g.line([-.96,8,-3],[.96,8,-3],.067,0xd9edef,'steel')
    for(const side of [-1,1]){
       g.railings(side*2.9,1.929,.09,17.3,.91,PI*.5,0xf3e8d4)
       g.railings(side*2.42,4.18,.04,13.9,.96,PI*.5,0xe0e2e3)
       box(side*1.831,5.37,-3,.13,.92,3.921,0x185872,'glass')
       for(let j=0;j<9;j++){
          g.cyl(side*2.37,2.86,j*1.72-6,.064,.072,2.16,0xffffff,'steel')
          if(j%4===0)g.ring(side*3.02,2.59,j*1.72-6,.344,.094,0xff581e,'lacquer',PI*.5,0)
       }
    }
    g.railings(0,4.18,7,4.88,.96,0,0xe0e2e3)
 })
 g.birds(6,67,12,55,24)
}
