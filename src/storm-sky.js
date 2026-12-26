import {instruments,precipitates} from './planet-probes.js'
import {cloudFields} from './storm-fields.js'
import * as T from 'three'
import {quality} from './quality.js'

const screen=`
varying vec2 st;
void main(){st=uv;gl_Position=vec4(position.xy,0.,1.);}
`
// The cloud volume and the anvil far below share a storm coordinate system.
// Positive Y points out of the atmosphere. The camera banks from a view
// into the eye to a low run between the decks, then climbs out of the haze.
const weather=`
varying vec2 st;
uniform sampler2D volume;
uniform float t,age,depth,exitMix,flash,lens,aspect,seed;
uniform int kind,eventMode;
uniform vec3 course,eye;
uniform mat3 viewToLocal;
const float PI=3.14159265;
mat2 turn(float a){float s=sin(a),c=cos(a);return mat2(c,s,-s,c);}
float noise(vec3 v){
 vec3 i=floor(v),p=fract(v);
 p=p*p*(3.-2.*p);
 vec2 k=i.xy+vec2(37.,71.)*i.z+p.xy+.5;
 vec2 b=texture2D(volume,k/256.).rg;
 return mix(b.x,b.y,p.z);
}
float fractal(vec3 p){
 float a=.5*noise(p);
 p=p.yzx*2.06+17.45;a+=.26*noise(p);
 p=p.zxy*2.04+32.7;a+=.14*noise(p);
 return a+.1*noise(p*2.21);
}
float hexagon(vec2 p){p=abs(p);return max(p.x,dot(p,vec2(.5,.866025)));}
vec2 vortex(vec2 q){
 float r=length(q);
 float phi=(kind==3?1.:-1.)*(4.2+.32*t)/(1.+r*.105);
 return turn(phi)*q;
}
// Counter-rotating cells share a narrow cold front. Both the cloud deck
// and the volume use this frame so their eyes stay aligned in descent.
vec2 twins(vec2 p,out float r){
 vec2 q=turn(.17*sin(.15*t))*p;
 vec2 a=q-vec2(4.6,0.), b=q+vec2(4.6,0.);
 r=min(length(a),length(b));
 return mix(vortex(b),turn(-.56*t)*vortex(a),smoothstep(-.65,.65,q.x));
}
vec2 shear(vec2 q,out float r){
 r=q.y+1.7*sin(q.x*.31+t*.21);
 return vec2(.52*q.x+2.4*t*sin(.53*r),r*1.2);
}
${cloudFields}
void main(){
 vec2 uv=(2.*st-1.)*vec2(aspect,1.)*lens;
 vec3 rd=viewToLocal*normalize(vec3(uv,-1.));
 rd.xy=turn(course.z)*rd.xy;
 rd.yz=turn(course.x)*rd.yz;
 rd.xz=turn(course.y)*rd.xz;
 vec3 ro=eye;
 float into=smoothstep(8.,19.,age);
 float lid=into*(1.-smoothstep(.02,.44,exitMix));
 vec3 lightDir=normalize(vec3(-.59,.481,-.648));
 float glint=pow(max(dot(rd,lightDir),0.),10.);
 vec3 bright=vec3(1.61,1.094,.72),shade=vec3(.127,.034,.013),sky=vec3(.601,.216,.078);
 if(kind==0&&eventMode==1){bright=vec3(1.36,1.13,.91);shade=vec3(.121,.065,.069);sky=vec3(.377,.221,.141);}
 if(kind==1){bright=vec3(1.32,1.24,.786);shade=vec3(.043,.069,.041);sky=vec3(.39,.477,.312);}
 if(kind==2){bright=vec3(.871,1.219,1.3);shade=vec3(.028,.174,.201);sky=vec3(.21,.658,.714);}
 if(kind==3){bright=vec3(.713,.867,1.34);shade=vec3(.012,.028,.104);sky=vec3(.06,.189,.547);}
 if(kind==4){bright=vec3(.75,1.29,1.62);shade=vec3(.019,.065,.2);sky=vec3(.11,.36,.74);}
 if(kind==5){bright=vec3(1.62,.56,.84);shade=vec3(.109,.012,.117);sky=vec3(.62,.11,.28);}
 float daylight=1.-(kind==2?.67:.845)*depth;
 float horizon=exp(-4.04*abs(rd.y));
 vec3 farColor=mix(sky*.56,bright,.167+glint*.771+horizon*.441);
 if(rd.y<-.016&&ro.y>-2.8){
    float distanceToDeck=(-2.8-ro.y)/rd.y;
    vec3 lower=deck(ro.xz+rd.xz*distanceToDeck,shade,bright);
    farColor=mix(lower,farColor,smoothstep(23.,93.,distanceToDeck));
 }
 farColor*=daylight;
 float fog=kind==2?.103:kind==3?.017:.019+depth*.035;
 // A small stratified displacement breaks up slice boundaries without
 // the coarse per-pixel grain of a fully stochastic march.
 float jitter=fract(52.982*fract(dot(gl_FragCoord.xy,vec2(.06711056,.00583715))))-.5;
 float trans=1.,occultation=0.;
 vec3 radiance=vec3(0.);
 // Skip the optically thin space above the visible convective layer.
 float dist=.084+jitter*.006;
 if(ro.y>7.&&rd.y<-.03)dist+=max(0.,(ro.y-7.)/-rd.y);
 for(int i=0;i<STEPS;i++){
    float stride=(.183+.053*dist)*(36./float(STEPS));
    vec3 p=ro+(dist+stride*(.5+jitter*(.014+.049/(1.+dist))))*rd;
    dist+=stride;
    if(p.y>7.&&rd.y>=0.||p.y< -6.)break;
    if(p.y>6.3&&lid<.01)continue;
    Air f=shapeAir(p.xz);
    float dens=cloud(p,lid,f);
    if(dens<=.006)continue;
    vec3 q=p+.478*lightDir;
    Air ahead=shapeAir(q.xz);
    float veil=cloud(q,lid,ahead);
    float direct=clamp(.47+1.38*(dens-veil)-.34*veil+.067*p.y+.122*(f.floorY-ahead.floorY),0.,1.);
    // Long shadows from the rim give the inner clouds a readable silhouette.
    if(kind==0&&eventMode==0){
       vec3 occluder=p+lightDir*1.48;
       Air farBank=shapeAir(occluder.xz);
       float shadow=smoothstep(-.87,.63,farBank.floorY-occluder.y);
       direct*=1.-.67*shadow;
       // Partial shade from the high filaments changes independently
       // of the lower clouds as the cockpit passes under them.
       float ceiling=1.-smoothstep(2.6,4.8,length(occluder.xz*vec2(.751,1.197)));
       direct*=1.-.34*ceiling*lid*smoothstep(.39,.67,noise(vec3(.51*farBank.uv,.129*t)));
    }
    float granules=noise(p*4.624+f.uv.xyy*.34+.181*t);
    vec3 albedo=pigment(f.tint+.316*(granules-.5),shade,bright);
    vec3 lit=mix(shade,albedo,.257+.732*direct)*(.938-.23*dens);
    lit+=bright*(.043+glint*.616)*max(0.,1.-veil*1.29);
    float rim=pow(clamp(1.-veil,.0,1.),2.);
    lit+=albedo*(.137+rim*.832)*direct;
    if(kind==4)lit+=vec3(.043,.24,.35)*smoothstep(.39,.88,direct);
    if(kind==5)lit+=vec3(.489,.137,.028)*max(0.,direct-.32)*(.5+.5*sin(2.*p.y+.37*t));
    if(kind==0&&eventMode==0){
       float sunset=clamp(.66*glint+.54*rim,0.,1.);
       lit+=vec3(.61,.147,.026)*sunset*direct;
       lit=mix(lit,lit*vec3(1.,.78,.72),smoothstep(0.,.97,lid)*.39);
       lit+=vec3(.73,.417,.206)*rim*direct*smoothstep(2.51,3.56,p.y);
       lit*=1.-.31*bell((length(p.xz*vec2(.751,1.197))-6.91)*2.16);
    }
    lit=mix(lit,sky,.62*(1.-exp(-fog*dist)))*daylight;
    float pulse=exp(-.032*dot(p-(ro+vec3(-3.,1.,-5.)),p-(ro+vec3(-3.,1.,-5.))));
    lit+=flash*vec3(.58,.72,1.18)*(.14+2.03*pulse);
    if(kind==4&&eventMode==1){
       float charge=bell((p.z+1.211*sin(.79*p.x-.53*t)+.5*p.y)*2.1);
       lit+=charge*vec3(.046,.96,1.71)*(.7+granules);
    }
    if(kind==5&&eventMode==1)lit+=vec3(1.16,.178,.011)*pow(max(0.,1.-abs(sin(p.y+.72*t+3.*granules))),4.);
    float alpha=1.-exp(-dens*stride*(kind==2?.833:1.277));
    radiance+=trans*alpha*lit;
    trans*=1.-alpha;
    if(dist<1.29)occultation=1.-trans;
    if(trans<.016)break;
 }
 radiance+=trans*(farColor+flash*vec3(.37,.5,.95));
 float halo=glint*(kind==2?.47:.215)*daylight*(1.-occultation);
 radiance+=halo*bright;
 if(kind==2)radiance=mix(radiance,sky*daylight,(.17+.174*lid)*(.6+.4*horizon));
 gl_FragColor=vec4(sqrt(max(radiance,vec3(0.))*.25),1.);
}
`

