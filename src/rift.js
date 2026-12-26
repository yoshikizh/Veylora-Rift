import * as T from 'three'
import {tunnelDuration} from './passage.js'
import {heading} from './systems.js'

// A single perspective capture carries the detail of the magnified forward rays.
// Both ends of the crossing use this projection, including the braking pass.
export const forwardSky=`
 uniform sampler2D exitFront;
 uniform vec2 exitScale;
 uniform float exitMix;
 vec3 resolveExit(vec3 d,vec3 surround){
    vec2 p=d.xy*exitScale/max(.01,-d.z);
    float coverage=exitMix*step(d.z,-.01)*(1.-smoothstep(.84,.994,max(abs(p.x),abs(p.y))));
    vec2 uv=p*.5+.5;
    vec2 dx=dFdx(uv),dy=dFdy(uv);
    if(coverage<=0.)return surround;
    return mix(surround,textureGrad(exitFront,uv,dx*.85,dy*.85).rgb,coverage);
 }
`

// Two independent radiance fields. The exit cubemap is an actual render of
// the paired system, while the near-side glass samples this frame's sky.
const math=forwardSky+`
 uniform samplerCube farSky,nearSky;
 uniform float tm;
 uniform bool inward;
 mat2 turn(float a){float c=cos(a),s=sin(a);return mat2(c,-s,s,c);}
 float sq(float x){return x*x;}
 float bell(float x,float c,float width){return exp(-sq((x-c)/width));}
 vec3 display(vec3 color){
    #ifdef TONE_MAPPING
       color=toneMapping(color);
    #endif
    return linearToOutputTexel(vec4(color,1.)).rgb;
 }
 vec3 distant(vec3 d){
    return textureCube(farSky,d,-.67).rgb;
 }
`

