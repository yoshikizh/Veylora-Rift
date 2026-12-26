import * as T from 'three'
import {seeded} from './dynamics.js'
import {horizonAt} from './nadir.js'

// A subjective last view of the Sirius system after crossing the horizon. The exterior
// ray table is only valid outside Rs. Use a separate projection here, keyed
// to the inertial frame at capture so the sky rolls relative to the ship.
export const lastSky=`
 varying vec3 ray;
 uniform mat3 captureFrame;
 uniform float inside;
 uniform samplerCube sky;
 uniform sampler2D plasma;
 const float TAU=6.28318531;
 mat2 turn(float a){return mat2(cos(a),sin(a),-sin(a),cos(a));}
 float gas(float a,float h,float lod){
    return textureLod(plasma,vec2(a,clamp(h,.01,.99)),lod).r;
 }
 vec3 heavens(vec3 d){
    vec3 c=textureCube(sky,d,-.45).rgb;
    #ifdef TONE_MAPPING
       c=toneMapping(c);
    #endif
    return linearToOutputTexel(vec4(c,1.)).rgb;
 }
 void main(){
    float t=inside;
    float crush=smoothstep(7.,12.65,t);
    float cold=smoothstep(.8,8.7,t);
    vec3 line=captureFrame*normalize(ray);
    vec2 p=2.*line.xy/max(.15,1.-line.z);
    p-=vec2(.16*sin(.53*t),.075*cos(.83*t))*(1.-crush);
    p=turn(.22+.06*t)*p;
    float opening=mix(1.37,.53,smoothstep(-.6,6.5,t))*(1.-.986*crush);
    float axis=.95-.42*cold-.34*crush;
    vec2 q=p;
    q.y=(p.y+.165*p.x*p.x)/axis;
    float r=length(q),x=r/opening;
    float phi=atan(q.y,q.x);
    float a=phi/TAU;
    float delta=r-opening;
    float aa=clamp(fwidth(r),.0007,.012);
    float spin=.037*t+.122*log(1.+abs(delta)*7.)+.025*t*crush;
    float fil=gas(a+spin,.2+.55*abs(delta),1.);
    float shadow=smoothstep(-aa*2.,aa*2.,delta);

    // Fold the entire sky, including the actual planets, into the narrowing
    // opening. The last two images turn back on themselves at its rim.
    float v=clamp(x,0.,1.);
    float theta=2.23*v+.48*pow(v,6.)+2.15*pow(v,27.);
    float sweep=phi-.19*t+.59*v*v;
    vec3 d=vec3(cos(sweep)*sin(theta),sin(sweep)*sin(theta),-cos(theta));
    d.xz=turn(.35*cos(.48*t)+.15)*d.xz;
    d.yz=turn(.39*sin(.83*t))*d.yz;
    vec3 stars=heavens(d);
    vec3 skyColor=stars*(1.-shadow)*mix(vec3(.94,.84,1.),vec3(1.56,1.83,2.16),cold);
    skyColor+=stars*stars*smoothstep(.3,1.,v)*.65*(1.-shadow);

    // Tidal filaments. Advect the gas at different rates on each arc.
    float h=abs(delta);
    float fold=log(1.+h*9.);
    float wind=spin+.04*fold+.009*sin(phi*4.+fold*4.+t);
    float s=gas(a+wind,.095+.53*fold,1.1);
    float high=gas(2.*a+1.77*wind,.23+.28*fold+.022*fil,1.5);
    float strands=gas(3.*a-spin*.44+fold*.025,.39+.12*fold,1.3);
    float curtain=pow(min(1.,s*.86+high*.77),2.5);
    float flare=.25+.75*pow(.5+.5*cos(phi*2.-.48*t),3.);
    float plume=exp(-h*(3.6+crush*4.))*(.1+2.9*curtain+.95*strands*strands)*flare;
    float filament=0.;
    for(int i=0;i<4;i++){
       float n=float(i),k=exp2(n);
       float offset=(.22+.07*sin(phi*2.+.54*t+n)+.042*fil)*opening/k;
       float dist=abs(delta-offset);
       float w=max(aa*.84,.0045/k);
       filament+=exp(-dist/w)*(.18+.72*high)/sqrt(k)+.065*exp(-dist/(w*7.));
    }
    float hotSpot=pow(.5+.5*cos(phi+.53*t),6.);
    float edge=exp(-h/max(.003,aa*1.2))+.67*exp(-h/.025)+.22*exp(-h/.11);
    vec3 amber=vec3(1.,.39,.125),ice=vec3(.19,.57,1.);
    vec3 tint=mix(amber,ice,clamp(.2+.68*cold+.3*sin(phi*2.-.4*t),0.,1.));
    vec3 light=tint*(plume+filament*(.41+flare));
    light+=(.34+.95*hotSpot+.68*fil)*edge*(tint+vec3(.44,.38,.34));
    light+=ice*pow(strands,2.)*exp(-h*2.4)*shadow;
    light*=1.-smoothstep(11.5,12.95,t);
    // The remaining blue crescent contracts to one narrow, fading glint.
    float glint=smoothstep(10.5,12.48,t)*(1.-smoothstep(12.48,13.41,t));
    light+=glint*vec3(.55,.78,1.)*(2.*exp(-abs(p.y)*255.-abs(p.x)*4.)+2.9*exp(-length(p)*18.));
    vec3 rgb=skyColor*(1.-smoothstep(12.1,12.66,t))+1.-exp(-light);
    gl_FragColor=vec4(rgb,smoothstep(.05,1.95,t));
 }`

