import * as T from 'three'
import {quality} from './quality.js'
import {seaLevel} from './island.js'

const surface=`
 uniform float seconds;
 uniform vec3 jet;
 varying vec3 point,largeNormal;
 varying vec4 screenPos;
 varying vec3 surf;
`

const vertex=coast=>surface+coast.shader+`
 #include <common>
 #include <shadowmap_pars_vertex>
 // Horizontal orbital displacement narrows the crest of each train of waves.
 void swell(vec2 q,vec2 dir,float k,float a,float speed,inout vec3 disp,inout vec2 slope){
    float phase=k*dot(q,dir)-seconds*speed;
    float h=a*sin(phase),tilt=a*cos(phase);
    disp+=vec3(.83*dir.x*tilt,h,.83*dir.y*tilt);
    slope+=dir*k*tilt/(1.-.83*k*h);
 }
 void main(){
    vec2 q=position.xz;
    float r=coastline(q);
    float front,left,back;
    float h=swash(q,seconds,r,front);
    vec2 stepX=vec2(.16,0.);
    float dx=swash(q+stepX,seconds,coastline(q+stepX),left);
    float dz=swash(q+stepX.yx,seconds,coastline(q+stepX.yx),back);
    vec2 shoreSlope=vec2(dx-h,dz-h)/.16;
    vec2 grad=vec2(0.);
    vec3 disp=vec3(0.);
    ${coast.bands.map(([x,z,k,a,w])=>'swell(q,vec2('+x+','+z+'),'+k+','+a+','+w+',disp,grad);').join('\n    ')}
    float wind=.145*smoothstep(59.,77.,r)+.855*smoothstep(73.,119.,r);
    #ifdef BREAKERS
       wind*=.54+.46*smoothstep(63.,83.,length(q));
    #endif
    float distant=1.-smoothstep(172.,455.,length(q));
    vec2 d=q-jet.xy;
    float radial=length(d);
    float wash=jet.z*exp(-.035*radial*radial);
    float ring=radial*3.57-7.8*seconds;
    vec3 p=position;
    p.xz+=disp.xz*wind*distant;
    p.y=mix(h,${seaLevel},smoothstep(61.,84.,r))+disp.y*wind*distant+wash*(.097*sin(ring)-.118);
    vec2 slopes=mix(shoreSlope,vec2(0.),smoothstep(61.,84.,r))+grad*wind*distant;
    slopes+=.345*cos(ring)*wash*d/max(.12,radial);
    largeNormal=normalize(vec3(-slopes.x,1.,-slopes.y));
    point=p;surf=vec3(r,front,disp.y);
    vec4 worldPosition=modelMatrix*vec4(p,1.);
    vec3 transformedNormal=normalMatrix*largeNormal;
    #include <shadowmap_vertex>
    screenPos=projectionMatrix*viewMatrix*worldPosition;
    gl_Position=screenPos;
 }`

