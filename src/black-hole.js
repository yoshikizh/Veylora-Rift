import * as T from 'three'
import {nadir} from './systems.js'
import {lastSky} from './infall.js'

// For a spherical metric every ray is planar. Integrate one family indexed
// by camera angle rather than stepping through spacetime in every fragment.
// The first column holds the exit azimuth. The others hold Rs/r as a
// function of angle swept about the hole, through three half-turns.
const N=1024,steps=80,width=steps*3+2,pi=Math.PI
export function photonTable(){
 const bytes=new Uint8Array(2*N*width)
 const map=new T.DataTexture(bytes,width,N,T.RGFormat)
 map.minFilter=map.magFilter=T.LinearFilter
 let last=0
 function write(i,v){
   const p=Math.round(65535*v)
   bytes[i]=p>>>8;bytes[i+1]=p&255
 }
 function trace(d,params){
   if(Math.abs(last-d)<d*.00008)return
   last=d
   const k=Math.min(1.3,4/d),h=pi/steps
   // Blend to a falling observer near the horizon. A stationary camera
   // would require unbounded thrust there.
   const beta=(1-T.MathUtils.smoothstep(d,1.7,4.7))/Math.sqrt(d)
   const boost=Math.sqrt((1-1/d)/(1-beta*beta))
   let critical=0
   for(let row=0;row<N;row++){
     const z=row/(N-1),theta=k*z/(1+k/pi-z)
     // u = Rs/r, so the initial angular slope scales with u as well.
     let u=1/d,v=u*boost*(Math.cos(theta)-beta)/Math.max(.00001,Math.sin(theta))
     const start=row*width*2,end=start+width*2
     write(start,0);write(start+2,u)
     for(let j=1;j<width-1;j++){
       // Fourth-order integration of u'' = 3u²/2 - u.
       const a=u*(1.5*u-1),m=u+h*.5*v,b=m*(1.5*m-1)
       const n=m+h*h*.25*a,c=n*(1.5*n-1),f=u+h*v+.5*h*h*b,g=f*(1.5*f-1)
       const next=u+h*v+h*h*(a+b+c)/6,p=start+2*(j+1)
       if(next>=1){bytes.fill(255,p,end);break}
       if(next<=0){
          write(start,(j-1+u/(u-next))/(3*steps))
          if(!critical)critical=theta
          bytes.fill(0,p,end);break
       }
       write(p,next)
       v+=h*(a+2*b+2*c+g)/6;u=next
     }
   }
   params.set(d,k,critical,beta)
   map.needsUpdate=true
 }
 return {map,trace}
}

// A seamless polar emissivity map. Mip levels suppress glints along the
// secondary image, where an entire radial band can occupy a single pixel.
function filaments(random){
 const w=1024,h=512,bytes=new Uint8Array(w*h)
 const lattice=random.image.data
 const ramp=x=>x*x*(3-2*x)
 function noise(x,y,n){
    const i=Math.floor(x),j=Math.floor(y),u=ramp(x-i),v=ramp(y-j)
    const a=(j&255)<<8,b=((j+1)&255)<<8,l=i&(n-1),r=(i+1)&(n-1)
    return ((lattice[a+l]*(1-u)+lattice[a+r]*u)*(1-v)+(lattice[b+l]*(1-u)+lattice[b+r]*u)*v)/255
 }
 for(let j=0;j<h;j++)for(let i=0;i<w;i++){
    const y=Math.log(1+10*j/(3*h)),x=i/w+.32*y
    const q=y+.029*(noise(x*8,y*7,8)-.5)+.008*(noise(x*32,y*21,32)-.5)
    const fbm=.37*noise(x*8,q*22,8)+.26*noise(x*16,q*59,16)+.2*noise(x*32,q*118,32)+.12*noise(x*64,q*220,64)+.05*noise(x*128,q*380,128)
    const stripe=1-Math.abs(2*noise(x*16,q*86,16)-1)
    bytes[j*w+i]=Math.min(255,9+243*fbm**2.65+37*stripe**7+15*noise(x*4,y*5,4))
 }
 const map=new T.DataTexture(bytes,w,h,T.RedFormat)
 map.generateMipmaps=true;map.minFilter=T.LinearMipmapLinearFilter;map.magFilter=T.LinearFilter
 map.wrapS=T.RepeatWrapping;map.needsUpdate=true
 return map
}

