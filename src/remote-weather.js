import * as T from 'three'
import {springVents} from './polar-vents.js'
import {sodiumTail} from './sodium-tail.js'
import {field,texture} from './sector.js'
import {quality} from './quality.js'
import {particleBank} from './surface-weather.js'

const finish=`
 #include <tonemapping_fragment>
 #include <colorspace_fragment>
}`
const skyVertex=`
 varying vec3 dir;
 void main(){
   dir=position;
   gl_Position=projectionMatrix*modelViewMatrix*vec4(position,1.);
 }`

// A separate observation, not a change of biome at Jezero. False exposure
// brings out the frost under diffuse polar twilight; no midday solar disc.
const winterSky=field+`
 varying vec3 dir;
 uniform float clock;
 void main(){
    vec3 ray=normalize(dir);
    float k=max(0.,ray.y),forward=max(0.,dot(ray,normalize(vec3(.53,-.05,-1.))));
    vec3 storm=ray/max(.075,.045+k)+vec3(.084*clock,5.,.021*clock);
    float layer=filteredFbm(storm*vec3(.76,.9,2.2),.035);
    float fringe=filteredFbm(storm*2.4+layer*2.,.11);
    float rim=pow(forward,5.)*exp(-k*8.);
    vec3 sky=mix(vec3(.29,.197,.164),vec3(.023,.039,.082),1.-exp(-k*3.16));
    sky+=vec3(.71,.228,.086)*rim;
    float overcast=smoothstep(.359,.642,.67*layer+.33*fringe)*smoothstep(0.,.124,k);
    sky=mix(sky,vec3(.114,.132,.167)*(.64+fringe*.69)+vec3(.34,.11,.044)*rim,overcast);
    #ifdef SPRING
       vec3 daylight=mix(vec3(.746,.396,.21),vec3(.177,.14,.16),1.-exp(-2.71*k));
       vec3 disc=normalize(vec3(.56,.23,-1.));
       float a=distance(ray,disc);
       sky=daylight+vec3(.267,.262,.363)*exp(-4.1*a)+vec3(2.42,1.66,.91)*(1.-smoothstep(.012,.017,a));
       sky+=.093*vec3(.93,.67,.42)*overcast;
    #endif
    gl_FragColor=vec4(sky,1.);
 `+finish

const frostGround=field+`
 varying vec3 point,n;
 #ifdef SPRING
    uniform sampler2D marks;
 #endif
 uniform float clock;
 void main(){
    vec3 q=point;
    float d=distance(q,cameraPosition);
    float footprint=max(length(dFdx(q)),length(dFdy(q)));
    float snow=filteredFbm(q*vec3(.46,1.,.18),footprint*.43);
    float scales=filteredFbm(q*vec3(.87,2.7,3.9)+snow*2.,footprint*3.);
    float stria=sin(6.1*q.z+4.*snow+3.7*scales+.88*q.x)*(1.-smoothstep(.07,.39,footprint));
    vec3 lit=normalize(vec3(.56,.17,-1.));
    vec3 norm=normalize(n+vec3(.31*(scales-.5),0.,.13*stria+.22*(snow-.5)));
    float sun=max(0.,dot(norm,lit));
    float lee=smoothstep(.13,.79,.42+.32*n.z+.2*sin(.56*q.z+.11*q.x+snow));
    float crust=smoothstep(.151,.423,.71*snow+.29*scales-.33*(1.-n.y)+.18*lee);
    vec3 ice=mix(vec3(.173,.065,.044),vec3(.617,.742,.893),crust);
    vec3 color=ice*(vec3(.146,.23,.376)*(.59+.43*norm.y)+vec3(1.19,.573,.37)*sun);
    float sheen=pow(max(0.,dot(reflect(-lit,norm),normalize(cameraPosition-point))),18.);
    color+=vec3(.3,.196,.16)*sheen*crust;
    float wisp=filteredFbm(vec3(.16*q.x-.27*clock,.69*q.y,.59*q.z+.016*clock),.19);
    float depth=.005*d+.009*min(33.,d)*smoothstep(.35,.79,wisp);
    vec3 haze=vec3(.29,.197,.164)+vec3(.71,.228,.086)*pow(max(0.,dot(normalize(q-cameraPosition),normalize(vec3(.53,-.05,-1.)))),5.);
    #ifdef SPRING
       vec2 uv=q.xz/64.+.5;
       float border=1.-smoothstep(.413,.489,max(abs(uv.x-.5),abs(uv.y-.5)));
       vec2 deposit=texture2D(marks,uv).rg*border;
       // Under-ice features are softened and darkened through the ice.
       vec3 iceDay=mix(vec3(.304,.138,.068),vec3(.74,.731,.704),crust);
       float trough=deposit.r*(.54+.46*scales);
       float fan=smoothstep(.035,.78,deposit.g+.3*(snow-.49)*deposit.g);
       vec3 material=mix(iceDay,vec3(.151,.076,.061),trough);
       material=mix(material,vec3(.062,.032,.026)*(.72+.73*scales),fan);
       color=material*(vec3(.42,.36,.33)+vec3(1.4,.82,.437)*sun);
       color+=vec3(.391,.266,.225)*sheen*crust*(1.-fan);
       haze=vec3(.746,.396,.21);depth*=.46;
    #endif
    gl_FragColor=vec4(mix(color,haze,1.-exp(-depth)),1.);
 `+finish

