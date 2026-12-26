import * as T from 'three'
import {lightAt,brakeAt} from './passage.js'
import {forwardSky} from './rift.js'

// The ship is rendered in a later pass, so it stays sharp against the sky.
// Half-angle aberration pulls the actual destination sky into the forward
// field. Limit optical beta even at the cinematic 1 c mark to retain detail.
const skyVertex=`
varying vec3 direction;
void main(){
  vec3 eye=vec3(position.x/projectionMatrix[0][0],position.y/projectionMatrix[1][1],-1.);
  direction=eye*mat3(viewMatrix);
  gl_Position=vec4(position.xy,.99,1.);
}`
const skyFragment=forwardSky+`
uniform samplerCube destination;
uniform float age,velocity,optics,opacity,impact,releaseWave,flow;
uniform vec3 starTint;
varying vec3 direction;
float gauss(float x){return exp(-x*x);}
vec3 sampleSky(vec2 slope){
   float s=dot(slope,slope);
   vec3 ray=vec3(2.*slope,s-1.)/(1.+s);
   return resolveExit(ray,textureCube(destination,ray,-.45).rgb);
}
void main(){
   vec3 sight=normalize(direction);
   vec2 h=sight.xy/max(.001,1.-sight.z);
   vec2 p=2.*h;
   float r=length(p),pixel=max(fwidth(r),.00025);
   vec2 az=p/max(.0002,r);
   float drive=velocity*velocity;
   float intake=1.-smoothstep(.18,.98,velocity);
   float beta=.974*optics;
   float focus=sqrt((1.+beta)/(1.-beta));
   // Two short fronts, expanding away from the flight axis on ignition
   // and receding into it on braking. Both refract the stars underneath.
   float burst=age-${lightAt.toFixed(2)};
   float stop=age-${brakeAt.toFixed(2)};
   float outward=r-(.04+1.83*max(0.,burst));
   float inward=r-(1.85-1.61*stop);
   float front=gauss(outward/(.038+pixel))*smoothstep(-.05,.16,burst)*(1.-smoothstep(.79,1.25,burst));
   float wake=gauss(inward/(.063+pixel))*(1.-smoothstep(.93,1.17,stop));
   float crossing=front+.62*wake;
   float wave=1.+.085*front-.12*wake;
   vec2 source=h*focus*wave;
   vec3 sky=sampleSky(source);
   // A short spectral fringe on the brightest moving contours.
   float spread=.004*optics*optics+.023*crossing;
   sky.r=sampleSky(source*(1.+spread)).r;
   sky.b=sampleSky(source*(1.-spread)).b;
   vec3 ice=vec3(.22,.63,1.);
   vec3 pearl=mix(starTint,vec3(.61,.865,1.),.55+.39*drive);
   vec3 shift=mix(vec3(.64,.74,1.29),vec3(.44,.86,1.46),smoothstep(.2,.92,velocity));
   float beam=exp(-r*focus*.94);
   sky*=mix(vec3(1.),shift,velocity)*mix(1.,.085+2.93*beam,velocity);
   // Stretched, anisotropic interstellar dust. Its angular structure is
   // continuous across the pole and parallax follows integrated path length.
   float depth=log(.048+r);
   float lane=noise3(vec3(az*3.6,depth*.93-flow*.47));
   float dust=noise3(vec3(az*12.5+lane,depth*1.35-flow*1.66));
   float hair=noise3(vec3(az*63.+lane*2.,depth*.99-flow*2.2));
   float ridges=pow(max(.0,.54*lane+.33*dust+.31*hair),4.);
   // Never present an uncompressed destination at the handoff. Let the
   // last helix stretch into the same moving dust as the cruise ribbons.
   float reveal=smoothstep(.0,1.82,stop);
   float funnel=intake*(1.-reveal);
   vec3 channel=mix(vec3(.003,.009,.034),vec3(.016,.076,.19),lane*dust);
   sky=mix(channel*(.32+funnel),sky,reveal);
   float fan=smoothstep(.008,.08,r)*exp(-1.47*r)*(velocity+funnel*.82);
   vec3 mist=mix(vec3(.049,.101,.38),vec3(.039,.43,.89),dust);
   vec3 light=mist*fan*(.043+.83*ridges+.11*hair*hair);
   float shafts=gauss((dust+.38*hair-.91)*14.)+pow(hair,6.);
   light+=ice*funnel*(.22*shafts+.36*ridges)*exp(-1.85*r);
   // The narrow, backlit rim traces the compressed forward hemisphere.
   float cone=2./focus;
   float limb=(r-cone)/max(pixel,.018+.048*cone);
   light+=ice*drive*(.012*gauss(limb*.16)+.055*gauss(limb))*(.47+lane);
   float hot=.74*funnel+velocity*(.38+.59*drive)+1.14*impact+.74*releaseWave;
   float core=.008+.011*funnel+.012*drive+.039*impact+.021*releaseWave;
   light+=pearl*hot*(.13*exp(-7.9*r)+.98*exp(-r*1.57/core)+1.81*gauss(r/core));
   light+=ice*velocity*(.083+.38*impact)*exp(-23.*r);
   // A restrained anamorphic flare and an expanding refractive wake.
   float flare=gauss(p.y/(.0018+pixel+.006*impact))*exp(-abs(p.x)*4.4);
   float halo=gauss(p.y/.021)*exp(-abs(p.x)*3.4);
   light+=pearl*hot*(flare*.47+halo*.085)*(.49+impact+.38*drive);
   light+=pearl*crossing*(.26+.21*dust)+ice*.18*impact*exp(-.88*r);
   gl_FragColor=vec4(sky+light,opacity);
   #include <tonemapping_fragment>
   #include <colorspace_fragment>
}`

