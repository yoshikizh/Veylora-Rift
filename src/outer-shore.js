import * as T from 'three'
import {seeded} from './dynamics.js'
import {lattice,scatter} from './landforms.js'
import {breeze} from './strand.js'
import {quality} from './quality.js'
import {seaLevel} from './island.js'
const {cos,sin,abs,PI,hypot}=Math,{smoothstep:s}=T.MathUtils,tau=2*PI

// Sample breaking crests at the time each droplet left the water. Launching
// from the previous crest, not the current one, keeps the spray downwind.
function spindrift(scene,coast,u,rnd){
 const n=quality.modest?720:quality.mobile?1590:3750
 const positions=[],seeds=[]
 const bands=coast.bands.map(([x,z,k,amp,hz])=>
    amp+'*sin('+k+'*dot(q,vec2('+x+','+z+'))-born*'+hz+')').join('+')
 for(let i=0;i<n;){
    const impact=i%5===0
    let x,z
    if(impact){
       // Concentrate some of the existing particles around the two pillars.
       const [a,b,radius]=coast.abutments[i%2],angle=rnd()*tau
       x=a+cos(angle)*(radius+.18+.78*rnd())
       z=b+sin(angle)*(radius*1.27+.24+.88*rnd())
    }else{
       x=92*rnd()-46;z=-22-rnd()*42
    }
    const r=coast.shore(x,z)
    if(!impact&&(r<56||r>78))continue
    positions.push(x,r,z)
    seeds.push(rnd(),rnd(),rnd(),rnd()+Number(impact));i++
 }
 const g=new T.BufferGeometry()
 g.setAttribute('position',new T.Float32BufferAttribute(positions,3))
 g.setAttribute('traits',new T.Float32BufferAttribute(seeds,4))
 const mat=new T.ShaderMaterial({
   transparent:true,depthWrite:false,uniforms:{t:u.seconds,sun:u.sun},
   vertexShader:coast.shader+`
     attribute vec4 traits;
     uniform float t;
     varying vec2 opacity;
     void main(){
       vec2 q=position.xz;
       float r=position.y;
       float impact=step(1.,traits.w);
       float seed=fract(traits.w);
       float age=fract(t*(1.06+.38*seed)+traits.x)*.678;
       float born=t-age;
       float crest;
       float base=swash(q,born,r,crest);
       float wind=(.145*smoothstep(59.,77.,r)+.855*smoothstep(73.,119.,r))*(.54+.46*smoothstep(63.,83.,length(q)));
       float swell=${bands};
       base=mix(base,${seaLevel},smoothstep(61.,84.,r))+wind*swell;
       float burst=mix(smoothstep(.57,.965,crest),smoothstep(.13,1.06,swell),impact);
       float bank=max(impact,1.-smoothstep(1.3,8.7,abs(r-69.+sin(q.x*.39))));
       float spray=step(.63,traits.y);
       float speed=1.02+1.78*traits.z+bank*.87+impact*1.38;
       float height=age*(speed-4.9*age);
       q+=age*vec2(1.2+2.21*traits.y,.73+1.31*traits.z);
       vec4 eye=viewMatrix*vec4(q.x,base+height,q.y,1.);
       gl_Position=projectionMatrix*eye;
       if(height<0.||burst==0.)gl_Position=vec4(2.,2.,2.,1.);
       float size=mix(.025+.04*traits.z,.31+age*1.26,spray);
       gl_PointSize=clamp(size*644./max(1.,-eye.z),1.,77.);
       opacity=vec2(burst*(.32+.68*bank)*mix(.82,.219,spray)*smoothstep(.0,.092,height)
          *(1.-smoothstep(36.,85.,-eye.z)),seed);
     }`,
   fragmentShader:`
     uniform vec3 sun;
     varying vec2 opacity;
     void main(){
       vec2 p=gl_PointCoord*2.-1.;
       float a=max(.0,1.-dot(p,p));
       vec3 mist=mix(vec3(1.1,.81,.56),vec3(.87,1.16,1.31),smoothstep(.11,.42,sun.y));
       gl_FragColor=vec4(mist*(.82+opacity.y*.46),opacity.x*a*a);
       #include <tonemapping_fragment>
       #include <colorspace_fragment>
     }`
 })
 const cloud=new T.Points(g,mat)
 cloud.name='Spindrift / sandbar';cloud.frustumCulled=false;cloud.renderOrder=4
 scene.add(cloud)
}

