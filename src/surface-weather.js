import * as T from 'three'
import {seeded} from './dynamics.js'
import {quality} from './quality.js'
import {sampleHeight} from './survey.js'
import {tigerLine} from './moon-sites.js'

// One live effect per site. Particle seeds stay on the GPU. Ordinary precipitation
// wraps in world space around the camera, vent sources stay fixed on the terrain.
const localVertex=`
attribute vec3 seed;
attribute vec3 source;
uniform vec3 vents[3];
uniform float tm,gravity,scalePx;
uniform vec4 event;
varying vec4 tint;
varying vec2 axis;
varying float thin;
void main(){
 vec3 a=position,b=seed;
 float turn=6.2831853*a.x;
 vec2 radial=vec2(sin(turn),cos(turn));
 float t=tm;
 vec3 p=vec3(0.),velocity=vec3(0.,-1.,0.);
 float size=.08,alpha=.6;
 vec3 rgb=vec3(.86,.91,1.);
 thin=1.;
 #if defined(DEVIL)
    float h=fract(a.y+t*(.088+.039*b.z));
    float z=4.*h*(1.-h);
    float twist=turn+t*(2.8-1.73*h)+4.*h;
    float flute=sin(3.*turn+7.*h+t*.54);
    vec3 root=vents[int(floor(2.99*b.x))];
    float spread=.23+1.8*h+1.35*h*h+.63*exp(-25.*h);
    vec2 orbit=vec2(cos(twist),sin(twist))*spread*(.51+.7*b.y+.14*flute);
    vec2 bend=vec2(3.9*h*h+.35*sin(8.*h+t),h*sin(11.*h+.7*t));
    p=root+vec3(orbit.x+bend.x,20.*h*(1.+.28*a.z),orbit.y+bend.y);
    rgb=mix(vec3(.295,.13,.052),vec3(1.13,.727,.406),.36*b.y+.55*max(0.,cos(twist)));
    size=(.79+2.66*a.z)*(.61+1.15*h);
    alpha=(.049+.096*b.z)*(.3+.7*z)*(1.-smoothstep(.6,1.,h));
    if(b.z<.085){size*=.061;alpha*=4.;}
 #elif defined(VENT)
    float h=fract(a.y+t*(.066+.042*b.z));
    int i=int(floor(2.99*b.x));
    vec3 root=vents[i];
    float rate=.61+.39*sin(t*.51+float(i)*2.17-2.*h);
    #ifdef THAW
       // Time since eruption, in a loop staggered between spring vents.
       float pulse=mod(t+float(i)*3.69,10.73);
       float age=clamp(pulse-1.94*a.y,0.,3.68);
       float vy=3.49+2.91*b.y;
       float flight=min(2.*vy/3.71,age);
       float height=flight*(vy-1.855*flight);
       float dispersion=(.056+.81*flight)*sqrt(a.z);
       float drift=flight*flight*(.63+.34*b.z);
       p=root+vec3(radial.x*dispersion+drift,height,radial.y*dispersion+.375*drift);
       rgb=mix(vec3(.023,.009,.005),vec3(.226,.118,.083),b.z);
       size=(.08+.36*b.z)*(.54+flight);
       alpha=.224*(1.-smoothstep(1.39,2.*vy/3.71,age))*smoothstep(.0,.26,age);
       if(b.z<.36){size*=.124;alpha*=3.;}
    #elif defined(TRITON)
       float up=smoothstep(0.,.52,h),drift=smoothstep(.35,1.,h);
       float height=11.8*up+2.*sin(h*3.14159)-3.1*drift;
       float dust=(.14+.5*up+2.3*drift)*sqrt(a.z);
       p=root+vec3(radial.x*dust+23.*drift,.1+height+b.y*1.8*up,radial.y*dust+4.*drift);
       rgb=mix(vec3(.031,.017,.021),vec3(.26,.154,.132),b.z);
       size=.69+1.59*a.z+drift*2.;
       alpha=(.11+.16*rate)*(1.-smoothstep(.58,1.,h));
    #else
       // Gravity-dominated near-vacuum trajectories. Io has a wide returning
       // umbrella, the ice jets are much narrower with a rising fine mist.
       #ifdef SULFUR
          float spread=(.23+34.*h)*sqrt(a.z);
          float height=4.*h*(1.-h)*(18.+7.4*b.y+rate);
          rgb=mix(vec3(.64,.232,.105),vec3(.69,.82,1.25),smoothstep(.1,.83,h));
          size=1.27+3.64*b.z;
          alpha=.096*(.52+.97*rate);
       #else
          float spread=(.12+13.*h*h+4.*h)*a.z;
          float height=4.*h*(1.-h)*(9.+18.*b.y+3.*rate);
          rgb=mix(vec3(.286,.53,.985),vec3(1.81,2.16,2.68),a.z);
          size=.44+3.45*h;
          alpha=.066*(.64+.67*rate);
       #endif
       p=root+vec3(radial.x*spread+.26*h*float(i),height,radial.y*spread);
       alpha*=1.-smoothstep(.63,1.,h);
       if(b.z<.19){size=.027+.111*b.y;alpha*=8.;rgb*=1.85;}
    #endif
 #elif defined(EJECTA)
    int i=int(floor(2.99*b.x));
    // Same launch speed on different worlds. Cap scale for tiny moons on
    // which much of the ejecta would escape rather than fall back locally.
    float g=max(.29,9.81*gravity),age=mod(t+float(i)*2.31,6.93);
    float flight=max(0.,age-.21*b.y);
    float vertical=1.25+3.33*sqrt(a.y),range=(.53+2.76*b.z)*flight;
    p=vents[i]+vec3(radial.x*range,.037+vertical*flight-.5*g*flight*flight,radial.y*range);
    size=.023+.078*a.z;
    alpha=smoothstep(-.03,.03,p.y-vents[i].y)*(1.-smoothstep(3.,5.7,age));
    rgb=mix(vec3(.216,.172,.13),vec3(1.25,1.23,1.17),b.y);
    if(b.z<.09){size=.21+.39*a.z;alpha*=.126;}
    if(a.z<.012&&age<.24){
       p=vents[i]+vec3(0.,.16,0.);
       rgb=vec3(3.4,2.1,1.24);size=1.+age*7.;alpha=.72*exp(-24.*age);
    }
 #elif defined(SPRAY)
    float age=fract(a.z+.72*t+.21*sin(t*.61+turn));
    float surge=.53+.47*sin(1.18*t+.23*source.x+.31*source.z);
    float h=4.*age*(1.-age)*(.12+2.2*surge*surge)*b.z;
    p=source+vec3(radial.x*age,-.192+h,radial.y*age)+vec3(.52,0.,.38)*age;
    size=.025+.084*b.y;
    rgb=mix(vec3(.012,.59,2.05),vec3(.43,3.14,2.87),b.x);
    alpha=(.25+.73*surge)*sin(age*3.141593);
    if(b.x<.11){size*=8.;alpha*=.114;}
 #else
    vec3 box=vec3(44.,23.,44.);
    vec3 drift=vec3(0.);
    #if defined(RAIN)
       float speed=mix(14.6,19.5,b.z);
       #ifdef METHANE
          speed=1.7+2.26*b.z;
          rgb=vec3(1.25,.79,.39);size=.17+.19*b.x;
          thin=.144;
       #else
          size=.18+.29*b.x;thin=.061;
          rgb=mix(vec3(.49,.72,.89),vec3(1.14,1.26,1.43),a.z)+event.w*.44;
       #endif
       velocity=vec3(event.x*(.54+.63*b.x),-speed,-1.72);
       drift=t*velocity+vec3(.28*sin(t*1.9+turn),0.,.27*cos(t*1.42+turn));
       alpha=.16+.32*b.y;
    #elif defined(ASH)
       float coal=step(.85,a.z);
       drift=vec3(t*3.6+.89*cos(turn+1.6*t),t*(-1.7+2.2*coal)+.5*sin(3.*t+turn),t*.6+sin(turn+t));
       rgb=mix(vec3(.106,.076,.066),vec3(3.36,.57,.036)*(.65+.32*sin(t*7.+turn)),coal);
       size=.038+.084*b.y;alpha=.83;
    #elif defined(SNOW) || defined(CUBES)
       drift=vec3(event.x*t*(.5+.66*b.y)+.33*sin(t+turn),-t*(.45+1.06*b.z),cos(turn+1.8*t)+.43*t);
       size=.023+.096*b.x;
       #ifdef CUBES
          size*=.63;
          rgb=vec3(.94,1.07,1.26)*(.49+.39*abs(sin(t*1.7+turn)));
       #endif
       alpha=.33+.55*b.y;
    #elif defined(DROPS)
       drift=vec3(2.53*t+.21*sin(turn+t),-.51*t+.19*cos(t+turn),.35*t);
       rgb=mix(vec3(.162,.066,.024),vec3(1.47,1.23,.683),b.z);
       size=.078+.219*b.z;alpha=.56+.41*b.x;
    #else
       box=vec3(81.,29.,81.);
       drift=vec3(event.x*t*(.81+.46*b.y)+sin(turn+t),.8*cos(turn+t*.51),t*1.46);
       rgb=mix(vec3(.63,.712,.77),vec3(1.15,.76,.462),event.y)*(.76+.33*b.z);
       size=3.22+8.61*b.x;alpha=(.057+.091*a.x)*event.z;
       #ifdef SAND
          rgb=mix(vec3(.422,.184,.086),vec3(1.14,.682,.344),b.y);
          size=5.1+9.*b.x;alpha*=1.59;
          if(b.y<.25){size=.09+.069*b.x;thin=.17;velocity=vec3(7.,.6,.44);alpha*=3.;}
       #endif
    #endif
    p=mod(a*box+drift-cameraPosition+box*.5,box)-box*.5+cameraPosition;
    vec3 rel=abs(p-cameraPosition)/box;
    alpha*=1.-smoothstep(.39,.5,max(max(rel.x,rel.z),rel.y));
    #ifdef MIST
       alpha*=exp(-.16*abs(p.y-2.5-1.7*sin(.22*p.x-.4*t)));
    #endif
 #endif
 vec4 v=viewMatrix*vec4(p,1.);
 vec3 dir=mat3(viewMatrix)*velocity;
 vec2 tangent=dir.xy-dir.z*v.xy/min(-.01,v.z);
 axis=tangent/max(.001,length(tangent));
 gl_Position=projectionMatrix*v;
 float depth=max(.18,-v.z);
 gl_PointSize=clamp(size*scalePx/depth,1.36,106.);
 if(thin<.98)thin=max(thin,1.08/gl_PointSize);
 alpha*=smoothstep(.67,2.75,depth);
 tint=vec4(rgb,clamp(alpha,0.,1.));
}
`

