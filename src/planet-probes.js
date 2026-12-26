import * as T from 'three'
import {seeded} from './dynamics.js'
import {quality} from './quality.js'

// The infrared views and laboratory analogues have their own optics. Source
// links and the observational status of each are in atmospheric-paths.js.
const common=`
uniform float t,age,depth,lens,aspect,cover,sweep;
uniform int kind;
uniform vec3 course,eye;
uniform mat3 viewToLocal;
mat2 rotate2(float a){float c=cos(a),s=sin(a);return mat2(c,s,-s,c);}
vec3 observe(vec3 d){
   d=viewToLocal*d;
   d.xy=rotate2(course.z)*d.xy;
   d.yz=rotate2(course.x)*d.yz;
   d.xz=rotate2(course.y)*d.xz;
   return d;
}
`

export const instruments=common+`
varying vec2 st;
uniform sampler2D volume;
const float PI=3.14159265;
float density(vec3 v){
   vec3 i=floor(v),p=fract(v);
   p=p*p*(3.-2.*p);
   vec2 coord=(i.xy+vec2(37.,71.)*i.z+p.xy+.5)/256.;
   vec2 k=texture2D(volume,coord).rg;
   return mix(k.x,k.y,p.z);
}
float flow(vec3 p){
   float f=.54*density(p);
   p=p.zyx*2.38+23.44;f+=.263*density(p);
   p=p.yzx*1.98+57.12;f+=.138*density(p);
   return f+.059*density(p*2.13);
}

// Sample the closest member of the circumpolar ring, or the polar cyclone
// itself. Fade ribbons into a common background at the cell boundaries.
vec3 polarScan(vec3 o,vec3 d){
   float dist=max(.0,o.y)/max(.023,-d.y);
   vec2 q=o.xz+d.xz*dist;
   vec2 p=rotate2(.037*t)*q;
   float octant=6.2831853/8.;
   float sector=mod(floor(atan(p.y,p.x+.00001)/octant+.5),8.)*octant;
   vec2 hub=6.91*vec2(cos(sector),sin(sector));
   bool polar=length(p)<length(p-hub);
   // The central cyclone has no octants. Assign a single phase and
   // noise slice even when the view crosses the wrapping longitude.
   if(polar)sector=0.;
   vec2 local=polar?p:p-hub;
   float size=polar?3.35:2.55+.13*cos(3.*sector);
   float rho=length(local)/size;
   float r=length(p);
   float ang=atan(local.y,local.x+.000001);
   float shear=(polar?.44:.69)*t+sector*4.;
   float edge=flow(vec3(p*1.46,.06*t));
   float arms=smoothstep(0.,.14,rho)*sin(3.*ang+shear*3.-rho*11.+.89*sin(6.2*rho+ang));
   vec2 v=rotate2(shear-rho*3.7+.074*arms)*local;
   float x=flow(vec3(v*1.116,sector+.041*t));
   float y=flow(vec3(v*3.06+1.93*x,.024*t));
   float fill=1.-smoothstep(.62,.964,rho+.031*(edge-.5));
   float eyeWall=exp(-pow(abs(rho-.284)*6.3,2.));
   float seams=abs(sin(6.*v.y+x*2.1+1.41*y));
   float cloud=.68*x+.32*y+.083*arms+.092*eyeWall-.23*exp(-29.*rho*rho);
   float jet=.31+.29*edge+.14*sin(r*3.36+edge*5.71-.24*t)+.16*sin(p.y+.29*t+edge*6.);
   float temp=1.-mix(jet,cloud,fill);
   temp+=.14*(y-.5)*fill-.07*seams*fill;
   vec3 thermal=mix(vec3(.017,.004,.007),vec3(.71,.093,.012),smoothstep(.183,.539,temp));
   thermal=mix(thermal,vec3(2.05,1.12,.136),smoothstep(.51,.73,temp));
   thermal+=vec3(.69,.779,.614)*smoothstep(.691,.846,temp);
   float view=(1.-smoothstep(18.,42.,r))*smoothstep(.0,.28,-d.y);
   return mix(vec3(.046,.009,.004),thermal,view);
}

// An auroral sheet rising from each bright magnetic latitude. The quiet
// interval between them stays dark even when the camera turns into the sky.
vec3 auroralScan(vec3 o,vec3 d){
   vec3 centre=vec3(0.,-62.,0.);
   vec3 offset=o-centre;
   float b=dot(offset,d),k=b*b-dot(offset,offset)+3844.;
   float hit=k>0.?-b-sqrt(k):180.;
   if(hit<0.)hit=180.;
   vec3 color=vec3(.0014,.0031,.015);
   if(hit<180.){
      vec3 p=o+hit*d;
      float wave=flow(vec3(p.x*.114,p.z*.38+.021*t,.065*t));
      float glow=pow(1.-max(.0,dot(-d,normalize(p-centre))),3.);
      color=vec3(.014,.087,.198)*(.55+wave)+glow*vec3(.07,.34,.45);
   }else{
      vec2 sky=vec2(atan(d.z,d.x),asin(clamp(d.y,-1.,1.)))*244.46;
      float lamp=density(vec3(floor(sky),91.));
      color+=vec3(.71,.87,1.)*pow(lamp,38.)*exp(-24.*dot(fract(sky)-.5,fract(sky)-.5));
   }
   float dist=.12;
   vec3 glow=vec3(0.);
   for(int i=0;i<STEPS;i++){
      float stride=(.114+.085*dist)*42./float(STEPS);
      dist+=stride;
      if(dist>=hit||dist>39.)break;
      vec3 p=o+dist*d;
      float h=length(p-centre)-62.;
      if(h<.11||h>7.3)continue;
      float az=p.x+.61*p.z;
      float shift=.45*sin(.68*az+.41*t)+.17*cos(1.83*az-.81*t)+.23*h;
      float lat=p.z+.025*p.x*p.x+.24*p.x+shift;
      float sheet=abs(lat+2.18)-3.46;
      float veil=.34+.16*h;
      float column=exp(-abs(sheet)/veil);
      float stria=density(vec3(2.19*az-.48*t,.07*h,.18*t));
      float ripple=density(vec3(.56*az+.26*t,h*.104,.071*t));
      float band=column*(.14+.89*stria)*(.29+1.45*ripple);
      float line=smoothstep(.38,.83,h)*exp(-.63*abs(h-.97))*(1.-smoothstep(4.4,7.,h));
      vec3 hue=mix(vec3(.02,1.17,1.19),vec3(.58,.153,1.32),smoothstep(.59,2.69,h));
      glow+=hue*line*band*stride;
   }
   return color+1.29*(1.-exp(-glow));
}

// Pressure-cell illustrations. The fall direction is gravitational, whereas
// the background trace is slowly advected in the carrier fluid.
vec3 deepFluid(vec3 o,vec3 d){
   bool he=kind==1;
   vec3 warm=he?vec3(1.42,.688,.133):vec3(.166,.675,1.32);
   vec3 shadow=he?vec3(.047,.007,.003):vec3(.003,.008,.044);
   vec3 light=normalize(vec3(-.56,.51,-.519));
   vec3 radiance=vec3(0.);
   float through=1.;
   for(int i=0;i<17;i++){
      float ds=.24+.065*float(i);
      float r=(.247+.0325*float(i))*float(i);
      vec3 p=o+(.24+r)*d;
      vec3 lane=he?p*vec3(.52,.123,.61):p*vec3(.33,.67,.25);
      lane.y+=t*(he?.179:.056);
      lane.z+=.6*sin(.46*p.y+.18*t);
      float twist=density(lane);
      float band=density(lane.zxy*1.88+twist*2.14);
      float streak=density(lane*3.07+2.19*band);
      float grain=.51*twist+.31*band+.18*streak;
      float mass=smoothstep(.27,.81,grain);
      float trace=he?exp(-11.2*abs(grain-.482)):pow(abs(cos(grain*11.+p.y-.18*t)),12.);
      float alpha=1.-exp(-ds*(.036+.18*mass+.076*trace));
      float direct=.21+.84*pow(max(.0,dot(d,light)),7.)+.34*d.y;
      float energy=(.059+.83*mass*mass+.34*trace)*max(.099,direct);
      radiance+=through*alpha*(shadow+warm*energy);
      through*=1.-alpha;
   }
   return radiance+through*mix(shadow,warm,pow(max(.0,dot(d,light)),3.));
}
void main(){
   vec3 ray=observe(normalize(vec3((2.*st-1.)*vec2(aspect,1.)*lens,-1.)));
   vec3 rgb=kind==0?polarScan(eye,ray):kind==2?auroralScan(eye,ray):deepFluid(eye,ray);
   gl_FragColor=vec4(.5*sqrt(max(vec3(0.),rgb)),1.);
}
`