// Thin curved ribbons distributed in a 3D volume. Both their perspective
// foreshortening and occlusion by the cockpit/hull come from the real camera.
export function tidalDebris(scene,clock){
 const g=new T.InstancedBufferGeometry(),rnd=seeded(10717),verts=[],idx=[]
 for(let j=0;j<=6;j++){
    verts.push(-1,j/6,0,1,j/6,0)
    const k=j*2
    if(j)idx.push(k-2,k-1,k,k,k-1,k+1)
 }
 g.setAttribute('position',new T.Float32BufferAttribute(verts,3))
 g.setIndex(idx);g.instanceCount=1320
 g.setAttribute('seed',new T.InstancedBufferAttribute(Float32Array.from({length:g.instanceCount*4},rnd),4))
 const u={tm:clock,wind:{value:0},stress:{value:0},depth:{value:0},flow:{value:0}}
 const trails=new T.Mesh(g,new T.ShaderMaterial({
   uniforms:u,transparent:true,side:T.DoubleSide,depthWrite:false,blending:T.AdditiveBlending,
   vertexShader:`
     attribute vec4 seed;
     uniform float tm,wind,stress,depth,flow;
     varying vec2 coords;
     varying vec4 dye;
     void main(){
        float age=fract(seed.x+flow*(.59+.83*seed.w));
        float tail=position.y;
        float life=age-tail*(.014+.09*stress+.032*depth)*(.3+.85*seed.z);
        float r=6.+sqrt(seed.y)*59.;
        float angle=6.283185*seed.z+.71*life+.33*depth*life*life;
        vec3 p=vec3(r*cos(angle),r*sin(angle),mix(-112.,49.,life));
        p.x+=sin(life*3.5)*wind*57.;
        p.y+=6.*sin(2.*life+seed.x*9.);
        vec3 tangent=vec3(-r*sin(angle),r*cos(angle),161.);
        tangent.x+=199.5*wind*cos(life*3.5);
        vec4 eye=modelViewMatrix*vec4(p,1.);
        vec3 v=mat3(modelViewMatrix)*tangent;
        vec2 dir=normalize(v.xy*eye.z-eye.xy*v.z+vec2(.0001,0.));
        float width=max(.025+.065*pow(seed.w,4.),-.0013*eye.z)*(1.-.76*tail);
        eye.xy+=vec2(-dir.y,dir.x)*position.x*width;
        gl_Position=projectionMatrix*eye;
        float alpha=smoothstep(.0,.15,age)*(1.-smoothstep(.78,.97,age))*smoothstep(3.,15.,-eye.z);
        alpha*=.62+.22*sin(tm*6.+seed.z*78.);
        vec3 tint=mix(vec3(1.,.38,.08),vec3(1.,.85,.55),seed.w);
        dye=vec4(mix(tint,vec3(.42,.75,1.),depth),alpha*stress*(.3+.88*seed.y));
        coords=position.xy;
     }`,
   fragmentShader:`
     varying vec2 coords;
     varying vec4 dye;
     void main(){
        float a=1.-coords.x*coords.x;
        gl_FragColor=vec4(dye.rgb,dye.a*a*a*(1.-coords.y)*smoothstep(0.,.07,coords.y));
     }`
 }))
 trails.material.forceSinglePass=true
 trails.name='Nadir / entrained dust';trails.frustumCulled=false;trails.renderOrder=2;trails.visible=false
 scene.add(trails)
 const ramp=T.MathUtils.smoothstep
 return (sim,dt,active)=>{
   const well=sim.well,t=well.sequence
   trails.visible=false
   if(!active||t<0&&!well.near)return
   const inner=ramp(t,horizonAt-1,horizonAt+2)
   const stress=(.7*well.strain+.15*well.tide+.09*well.heat)*(1-ramp(t,37.4,38.85))
   if(stress<.018)return
   trails.visible=true
   trails.quaternion.copy(sim.renderQ)
   u.wind.value=(.35+.58*Math.sin(t*.41))*(1-inner)
   u.flow.value+=dt*(.39+stress*.92)
   u.stress.value=stress;u.depth.value=inner
 }
}