const fragment=surface+`
 #include <common>
 #include <packing>
 #include <shadowmap_pars_fragment>
 uniform bool receiveShadow;
 #include <shadowmask_pars_fragment>
 uniform vec3 sun,haze;
 uniform vec4 siteWeather;
 uniform sampler2D windTile,tideAtlas,bedView,bedDepth,islandView;
 uniform float viewStrength;
 uniform mat4 coastVP;
 uniform vec2 bedRange;
 uniform vec4 ripples[8],wake[12];
 uniform float trail;
 uniform vec3 boot;
 float margin(vec2 uv){
    return smoothstep(.001,.041,min(min(uv.x,uv.y),min(1.-uv.x,1.-uv.y)));
 }
 float floorZ(vec2 uv){
    float d=texture2D(bedDepth,uv).r;
    return bedRange.x*bedRange.y/max(.0001,bedRange.y-d*(bedRange.y-bedRange.x));
 }
 void main(){
    float t=seconds;
    vec2 q=point.xz;
    vec3 line=cameraPosition-point;
    float d=length(line),r=surf.x,dist=length(q);
    vec3 v=line/d;
    vec4 state=texture2D(tideAtlas,q/192.+.5);
    float shoal=1.-smoothstep(80.,96.,dist);
    float depth=max(.0,point.y-(2.*state.r-1.65)+5.7*smoothstep(64.,100.,dist)+5.*smoothstep(90.,143.,dist));
    float reach=1.-smoothstep(21.,121.,d);
    float detail=1.-smoothstep(1.6,23.,d);
    float foamTrail=state.g*shoal,rock=state.b*shoal;
    #ifdef BREAKERS
       vec2 advect=q+vec2(.74,-1.27)*t;
    #elif defined(BIO_BAY)
       vec2 advect=q+vec2(-.117,-.172)*t;
    #else
       vec2 advect=q+vec2(.244,-.536)*t;
    #endif
    vec4 a=texture2D(windTile,advect*vec2(.049,.077));
    vec4 b=texture2D(windTile,vec2(.094*q.x-.039*q.y,.051*q.x+.126*q.y)+vec2(-.037,-.046)*t+.064*a.r);
    #if defined(BREAKERS) || defined(BIO_BAY)
       // Shear the two finer scales by the waves above them. A single
       // repeated texture at boot scale otherwise reads as a tiled pattern.
       vec2 roll=vec2(.258*q.x+.193*q.y,.193*q.x-.258*q.y);
       vec4 c=texture2D(windTile,roll+vec2(-.082,.061)*t+.131*vec2(b.r,a.r));
       vec2 eddy=.24*vec2(b.r,c.r)+.125*vec2(c.r,a.r);
       vec4 flecks=texture2D(windTile,q*.94+vec2(.036,-.08)*t+eddy);
    #else
       vec4 c=texture2D(windTile,.32*q.yx+vec2(-.082,.061)*t+.052*b.r);
       vec4 flecks=texture2D(windTile,q*.94+vec2(.036,-.08)*t+.062*c.r);
    #endif
    float chop=(.37+.46*smoothstep(.07,1.74,depth)+.34*smoothstep(65.,111.,r));
    vec2 grain=.173*(a.gb-.5)+.128*(b.gb-.5)+.096*(c.bg-.5)+.046*(flecks.gb-.5)*detail;
    #ifdef BREAKERS
       chop*=1.31;
    #elif defined(BIO_BAY)
       chop*=.51;
    #endif
    vec2 bump=chop*grain;
    float flash=.0;
    float agitation=.0;
    // Resolved pulses from alternating boots. Integrate the crests in
    // world metres so they stay behind when the astronaut leaves the water.
    if(length(q-boot.xy)<9.&&boot.z>0.){
       for(int j=0;j<8;j++){
          vec4 pulse=ripples[j];
          float age=t-pulse.z;
          if(age<0.||age>2.22)continue;
          vec2 off=q-pulse.xy;
          float radial=max(.017,length(off));
          #ifdef BIO_BAY
             float wave=radial-.054-age*1.13;
          #else
             float wave=radial-.054-age*1.34;
          #endif
          float front=exp(-wave*wave/(.009+.017*age));
          float power=pulse.w*(1.-smoothstep(.0,2.22,age));
          bump+=off/radial*(.33*cos(31.*wave)*front+.081*sin(40.*wave)*exp(-5.*abs(wave)))*power;
          agitation+=front*power*max(.0,1.-age*1.2);
          #ifdef BIO_BAY
             // Disturbed plankton lights the expanding rim and then the
             // turbulent pool left by a boot, even after the ripples flatten.
             flash+=power*(1.16*front+.54*exp(-radial*radial/(.078+.49*age)));
          #endif
       }
    }
    float delta=length(q-jet.xy);
    float down=jet.z*exp(-delta*delta*.028);
    bump+=down*grain*3.9;
    // Compress the overlapping jets into a broken, aerated ring. Sum the
    // slopes but bound white coverage when many wake samples overlap.
    float churn=down*(.22+1.14*smoothstep(.94,2.35,delta));
    if(trail>.5&&delta<56.){
       for(int j=0;j<12;j++){
          vec4 hit=wake[j];
          float age=t-hit.z;
          if(age<0.||age>1.91)continue;
          vec2 at=q-hit.xy;
          float radius=length(at);
          float spread=radius-2.4-4.2*age;
          float trace=hit.w*(1.-smoothstep(.05,1.91,age))*exp(-spread*spread*.34);
          bump+=trace*(1.37*grain+.05*sin(spread*7.)*at/max(.1,radius));
          churn+=.28*trace;
       }
    }
    vec3 N=normalize(largeNormal+vec3(bump.x,0.,bump.y));
    vec3 R=reflect(-v,N);
    float viewCos=clamp(dot(N,v),.0,1.);
    float fresnel=.021+.957*pow(1.-viewCos,5.);
    float lit=getShadowMask();
    float gold=1.-smoothstep(.102,.55,sun.y);
    vec3 light=mix(vec3(1.,.974,.881),vec3(1.,.53,.211),gold);
    float relief=smoothstep(.24,.95,a.r+.24*b.r);
    #ifdef BIO_BAY
       light=vec3(.48,.73,1.);
       vec3 seabed=vec3(.062,.051,.119);
    #elif defined(BREAKERS)
       light=mix(vec3(.91,.98,1.),vec3(1.,.734,.51),gold);
       vec3 seabed=vec3(.56,.287,.094);
    #else
       vec3 seabed=vec3(.69,.56,.368);
    #endif
    seabed*=.53+.58*b.r+.33*c.r;
    float path=min(16.,depth/max(.21,v.y));
    // Refract the actual bottom. Reject rays which crossed a foreground
    // silhouette, instead of leaking the pilot or a dry rock into the sea.
    vec2 bend=(mat3(viewMatrix)*vec3(N.x,0.,N.z)).xy;
    if(viewStrength>.001&&depth<6.9){
       vec2 uv=screenPos.xy/screenPos.w*.5+.5;
       float original=floorZ(uv)-screenPos.w;
       vec2 offset=-bend*min(.16,1.3*depth/max(d,1.))*smoothstep(.0,.15,depth);
       vec2 probe=uv+offset;
       float test=floorZ(probe)-screenPos.w;
       float usable=smoothstep(.02,.18,test)*(1.-smoothstep(.32,1.45,abs(test-original)))*margin(probe);
       vec2 tap=uv+offset*usable;
       float along=max(.0,floorZ(tap)-screenPos.w);
       float valid=viewStrength*(1.-smoothstep(26.,83.,along))*smoothstep(.0,.11,original+.055);
       seabed=mix(seabed,texture2D(bedView,tap).rgb,valid);
       path=mix(path,min(along,depth*4.8+.07),valid);
    }
    // Relative extinction of red, green and blue over the optical path.
    #ifdef BREAKERS
       vec3 trans=exp(-path*vec3(2.19,.77,.64));
    #elif defined(BIO_BAY)
       vec3 trans=exp(-path*vec3(1.63,.348,.232));
    #else
       vec3 trans=exp(-path*vec3(1.72,.436,.263));
    #endif
    float bank=mix(.46,1.,relief);
    float reefPatch=smoothstep(.46,.68,a.r*.65+b.r*.35+.069*c.r);
    float reefShade=reefPatch*smoothstep(.31,.71,depth)*(1.-smoothstep(2.8,6.25,depth));
    #ifdef BREAKERS
       vec3 scatter=mix(vec3(.013,.266,.267)*(.7+.47*bank),vec3(.003,.041,.079),smoothstep(.27,3.1,depth+.33*b.r));
       scatter*=1.-.43*reefShade;
       scatter=mix(scatter,vec3(.009,.051,.089),smoothstep(107.,214.,dist));
    #elif defined(BIO_BAY)
       vec3 scatter=mix(vec3(.004,.143,.174)*(.7+.38*bank),vec3(.004,.018,.068),smoothstep(.3,2.6,depth+.21*b.r));
       scatter*=1.-.46*reefShade;
       scatter=mix(scatter,vec3(.012,.008,.051),smoothstep(87.,197.,dist));
    #else
       vec3 scatter=mix(vec3(.009,.465,.448)*(.69+.42*bank),vec3(.003,.046,.125),smoothstep(.44,6.45,depth+b.r*.54));
       scatter*=1.-.53*reefShade;
       scatter=mix(scatter,vec3(.002,.027,.075),smoothstep(107.,214.,dist));
    #endif
    scatter*=mix(vec3(1.),vec3(.56,.54,.61),gold);
    vec3 water=seabed*trans+scatter*(1.-trans)*(.58+.42*lit);
    vec2 cloudAt=q*.0036+vec2(-.003,.0011)*seconds;
    water*=1.-.179*smoothstep(.49,.721,texture2D(windTile,cloudAt).r)*smoothstep(.04,.34,sun.y);
    #ifdef BIO_BAY
       vec3 sky=mix(haze,vec3(.028,.023,.095),smoothstep(-.06,.52,R.y));
       fresnel=.068+.899*pow(1.-viewCos,3.72);
    #else
       #ifdef BREAKERS
         water+=vec3(.008,.055,.053)*smoothstep(.062,.41,path)*(1.-smoothstep(1.,3.81,path));
       #else
         water+=vec3(.002,.091,.087)*smoothstep(.0,.46,path)*(1.-smoothstep(1.4,5.1,path));
       #endif
       vec3 sky=mix(haze,mix(vec3(.064,.29,.59),vec3(.16,.21,.34),gold),smoothstep(-.04,.66,R.y));
    #endif
    if(viewStrength>.001){
       vec4 projected=coastVP*vec4(q.x,${seaLevel},q.y,1.);
       vec2 at=projected.xy/max(.01,projected.w)*.5+.5;
       at+=vec2(-bend.x,bend.y)*(.065+.135*viewCos);
       sky=mix(sky,texture2D(islandView,at).rgb,viewStrength*margin(at)*smoothstep(.05,.55,projected.w));
    }
    water=mix(water,sky,clamp(fresnel,.0,.98));
    float alignment=clamp(dot(sun,R),.0,1.);
    float glint=.5*pow(alignment,40.)+2.75*pow(alignment,342.)+10.*pow(alignment,1450.);
    #ifdef BIO_BAY
       glint*=.42;
    #endif
    water+=light*lit*glint*mix(.36,1.,reach);
    // The active crest rides onto the slope, leaving fine broken ribbons
    // of foam which drift seaward and die down in the retreating sheet.
    float wash=.38*a.r+.35*b.r+.27*c.r;
    #if defined(BREAKERS) || defined(BIO_BAY)
       // Leave open seams in spent foam and keep tight bubbles at the lip.
       float loose=smoothstep(.33,.73,.71*flecks.r+.29*b.r);
       float lace=.19*b.a+.22*c.a+.29*flecks.a+(.15+.28*c.a)*loose;
    #else
       float lace=.28*b.a+.43*c.a+.29*flecks.a;
    #endif
    float edge=depth+.067*(c.r-.46)+.026*(flecks.r-.42);
    float lip=1.-smoothstep(.008,.084,edge);
    float spilling=smoothstep(.57,.98,surf.y+.43*(wash-.48))*(1.-smoothstep(.23,.67,depth));
    #ifdef BREAKERS
       // A curling break over the curved shoal and intermittent ocean
       // whitecaps. Thin sun-facing wave tops transmit green light.
       float bar=1.-smoothstep(1.5,8.1,abs(r-69.+.87*sin(.391*q.x)+3.1*(a.r-.5)));
       float tumble=surf.y+.57*(b.r-.5)+.17*sin(.48*q.x+.47*t+1.9*c.r);
       float breaks=bar*smoothstep(.39,.93,tumble)+.87*smoothstep(.96,1.53,surf.z+.62*(wash-.46))*smoothstep(74.,103.,r);
       float crest=smoothstep(.36,1.,surf.y)*(1.-smoothstep(72.,87.,r))+smoothstep(.51,1.39,surf.z)*smoothstep(71.,99.,r);
       water+=vec3(.018,.235,.169)*crest*(.47+.53*lit)*(1.-viewCos*.54)*smoothstep(.061,.36,depth);
       spilling+=.46*smoothstep(.47,.88,tumble)*smoothstep(.16,.36,depth)*(1.-smoothstep(.57,.93,depth));
    #elif defined(BIO_BAY)
       float breaks=.31*smoothstep(.74,1.,surf.y)*smoothstep(75.,89.,r);
    #else
       float reef=1.-smoothstep(1.1,7.4,abs(r-93.+4.4*sin(.139*q.x)+3.1*cos(.08*q.y)+6.2*(a.r-.5)+2.2*sin(.66*t+.06*q.x)));
       float breaks=reef*smoothstep(.26,.79,wash+.47*surf.z)+smoothstep(.67,1.03,surf.z+.41*(b.r-.5))*smoothstep(78.,115.,r);
    #endif
    #ifdef BREAKERS
       float impact=mix(surf.y,surf.z,smoothstep(67.,85.,r));
       float splash=rock*(.23+.96*smoothstep(.18,1.1,impact+.52*b.r));
    #else
       float splash=rock*(.27+.72*smoothstep(.18,.99,surf.y+.52*b.r));
    #endif
    float froth=smoothstep(.24,.76,.54*c.r+.21*flecks.r+.25*lace+.07);
    float jets=(1.-exp(-1.62*churn))*(.18+.96*froth);
    float shore=.672*lip+.395*foamTrail+.52*spilling+.734*breaks+.81*splash;
    float foam=shore+.79*agitation+.96*jets;
    float cover=smoothstep(.257,.882,foam+1.24*(wash-.49)+.67*(lace-.33)+.17*(flecks.r-.48));
    #ifdef BREAKERS
       cover*=.31+.35*loose+.14*flecks.a+.14*c.a*loose+.21*froth;
    #else
       cover*=.4+.39*smoothstep(.31,.83,flecks.r)+.23*c.a+.09*froth;
    #endif
    vec3 white=mix(vec3(.88,1.06,1.15),vec3(1.23,1.27,1.24),wash)*(.41+.59*lit)*mix(vec3(1.),light,.55*gold);
    vec3 col=mix(water,white,min(1.,cover));
    #ifdef BIO_BAY
       // Light follows disturbed water rather than a fixed colour on a mesh.
       // Sheltered eddies draw filament trails along the two winding channels.
       vec2 slip=q*vec2(.072,.091)+.214*vec2(b.r,a.r)+vec2(.014,.009)*t;
       vec4 drift=texture2D(windTile,slip);
       float ribbon=abs(sin(.58*q.x+.168*q.y+.246*t+5.82*drift.r+1.47*c.r));
       float colony=smoothstep(.41,.73,.69*drift.r+.31*b.r+.12*c.r);
       float veins=(1.-smoothstep(.01,.34,ribbon))*colony;
       float sparks=smoothstep(.66,.822,.61*flecks.r+.19*c.r+.2*b.r+.134*flecks.a);
       sparks*=.32+.78*smoothstep(.13,.72,abs(flecks.g-flecks.b)+.33*flecks.a);
       float foamGlow=lip*.53+foamTrail*.79+spilling*.39+splash*.69;
       float glow=(foamGlow*(.15+.57*lace+.62*sparks)+(.47*veins+.09*colony)*smoothstep(.049,.37,depth))*shoal;
       float surge=1.-exp(-1.28*flash-1.59*churn);
       vec3 colour=mix(vec3(.022,.34,1.1),vec3(.008,1.57,.98),smoothstep(.19,.75,c.r+.42*foamGlow));
       vec3 lights=colour*(glow+surge*(.39+.64*lace+.55*drift.r));
       lights+=vec3(.23,1.55,1.37)*sparks*(.47*colony+1.28*surge+.52*foamGlow);
       col=mix(water,vec3(.135,.37,.536),.41*cover)+lights;
       if(siteWeather.z>1.5){
          float pulse=.76+.42*cos(1.7*t-.43*r+3.8*drift.r);
          col+=colour*pulse*(glow*1.85+1.36*surge+.76*veins+.93*foamGlow+.26*colony);
       }
    #endif
    if(siteWeather.x>.001){
       // Expand the rings in world coordinates, varying the phase per cell.
       vec2 grid=2.35*q;
       vec2 cell=floor(grid);
       vec3 seed=fract(sin(vec3(1.4,4.6,8.9)+dot(mod(cell,256.),vec2(17.4,41.95)))*2542.7);
       float age=fract(t*2.3+seed.x);
       float ring=length(fract(grid)-.34*seed.yz-.33)-.32*age;
       float scatter=exp(-46.*abs(ring))*(1.-age)*(1.-smoothstep(.07,.37,length(fwidth(grid))));
       col=mix(col,col*.59+vec3(.02,.059,.081)+.41*scatter+siteWeather.w*vec3(.33,.39,.48),siteWeather.x);
    }
    float fogExt=.0000098+siteWeather.y*.00049+siteWeather.x*.000034;
    col=mix(col,haze,1.-exp(-d*d*fogExt));
    gl_FragColor=vec4(col,1.);
    #include <tonemapping_fragment>
    #include <colorspace_fragment>
 }`

export function oceanSurface(scene,uniforms,coast){
 const segments=quality.modest?160:quality.mobile?240:368
 const g=new T.PlaneGeometry(2,2,segments,segments).rotateX(-Math.PI/2)
 const p=g.attributes.position
 const warp=x=>x*(85+51*x*x+1250*x**16)
 for(let i=0;i<p.count;i++)p.setXYZ(i,warp(p.getX(i)),0,warp(p.getZ(i)))
 const mat=new T.ShaderMaterial({
    lights:true,uniforms:{...T.UniformsUtils.clone(T.UniformsLib.lights),...uniforms},
    defines:coast.breaking?{BREAKERS:1}:coast.luminous?{BIO_BAY:1}:{},
    vertexShader:vertex(coast),fragmentShader:fragment
 })
 const mesh=new T.Mesh(g,mat)
 mesh.receiveShadow=true;mesh.renderOrder=2
 mesh.name=coast.breaking||coast.luminous?'Shoaling waves':'Jiajing / reef lagoon';scene.add(mesh)
 return mesh
}
