import * as T from 'three'
import {quality} from './quality.js'
import {seaLevel,swashGLSL,swellBands} from './island.js'

const surface=`
 uniform float seconds;
 uniform vec3 jet;
 varying vec3 point,largeNormal;
 varying vec4 screenPos;
 varying vec3 surf;
`

const vertex=surface+swashGLSL+`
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
    ${swellBands.map(([x,z,k,a,w])=>'swell(q,vec2('+x+','+z+'),'+k+','+a+','+w+',disp,grad);').join('\n    ')}
    float wind=.145*smoothstep(59.,77.,r)+.855*smoothstep(73.,119.,r);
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
    vec2 advect=q+vec2(.244,-.536)*t;
    vec4 a=texture2D(windTile,advect*vec2(.049,.077));
    vec4 b=texture2D(windTile,vec2(.094*q.x-.039*q.y,.051*q.x+.126*q.y)+vec2(-.037,-.046)*t+.064*a.r);
    vec4 c=texture2D(windTile,.32*q.yx+vec2(-.082,.061)*t+.052*b.r);
    vec4 flecks=texture2D(windTile,q*.94+vec2(.036,-.08)*t+.062*c.r);
    float chop=(.37+.46*smoothstep(.07,1.74,depth)+.34*smoothstep(65.,111.,r));
    vec2 grain=.173*(a.gb-.5)+.128*(b.gb-.5)+.096*(c.bg-.5)+.046*(flecks.gb-.5)*detail;
    vec2 bump=chop*grain;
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
          float wave=radial-.054-age*1.34;
          float front=exp(-wave*wave/(.009+.017*age));
          float power=pulse.w*(1.-smoothstep(.0,2.22,age));
          bump+=off/radial*(.33*cos(31.*wave)*front+.081*sin(40.*wave)*exp(-5.*abs(wave)))*power;
          agitation+=front*power*max(.0,1.-age*1.2);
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
    vec3 seabed=vec3(.69,.56,.368)*(.53+.58*b.r+.33*c.r);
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
    // Selective absorption in clear water leaves a pale turquoise shelf
    // and a deep, cool channel beyond the reef.
    vec3 trans=exp(-path*vec3(1.72,.436,.263));
    float bank=mix(.46,1.,relief);
    float reefPatch=smoothstep(.46,.68,a.r*.65+b.r*.35+.069*c.r);
    float reefShade=reefPatch*smoothstep(.31,.71,depth)*(1.-smoothstep(2.8,6.25,depth));
    vec3 scatter=mix(vec3(.009,.465,.448)*(.69+.42*bank),vec3(.003,.046,.125),smoothstep(.44,6.45,depth+b.r*.54));
    scatter*=1.-.53*reefShade;
    scatter=mix(scatter,vec3(.002,.027,.075),smoothstep(107.,214.,dist));
    scatter*=mix(vec3(1.),vec3(.56,.54,.61),gold);
    vec3 water=seabed*trans+scatter*(1.-trans)*(.58+.42*lit);
    vec2 cloudAt=q*.0036+vec2(-.003,.0011)*seconds;
    water*=1.-.179*smoothstep(.49,.721,texture2D(windTile,cloudAt).r)*smoothstep(.04,.34,sun.y);
    water+=vec3(.002,.091,.087)*smoothstep(.0,.46,path)*(1.-smoothstep(1.4,5.1,path));
    vec3 sky=mix(haze,mix(vec3(.064,.29,.59),vec3(.16,.21,.34),gold),smoothstep(-.04,.66,R.y));
    if(viewStrength>.001){
       vec4 projected=coastVP*vec4(q.x,${seaLevel},q.y,1.);
       vec2 at=projected.xy/max(.01,projected.w)*.5+.5;
       at+=vec2(-bend.x,bend.y)*(.065+.135*viewCos);
       sky=mix(sky,texture2D(islandView,at).rgb,viewStrength*margin(at)*smoothstep(.05,.55,projected.w));
    }
    water=mix(water,sky,clamp(fresnel,.0,.98));
    float alignment=clamp(dot(sun,R),.0,1.);
    float glint=.5*pow(alignment,40.)+2.75*pow(alignment,342.)+10.*pow(alignment,1450.);
    water+=light*lit*glint*mix(.36,1.,reach);
    // The active crest rides onto the slope, leaving fine broken ribbons
    // of foam which drift seaward and die down in the retreating sheet.
    float wash=.38*a.r+.35*b.r+.27*c.r;
    float lace=.28*b.a+.43*c.a+.29*flecks.a;
    float edge=depth+.067*(c.r-.46)+.026*(flecks.r-.42);
    float lip=1.-smoothstep(.008,.084,edge);
    float spilling=smoothstep(.57,.98,surf.y+.43*(wash-.48))*(1.-smoothstep(.23,.67,depth));
    float reef=1.-smoothstep(1.1,7.4,abs(r-93.+4.4*sin(.139*q.x)+3.1*cos(.08*q.y)+6.2*(a.r-.5)+2.2*sin(.66*t+.06*q.x)));
    float breaks=reef*smoothstep(.26,.79,wash+.47*surf.z)+smoothstep(.67,1.03,surf.z+.41*(b.r-.5))*smoothstep(78.,115.,r);
    float splash=rock*(.27+.72*smoothstep(.18,.99,surf.y+.52*b.r));
    float froth=smoothstep(.24,.76,.54*c.r+.21*flecks.r+.25*lace+.07);
    float jets=(1.-exp(-1.62*churn))*(.18+.96*froth);
    float shore=.672*lip+.395*foamTrail+.52*spilling+.734*breaks+.81*splash;
    float foam=shore+.79*agitation+.96*jets;
    float cover=smoothstep(.257,.882,foam+1.24*(wash-.49)+.67*(lace-.33)+.17*(flecks.r-.48));
    cover*=.4+.39*smoothstep(.31,.83,flecks.r)+.23*c.a+.09*froth;
    vec3 white=mix(vec3(.88,1.06,1.15),vec3(1.23,1.27,1.24),wash)*(.41+.59*lit)*mix(vec3(1.),light,.55*gold);
    vec3 col=mix(water,white,min(1.,cover));
    col=mix(col,haze,1.-exp(-d*d*.0000098));
    gl_FragColor=vec4(col,1.);
    #include <tonemapping_fragment>
    #include <colorspace_fragment>
 }`

export function oceanSurface(scene,uniforms){
 const segments=quality.modest?160:quality.mobile?240:368
 const g=new T.PlaneGeometry(2,2,segments,segments).rotateX(-Math.PI/2)
 const p=g.attributes.position
 const warp=x=>x*(85+51*x*x+1250*x**16)
 for(let i=0;i<p.count;i++)p.setXYZ(i,warp(p.getX(i)),0,warp(p.getZ(i)))
 const mat=new T.ShaderMaterial({
    lights:true,uniforms:{...T.UniformsUtils.clone(T.UniformsLib.lights),...uniforms},
    vertexShader:vertex,fragmentShader:fragment
 })
 const mesh=new T.Mesh(g,mat)
 mesh.receiveShadow=true;mesh.renderOrder=2
 mesh.name='Jiajing / reef lagoon';scene.add(mesh)
 return mesh
}
