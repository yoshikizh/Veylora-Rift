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
uniform int kind;
uniform vec3 track;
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
// Distant storm bands retain fine detail even at grazing angles.
vec3 deck(vec2 p,vec3 soot,vec3 sunlit){
 vec2 q=p*vec2(.84,1.23);
 float r=length(q);
 vec2 v=vortex(q);
 if(kind==1){q=turn(t*.027)*p;r=hexagon(q);v=vec2(q.x*.55,r*1.7);}
 if(kind==2){v=vec2(.24*p.x+t*.62,p.y*1.7);r=p.y;}
 if(kind==4)v=twins(q,r);
 if(kind==5)v=shear(q,r);
 float warp=fractal(vec3(v*.33,t*.05));
 float arm=kind==0||kind==3||kind==4?3.*atan(v.y,v.x):0.;
 float band=sin(arm+r*1.83+warp*4.8+.18*t);
 float streak=fractal(vec3(v*.98+warp*2.7,band*.47+t*.049));
 float lace=fractal(vec3(v*4.+3.1*streak,t*.12));
 float tone=.072+.205*band+.61*streak+.34*lace;
 if(kind!=2&&kind!=5)tone*=.18+.82*smoothstep(1.1,4.,r);
 if(kind==1)tone+=.38*exp(-abs(r-6.4)*2.);
 if(kind==3)tone*=.22+.78*smoothstep(4.,7.,r);
 if(kind==4)tone+=.37*exp(-abs(r-3.7)*1.3);
 if(kind==5)tone+=.18*sin(.86*r+warp*2.);
 vec3 c=mix(soot,sunlit,smoothstep(.16,1.,tone));
 if(kind==0)c*=mix(vec3(1.13,.25,.14),vec3(1.),smoothstep(2.4,9.4,r));
 return c;
}
float density(vec3 p,float lid){
 vec2 q=p.xz*vec2(.84,1.23);
 float r=length(q);
 vec2 cell=vortex(q);
 float wall=1.-smoothstep(.7,3.5,abs(r-5.9));
 if(kind==1){
    q=turn(.027*t)*p.xz;
    r=hexagon(q);cell=vec2(q.x*.75+t*.65,r*1.56);
    wall=1.-smoothstep(.52,2.32,abs(r-6.4));
 }else if(kind==2){
    cell=vec2(p.x*.29+.78*t,p.z*1.2);
    wall=.45+.3*sin(.85*p.z+.18*t);
 }else if(kind==3){
    cell.x+=1.4*t;
    wall=1.-smoothstep(.4,2.1,abs(r-6.75));
 }else if(kind==4){
    cell=twins(q,r);
    wall=1.-smoothstep(.42,2.24,abs(r-3.7));
 }else if(kind==5){
    cell=shear(q,r);
    wall=.22+.86*pow(abs(sin(r*.48)),5.);
 }
 vec3 a=vec3(cell.x,p.y,cell.y);
 a.x+=t*mix(-.17,.44,smoothstep(1.,3.7,p.y));
 float broad=noise(a*.32+seed);
 float fine=noise(a*.91+3.7*broad+.08*t);
 float billow=.68*broad+.32*fine;
 // Horizontal shear, convective towers and a broken upper deck.
 float arm=kind==0||kind==3||kind==4?3.*atan(cell.y,cell.x):0.;
 float stream=sin(arm+1.83*r+2.9*broad+.18*t);
 float bottom=2.17*wall-1.57+6.34*(billow-.5)+.69*stream;
 float top=4.13-4.8*(noise(a*vec3(.15,.42,.46)+21.)-.5)-.58*wall;
 float inside=max(bottom-p.y,p.y-top-15.*(1.-lid));
 if(inside<-.9)return 0.;
 float erosion=noise(a*2.64+fine*1.96)+.46*noise(a.zxy*6.2+t*.09);
 return smoothstep(-.77,1.32,inside+.95*(erosion-.75));
}
void main(){
 vec2 uv=(2.*st-1.)*vec2(aspect,1.)*lens;
 vec3 rd=viewToLocal*normalize(vec3(uv,-1.));
 float into=smoothstep(10.,19.5,age);
 // Do not integrate a solid ceiling between the eye and an overhead
 // observer. The upper deck closes in only after the ship passes below it.
 float lid=smoothstep(.56,.96,into)*(1.-smoothstep(.02,.44,exitMix));
 float pitch=mix(-.96,.04,into)+.094*sin(.77*t)*into+exitMix*.99;
 rd.yz=turn(pitch)*rd.yz;
 rd.xz=turn(.43*sin(.31*t)*into)*rd.xz;
 vec3 ro=track+vec3(2.32,1.53+9.6*(1.-into)+exitMix*8.,11.6);
 ro.x+=into*2.15*sin(.46*t);
 ro.y+=into*(.48*sin(.89*t)+.36*sin(1.52*t));
 // On approach the eye is several km wide. Once below the first bank
 // the ray origin moves along the local flow of the storm.
 vec3 lightDir=normalize(vec3(-.58,.48,-.66));
 float glint=pow(max(dot(rd,lightDir),0.),8.);
 vec3 bright=vec3(1.43,.89,.51),shade=vec3(.145,.041,.027),sky=vec3(.49,.19,.09);
 if(kind==1){bright=vec3(1.49,1.16,.64);shade=vec3(.109,.076,.048);sky=vec3(.42,.34,.18);}
 if(kind==2){bright=vec3(.59,1.19,1.25);shade=vec3(.021,.127,.158);sky=vec3(.12,.51,.55);}
 if(kind==3){bright=vec3(.62,.82,1.34);shade=vec3(.013,.031,.115);sky=vec3(.047,.15,.53);}
 if(kind==4){bright=vec3(.75,1.29,1.62);shade=vec3(.019,.065,.2);sky=vec3(.11,.36,.74);}
 if(kind==5){bright=vec3(1.62,.56,.84);shade=vec3(.109,.012,.117);sky=vec3(.62,.11,.28);}
 float daylight=1.-.89*depth;
 float horizon=exp(-3.9*abs(rd.y));
 vec3 farColor=mix(sky*.55,bright,.16+glint*.84+horizon*.5);
 if(rd.y<-.016){
   float d=(-2.6-ro.y)/rd.y;
   vec3 lower=deck(ro.xz+rd.xz*d,shade,bright);
   farColor=mix(lower,farColor,smoothstep(19.,82.,d));
 }
 farColor*=daylight;
 float fog=kind==2?.088:.019+depth*.035;
 // Stable sub-step jitter breaks up parallel sampling bands.
 float j=texture2D(volume,gl_FragCoord.xy/256.).r;
 float first=.17+j*mix(.04,.074,into),trans=1.;
 vec3 radiance=vec3(0.);
 float dist=first;
 for(int i=0;i<STEPS;i++){
   float stride=(.255+.067*dist)*(30./float(STEPS));
   vec3 p=ro+dist*rd;
   float dens=p.y>4.3&&lid<.01?0.:density(p,lid);
   if(dens>.008){
     float veil=density(p+.51*lightDir,lid);
     float direct=clamp(.39+1.31*(dens-veil)-.32*veil+.071*p.y,0.,1.);
     vec3 lit=mix(shade,bright,direct*direct*.91+.058)*(1.-.34*dens);
     lit+=bright*(.09+glint*.84)*max(0.,1.-veil*1.35);
     if(kind==0)lit*=mix(vec3(1.12,.39,.26),vec3(1.),smoothstep(2.6,8.2,length(p.xz)));
     if(kind==4)lit+=vec3(.035,.22,.29)*smoothstep(.32,.88,direct);
     if(kind==5)lit+=vec3(.44,.15,.026)*max(0.,direct-.32)*(.5+.5*sin(2.*p.y+.37*t));
     lit=mix(lit,sky,.74*(1.-exp(-fog*dist)))*daylight;
     float pulse=exp(-.035*dot(p-vec3(ro.x-3.,1.,ro.z-6.),p-vec3(ro.x-3.,1.,ro.z-6.)));
     lit+=flash*vec3(.58,.72,1.18)*(.13+2.4*pulse);
     float alpha=1.-exp(-dens*stride*1.32);
     radiance+=trans*alpha*lit;
     trans*=1.-alpha;
     if(trans<.016)break;
   }
   dist+=stride;
 }
 radiance+=trans*(farColor+flash*vec3(.37,.5,.95));
 gl_FragColor=vec4(sqrt(max(radiance,vec3(0.))*.25),1.);
}
`

// Resolve thin ice trails and forked lightning at display resolution rather
// than forcing the expensive volume pass to run at full device pixel ratio.
const compose=`
varying vec2 st;
uniform sampler2D sky;
uniform float cover,flash,burst,t,aspect,gust,depth,wind;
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
 float angle=.47+wind*.38+sin(t*.63)*.15;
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
 vec3 raw=texture2D(sky,st).rgb*.6+around*.1;
 vec3 color=raw*raw*4.;
 if(flash>.002){
   float x=p.x+.23*min(aspect,1.)+.09*sin(burst*31.)-.12*p.y;
   float vein=abs(x-crack(p.y));
   float fork=abs(x+.43*(.19-p.y)-crack(p.y*.86+.014));
   float bolt=exp(-vein*580.)+.27*exp(-vein*46.);
   bolt+=.59*exp(-fork*660.)*(1.-smoothstep(.08,.19,p.y));
   color+=vec3(.54,.71,1.)*flash*bolt*4.1*smoothstep(-.29,-.02,p.y);
 }
 color+=vec3(.7,.84,1.)*(trails(p,1.)+trails(p,1.94))*(.06+.79*gust);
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
export function stormSky(renderer,noise){
 const target=new T.WebGLRenderTarget(1,1,{depthBuffer:false})
 const camera=new T.OrthographicCamera(-1,1,1,-1,0,1)
 const geo=new T.PlaneGeometry(2,2),size=new T.Vector2()
 const relative=new T.Quaternion(),rotation=new T.Matrix4()
 const uniforms={volume:{value:packedNoise(noise)},sky:{value:target.texture},viewToLocal:{value:new T.Matrix3()}}
 for(const key of ['t','age','depth','exitMix','aspect','lens','cover','flash','seed','kind','track','gust','burst','wind'])uniforms[key]={value:0}
 function layer(fragmentShader,transparent){
   const mesh=new T.Mesh(geo,new T.ShaderMaterial({
     uniforms,vertexShader:screen,fragmentShader,transparent,depthWrite:false,depthTest:false,
     defines:{STEPS:quality.modest?17:quality.mobile?22:32}
   }))
   mesh.frustumCulled=false
   return mesh
 }
 const volume=layer(weather,false),resolve=layer(compose,true)
 return (d,cam)=>{
   renderer.getDrawingBufferSize(size)
   const budget=quality.modest?108000:quality.mobile?222000:570000
   const ratio=Math.min(1,Math.sqrt(budget/(size.x*size.y)))
   target.setSize(Math.max(1,Math.round(size.x*ratio)),Math.max(1,Math.round(size.y*ratio)))
   relative.copy(d.base).invert().multiply(cam.quaternion)
   uniforms.viewToLocal.value.setFromMatrix4(rotation.makeRotationFromQuaternion(relative))
   const values={t:d.time,age:d.age,depth:d.depth,exitMix:d.exit,aspect:cam.aspect,
     lens:Math.tan(cam.fov*Math.PI/360),cover:d.cover,flash:d.flash,
     seed:17*d.kind,kind:d.kind,track:d.track,gust:d.gust,burst:d.burst,wind:[1.,-.72,.69,-1.52,1.18,-1.39][d.kind]}
   for(const key in values)uniforms[key].value=values[key]
   const previous=renderer.getRenderTarget(),clear=renderer.autoClear
   try{
      renderer.setRenderTarget(target)
      renderer.render(volume,camera)
      renderer.setRenderTarget(previous)
      renderer.autoClear=false
      renderer.render(resolve,camera)
   }finally{renderer.autoClear=clear;renderer.setRenderTarget(previous)}
 }
}