// Shared shapes, independently moving instances. The enlarged drops refract
// the actual field rendered behind them. Carbon uses flat octahedral facets.
export function precipitates(uniforms,helium){
 const count=Math.round(quality.particles*(helium?871:596)),rnd=seeded(41803)
 const basic=helium?new T.SphereGeometry(1,10,7):new T.OctahedronGeometry(1,0)
 const geo=new T.InstancedBufferGeometry()
 if(basic.index)geo.setIndex(basic.index)
 for(const name of ['position','normal'])geo.setAttribute(name,basic.getAttribute(name))
 const data=Float32Array.from({length:count*4},()=>rnd())
 geo.setAttribute('grain',new T.InstancedBufferAttribute(data,4))
 geo.instanceCount=count
 const mat=new T.ShaderMaterial({
   uniforms,transparent:true,depthWrite:false,depthTest:false,
   vertexShader:common+`
    attribute vec4 grain;
    varying vec3 n,eyeDir;
    varying float amount;
    varying vec2 at;
    void main(){
       float g=grain.w,w=grain.x;
       vec3 p=grain.xyz*20.;
       float vel=kind==1?1.61+3.49*g:.79+2.36*g;
       p.y-=t*vel;
       p.x+=.47*sin(w*24.+.6*t)+.042*t;
       p.z+=.4*cos(w*46.+.41*t);
       p=mod(p-eye+10.,20.)-10.;
       float z=length(p);
       amount=(1.-smoothstep(6.,10.,z))*smoothstep(.71,1.8,z);
       amount*=cover*(1.-sweep)*smoothstep(6.6,14.,age);
       vec3 v=position;
       n=normal;
       if(kind==1){
          float shape=1.05+.17*sin(t*3.+w*9.);
          v.y*=shape;n.y/=shape;
       }else{
          mat2 a=rotate2(t*(.16+g)+43.*w),b=rotate2(t*.33+g*7.);
          v.xy=a*v.xy;v.yz=b*v.yz;
          n.xy=a*n.xy;n.yz=b*n.yz;
       }
       float extent=(.028+.133*g*g)*(kind==1?1.:.773)*(.59+.75*smoothstep(7.,25.,age));
       vec3 point=p+v*extent;
       eyeDir=normalize(-point);
       // Invert the ray rotations in the same order as the background pass.
       point.xz=rotate2(-course.y)*point.xz;
       point.yz=rotate2(-course.x)*point.yz;
       point.xy=rotate2(-course.z)*point.xy;
       point=transpose(viewToLocal)*point;
       gl_Position=vec4(point.xy/(lens*vec2(aspect,1.)),0.,-point.z);
       at=.5+.5*gl_Position.xy/max(.1,-point.z);
    }`,
   fragmentShader:common+`
    varying vec3 n,eyeDir;
    varying vec2 at;
    varying float amount;
    uniform sampler2D sky;
    void main(){
       if(amount<.023)discard;
       vec3 N=normalize(n),v=normalize(eyeDir);
       float edge=pow(1.-clamp(dot(N,v),0.,1.),2.);
       vec3 direction=reflect(-v,N);
       float gloss=max(.0,dot(direction,normalize(vec3(-.56,.51,-.519))));
       vec3 background=texture2D(sky,clamp(at+.146*N.xy,vec2(.0),vec2(1.))).rgb;
       vec3 col=background*background*3.83;
       if(kind==1){
          col=col*.72+vec3(.116,.031,.008);
          col+=vec3(1.4,.927,.51)*(edge*.83+2.79*pow(gloss,41.));
       }else{
          vec3 glow=vec3(.72,1.02,1.6);
          col*=.44+1.21*abs(direction.y);
          col+=glow*(.19+.33*direction.x+.74*edge+1.33*pow(gloss,7.));
          col=max(vec3(.027,.075,.161),col);
       }
       gl_FragColor=vec4(col,amount*(kind==1?.67:.91));
       #include <tonemapping_fragment>
       #include <colorspace_fragment>
    }`
 })
 const mesh=new T.Mesh(geo,mat)
 mesh.frustumCulled=false
 return mesh
}