const vertexShader=`
 varying vec3 ray;
 varying vec2 screenUV;
 varying vec2 focal;
 void main(){
   screenUV=uv;
   focal=vec2(projectionMatrix[0][0],projectionMatrix[1][1]);
   ray=vec3(position.xy/focal,-1.)*mat3(viewMatrix);
   gl_Position=vec4(position.xy,0.,1.);
 }`
const optics=`
 uniform sampler2D paths;
 uniform vec3 observer,pole;
 uniform vec4 params;
 varying vec3 ray;
 varying vec2 screenUV,focal;
 const float PI=3.14159265;
 const float TAU=6.28318531;
 const float stride=FLOAT_WIDTH;
 const float rows=FLOAT_ROWS;
 float lookup(float x,float y){
    vec2 rg=texture2D(paths,vec2((x+.5)/stride,y)).rg;
    return dot(rg,vec2(256.,1.)/257.);
 }
 float geometry(out vec3 side,out float row){
    vec3 dir=normalize(ray);
    float cosA=-dot(observer,dir);
    vec3 crossRay=dir+observer*cosA;
    float sinA=length(crossRay);
    side=crossRay/max(1.e-7,sinA);
    float theta=atan(sinA,cosA);
    float z=theta*(1.+params.y/PI)/(theta+params.y);
    row=(.5+(rows-1.)*z)/rows;
    return theta;
 }
 float influence(float theta){
    return 1.-smoothstep(13.5,22.,theta*max(1.,params.x-7.));
 }`.replace('FLOAT_WIDTH',width+'.').replace('FLOAT_ROWS',N+'.')

