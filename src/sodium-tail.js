import * as T from 'three'
import {seeded} from './dynamics.js'
import {surfaceImage} from './solar-bodies.js'
import {quality} from './quality.js'

// https://science.nasa.gov/photojournal/first-simultaneous-measurements-of-sodium-and-calcium-in-mercurys-exosphere/
// https://science.nasa.gov/photojournal/mercurys-sodium-tail/
// https://science.nasa.gov/image-article/apod-2020-july-8-mercurys-sodium-tail/
// Compressed, brightened sodium line emission. The texture is the same
// surface chart used in orbit. Its lifetime belongs to the planetary atlas.
export function sodiumTail(){
 const scene=new T.Scene(),sun=new T.DirectionalLight(0xffeddb,3.27)
 const away=new T.Vector3(1,-.093,-.267).normalize()
 sun.position.copy(away).multiplyScalar(-12)
 const planet=new T.Mesh(new T.SphereGeometry(1,96,64),new T.MeshStandardMaterial({
    map:surfaceImage('mercury'),roughness:.92
 }))
 scene.add(planet,sun,new T.HemisphereLight(0xcacfea,0x414363,.188))
 const rnd=seeded(5890),clock={value:0},pixels={value:500}
 const cloud=new T.BufferGeometry(),N=Math.round(31800*quality.particles)
 const seeds=new Float32Array(3*N),speeds=new Float32Array(N)
 for(let i=0;i<N;i++){
    seeds[i*3]=rnd();seeds[i*3+1]=rnd();seeds[i*3+2]=rnd()
    speeds[i]=.66+rnd()*.63
 }
 cloud.setAttribute('position',new T.BufferAttribute(seeds,3))
 cloud.setAttribute('rate',new T.BufferAttribute(speeds,1))
 const veil=new T.Points(cloud,new T.ShaderMaterial({
   uniforms:{clock,pixels},blending:T.AdditiveBlending,transparent:true,depthWrite:false,
   vertexShader:`
   attribute float rate;
   uniform float clock,pixels;
   varying float opacity;
   void main(){
      float age=fract(position.x+.022*rate*clock);
      float phase=position.y*6.283185;
      float height=position.z*position.z;
      float side=sin(phase);
      // Atoms escaping the illuminated limb accelerate away from the Sun.
      float x=-.84+1.41*age+16.7*age*age;
      float wing=sqrt(max(.0,1.-min(0.,x)*min(0.,x)))+.018+.43*height;
      float waist=mix(wing,.38+1.9*height+.063*x,smoothstep(.0,4.,x));
      vec3 p=vec3(x,side*waist,cos(phase)*waist);
      float emission=(.49+.51*side*side)*exp(-.179*max(0.,x));
      float umbra=smoothstep(.77,1.09,waist+.053*x);
      opacity=emission*mix(1.,umbra,smoothstep(.4,1.6,x))*.028*rate;
      opacity*=smoothstep(0.,.13,age)*(1.-smoothstep(.8,1.,age));
      vec4 eye=modelViewMatrix*vec4(p,1.);
      gl_Position=projectionMatrix*eye;
      gl_PointSize=clamp((.289+height*.61+.066*x)*pixels/max(.2,-eye.z),1.,136.);
   }`,
   fragmentShader:`
   varying float opacity;
   void main(){
      vec2 p=2.*gl_PointCoord-1.;
      float fade=max(0.,1.-dot(p,p));
      gl_FragColor=vec4(1.,.627,.107,opacity*fade*fade*fade);
      #include <tonemapping_fragment>
      #include <colorspace_fragment>
   }`
 }))
 veil.quaternion.setFromUnitVectors(new T.Vector3(1,0,0),away)
 const viewport=new T.Vector4()
 veil.onBeforeRender=(r,s,c)=>{
    r.getCurrentViewport(viewport)
    pixels.value=viewport.w*.5*c.projectionMatrix.elements[5]
 }
 veil.frustumCulled=false
 const bg=new T.BufferGeometry(),stars=new Float32Array(8200*3)
 const v=new T.Vector3()
 for(let i=0;i<stars.length;i+=3)v.setFromSphericalCoords(367,Math.acos(2*rnd()-1),rnd()*Math.PI*2).toArray(stars,i)
 bg.setAttribute('position',new T.BufferAttribute(stars,3))
 const sky=new T.Points(bg,new T.PointsMaterial({color:0x8eacd1,size:1.21,sizeAttenuation:false,transparent:true,opacity:.46,depthWrite:false}))
 sky.renderOrder=-1;scene.background=new T.Color(0x01030b)
 scene.add(veil,sky)
 let yaw=0,tilt=.137,fov=42
 const focus=new T.Vector3()
 return {
   tick(cam,dt){
      clock.value+=dt
      const narrow=T.MathUtils.smoothstep(cam.aspect,.41,1.26)
      focus.copy(away).multiplyScalar(.46+1.53*narrow)
      cam.position.setFromSphericalCoords(9.1,Math.PI*.5-tilt,yaw).add(focus)
      cam.up.set(0,1,0);cam.lookAt(focus)
      cam.near=.13;cam.far=540;cam.fov=fov+18*(1-narrow);cam.updateProjectionMatrix()
      return {scene,force:0,boost:0,wind:0,surf:0,quiet:true}
   },
   look(x,y){yaw-=.0041*x;tilt=T.MathUtils.clamp(tilt+.0041*y,-1.53,1.53)},
   wheel(delta){fov=T.MathUtils.clamp(fov+.029*delta,18,74)},
   dispose(){for(const m of [planet,sky,veil]){m.geometry.dispose();m.material.dispose()}}
 }
}