function polarCap(scene,u,thaw){
 const defines=thaw?{SPRING:1}:{}
 if(thaw)u.marks={value:thaw.map}
 const sky=new T.Mesh(new T.SphereGeometry(760,40,24),new T.ShaderMaterial({
    vertexShader:skyVertex,fragmentShader:winterSky,uniforms:u,defines,side:T.BackSide,depthWrite:false
 }))
 sky.renderOrder=-30
 const n=quality.mobile?151:229
 const geo=new T.PlaneGeometry(2,2,n,n).rotateX(-Math.PI/2)
 const pos=geo.attributes.position
 const project=x=>x*(43+84*x*x+301*x**8)
 for(let i=0;i<pos.count;i++){
    const x=project(pos.getX(i)),z=project(pos.getZ(i)),r=Math.hypot(x,z)
    const ridge=Math.cos(.226*z+.044*x+1.61*Math.sin(.087*x)+.57*Math.cos(.17*z+.056*x))
    const ripples=.092*Math.sin(1.54*z+.49*x+1.38*ridge)+.038*Math.cos(2.9*z+1.4*ridge)
    const cap=Math.pow(.5+.5*ridge,2.8)*3.63+.61*Math.sin(.45*z+.061*x+ridge)
    const banks=(6.4*Math.sin(.073*x+.85*Math.sin(.06*z))+5.2*Math.cos(.043*z))*.67
    const h=(thaw?.26:1)*ripples+cap*(thaw?.22:1)*T.MathUtils.smoothstep(r,2,22)+(banks+6.4)*T.MathUtils.smoothstep(r,25,115)
    pos.setXYZ(i,x,h,z)
 }
 geo.computeVertexNormals()
 const ground=new T.Mesh(geo,new T.ShaderMaterial({
    vertexShader:`varying vec3 point,n;
    void main(){point=position;n=normal;gl_Position=projectionMatrix*modelViewMatrix*vec4(point,1.);}`,
    fragmentShader:frostGround,uniforms:u,defines
 }))
 scene.add(sky,ground)
 return {draw(cam){sky.position.copy(cam.position)},dispose(){
    thaw?.map.dispose()
    for(const mesh of [sky,ground]){mesh.geometry.dispose();mesh.material.dispose()}
 }}
}

const screen=`varying vec2 at;void main(){at=uv;gl_Position=vec4(position.xy,.9999,1.);}`
// Venus Express cloud streets: separate lower convection, a stratified
// scattering layer above and streaks of virga fading beneath that layer.
const cloudPass=field+`
 uniform mat3 aim;
 uniform vec2 aperture;
 uniform float clock;
 varying vec2 at;
 float cloud(vec3 q){
    float deck=smoothstep(.35,1.7,abs(q.y))*(1.-smoothstep(3.5,5.4,abs(q.y)));
    float y=q.y;
    float curve=sin(.86*q.x+.38*q.y-.07*clock);
    q.z+=.43*curve;
    q*=mix(vec3(.691,.88,1.37),vec3(.411,1.27,.29),smoothstep(-.43,.43,q.y));
    float head=noise3(q+vec3(clock*.061,9.,0.));
    float eddy=noise3(q.zxy*2.31+head*1.62);
    float tufts=noise3(q.yzx*5.74+2.33*eddy);
    float bank=head*.58+.29*eddy+.13*tufts;
    float virga=smoothstep(.53,.81,noise3(vec3(4.61*q.x+.46*y,1.55*q.z,clock*.17)));
    float veil=virga*.83*smoothstep(.46,.79,bank)*exp(-1.37*abs(y+.34));
    return smoothstep(.416,.72,bank+.286*deck)*(.22+1.52*deck)+veil;
 }
 void main(){
    vec3 ray=aim*normalize(vec3((2.*at-1.)*aperture,-1.));
    vec3 sun=normalize(vec3(-.38,.42,-1.));
    float edge=max(.0,dot(ray,sun));
    vec3 horizon=mix(vec3(.214,.071,.016),vec3(.97,.675,.29),smoothstep(-.83,.81,ray.y));
    horizon+=vec3(1.72,1.36,.92)*pow(edge,21.);
    vec3 origin=vec3(clock*.19,.08+.46*sin(clock*.21),5.63-.087*clock);
    vec3 sum=vec3(0.);
    float transmission=1.,stepSize=.115,d=.11;
    for(int i=0;i<STEPS;i++){
       vec3 q=origin+ray*d;
       float mass=cloud(q);
       float alpha=1.-exp(-stepSize*(.009+mass*1.41));
       float blocker=cloud(q+sun*.541);
       float scatter=clamp(.483-.71*blocker+.27*mass+.141*q.y+.12*edge*edge,0.,1.);
       vec3 tint=mix(vec3(.103,.031,.009),vec3(1.14,.86,.456),scatter);
       tint+=vec3(1.042,.602,.16)*pow(edge,9.)*(1.-min(1.,blocker));
       sum+=transmission*alpha*tint;transmission*=1.-alpha;
       if(transmission<.017)break;
       d+=stepSize;stepSize*=GROW;
    }
    sum+=transmission*horizon;
    gl_FragColor=vec4(sqrt(max(sum,vec3(0.)))*.5,1.);
 }`