// Resolve thin ice trails and forked lightning at display resolution rather
// than forcing the expensive volume pass to run at full device pixel ratio.
const compose=`
varying vec2 st;
uniform sampler2D sky;
uniform float cover,flash,burst,t,aspect,gust,depth,wind,sweep;
uniform vec3 course;
uniform int kind,eventMode;
float hash(vec2 p){return fract(sin(dot(p,vec2(127.1,311.7)))*4375.17);}
float crack(float y){
 float k=0.,w=.055;
 for(int i=0;i<6;i++){
    float h=y*5.;
    k+=w*mix(hash(vec2(floor(h),burst)),hash(vec2(floor(h)+1.,burst)),fract(h));
    y*=2.27;w*=.56;
 }
 return k-.06;
}
float trails(vec2 p,float layer){
 float angle=course.z+.123*sin(t*.633)+.17*gust;
 if(kind==0&&eventMode==1)angle=-1.29;
 if(kind==5&&eventMode==1)angle=1.04;
 mat2 shear=mat2(cos(angle),sin(angle),-sin(angle),cos(angle));
 vec2 q=shear*p*vec2(6.,140.)*layer;
 q.x+=t*wind*(6.+gust*4.)/layer;
 vec2 cell=floor(q);
 float scatter=hash(cell+layer);
 if(scatter<.84)return 0.;
 vec2 d=fract(q)-vec2(.5,.22+.56*hash(cell.yx));
 return exp(-dot(d*d,vec2(49.,121.)))*(scatter-.84)*2.;
}
void main(){
 vec2 p=(st-.5)*vec2(aspect,1.);
 vec2 texel=1./vec2(textureSize(sky,0));
 vec3 around=texture2D(sky,st+vec2(texel.x,0.)).rgb+texture2D(sky,st-vec2(texel.x,0.)).rgb
            +texture2D(sky,st+vec2(0.,texel.y)).rgb+texture2D(sky,st-vec2(0.,texel.y)).rgb;
 vec3 mainRay=texture2D(sky,st).rgb;
 // Gaussian reconstruction in the square-root encoded space. Preserve
 // high-contrast cloud edges while suppressing subpixel marching noise.
 vec3 crossMean=around*.25;
 vec3 delta=mainRay-crossMean;
 float edge=smoothstep(.019,.097,length(delta));
 vec3 raw=mix(mainRay,crossMean,.61-.45*edge);
 vec3 color=raw*raw*4.;
 if(flash>.002){
   float x=p.x+.31*min(aspect,1.)*cos(4.21*burst)+.074*sin(burst*31.)-.187*p.y;
   float vein=abs(x-crack(p.y));
   float fork=abs(x+.43*(.19-p.y)-crack(p.y*.86+.014));
   float bolt=exp(-vein*580.)+.27*exp(-vein*46.);
   bolt+=.59*exp(-fork*660.)*(1.-smoothstep(.08,.19,p.y));
   float branch=abs(x-.54*(.177-p.y)-crack(p.y*1.62+.091));
   bolt+=.53*exp(-branch*687.)*smoothstep(-.14,.17,p.y)*(1.-smoothstep(.14,.2,p.y));
   color+=vec3(.54,.71,1.)*flash*bolt*4.1*smoothstep(-.29,-.02,p.y);
 }
 float streak=trails(p,1.)+.57*trails(p,1.59);
 if(eventMode!=2)color+=vec3(.7,.84,1.)*streak*(.025+.48*gust);
 if(kind==4&&eventMode==1){
    float v=p.y+.14*sin(p.x*6.4+t*1.21)+.38*crack(1.21*p.x-.71*t);
    color+=vec3(.085,.931,1.387)*(exp(-47.*abs(v))+.1*exp(-9.*abs(v)))*(.618+.392*sin(3.8*t+p.x*9.));
 }
 color=mix(color,vec3(.379,.418,.473),sweep);
 color*=1.-.42*smoothstep(.27,1.,length(p))*(.5+depth);
 gl_FragColor=vec4(color,cover);
 #include <tonemapping_fragment>
 #include <colorspace_fragment>
}
`