const localFragment=`
varying vec4 tint;
varying vec2 axis;
varying float thin;
void main(){
 vec2 p=vec2(gl_PointCoord.x,1.-gl_PointCoord.y)*2.-1.;
 vec2 uv=vec2(dot(p,vec2(axis.y,-axis.x)),dot(p,axis));
 uv.x/=max(.02,thin);
 float radius=dot(uv,uv);
 vec4 c=tint;
 #ifdef CUBES
    float side=max(abs(uv.x),abs(.5*uv.x+.86*uv.y));
    c.a*=1.-smoothstep(.54,.91,side);
    c.rgb*=uv.y>.12?1.46:uv.x<0.?.95:.74;
 #elif defined(DROPS)
    float edge=sqrt(radius);
    c.a*=(.23+.69*exp(-16.*abs(edge-.73)))*(1.-smoothstep(.72,.97,edge));
    c.rgb+=1.71*exp(-17.*dot(uv-vec2(.18,.34),uv-vec2(.18,.34)));
 #else
    #ifdef RAIN
       c.a*=1.-smoothstep(.12,.98,radius);
    #else
       c.a*=exp(-3.7*radius)*(1.-smoothstep(.71,1.,radius));
    #endif
 #endif
 if(c.a<.003)discard;
 gl_FragColor=c;
 #include <tonemapping_fragment>
 #include <colorspace_fragment>
}
`