function cloudLayer(scene,u,renderer){
 const volume=new T.Scene(),screenGeo=new T.PlaneGeometry(2,2)
 const target=new T.WebGLRenderTarget(1,1,{depthBuffer:false})
 // Only ray integration runs at a reduced resolution. Droplets and the
 // observation controls keep the device's full drawing resolution.
 const aim=new T.Matrix3(),aperture=new T.Vector2(),res=new T.Vector2()
 const pass=new T.Mesh(screenGeo,new T.ShaderMaterial({
    vertexShader:screen,fragmentShader:cloudPass,
    defines:{STEPS:quality.mobile?17:28,GROW:quality.mobile?'1.265':'1.129'},
    uniforms:{...u,aim:{value:aim},aperture:{value:aperture}},depthWrite:false,depthTest:false
 }))
 const sky=new T.Mesh(screenGeo,new T.ShaderMaterial({
    vertexShader:screen,fragmentShader:`varying vec2 at;uniform sampler2D imageMap;
    void main(){vec3 rgb=texture2D(imageMap,at).rgb;gl_FragColor=vec4(rgb*rgb*4.,1.);`+finish,
    uniforms:{imageMap:{value:target.texture}},depthWrite:false,depthTest:false
 }))
 pass.frustumCulled=sky.frustumCulled=false;sky.renderOrder=-20
 volume.add(pass);scene.add(sky)
 return {draw(cam){
    renderer.getDrawingBufferSize(res)
    const ratio=Math.min(1,Math.sqrt((quality.mobile?157000:414000)/(res.x*res.y)))
    target.setSize(Math.max(1,Math.round(res.x*ratio)),Math.max(1,Math.round(res.y*ratio)))
    cam.updateMatrixWorld()
    aim.setFromMatrix4(cam.matrixWorld)
    aperture.set(cam.aspect,1).multiplyScalar(Math.tan(cam.fov*Math.PI/360))
    const previous=renderer.getRenderTarget()
    try{renderer.setRenderTarget(target);renderer.render(volume,cam)}
    finally{renderer.setRenderTarget(previous)}
 },dispose(){screenGeo.dispose();pass.material.dispose();sky.material.dispose();target.dispose()}}
}

export function remoteView(id,renderer){
 if(id==='wxSodium')return sodiumTail()
 const scene=new T.Scene(),thaw=id==='wxThaw'?springVents():null
 const mars=id==='wxDryIce'||!!thaw
 const u={clock:{value:0},field:{value:texture()}}
 const exhibit=mars?polarCap(scene,u,thaw):cloudLayer(scene,u,renderer)
 const particles=thaw?particleBank(scene,{VENT:1,THAW:1},4490,thaw.vents,.38):
    particleBank(scene,mars?{CUBES:1}:{DROPS:1},mars?13400:9600)
 particles.event.x=2.06
 let yaw=0,tilt=thaw?-.586:mars?-.107:-.239,fov=63
 const tiltMax=Math.PI*.499
 return {tick(cam,dt){
    const t=u.clock.value+=dt
    particles.time.value=t
    cam.up.set(0,1,0)
    cam.near=.055;cam.far=1100
    cam.fov=fov;cam.updateProjectionMatrix()
    if(thaw)cam.position.set(1.13*Math.sin(.073*t),9.26+.29*Math.cos(.14*t),10.39+.71*Math.cos(.13*t))
    else cam.position.set(.72*Math.sin(.116*t),mars?3.28+.11*Math.cos(.124*t):1.53,1.7*Math.cos(.23*t))
    cam.rotation.set(tilt,yaw,0,'YXZ')
    exhibit.draw(cam)
    return {scene,force:0,boost:0,wind:mars?.56:.41,surf:0,quiet:true}
 },look(dx,dy){yaw-=dx*.0043;tilt=T.MathUtils.clamp(tilt-dy*.0043,-tiltMax,tiltMax)},
 wheel(d){fov=T.MathUtils.clamp(fov+d*.034,28,87)},
 dispose(){u.field.value.dispose();particles.dispose();exhibit.dispose()}}
}