function packedNoise(noise){
 // Adjacent Z slices in RG let the eight trilinear samples use a single lookup.
 const bytes=new Uint8Array(256*256*2),src=noise.image.data
 for(let i=0;i<src.length;i++){
   bytes[2*i]=src[i]
   bytes[2*i+1]=src[(((i>>8)+71)&255)*256+((i+37)&255)]
 }
 const tex=new T.DataTexture(bytes,256,256,T.RGFormat)
 tex.minFilter=tex.magFilter=T.LinearFilter
 tex.wrapS=tex.wrapT=T.RepeatWrapping;tex.needsUpdate=true
 return tex
}
// Nearby condensates have depth, parallax and object-space silhouettes.
// Scale is exaggerated deliberately so millimetre-scale ice remains visible.
function iceDrift(uniforms){
 const count=quality.modest?392:quality.mobile?719:1470
 const pos=new Float32Array(count*3)
 for(let i=0;i<pos.length;i++)pos[i]=(i*.6180339887+Math.sin(i*19.773)*.49+1)%1
 const geo=new T.BufferGeometry()
 geo.setAttribute('position',new T.BufferAttribute(pos,3))
 const mat=new T.ShaderMaterial({uniforms,transparent:true,depthTest:false,depthWrite:false,
    vertexShader:`
       uniform float t,aspect,sleet,gust,cover,lens,wind,sweep,resolution;
       uniform vec3 course,eye;
       uniform int kind,eventMode;
       varying float seedV,opacity;
       void main(){
          float u=position.x+.21*position.z;
          seedV=fract(113.46*position.y);
          bool hail=kind==0&&eventMode==1;
          float z=fract(position.z-.219*t*(.62+seedV)-eye.z*.037);
          vec2 motion=vec2(wind*(.174+.12*seedV)*t,.021*t);
          if(hail)motion=vec2(.063*wind*t,-t*(.262+.251*seedV));
          if(kind==4)motion.y+=.151*sin(u*12.1+2.11*t);
          if(kind==5)motion.y+=t*.291;
          vec2 p=fract(position.xy+motion-eye.xy*.067)-.5;
          p*=2.91;
          float a=course.z+.122*sin(1.83*t+.39*seedV);
          p=mat2(cos(a),sin(a),-sin(a),cos(a))*p;
          float depth=.28+z*1.66;
          gl_Position=vec4(p/vec2(aspect,1.)/lens,0.,depth);
          float size=(.41+seedV*seedV)*(hail?.0124:.0056);
          gl_PointSize=clamp(resolution*size/depth,1.55,hail?32.:16.);
          opacity=sleet*cover*(1.-sweep)*smoothstep(0.,.153,z)*(1.-smoothstep(.57,.98,z));
       }`,
    fragmentShader:`
       uniform int kind,eventMode;
       uniform float flash,t;
       varying float seedV,opacity;
       void main(){
          vec2 p=gl_PointCoord*2.-1.;
          float a=t*(1.+seedV)+19.*seedV,cs=cos(a),sn=sin(a);
          p=mat2(cs,sn,-sn,cs)*p;
          bool hail=kind==0&&eventMode==1;
          float w=atan(p.y,p.x+.0001);
          float r=length(p)*(.993+.108*cos(5.*w)+.056*sin(7.*w+seedV));
          if(!hail)r=length(p*vec2(1.,kind==2?1.81:2.626));
          float alpha=1.-smoothstep(.68,.97,r);
          if(alpha<.008)discard;
          vec3 n=normalize(vec3(p,sqrt(max(.0,1.-r*r))));
          float diffuse=clamp(dot(n,vec3(-.423,-.762,.49)),.0,1.);
          vec3 c=mix(vec3(.213,.254,.317),vec3(.821,.952,1.1),diffuse);
          c+=.58*pow(diffuse,11.)+flash;
          if(hail)c+=vec3(.35,.241,.124)*smoothstep(.38,.8,r);
          if(kind==4)c*=vec3(.44,1.6,2.55);
          if(kind==5)c=vec3(2.27,.728,.14)*(1.13-r);
          gl_FragColor=vec4(c,alpha*opacity*(hail?.881:.696));
          #include <tonemapping_fragment>
          #include <colorspace_fragment>
       }`
 })
 const dust=new T.Points(geo,mat)
 dust.name='Cloud particles';dust.frustumCulled=false
 return dust
}
export function stormSky(renderer,noise){
 const target=new T.WebGLRenderTarget(1,1,{depthBuffer:false})
 const camera=new T.OrthographicCamera(-1,1,1,-1,0,1)
 const geo=new T.PlaneGeometry(2,2),size=new T.Vector2()
 const relative=new T.Quaternion(),rotation=new T.Matrix4()
 const uniforms={volume:{value:packedNoise(noise)},sky:{value:target.texture},viewToLocal:{value:new T.Matrix3()}}
 for(const key of ['t','age','depth','exitMix','aspect','lens','cover','flash','seed','kind','eye','course','eventMode','sleet','sweep','resolution','gust','burst','wind'])uniforms[key]={value:0}
 function layer(fragmentShader,transparent){
   const mesh=new T.Mesh(geo,new T.ShaderMaterial({
     uniforms,vertexShader:screen,fragmentShader,transparent,depthWrite:false,depthTest:false,
     defines:{STEPS:quality.modest?21:quality.mobile?27:43}
   }))
   mesh.frustumCulled=false
   return mesh
 }
 let probe,drops,carbon
 const volume=layer(weather,false),resolve=layer(compose,true),ice=iceDrift(uniforms)
 return (d,cam)=>{
   renderer.getDrawingBufferSize(size)
   const budget=quality.modest?104000:quality.mobile?211200:540000
   const ratio=Math.min(1,Math.sqrt(budget/(size.x*size.y)))
   target.setSize(Math.max(1,Math.round(size.x*ratio)),Math.max(1,Math.round(size.y*ratio)))
   relative.copy(d.base).invert().multiply(cam.quaternion)
   uniforms.viewToLocal.value.setFromMatrix4(rotation.makeRotationFromQuaternion(relative))
   const values={t:d.time,age:d.age,depth:d.depth,exitMix:d.exit,aspect:cam.aspect,
     lens:Math.tan(cam.fov*Math.PI/360),cover:d.cover,flash:d.flash,
     seed:17*d.kind,kind:d.kind,eye:d.eye,course:d.course,sleet:d.sleet,sweep:d.sweep,
     resolution:size.y,eventMode:d.mode,gust:d.gust,burst:d.burst,wind:[1.,-.72,.69,-1.52,1.18,-1.39][d.kind]}
   for(const key in values)uniforms[key].value=values[key]
   const previous=renderer.getRenderTarget(),clear=renderer.autoClear
   try{
      renderer.setRenderTarget(target)
      renderer.render(d.probe?(probe??=layer(instruments,false)):volume,camera)
      renderer.setRenderTarget(previous)
      renderer.autoClear=false
      renderer.render(resolve,camera)
      if(d.probe&&d.kind===1)renderer.render(drops??=precipitates(uniforms,true),camera)
      if(d.probe&&d.kind===3)renderer.render(carbon??=precipitates(uniforms,false),camera)
      if(d.sleet>.012)renderer.render(ice,camera)
   }finally{renderer.autoClear=clear;renderer.setRenderTarget(previous)}
 }
}