// Seam lines of bleached wood and tangles of copper weed above the high-water mark.
function wrack(scene,coast,rnd){
 const wood=[],flotsam=[]
 for(let j=0;j<330;j++){
    const x=74*rnd()-37,z=-17-29*rnd()
    const r=coast.shore(x,z)
    if(r<46||r>53||abs(x+5.3)<1.37)continue
    const angle=rnd()-.56
    if(rnd()<.41){
       const size=.34+.97*rnd(),h=.026+rnd()*.052
       wood.push([x,coast.floor(x,z)+h*.32,z,size,h,h,0,angle,.01,new T.Color(0x875536).multiplyScalar(.81+.62*rnd())])
    }
    for(let i=0;i<14;i++){
       const a=x+1.91*rnd()-.96,b=z+.63*rnd()-.33
       flotsam.push([a,coast.floor(a,b)+.007,b,.074+.22*rnd(),.031+.031*rnd(),.017+.022*rnd(),
          .31*rnd()-.13,angle+2.3*rnd(),.097,new T.Color(0x5c3513).lerp(new T.Color(0xbe6c23),rnd())])
    }
 }
 const bark=lattice(11,17,(u,v)=>{
    const a=tau*u,r=(1-v*.74)*(.89+.28*sin(47*u)+.12*cos(24*v))
    const shade=.54+.29*cos(19*u)+.12*sin(31*u+4*v)+.16*rnd()
    return [v-.5,r*sin(a)+.72*v*v,r*cos(a)+.6*sin(v*5),new T.Color().setScalar(shade)]
 })
 const leaf=lattice(4,7,(u,v)=>[v-.5,.46*sin(v*3.14)+.21*cos(11*v),2*(u-.5)*sin(v*3.14)+.47*sin(5*v),new T.Color().setScalar(.42+.68*v)],false,false)
 const mat=new T.MeshStandardMaterial({side:T.DoubleSide,vertexColors:true,roughness:.93})
 scatter(scene,bark,mat,wood,'Driftwood / branches',false)
 scatter(scene,leaf,mat,flotsam,'Driftwood / copper weed',false)
}

// Tide-pool colonies sway in the current. Fronds grow out of the actual
// seabed and fold away from a passing boot.
function gardens(scene,w,u,rnd,visitor){
 const {coast,azure}=w,items=[]
 const columns=azure?9:5,rows=azure?11:6
 const g=lattice(columns,rows,(a,v)=>{
    const tip=azure?s(.59,.91,v):v
    const c=new T.Color(azure?0x151440:0x24391a).lerp(new T.Color(azure?0x55ebdd:0x9f6a28),tip)
    if(azure){
       const r=.16+.59*Math.pow(sin(v*PI),.59)+.28*cos(a*5*tau)*s(.37,.96,v)
       return [r*cos(a*tau),v+.11*tip*sin(5*a*tau),r*sin(a*tau),c]
    }
    return [(a-.5)*sin(v*PI),v,.26*sin(4.2*v)+.43*(a-.5)**2,c]
 },true,azure)
 for(let i=0;i<(quality.mobile?92:183);i++){
    const x=-35+70*rnd(),z=-22-37*rnd(),h=coast.floor(x,z)
    if(h>-.412||h<-.994||hypot(x,z)>66)continue
    for(let j=0;j<(azure?5:9);j++){
       const a=x+rnd()-.5,b=z+rnd()-.5,y=coast.floor(a,b)
       const width=(azure?.033:.071)+.095*rnd()
       const c=azure?new T.Color(0x7869ff).lerp(new T.Color(0x66ffcc),rnd()):new T.Color(0x6d9748).lerp(new T.Color(0xff994d),rnd())
       if(y<-.39)items.push([a,y-.019,b,width,(.13+.31*rnd())*(azure?.66:1),width,.23*rnd(),tau*rnd(),.043,c])
    }
 }
 const mat=new T.MeshStandardMaterial({side:T.DoubleSide,vertexColors:true,roughness:.42})
 mat.customProgramCacheKey=()=>azure?'cove-anemones':'reef-kelp'
 mat.onBeforeCompile=shader=>{
    shader.uniforms.tideClock=u.seconds;shader.uniforms.visitor=visitor
    shader.vertexShader='uniform float tideClock;uniform vec3 visitor;varying float response;\n'+shader.vertexShader.replace('#include <project_vertex>',`
       vec4 mvPosition=instanceMatrix*vec4(transformed,1.);
       vec2 off=mvPosition.xz-visitor.xz;
       float push=(1.-smoothstep(.14,1.46,length(off)))*(1.-smoothstep(.62,1.94,visitor.y));
       float phase=dot(mvPosition.xz,vec2(1.38,.47))+tideClock*1.66;
       float v=position.y;
       mvPosition.xz+=(vec2(.034*sin(phase),.051*cos(phase))+.163*push*off/max(.12,length(off)))*v*v;
       response=smoothstep(.29,.81,v)*(.27+.17*cos(phase)+1.33*push);
       mvPosition=modelViewMatrix*mvPosition;
       gl_Position=projectionMatrix*mvPosition;
    `)
    if(azure)shader.fragmentShader='varying float response;\n'+shader.fragmentShader.replace('#include <emissivemap_fragment>',`
       #include <emissivemap_fragment>
       totalEmissiveRadiance+=response*vec3(.033,.74,1.06)*vColor.rgb;
    `)
 }
 scatter(scene,g,mat,items,'Reef life / '+(azure?'tide bells':'swaying kelp'),false)
}

export function outerShore(scene,u,w){
 const rnd=seeded(w.azure?9281:6912)
 const visitor={value:new T.Vector3()}
 if(w.coast.breaking){
    breeze(scene,u.seconds,true)
    wrack(scene,w.coast,rnd)
    spindrift(scene,w.coast,u,rnd)
 }
 gardens(scene,w,u,rnd,visitor)
 return (clock,dt,focus)=>visitor.value.copy(focus)
}
