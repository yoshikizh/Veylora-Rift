import * as T from 'three'
import {quality} from './quality.js'
import {seeded} from './dynamics.js'
const {clamp,smoothstep:s}=T.MathUtils
// Each instance is one particle. Birth phase, launch angle, speed, area and turbulence
// are sampled independently. Positions are evaluated from the simulation clock on the GPU.
function seeds(count,seed){
 count=Math.ceil(count*quality.particles)
 const g=new T.InstancedBufferGeometry(),rng=seeded(seed)
 g.setAttribute('position',new T.Float32BufferAttribute([-1,-1,0,1,-1,0,1,1,0,-1,1,0],3))
 g.setIndex([0,1,2,0,2,3]);g.instanceCount=count
 for(const name of ['launch','traits']){
   const a=Float32Array.from({length:count*4},rng)
   g.setAttribute(name,new T.InstancedBufferAttribute(a,4))
 }
 return g
}
const vert=`
attribute vec4 launch,traits;
uniform float time,cycles,power,diam,reach,ceiling;
varying vec2 corner;
varying vec4 dye;
varying float spark;
void main(){
 float theta=6.2831853*launch.x;
 float jet=min(1.35,power);
 float speed=.86+.72*launch.y;
 float t=fract(launch.w+cycles*speed);
 float phase=floor(launch.w+cycles*speed);
 spark=step(.78,traits.z);
 float halo=1.-step(.31,traits.z);
 float swirl=t*(.57+1.83*traits.y)+.47*sin(time*11.+theta+4.*t);
 float angle=theta+swirl+phase*1.46;
 float span=reach*(.28+.72*jet)*(.68+.39*launch.z);
 #ifdef IGNITION
   span*=.24+.18*traits.y;
   halo=0.;spark=0.;
 #endif
 float travel=t*span;
 float radius=diam*(.16+1.03*sqrt(traits.x))*(.81-.21*sin(3.14159*t));
 radius+=diam*t*(t*(1.08+traits.y*1.51)+.85*halo+.78*spark);
 #ifdef IGNITION
   radius*=.72;
 #endif
 vec2 flow=vec2(cos(angle),sin(angle));
 vec2 trail=flow*radius+vec2(sin(time*14.-t*11.),cos(time*17.-t*16.))*(.11+t*.39)*diam*t;
 vec4 p=modelViewMatrix*vec4(trail,travel,1.);
 vec3 tangent=normalize(mat3(modelViewMatrix)*normalize(vec3(flow*.29*t,1.)));
 float projected=length(tangent.xy);
 vec2 f=projected>.002?tangent.xy/projected:vec2(0.,1.);
 vec2 right=vec2(f.y,-f.x);
 float scale=length(modelViewMatrix[0].xyz);
 float width=diam*(.132+.21*traits.w+.72*halo)*(1.-.42*t);
 width=mix(width,diam*(.037+.058*traits.w),spark);
 float stretch=width+projected*(.034+.047*spark+.027*halo)*span*(.39+.67*traits.y);
 #ifdef IGNITION
   width=diam*(.38+.84*traits.y)*(1.-.64*t);
   stretch=width+span*.146*projected;
 #endif
 p.xy+=(right*position.x*width+f*position.y*stretch)*scale;
 gl_Position=projectionMatrix*p;
 corner=position.xy;
 float alpha=(.37+.49*traits.w)*mix(.83,.071,halo);
 alpha=mix(alpha,.74+.25*traits.w,spark);
 alpha*=smoothstep(.0,.064,t)*(1.-smoothstep(.33,1.,t))*min(1.,power*1.62);
 alpha*=1.-smoothstep(ceiling-.18,ceiling+.04,travel);
 alpha*=.72+.28*sin(2.5*phase+launch.x*84.+time*14.);
 vec3 deep=mix(vec3(.015,.294,.96),vec3(.075,.54,1.),traits.y);
 vec3 cyan=mix(vec3(.12,.88,1.),vec3(.59,.97,1.),traits.w);
 vec3 c=mix(cyan,deep,smoothstep(.04,.57,t+.25*traits.x));
 c=mix(c,vec3(.21,.28,1.),smoothstep(.45,.96,t));
 c=mix(c,vec3(.57,.93,1.),spark*(.72+.28*traits.w));
 c=mix(c,vec3(.81,.98,1.),(1.-smoothstep(.03,.68,t+.31*traits.x))*.68);
 c=mix(c,vec3(.023,.33,1.),.58*halo);
 c=mix(c,vec3(1.,.68,.27),spark*step(.83,traits.x)*smoothstep(.15,.62,t));
 #ifdef IGNITION
   alpha*=.41*(.44+.56*projected);
   c=mix(vec3(.29,.81,1.),vec3(.023,.29,1.),t);
 #endif
 dye=vec4(c,alpha);
}`
const frag=`
varying vec2 corner;
varying vec4 dye;
varying float spark;
void main(){
 float r=dot(corner,corner);
 if(r>=1.) discard;
 float brightness=pow(1.-r,mix(2.3,.87,spark));
 gl_FragColor=vec4(dye.rgb,brightness*dye.a);
}`
// The emitter's local Z is the direction of exhaust, with a separate ground clip for each nozzle.
export function jetStream(parent,point,axis,diam,reach,count,seed){
 const uniforms={time:{value:0},cycles:{value:0},power:{value:0},diam:{value:diam},reach:{value:reach},ceiling:{value:100}}
 const stream=new T.Mesh(seeds(count,seed),new T.ShaderMaterial({uniforms,vertexShader:vert,fragmentShader:frag,transparent:true,depthWrite:false,toneMapped:false}))
 stream.name='Exhaust • '+seed;stream.visible=false;stream.frustumCulled=false;stream.renderOrder=3
 stream.position.set(...point);stream.quaternion.setFromUnitVectors(new T.Vector3(0,0,1),new T.Vector3(...axis).normalize())
 // A short additive pass lights the individual hot particles near the bell.
 // Long blue trails use normal alpha so the overlapping tips stay translucent.
 const core=new T.Mesh(seeds(Math.floor(count*.179),seed+6921),new T.ShaderMaterial({
    uniforms,vertexShader:vert,fragmentShader:frag,defines:{IGNITION:1},
    transparent:true,depthWrite:false,blending:T.AdditiveBlending,toneMapped:false
 }))
 core.name='Ionization • '+seed;core.frustumCulled=false;core.renderOrder=4
 stream.add(core);parent.add(stream)
 let last=0
 return (time,power,ceiling=100)=>{
    // Integrate over the latest tick so a throttle change cannot rewind live particles.
    uniforms.cycles.value+=clamp(time-last,0,.083)*(2.27+1.47*power)
    last=time
    stream.visible=power>.007
    uniforms.time.value=time
    uniforms.power.value=clamp(power,0,1.45)
    uniforms.ceiling.value=ceiling
 }
}
export function drives(ship){
 const streams=[]
 for(const [x,y,z,k,id,i] of [[-2.53,-.046,-5.78,1,'L',61],[2.53,-.046,-5.78,1,'R',62],[0,-.086,-5.65,.68,'centre',63]]){
   const node=ship.getObjectByName('KITE_Drive_'+id)||ship
   streams.push(jetStream(node,[x,y,z],[0,0,-1],.56*k,7.85*k,1380,i))
 }
 return (time,power)=>{for(const stream of streams)stream(time,power)}
}
export const liftSockets=[[-2.55,-1.13],[2.55,-1.13],[-2.53,3.75],[2.53,3.75]]
// Persistent regolith, sand or snow lifted from the four separate impact points.
// Dust takes longer to settle in low gravity. Flight transitions explicitly reset it.
export function downwash(scene,w){
 const uniforms={time:{value:0},strength:{value:0},gravity:{value:w.gravity},point:{value:new T.Vector2()},base:{value:new T.Color(w.satellite?w.soil[1]:[0xc1af77,0xe79b63,0xcce9ff][w.type]).convertLinearToSRGB()}}
 const veil=new T.Mesh(seeds(1700,478+w.type),new T.ShaderMaterial({
   uniforms,transparent:true,depthWrite:false,vertexShader:`
     attribute vec4 launch,traits;
     uniform float time,strength,gravity;
     uniform vec2 point;
     uniform vec3 base;
     varying vec4 colorV;
     varying vec2 st;
     void main(){
        float t=fract(time*(.67+.68*launch.z)*(.56+.44*gravity)+launch.w);
        float a=launch.x*6.2831853+t*.47;
        float puff=step(.77,traits.y);
        float r=.12+(1.-pow(1.-t,1.47))*(3.3+7.9*launch.y);
        float lift=(.36+1.21*traits.x)*sin(3.14159*t)/sqrt(.63+.39*gravity);
        vec2 delta=vec2(cos(a),sin(a))*r;
        vec2 site=vec2(traits.z<.5?-2.54:2.54,traits.w<.5?-1.13:3.75);
        vec2 pos=point+site+delta+vec2(1.1,-.23)*t*t;
        float y=.034+lift*(.095+.83*t+.23*puff);
        vec4 q=modelViewMatrix*vec4(pos.x,y,pos.y,1.);
        float size=mix( .011+.026*traits.w,(.37+t*1.28)*(.44+traits.w*.68),puff);
        q.xy+=position.xy*size*vec2(1.31,.89);
        gl_Position=projectionMatrix*q;
        st=position.xy;
        colorV=vec4(base*(.61+.58*traits.w),strength*mix(.89,.37,puff)*smoothstep(.0,.087,t)*(1.-smoothstep(.18,.98,t)));
     }`,
   fragmentShader:`varying vec4 colorV;varying vec2 st;
     void main(){float a=max(0.,1.-dot(st,st));gl_FragColor=vec4(colorV.rgb,a*a*colorV.a);}`
 }))
 veil.name='Ground spray';veil.frustumCulled=false;veil.renderOrder=5
 scene.add(veil)
 let intensity=0
 return (clock,dt,ship,thrust)=>{
   if(ship.y>19)intensity=0
   intensity=T.MathUtils.damp(intensity,thrust,thrust>intensity?8.2:1.6+1.18*w.gravity,dt)
   if(thrust>.02)uniforms.point.value.set(ship.x,ship.z)
   uniforms.time.value=clock;uniforms.strength.value=intensity
   veil.visible=intensity>.004
 }
}