const discShader=optics+`
 uniform sampler2D plasma;
 uniform float tm,stress;
 uniform vec3 east,north;
 // Blend two bounded shears: inner gas overtakes the outer filaments,
 // without winding the texture into subpixel lines on long flights.
 float stream(float a,float r,float level){
    float rate=.147*pow(3./r,1.5);
    float t=mod(tm,12.);
    float y=(r-3.)*.1;
    float p=textureLod(plasma,vec2(a-rate*(mod(t+6.,12.)-6.),y),level).r;
    float q=textureLod(plasma,vec2(a-rate*(t-6.)+.37,y),level).r;
    float core=textureLod(plasma,vec2(a-tm*.016,y),level).r;
    return .18*core+.82*mix(p,q,.5-.5*cos(t*TAU/12.));
 }
 void main(){
    vec3 tangent;float row;
    float theta=geometry(tangent,row);
    float d=params.x;
    float reach=influence(theta);
    float pixel=max(.00005,fwidth(theta));
    if(reach<=.0){gl_FragColor=vec4(0.);return;}
    float elevation=dot(observer,pole);
    float side=elevation<0.?-1.:1.;
    float phi=atan(max(.007,abs(elevation)),-side*dot(tangent,pole));
    vec3 point=observer*cos(phi)+tangent*sin(phi);
    float azimuth=atan(dot(north,point),dot(east,point))/TAU;
    float u=1./d;
    float b=d*sin(theta)*sqrt((1.-params.w*params.w)/(1.-u))/max(.001,1.-params.w*cos(theta));
    float moment=dot(tangent,cross(pole,observer))*b;
    float transmission=1.,power=0.,temperature=0.;
    for(int i=0;i<3;i++){
       float pass=float(i);
       float inv=lookup(1.+(phi/PI+pass)*FLOAT_STEPS,row);
       if(inv<=1./13.||inv>=1./3.)continue;
       float r=1./inv;
       float edge=smoothstep(3.,3.71,r)*(1.-smoothstep(7.5,13.,r));
       float lod=clamp(log2(max(.7,d*pixel*52.))+.85*pass,0.,4.8);
       float gas=stream(azimuth+pass*.5,r,lod);
       float omega=sqrt(.5*inv*inv*inv);
       float g=sqrt((1.-1.5*inv)/max(.52,1.-u))/max(.42,1.-moment*omega);
       float emission=transmission*edge*pow(4.*inv,2.85)*g*g*g*(.19+6.2*gas*gas+1.4*gas);
       power+=emission;
       temperature+=emission*clamp(.65*g+1.75*inv-.42,.0,1.35);
       transmission*=1.-edge*(.44+.47*gas);
    }
    float delta=abs(theta-params.z);
    float thin=max(.0003,pixel*.56);
    float ring=exp(-delta/thin)+.14*exp(-delta/(thin*4.5));
    power+=ring*(.55+.55*transmission);
    float hot=clamp((temperature+ring)/max(.001,power),0.,1.);
    vec3 color=mix(vec3(2.15,.62,.19),vec3(1.86,1.12,.58),hot);
    vec3 rgb=1.-exp(-color*vec3(pow(power,.85),power,pow(power,1.12)));
    // Inside the gas layer, soften the reversal of the thin-disc image as
    // the camera crosses the midplane. Only the nearby column scatters.
    float column=(1.-smoothstep(.01,.34,abs(elevation)*d))*smoothstep(3.,4.,d)*(1.-smoothstep(8.,13.,d));
    if(column>.0){
       vec3 dir=normalize(ray);
       float a=atan(dot(north,dir),dot(east,dir))/TAU;
       float depth=abs(dot(dir,pole));
       float fog=textureLod(plasma,vec2(a-.18*tm,depth*.56+.16),2.3).r;
       float opacity=column*(.35+.45*fog)*exp(-depth*.85);
       rgb=mix(rgb,vec3(.96,.44,.17),opacity);
       transmission*=1.-opacity;
    }
    // Higher order images pile up just outside the shadow. Keep the
    // secondary arcs narrower than the primary as the camera banks past.
    float nearRing=1.-smoothstep(1.6,5.5,d);
    if(nearRing>.0){
       float a=atan(dot(north,tangent),dot(east,tangent))/TAU;
       float fil=textureLod(plasma,vec2(a-.08*tm,clamp(.4+delta*1.9,.01,.99)),1.1).r;
       float caustic=exp(-abs(theta-params.z-.013)/max(.0012,thin));
       caustic+=.36*exp(-abs(theta-params.z-.041)/max(.002,thin*1.7));
       vec3 blue=vec3(.32,.64,1.)*(.23+fil+stress*.26);
       rgb+=nearRing*blue*(.64*caustic+(.12+fil)*exp(-delta*19.));
    }
    gl_FragColor=vec4(rgb,1.-transmission)*reach;
 }`.replace('FLOAT_STEPS',steps+'.')

const composite=optics+`
 uniform sampler2D disc,backdrop;
 uniform samplerCube sky;
 uniform float blur;
 vec3 background(vec3 direction){
    vec3 view=mat3(viewMatrix)*direction;
    vec2 uv=.5+.5*focal*view.xy/max(.0001,-view.z);
    vec2 boundary=min(uv,1.-uv);
    float keep=smoothstep(.0,.047,min(boundary.x,boundary.y))*step(view.z,0.);
    vec3 col=textureCube(sky,direction,-.48).rgb;
    #ifdef TONE_MAPPING
       col=toneMapping(col);
    #endif
    col=linearToOutputTexel(vec4(col,1.)).rgb;
    return mix(col,texture2D(backdrop,uv).rgb,keep);
 }
 void main(){
    vec3 tangent;float row;
    float theta=geometry(tangent,row);
    float reach=influence(theta);
    if(reach<=.0)discard;
    float arc=lookup(0.,row)*3.*PI;
    vec3 bent=observer*cos(arc)+tangent*sin(arc);
    vec3 stars=background(normalize(bent))*step(.0001,arc);
    vec4 light=textureLod(disc,screenUV,0.);
    // Multi-scale scatter from the emitting gas only, never from the HUD.
    vec3 halo=textureLod(disc,screenUV,blur).rgb*.16+
              textureLod(disc,screenUV,blur+1.8).rgb*.13+
              textureLod(disc,screenUV,blur+3.45).rgb*.12;
    vec3 skyColor=mix(texture2D(backdrop,screenUV).rgb,stars,reach);
    vec3 image=skyColor*(1.-light.a)+light.rgb+halo*vec3(1.,.84,.71);
    gl_FragColor=vec4(image,1.);
 }`