// Perspective ribbons instead of screen-space lines. Give every star an
// independent depth, shutter length, colour and luminous head. Recycle each
// only after its head has left the near plane.
const streakVertex=`
attribute vec4 track;
uniform float velocity,flow,opacity,impact,releaseWave;
uniform vec2 pixels;
varying vec2 local;
varying vec3 radiance;
void main(){
   float seed=track.w;
   float depth=1.-fract(track.z+flow*(.39+.87*seed));
   float z=.024+depth;
   float bright=pow(seed,9.);
   float shutter=(.004+.17*velocity*velocity+.126*impact+.05*releaseWave)*(.34+.81*seed);
   vec2 drift=track.xy*(1.-.43*velocity);
   vec3 offset=mat3(viewMatrix)*vec3(drift,0.);
   vec3 axis=mat3(viewMatrix)*vec3(0.,0.,-1.);
   vec2 proj=vec2(projectionMatrix[0][0],projectionMatrix[1][1]);
   vec3 a=offset+axis*z,b=offset+axis*(z+shutter);
   vec2 head=proj*a.xy/max(.002,-a.z),tail=proj*b.xy/max(.002,-b.z);
   vec2 delta=(head-tail)*pixels;
   vec2 unit=delta/max(.0001,length(delta));
   float width=(.79+1.72*bright+.38*impact)*clamp(pixels.y/920.,.93,1.65);
   float k=position.y;
   vec2 screen=mix(head,tail,k)+(unit*mix(width*1.45,-.67,k)+vec2(-unit.y,unit.x)*position.x*width*(1.-.68*k))*2./pixels;
   gl_Position=vec4(screen,.91,1.);
   local=position.xy;
   float life=smoothstep(.0,.14,depth)*(1.-smoothstep(.7,1.,depth))*smoothstep(.001,.075,-a.z);
   float glow=life*opacity*(.065+.74*velocity+.39*impact+.22*releaseWave);
   float tone=fract(track.z*143.35);
   vec3 color=mix(vec3(.17,.52,1.),vec3(.76,.95,1.),tone);
   if(tone>.92)color=vec3(1.,.63,.30);
   radiance=color*glow*(.26+.25*seed+.97*bright);
}`
const streakFragment=`
varying vec2 local;
varying vec3 radiance;
void main(){
   float x=local.x,y=local.y;
   float profile=exp(-x*x*13.)+.24*exp(-x*x*2.8);
   float head=exp(-y*y*167.);
   float trail=pow(max(0.,1.-y),1.46);
   gl_FragColor=vec4(radiance*profile*(.81*trail+.7*head),1.);
}`

export function speedSky(scene,field,noise,detail){
   const layer=new T.Group()
   layer.name='Rift / light speed'
   layer.visible=false;layer.renderOrder=12
   scene.add(layer)
   const uniforms={
      ...detail,destination:{value:null},field:{value:noise},pixels:{value:new T.Vector2()},
      age:{value:0},velocity:{value:0},optics:{value:0},impact:{value:0},releaseWave:{value:0},
      opacity:{value:0},flow:{value:0},starTint:{value:new T.Color()}
   }
   function draw(geometry,vertexShader,fragmentShader,order,additive=false){
      const m=new T.ShaderMaterial({uniforms,vertexShader,fragmentShader,transparent:true,
         depthWrite:false,depthTest:false,side:additive?T.DoubleSide:T.FrontSide,
         blending:additive?T.AdditiveBlending:T.NormalBlending})
      m.forceSinglePass=true
      const mesh=new T.Mesh(geometry,m)
      mesh.frustumCulled=false;mesh.renderOrder=order
      layer.add(mesh)
   }
   draw(new T.PlaneGeometry(2,2),skyVertex,field+skyFragment,12)
   const g=new T.InstancedBufferGeometry()
   g.setAttribute('position',new T.Float32BufferAttribute([-1,0,0,1,0,0,-1,1,0,1,1,0],3))
   g.setIndex([0,1,2,2,1,3])
   let seed=13767
   const random=()=>((seed=Math.imul(seed,1664525)+1013904223|0)>>>0)/4294967296
   const tracks=[]
   for(let i=0;i<2480;i++){
      const azimuth=random()*2*Math.PI
      const r=.013+1.23*random()**1.25
      tracks.push(Math.cos(azimuth)*r,Math.sin(azimuth)*r,random(),random())
   }
   g.setAttribute('track',new T.InstancedBufferAttribute(new Float32Array(tracks),4))
   g.instanceCount=tracks.length/4
   draw(g,streakVertex,streakFragment,13,true)
   return (leg,target,cold,renderer)=>{
      layer.visible=!!leg&&leg.fade>0
      if(!layer.visible)return
      renderer.getDrawingBufferSize(uniforms.pixels.value)
      uniforms.destination.value=target
      uniforms.starTint.value.set(cold?0xbfeaff:0xffba72)
      uniforms.age.value=leg.t
      uniforms.velocity.value=leg.speed
      uniforms.optics.value=leg.optics
      uniforms.flow.value=.093*leg.t+.78*leg.distance
      uniforms.opacity.value=leg.fade
      uniforms.impact.value=leg.surge
      uniforms.releaseWave.value=leg.brake
   }
}