// The mesh encloses the finite distortion field. The actual apparent limb is
// the tangent cone of a sphere, solved per ray; neither its silhouette nor
// the refracted direction is tied to a camera-facing plane.
export function aperture(gate,clock,beyond,near,noise,field,frame,detail){
 const facing=gate.system!==0?new T.Vector3(0,0,1):gate.centre.clone().normalize()
 const matrix=new T.Matrix3(),basis=new T.Matrix4(),observer=new T.Vector3()
 const sight=new T.Vector3(),forward=new T.Vector3(0,0,-1)
 const turn=new T.Quaternion()
 const m=new T.ShaderMaterial({
    transparent:true,depthWrite:false,side:T.BackSide,
    uniforms:{...detail,exitMix:{value:0},tm:clock,nearSky:{value:near},farSky:{value:beyond},inward:{value:gate.system===0},
       field:{value:noise},backdrop:frame,toExit:{value:matrix}},
    vertexShader:`
     varying vec3 beam,offset;
     varying vec2 focal;
     void main(){
        vec4 wp=modelMatrix*vec4(position,1.);
        float radius=length(modelMatrix[0].xyz);
        offset=(modelMatrix[3].xyz-cameraPosition)/radius;
        beam=wp.xyz-cameraPosition;
        focal=vec2(projectionMatrix[0].x,projectionMatrix[1].y);
        gl_Position=projectionMatrix*viewMatrix*wp;
     }`,
    fragmentShader:field+math+`
     varying vec3 beam,offset;
     varying vec2 focal;
     uniform mat3 toExit;
     uniform sampler2D backdrop;
     vec3 localSky(vec3 ray){
        vec3 v=mat3(viewMatrix)*ray;
        vec2 screen=.5+.5*focal*v.xy/max(.0001,-v.z);
        vec2 edge=min(screen,1.-screen);
        float inFrame=smoothstep(.0,.036,min(edge.x,edge.y));
        // Offscreen rays continue round the camera, including behind the ship.
        vec3 peripheral=display(textureCube(nearSky,ray,-.65).rgb);
        return mix(peripheral,texture2D(backdrop,screen).rgb,inFrame);
     }
     void main(){
        vec3 d=normalize(beam);
        float range=max(.0001,length(offset));
        vec3 axis=offset/range;
        float mu=dot(axis,d);
        vec3 perpendicular=d-axis*mu;
        float transverse=length(perpendicular);
        float b=transverse*range;
        float pixel=clamp(fwidth(b),.0005,.063);
        if(mu<=0.||b>=3.12)discard;
        vec3 tangent=perpendicular/max(.0000001,transverse);
        float theta=atan(transverse,mu);
        float apparent=asin(min(.99999,1./range));
        float fade=1.-smoothstep(1.65,3.11,b);
        float x=max(1.,b);
        // Weak bending at long range, an inverted secondary image just
        // outside the throat, and logarithmic winding at its critical curve.
        float nearFactor=smoothstep(.091,.21,apparent);
        float outerFalloff=1.-.89*(1.-nearFactor)*smoothstep(1.08,2.05,b);
        float bend=fade*outerFalloff*(1.52*apparent/pow(x,1.81)+
          .065*log(1.+.133/max(.0009,x-1.))+.022/pow(x,5.));
        float angle=theta-bend;
        vec3 warped=cos(angle)*axis+sin(angle)*tangent;
        vec3 outside=localSky(warped);
        float r=min(b,.9999),edge=1.-r;
        // Project the transmitted rays into the paired exit's local basis.
        float path=.677*r+.123*r*r*r+.235*log(1./max(.0001,1.-pow(r,4.)))+1.41*pow(r,8.);
        vec3 ray=toExit*(cos(path)*axis+sin(path)*tangent);
        vec3 sky=resolveExit(ray,distant(ray));
        float depth=sqrt(max(0.,1.-r*r));
        vec3 normal=tangent*r-axis*depth;
        vec3 reflection=reflect(d,normal);
        vec3 reflected=textureCube(nearSky,reflection,-.72).rgb;
        vec3 rimSky=distant(toExit*(cos(2.85-path)*axis-sin(2.85-path)*tangent));
        float fresnel=pow(1.-depth,2.15);
        // Let bright images wrap back around the limb without obscuring
        // the primary transmitted image or tinting the entire field purple.
        sky*=1.16+.39*depth;
        sky+=.13*reflected*(.16+fresnel*3.)+.44*rimSky*smoothstep(.73,1.,r);
        sky+=vec3(.004,.013,.028)*(.41+1.68*r*r);
        vec3 inside=display(sky);
        float shore=.5+dot(tangent,normalize(vec3(-.58,.77,.22)))*.5;
        float grain=noise3(3.9*tangent+vec3(0.,.044*tm,.021*tm));
        float gap=abs(b-1.);
        float arc=exp(-gap*14.)*.39+exp(-gap*4.1)*.14;
        float critical=bell(b,1.,.004+pixel*.67);
        float twin=bell(b,.951,.0022+pixel*.59)+.58*bell(b,1.046,.003+pixel*.6);
        float bridge=bell(b,.887,.021)*.057+.072*bell(b,1.19,.044);
        vec3 tint=mix(vec3(.99,.68,.39),vec3(.51,.82,1.),smoothstep(.2,.74,shore*.7+grain*.34));
        float intensity=(.29+.61*grain+.44*shore);
        vec3 haze=tint*(arc+.243*twin+bridge)*intensity;
        haze+=vec3(.79,.91,1.)*critical*(.74+.39*grain);
        // Caustic of the secondary image of the opposite star.
        float phi=dot(tangent,normalize(vec3(.89,.26,.1)));
        haze+=tint*bell(phi,.05,.27)*exp(-65.*gap)*.51;
        vec3 col=mix(inside,outside,smoothstep(1.-pixel*.65,1.+pixel*.65,b));
        gl_FragColor=vec4(col+haze,1.-smoothstep(2.71,3.11,b));
     }`
 })
 const g=new T.Mesh(new T.SphereGeometry(3.14,64,40),m)
 g.scale.setScalar(gate.r);g.position.copy(gate.centre)
 g.name='Wormhole / spherical photon field';g.renderOrder=5
 // Keep the exit in the transmitted hemisphere from any approach direction.
 // The limited angular offset supplies parallax as the pilot circles the mouth.
 g.userData.align=cam=>{
    observer.setFromMatrixPosition(g.matrixWorld).sub(cam.position).normalize()
    sight.set(.17*(observer.x-facing.x),.18*(observer.y-facing.y),-1).normalize()
    turn.setFromUnitVectors(forward,sight).multiply(heading(observer).invert())
    matrix.setFromMatrix4(basis.makeRotationFromQuaternion(turn))
 }
 // Leave the exact throat depth behind for local debris and the station.
 // The enclosing optical field itself must not occlude anything.
 const throat=new T.Mesh(new T.SphereGeometry(1,128,96),new T.MeshBasicMaterial({
    transparent:true,depthTest:true,depthWrite:true,colorWrite:false
 }))
 throat.renderOrder=6;throat.name='Throat / depth surface';g.add(throat)
 return g
}
export function transitFX(scene,clock,noise,field,detail){
 const axis={value:new T.Vector2()},forwardRay=new T.Vector3(),inverse=new T.Quaternion()
 const progress={value:0},ratio={value:1},farSky={value:null},nearSky={value:null},inward={value:true}
 const group=new T.Group();scene.add(group)
 group.visible=false
 const m=new T.ShaderMaterial({
   uniforms:{...detail,tm:clock,progress,ratio,axis,farSky,nearSky,inward,field:{value:noise}},
   transparent:true,depthWrite:false,depthTest:false,
   vertexShader:`varying vec2 pos;
     void main(){pos=position.xy;gl_Position=vec4(position.xy,.989,1.);}`,
   fragmentShader:field+math+`
   uniform float progress,ratio;
   uniform vec2 axis;
   varying vec2 pos;
   void main(){
      float u=progress,t=u*${tunnelDuration.toFixed(2)};
      float envelope=smoothstep(0.,.21,u)*(1.-smoothstep(.7,.96,u));
      float spin=inward?1.:-1.;
      float rush=bell(u,.215,.075)+bell(u,.772,.044);
      float slide=smoothstep(.05,.47,u)*1.5+smoothstep(.58,.846,u);
      vec2 xy=pos*vec2(ratio,1.);
      vec2 centre=vec2(.285*spin*sin(8.1*u),.161+.227*cos(11.4*u))*envelope;
      float gather=smoothstep(.56,.88,u);
      centre=mix(centre,axis,smoothstep(.69,.91,u));
      vec2 p=xy-centre;
      float r=length(p);vec2 ray=p/max(r,.0001);
      float z=1.88/(r+.29);
      float phase=spin*(t*.411+slide+.63*z*(1.-.93*gather));
      vec2 az=turn(phase)*ray;
      float eddy=noise3(vec3(az*2.9,z*.71-t*.45));
      float depth=z+slide*4.3+t*1.04+eddy*.52+gather*gather*6.;
      float gradient=min(.49,.011+length(fwidth(p))*z*1.33);
      float cloud=filteredFbm(vec3(az*4.3+eddy,depth*.54),gradient);
      float vein=filteredFbm(vec3(az*11.+cloud*3.,depth*1.19),gradient*2.74);
      float caustic=.21*bell(vein+.14*cloud,.558,.021)+.66*bell(cloud+.065*vein,.611,.016);
      float plasma=smoothstep(.28,.86,.71*cloud+.25*vein+.18*eddy);
      float filament=noise3(vec3(az*135.+3.*cloud,depth*.31));
      float braid=pow(max(0.,filament),4.);
      float contour=.5+.5*cos(8.4*depth+4.4*cloud+2.1*eddy);
      float shimmer=pow(contour,15.)*(.29+.66*plasma);
      float g=pow(plasma,2.7)*1.28+.205*caustic+.18*braid+.28*shimmer;
      float mixSky=smoothstep(.26,.72,u);
      vec3 blue=mix(vec3(.012,.125,.45),vec3(.09,.663,1.38),plasma);
      vec3 amber=mix(vec3(.26,.039,.027),vec3(1.18,.39,.104),plasma);
      vec3 hue=mix(inward?amber:blue,inward?blue:amber,mixSky);
      vec3 streak=mix(vec3(.55,.305,.95),vec3(.38,.82,1.),eddy);
      float luminous=pow(plasma,7.)+pow(eddy,7.)*.58;
      // The two celestial spheres wind in opposite directions through the throat.
      float a=z*2.26+slide*2.1+cloud*.69;
      vec2 shaft=turn(spin*.52*sin(2.7*z))*az;
      vec3 along=vec3(shaft*sin(a),cos(a));
      vec3 previous=textureCube(nearSky,vec3(-along.x,along.yz),-.8).rgb;
      vec3 future=distant(along);
      vec3 col=mix(previous,future,.13+.72*mixSky)*(.56+.84*plasma);
      col+=hue*g*1.38+streak*(.014+.58*luminous+caustic*.063);
      col*=.46+1.38*exp(-abs(r-.41)*2.48);
      // Successive expanding wavefronts pass the observer.
      for(int i=0;i<3;i++){
         float surf=u-.103-.222*float(i);
         float rr=surf*(2.6+12.*surf);
         float ring=abs(r-rr+(.5-cloud)*.14+.02*(eddy-.5));
         col+=streak*(.88*exp(-ring*32.)+.192*exp(-ring*5.))*smoothstep(.0,.095,surf);
      }
      // Pinch the window to a forward beam. The next pass takes over
      // the whole view before the tunnel goes away.
      float open=.094+1.37*(1.-smoothstep(.0,.24,u))-.073*gather;
      float lip=r-open+.024*(cloud-.51);
      vec2 target=turn(.28*spin*envelope)*(p/open);
      vec3 exitRay=normalize(vec3(target*.91-vec2(0.,.14),-1.));
      vec3 escape=resolveExit(exitRay,distant(exitRay));
      vec3 beam=vec3(.32,.71,1.)*(.24+4.2*exp(-r*27.));
      col=mix(mix(escape,beam,gather),col,smoothstep(-.074,.082,lip));
      col+=streak*exp(-abs(lip)*24.)*(.37+1.66*plasma);
      col+=vec3(.91,.96,1.)*(.12+.46*caustic)*rush;
      col+=beam*gather*(.12+.7*exp(-5.5*r));
      float opacity=smoothstep(.0,.149,u);
      gl_FragColor=vec4(display(col),opacity);
   }`
 })
 const shell=new T.Mesh(new T.PlaneGeometry(2,2),m)
 shell.frustumCulled=false;shell.renderOrder=8;group.add(shell)
 const geom=new T.BufferGeometry(),pos=[],random=(()=>{let n=907;return ()=>((n=Math.imul(n,1664525)+1013904223|0)>>>0)/4294967296})()
 for(let i=0;i<1770;i++){
   const v=[random()*Math.PI*2,14+random()*81,random()]
   pos.push(...v,...v)
 }
 geom.setAttribute('position',new T.Float32BufferAttribute(pos,3))
 const streams=new T.LineSegments(geom,new T.ShaderMaterial({
   transparent:true,depthWrite:false,depthTest:false,blending:T.AdditiveBlending,
   uniforms:{progress,inward,axis},vertexShader:`
   uniform float progress;uniform bool inward;uniform vec2 axis;varying float weight;varying vec3 tint;
   void main(){
     float u=progress;
     float surge=smoothstep(.095,.34,u)+smoothstep(.64,.85,u);
     float a=position.x+u*(inward?1.93:-1.93);
     float d=fract(position.z-u*${(tunnelDuration*.914).toFixed(2)}-surge*1.68)*391.+14.;
     weight=smoothstep(.036,.194,u)*(1.-smoothstep(.86,1.,u))*(1.-smoothstep(94.,310.,d));
     float flare=.5+.5*cos(position.x*4.);
     if(gl_VertexID%2==0){d+=16.+flare*35.;weight*=.014;a+=.027;}
     tint=mix(vec3(.395,.68,1.),vec3(1.,.746,.45),pow(flare,6.));
     vec3 p=vec3(cos(a)*position.y,sin(a)*position.y,-d);
     vec2 spin=vec2(.168*(inward?1.:-1.)*sin(8.1*u),.096+.136*cos(11.4*u));
     p.xy+=mix(spin,axis/projectionMatrix[1][1],smoothstep(.69,.91,u))*d;
     gl_Position=projectionMatrix*vec4(p,1.);
   }`,fragmentShader:`varying float weight;varying vec3 tint;void main(){gl_FragColor=vec4(tint,weight*.73);}`
 }))
 streams.frustumCulled=false;streams.renderOrder=9;group.add(streams)
 return (u,cam,image,origin,forward)=>{
    group.visible=u>=0
    if(!group.visible)return
    if(u>.69){
       forwardRay.set(0,0,-1).applyQuaternion(inverse.copy(cam.quaternion).invert()).applyMatrix4(cam.projectionMatrix)
       axis.value.set(forwardRay.x*cam.aspect,forwardRay.y)
    }
    ratio.value=cam.aspect;progress.value=u;farSky.value=image;nearSky.value=origin;inward.value=forward
 }
}