export function particleBank(scene,flags,count,vents,gravity=1,coast){
 const n=Math.ceil(count*quality.particles),rnd=seeded(472914+n)
 const geo=new T.BufferGeometry()
 for(const name of ['position','seed']){
    const data=new Float32Array(n*3)
    for(let i=0;i<data.length;i++)data[i]=rnd()
    geo.setAttribute(name,new T.BufferAttribute(data,3))
 }
 if(coast){
    // Intersect an irregular line of breakers with the same inlet as the water mesh.
    const src=new Float32Array(n*3)
    for(let i=0;i<n;i++){
       const a=rnd()*Math.PI*2,x=Math.sin(a),z=Math.cos(a),r=56+5*rnd()
       let lo=5,hi=100
       for(let j=0;j<10;j++){
          const mid=(lo+hi)*.5
          if(coast.shore(x*mid,z*mid)<r)lo=mid
          else hi=mid
       }
       src[3*i]=lo*x;src[3*i+2]=lo*z
    }
    geo.setAttribute('source',new T.BufferAttribute(src,3))
 }
 const event=new T.Vector4()
 const uniforms={tm:{value:0},gravity:{value:gravity},scalePx:{value:800},event:{value:event},vents:{value:vents}}
 const mat=new T.ShaderMaterial({vertexShader:localVertex,fragmentShader:localFragment,
    transparent:true,depthWrite:false,uniforms,defines:flags,blending:flags.SPRAY?T.AdditiveBlending:T.NormalBlending})
 const mist=new T.Points(geo,mat),viewport=new T.Vector4()
 mist.name='Site phenomenon · '+Object.keys(flags).join('/')
 mist.frustumCulled=false;mist.renderOrder=8
 mist.onBeforeRender=(renderer,scene,camera)=>{
    renderer.getCurrentViewport(viewport)
    uniforms.scalePx.value=viewport.w*.5*camera.projectionMatrix.elements[5]
 }
 scene.add(mist)
 return {event,time:uniforms.tm,dispose(){mist.removeFromParent();geo.dispose();mat.dispose()}}
}