export function blackHole(scene,renderer,cam,clock,noise,windowMap,buffer,snapshot){
 const lut=photonTable(),size=new T.Vector2(),axis=new T.Vector3()
 const emission=new T.WebGLRenderTarget(1,1,{depthBuffer:false,generateMipmaps:true,minFilter:T.LinearMipmapLinearFilter})
 const east=new T.Vector3(1,0,0).projectOnPlane(nadir.normal).normalize()
 const uniforms={tm:clock,paths:{value:lut.map},params:{value:new T.Vector4()},observer:{value:new T.Vector3()},
    inside:{value:0},stress:{value:0},captureFrame:{value:new T.Matrix3()},
    pole:{value:nadir.normal},east:{value:east},north:{value:east.clone().cross(nadir.normal)},
    sky:{value:windowMap},backdrop:buffer,plasma:{value:null},disc:{value:emission.texture},blur:{value:3}}
 const plane=new T.PlaneGeometry(2,2)
 function quad(fragmentShader,transparent){
    const material=new T.ShaderMaterial({uniforms,vertexShader,fragmentShader,transparent,
      blending:T.NoBlending,depthWrite:false,depthTest:false})
    const mesh=new T.Mesh(plane,material)
    mesh.frustumCulled=false;return mesh
 }
 const field=new T.Scene(),disc=quad(discShader,false),image=quad(composite,true)
 const last=quad(lastSky,true),rotation=new T.Matrix4()
 last.name='Nadir / last starlight';last.visible=false;last.renderOrder=4
 last.material.blending=T.NormalBlending
 scene.add(last)
 field.add(disc)
 image.renderOrder=3;image.visible=false;image.onBeforeRender=snapshot
 image.name='Nadir / light deflection';scene.add(image)
 return (sim,enabled)=>{
    image.visible=last.visible=false
    if(!enabled)return
    const well=sim.well
    uniforms.stress.value=well.strain
    if(well.locked){
       if(!uniforms.plasma.value)uniforms.plasma.value=filaments(noise)
       last.visible=true
       uniforms.inside.value=well.t
       uniforms.captureFrame.value.setFromMatrix4(rotation.makeRotationFromQuaternion(well.initial)).transpose()
       if(well.t>=1.95)return
    }
    const from=uniforms.observer.value.copy(sim.pos).add(cam.position).sub(nadir.centre)
    const d=Math.max(1.003,from.length()/nadir.r)
    if(d>2400)return
    from.normalize()
    const halfFov=Math.atan(Math.tan(cam.fov*pi/360)*Math.hypot(cam.aspect,1))
    const offAxis=cam.getWorldDirection(axis).negate().angleTo(from)
    if(offAxis>halfFov+22/Math.max(1,d-7))return
    if(!uniforms.plasma.value)uniforms.plasma.value=filaments(noise)
    lut.trace(d,uniforms.params.value)
    renderer.getDrawingBufferSize(size)
    const scale=Math.min(1,Math.sqrt(1900000/(size.x*size.y)))
    emission.setSize(Math.round(size.x*scale),Math.round(size.y*scale))
    uniforms.blur.value=Math.max(1,Math.log2(emission.height/110))
    const target=renderer.getRenderTarget()
    renderer.setRenderTarget(emission)
    try{renderer.render(field,cam)}finally{renderer.setRenderTarget(target)}
    image.visible=true
 }
}