// Definitions are compiled separately so that small devices skip inactive paths.
const types={
 wxSquall:['RAIN',14100],wxRain:['RAIN',10300],wxMethane:['RAIN METHANE',7500],
 wxBreeze:['MIST',1660],wxVeil:['MIST',1920],wxDust:['DEVIL',8600],wxSand:['SAND',4210],
 wxSnow:['SNOW',8700],wxAsh:['ASH',4700],wxGlow:['SPRAY',8300],wxImpact:['EJECTA',4100],
 wxIo:['VENT SULFUR',5900],wxNitrogen:['VENT TRITON',3500],wxPossible:['VENT',4600],
 wxIceJet:['VENT',7100],wxAurora:['',0],wxEclipse:['',0],wxSunrays:['',0]
}
export function fieldWeather(w,id,level){
 const {scene,weather,celestial}=level,[names,count]=types[id]
 const flags=Object.fromEntries(names.split(' ').map(k=>[k,1]))
 const vents=[new T.Vector3(),new T.Vector3(),new T.Vector3()]
 const particles=count?particleBank(scene,flags,count,vents,w.gravity,flags.SPRAY?w.coast:null):null
 const fog=scene.fog,density=fog.density,original=fog.color.clone()
 const sun=scene.children.find(x=>x.isDirectionalLight)
 const base=sun?.intensity
 const storm=id==='wxSquall',titan=w.name==='Titan',haze=flags.MIST||flags.SAND
 const fresh=new T.Color(flags.SAND?0xda9a69:titan?0xcc873f:id==='wxVeil'?0xffbe74:
    flags.ASH?0x653937:flags.SNOW?0xadcade:flags.MIST?0xc7d5dd:0x738997)
 const wind=storm?.95:flags.SAND?.88:flags.SNOW?.72:flags.RAIN?.59:flags.DEVIL?.49:flags.ASH?.32:flags.MIST?.23:0
 const surf=id==='wxGlow'?.71:w.coast&&storm?.94:0
 const lift=id==='wxAurora'?.37:id==='wxEclipse'?.203:id==='wxSunrays'?.276:flags.VENT?.254:flags.DEVIL?.15:flags.SPRAY?.045:storm?.126:0
 const rain=storm?.972:flags.METHANE?.56:flags.RAIN?.77:0
 const veil=flags.SAND?.99:flags.SNOW?.71:flags.ASH?.8:flags.MIST?.77:0
 const reduced=globalThis.matchMedia?.('(prefers-reduced-motion: reduce)').matches
 const gaze=new T.Vector3(),left=new T.Vector3(),centre=new T.Vector3()
 let t=0,init=false,last=-1
 function place(v,x,z){v.set(x,sampleHeight(w,x,z)+.047,z)}
 function sources(cam){
    // Start dust fronts on the visible side of the landing pad, then let them
    // move independently of the player's heading. Reuse the authored fissures.
    cam.getWorldDirection(gaze);gaze.y=0
    if(gaze.lengthSq()<.002)gaze.set(0,0,-1)
    gaze.normalize();left.set(gaze.z,0,-gaze.x)
    centre.copy(cam.position).addScaledVector(gaze,31)
    for(let j=0;j<3;j++){
       const v=vents[j].copy(centre).addScaledVector(left,[-8.5,4.7,13.4][j]).addScaledVector(gaze,[0,9,5][j])
       if(id==='wxIo')place(v,[13,12.1,15][j],[-33,-34,-34][j])
       else if(id==='wxIceJet'){const x=[-6.4,3.4,13.2][j];place(v,x,tigerLine(x))}
       else if(id==='wxPossible')place(v,-12+j,-25+2.2*j)
       else place(v,v.x,v.z)
    }
    init=true
 }
 function update(cam,dt){
    if(!init)sources(cam)
    t+=dt
    const strength=1-Math.exp(-t*2.53)
    const wave=.5+.5*Math.sin(.628*t+.23*Math.cos(1.9*t))
    if(id==='wxSunrays'){
       celestial.value.x=strength
       fog.color.setRGB(.48,.19,.093)
    }
    if(id==='wxEclipse'){
       const s=T.MathUtils.smoothstep,cycle=t%28
       celestial.value.y=s(cycle,0,6)*(1-s(cycle,18,24))
       // Surface hoarfrost follows the shadow with a lag and sublimates
       // after the Sun emerges. A full cycle lasts 28 demonstration seconds.
       celestial.value.z=s(cycle,4.9,15)*(1-s(cycle,21,27.9))
    }
    if(flags.DEVIL)for(let i=0;i<3;i++){
       const bend=Math.sin(.16*t+2.13*i)
       const v=vents[i].copy(centre).addScaledVector(left,15.1*(i-1)+7.7*bend).addScaledVector(gaze,12.6+8.3*Math.sin(t*.21+i*4.1))
       place(v,v.x,v.z)
    }
    const cycle=Math.floor((t+4.61)/7.84),phase=(t+4.61)%7.84
    const flash=storm&&!reduced?.82*Math.exp(-5.6*phase)+.48*Math.exp(-17.*Math.abs(phase-.28)):0
    const thunder=storm&&cycle>0&&phase>.89&&last!==cycle
    if(thunder)last=cycle
    if(particles){
       particles.time.value=t
       const speed=storm?6.6:flags.METHANE?.87:flags.MIST?1.78:flags.SAND?8.6:3.48
       particles.event.set(speed,titan||id==='wxVeil'?1:0,strength*(.76+.21*wave),flash)
    }
    if(sun)sun.intensity*=1-strength*(rain*.74+veil*.64)+flash*1.42
    const fogAmount=flags.SAND?.041:flags.MIST?.031:flags.SNOW?.028:flags.ASH?.017:rain*.012
    if(fogAmount>0){
       fog.density=density+fogAmount*strength*(.81+.19*wave)
       if(!w.azure&&w.solarIndex!==2)fog.color.copy(original)
       fog.color.lerp(fresh,strength*(haze?.83:.61))
    }
    weather.value.set(strength*rain,strength*veil,id==='wxAurora'?(w.satellite?-1:1):flags.SPRAY?2:0,flash)
    return thunder
 }
 return {update,lift,wind,surf,dispose(){
    weather.value.setScalar(0);celestial.value.setScalar(0)
    if(sun)sun.intensity=base
    fog.density=density;fog.color.copy(original);particles?.dispose()
 }}
}
