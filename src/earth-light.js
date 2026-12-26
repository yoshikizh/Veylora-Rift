import * as T from 'three'
import {quality} from './quality.js'
import {mineralImages} from './geology.js'
import {rockMap} from './landforms.js'
import {bounce} from './daylight.js'

// Shared meter-based material library. Blocks can be batched without stretching
// the grain. The same atlas supplies micro-relief for the foreground and mips
// for the long views from above the site.
const finishes={
 rock:[.87,0], ashlar:[.85,.01], paving:[.8,0], marble:[.36,.07],
 timber:[.64,.01], tile:[.36,.21], plaster:[.88,0], bronze:[.37,.68],
 glass:[.21,.58], leaf:[.85,0], turf:[.94,0], sand:[.91,0], ice:[.34,.06],
 lava:[.87,.04], linen:[.9,0], steel:[.39,.71], coral:[.71,0], gold:[.27,.74], frontage:[.84,.03]
}
const stonework=`
 vec3 p=groundPoint;
 vec3 N=normalize(groundNormal);
 vec3 w=pow(abs(N),vec3(4.));
 w/=max(dot(w,vec3(1.)),.001);
 vec2 face=abs(N.x)>abs(N.z)?p.zy:p.xy;
 vec2 uv=abs(N.y)>.74?p.xz:face;
 float range=length(vViewPosition);
 vec4 sand=texture2D(detailMap,uv*.293);
 vec4 fleck=texture2D(detailMap,uv*1.74+.061*sand.r);
 vec4 weather=texture2D(detailMap,uv*.0317+.013*sand.r);
 float h=.004*sand.r+.001*fleck.r;
 float tint=.81+.26*sand.r+.13*fleck.b;
 vec3 albedo=diffuseColor.rgb;
 float shine=0.;
 vec3 localGlow=vec3(0.);
 if(finish==0||finish==12||finish==13){
   vec3 X=p*.114;
   vec3 rock=texture2D(quarry,X.zy).rgb*w.x+texture2D(quarry,X.xz).rgb*w.y+texture2D(quarry,X.xy).rgb*w.z;
   vec4 erode=texture2D(detailMap,p.xz*.049+vec2(.125,.232)*p.y);
   float value=clamp(dot(rock,vec3(.64,.94,.51))+.27,.26,1.55);
   float crack=1.-smoothstep(.013,.106,erode.g+.058*sand.g);
   tint=(.61+.47*weather.r+.32*erode.r)*(.53+.78*value)-.16*crack;
   h+=.078*value+.046*erode.r-.029*crack;
   if(finish==12){
      albedo=mix(albedo,vec3(.033,.292,.51),.56*crack+.19*(1.-erode.r));
      albedo+=vec3(.4,.52,.58)*smoothstep(.34,.91,weather.r)*max(0.,N.y);
      localGlow=vec3(.012,.118,.23)*(.31+erode.r)*max(0.,-dot(N,dayDir));
      h*=.55;
   }
   if(finish==13){
      float cut=1.-smoothstep(.012,.079,erode.g+abs(sand.r-.5)*.14);
      float flow=.49+.27*sin(p.z*.86+p.x*.25-1.73*earthTime+5.4*sand.r)+.39*weather.r;
      localGlow=vec3(3.8,.47,.019)*cut*flow*smoothstep(.31,.72,weather.r+.22*sand.r);
   }
 }else if(finish==1||finish==2||finish==3){
   // Offset courses, chipped bevels and fine calcite. Fade mortar by
   // footprint in pixels so distant terraces never strobe.
   vec2 brick=uv*(finish==1?vec2(1.04,2.26):finish==2?vec2(.97,1.31):vec2(.46,.59));
   brick+=.012*(sand.rg-.5);
   vec2 aa=fwidth(brick);
   brick.x+=.5*mod(floor(brick.y),2.);
   vec2 b=fract(brick);b=min(b,1.-b);
   float joint=min(b.x*1.67,b.y);
   float cover=1.-smoothstep(.055,.69,max(aa.x,aa.y));
   float gap=(1.-smoothstep(.001,.046,joint))*cover;
   float band=texture2D(detailMap,(floor(brick)+.5)/43.).r;
   h+=.006*weather.r-.014*gap;
   float runoff=texture2D(detailMap,uv*vec2(.154,.033)+.035*weather.rb).r;
   float damp=smoothstep(.42,.78,runoff+.14*weather.r)*(1.-smoothstep(.1,3.6,p.y));
   float pitting=smoothstep(.49,.81,fleck.b+.28*sand.r)*(1.-smoothstep(8.,55.,range));
   tint*=.82+.33*band+.39*(weather.r-.5)-.57*gap-.21*damp-.12*pitting;
   h+=.009*(runoff-pitting)+.014*band*cover;
   albedo*=mix(vec3(1.),vec3(.81,.86,.77),damp);
   if(finish==3){
      float vein=abs(sin(.91*p.y+dot(p.xz,vec2(1.6,.94))+6.1*weather.r+2.28*sand.r));
      tint=mix(1.,tint,.33)-.117*(1.-smoothstep(.01,.093,vein));
      h*=.28;
   }
 }else if(finish==4){
   vec4 grain=texture2D(detailMap,uv*vec2(.79,.067)+.027*sand.r);
   tint*=.62+.68*grain.r+.23*weather.r;
   h+=.006*grain.r;
 }else if(finish==5){
   vec2 tile=uv*vec2(5.8,3.1);
   float fade=1.-smoothstep(.13,.63,length(fwidth(tile)));
   float seam=abs(sin(3.14159*tile.x))*(.74+.26*fract(tile.y));
   tint*=1.+fade*(.44*seam-.32);
   h=.021*seam*fade;
 }else if(finish==6){
   tint=1.+.18*(sand.r-.48)+.14*(weather.r-.5)-.21*pow(1.-weather.b,5.);
 }else if(finish==18){
   // Recessed windows, pale surrounds and projecting stone cornices at
   // city-block distances. Keep the distant skyline free of subpixel bars.
   vec2 axis=vec2(N.z,-N.x)/max(.01,length(N.xz));
   vec2 floors=vec2(dot(p.xz,axis)/2.99,p.y/3.41);
   vec2 extent=fwidth(floors);
   float scale=1.-smoothstep(.18,1.18,max(extent.x,extent.y));
   vec2 pane=abs(fract(floors)-.5);
   float trim=1.-smoothstep(.92,1.08,max(pane.x*3.25,pane.y*2.81));
   float windowMask=1.-smoothstep(.81,1.,max(pane.x*4.42,pane.y*3.42));
   float slit=smoothstep(.011,.051,pane.x);
   float line=smoothstep(.39,.47,pane.y);
   float nightLamp=smoothstep(.56,.71,texture2D(detailMap,floor(floors)*.146).r);
   float side=1.-smoothstep(.18,.41,abs(N.y));
   float opening=side*scale*windowMask*(.67+.33*slit);
   albedo=mix(albedo,vec3(.057,.078,.092),opening);
   tint*=.99+scale*side*(.12*trim-.28*line)-.17*side*(1.-scale);
   localGlow=vec3(1.04,.43,.13)*opening*nightLamp*(1.-smoothstep(.01,.33,dayDir.y));
   h+=.039*scale*(trim-windowMask*2.+.44*line);
 }else if(finish==8){
   vec2 panes=vec2(dot(p.xz,vec2(N.z,-N.x)),p.y)/vec2(1.68,2.98);
   vec2 a=abs(fract(panes)-.5);
   float louver=(1.-smoothstep(.419,.5,max(a.x,a.y)))*(1.-smoothstep(.2,.9,length(fwidth(panes))));
   float office=texture2D(detailMap,(floor(panes)+.5)*.0351).r;
   vec3 R=reflect(normalize(p-cameraPosition),N);
   albedo=mix(albedo,skyFog*(.43+.29*R.y),.17+.45*louver*office);
   tint=(.51+.68*louver)*(.83+.37*office);
   shine=.11*louver;
   localGlow=vec3(1.21,.61,.23)*louver*smoothstep(.615,.755,office)*(1.-smoothstep(.0,.34,dayDir.y));
   h=.027*louver;
 }else if(finish==9||finish==10){
   float canopy=smoothstep(.11,.73,weather.r+.16*sand.r);
   tint=(.34+.93*canopy+.13*fleck.r)*(.55+.84*sand.r);
   float mottling=texture2D(detailMap,p.xz*.117+.066*p.y).r;
   albedo*=mix(vec3(.48,.58,.41),vec3(1.21,1.17,1.04),smoothstep(.22,.76,mottling));
   if(finish==9){
      float scatter=pow(abs(dot(normalize(p-cameraPosition),dayDir)),3.);
      localGlow=albedo*(.13+.46*scatter)*smoothstep(-.05,.41,dayDir.y);
      h=.026*sand.r+.013*fleck.r;
      tint*=.91+.095*sin(3.2*p.z+5.2*p.x+1.92*earthTime+3.*mottling);
   }else h=.013*fleck.r+.017*sand.r;
 }else if(finish==11){
   float ripple=.5+.5*sin(23.*p.x+5.03*p.z+7.04*weather.r+2.9*sand.r);
   float wash=smoothstep(.25,.74,sand.r)*(1.-smoothstep(15.,82.,range));
   tint=.75+.41*weather.r+.15*fleck.b+.15*(ripple-.51)*wash;
   h=.003*fleck.r+.009*ripple*wash;
 }else if(finish==16){
   float spots=1.-smoothstep(.03,.32,sand.g);
   h+=.005*spots;
   tint*=.72+.54*fleck.r+.14*spots;
 }else{
   tint=.856+.22*weather.r+.14*sand.b;
   h=.0013*fleck.r;
 }
 float shade=0.;
 vec3 deltaPos=p-contactArea.xyz;
 float radius=max(.1,contactArea.w);
 float interior=1.-smoothstep(.88,1.,max(abs(deltaPos.x),abs(deltaPos.z))/radius);
 if(interior>.001&&contactArea.w>0.&&finish!=9){
    vec3 geomN=gl_FrontFacing?N:-N;
    float texel=radius*2./float(textureSize(contactMap,0).x);
    float reach=max(texel*1.58,clamp(radius*.0056,.29,2.65));
    vec2 pos=deltaPos.xz+geomN.xz*texel*1.3;
    float relief=0.;
    vec2 direction=vec2(.70710678);
    for(int i=0;i<8;i++){
       direction=mat2(.70710678,.70710678,-.70710678,.70710678)*direction;
       float d=reach*(i%2==0?1.:2.4);
       vec2 side=direction*d;
       vec2 coord=(pos+side)*vec2(.5,-.5)/radius+.5;
       float obstacle=(.5-texture2D(contactMap,coord).r)*6.*radius-deltaPos.y;
       float slope=dot(side,geomN.xz)/max(.35,geomN.y);
       relief+=smoothstep(.14*d+texel*.55,1.42*d+texel,obstacle+clamp(slope,-d,d));
    }
    shade=relief*.125*interior;
    tint*=1.-shade*.46;
 }
 float cloud=texture2D(detailMap,p.xz*.00138+vec2(earthTime*.0016,-earthTime*.00054)).r;
 tint*=1.-.17*smoothstep(.51,.72,cloud);
 if(immersed>.5){
   vec2 at=p.xz*.19+p.y*vec2(.058,.031);
   vec4 ca=texture2D(detailMap,at+vec2(.03,-.015)*earthTime);
   vec4 cb=texture2D(detailMap,at.yx*1.7+.117*ca.r+earthTime*.027);
   float lines=1.-smoothstep(.015,.16,min(ca.g,cb.g)+.22*abs(ca.r-.53));
   tint*=.84+lines*.84;
   localGlow+=vec3(.033,.18,.16)*lines;
 }
 diffuseColor.rgb=albedo*clamp(tint,.13,1.61);
`
const relief=`
 vec3 dpdx=dFdx(-vViewPosition),dpdy=dFdy(-vViewPosition);
 vec3 X1=cross(dpdy,normal),X2=cross(normal,dpdx);
 float dvol=dot(dpdx,X1);
 vec3 bevel=sign(dvol)*(dFdx(h)*X1+dFdy(h)*X2);
 normal=normalize(normal*max(1.e-9,abs(dvol))-bevel*.76);
`
export function materials(u){
 const library=new Map()
 return (name,painted)=>{
   const id=name+Number(painted)
   if(library.has(id))return library.get(id)
   if(!Object.hasOwn(finishes,name))throw new Error('Unknown Earth material '+name)
   const [roughness,metalness]=finishes[name]
   const mat=new T.MeshStandardMaterial({vertexColors:painted,roughness,metalness,side:T.DoubleSide})
   mat.name='Earth / '+name
   mat.customProgramCacheKey=()=>'local-material-1'
   const kind=Object.keys(finishes).indexOf(name)
   mat.onBeforeCompile=shader=>{
     Object.assign(shader.uniforms,u,{finish:{value:kind}})
     const vars='varying vec3 groundPoint,groundNormal;\n'
     shader.vertexShader=vars+'uniform float earthTime;uniform int finish;\n'+shader.vertexShader.replace('#include <project_vertex>',`
       vec4 absolutePoint=vec4(transformed,1.);
       #ifdef USE_INSTANCING
         absolutePoint=instanceMatrix*absolutePoint;
       #endif
       groundPoint=(modelMatrix*absolutePoint).xyz;
       groundNormal=inverseTransformDirection(transformedNormal,viewMatrix);
       if(finish==9){
          float breeze=sin(.73*groundPoint.x+.33*groundPoint.z+1.77*earthTime);
          groundPoint.x+=.047*breeze+.014*sin(4.8*groundPoint.y+3.78*earthTime);
       }
       vec4 mvPosition=viewMatrix*vec4(groundPoint,1.);
       gl_Position=projectionMatrix*mvPosition;
     `)
     shader.fragmentShader=vars+`
       uniform sampler2D detailMap,quarry,contactMap;
       uniform vec4 contactArea;
       uniform vec3 dayDir,skyFog;
       uniform float earthTime,immersed;
       uniform int finish;
     `+shader.fragmentShader
       .replace('#include <color_fragment>','#include <color_fragment>\n'+stonework)
       .replace('#include <roughnessmap_fragment>','#include <roughnessmap_fragment>\n roughnessFactor=clamp(roughnessFactor-shine+.126*(sand.b-.5),.094,.99);')
       .replace('#include <normal_fragment_maps>','#include <normal_fragment_maps>\n'+relief)
       .replace('#include <emissivemap_fragment>','#include <emissivemap_fragment>\n totalEmissiveRadiance+=localGlow;')
   }
   library.set(id,mat)
   return mat
 }
}

const atmosphere=`
 varying vec3 ray;
 uniform sampler2D detailMap;
 uniform vec3 dayDir,skyFog,zenith;
 uniform float cloudCover,earthTime,immersed;
 void main(){
   vec3 v=normalize(ray);
   float y=max(.0,v.y),sun=max(dot(v,dayDir),0.);
   float light=smoothstep(-.16,.19,dayDir.y);
   float red=(1.-smoothstep(.02,.46,dayDir.y))*light;
   vec3 top=mix(vec3(.003,.009,.032),zenith,light);
   vec3 warm=mix(vec3(1.,.765,.48),vec3(1.,.339,.073),red);
   vec3 col=mix(skyFog,top,1.-exp(-y*4.4));
   col+=warm*(.031+.72*red)*pow(sun,7.1);
   col+=warm*light*(.29*pow(sun,112.)+.92*pow(sun,1047.)+8.*smoothstep(.99984,.99993,sun));
   vec2 cloudUV=v.xz/(y+.047)*.19+earthTime*vec2(.0016,-.00054);
   float cover=texture2D(detailMap,cloudUV*.42).r;
   float billow=texture2D(detailMap,cloudUV+cover*.14).r;
   float streak=texture2D(detailMap,cloudUV*vec2(1.46,3.14)+.18*billow+.00094*earthTime).r;
   float vapour=cover*.44+billow*.38+streak*.18;
   float cloud=smoothstep(.69-cloudCover*.46,.827-cloudCover*.46,vapour)*smoothstep(.003,.14,y);
   vec3 white=mix(skyFog*.63,vec3(1.54,1.56,1.62)*(.08+light),smoothstep(.21,.60,streak+.33*cover-.35*cloud));
   white=mix(white,warm*(.61+1.26*streak),.67*red);
   col=mix(col,white,cloud*.94);
    if(light<.96){
       // Fine high-altitude stars emerge through breaks in the cloud layer.
       vec2 star=v.xz/(1.+y)*357.;
       vec2 cell=floor(star);
       float flake=fract(sin(dot(mod(cell,82.),vec2(14.77,92.41)))*1549.63);
       float core=1.-smoothstep(.02,.27,length(fract(star)-.5));
       col+=vec3(.75,.88,1.)*core*smoothstep(.976,1.,flake)*smoothstep(.0,.35,y)*(1.-cloud)*(1.-light);
    }
   if(immersed>.5){
      float shaft=pow(max(.0,sin(12.*v.x+2.*v.z+3.7*billow+.18*earthTime)),5.);
      col=mix(skyFog,vec3(.052,.586,.649),y*.74)+vec3(.24,.8,.74)*pow(sun,37.)+shaft*.032*y;
   }
   gl_FragColor=vec4(col,1.);
   #include <tonemapping_fragment>
   #include <colorspace_fragment>
 }`

// A local height map is rendered once per visit. Short probes along the
// surface estimate shelter at wall bases, under eaves and between rocks.
// The direct shadow remains free to travel with the sun.
export function captureRelief(g,renderer){
 const r=g.opt.radius??90,[x,y,z]=g.opt.focus||[0,0,0]
 const size=g.low?384:g.mobile?640:1024
 const top=new T.OrthographicCamera(-r,r,r,-r,0,6*r)
 top.position.set(x,y+3*r,z);top.up.set(0,0,-1);top.lookAt(x,y,z)
 const depth=new T.DepthTexture(size,size,T.UnsignedIntType)
 const target=new T.WebGLRenderTarget(size,size,{depthTexture:depth})
 g.cleanup(()=>target.dispose())
 const previous=renderer.getRenderTarget(),shadow=renderer.shadowMap.enabled
 const mask=new T.MeshBasicMaterial({side:T.DoubleSide,colorWrite:false})
 const hidden=g.scene.children.filter(o=>o.visible&&!o.isLight&&!o.castShadow)
 const prior=g.scene.overrideMaterial
 try{
    for(const item of hidden)item.visible=false
    g.scene.overrideMaterial=mask
    renderer.shadowMap.enabled=false
    renderer.setRenderTarget(target)
    renderer.clear()
    renderer.render(g.scene,top)
    g.u.contactMap.value=depth
    g.u.contactArea.value.set(x,y,z,r)
 }finally{
    renderer.setRenderTarget(previous)
    renderer.shadowMap.enabled=shadow
    g.scene.overrideMaterial=prior
    for(const item of hidden)item.visible=true
    mask.dispose()
 }
}

export function daylightRig(scene,options){
 const {sky=0x3680c6,haze=0xffe2ba,soil=0x836245,fog=.0019,clouds=.4,
    sun=[-.58,.69,.54],radius=90,focus=[0,0,0],sea=false}=options
 const initial=new T.Vector3(...sun).normalize(),dir=initial.clone()
 const base=new T.Color(haze),blue=new T.Color(sky),air=base.clone(),warm=new T.Color(0xffa369),night=new T.Color(0x192e51)
 const u={earthTime:{value:0},dayDir:{value:dir},skyFog:{value:air},zenith:{value:blue},
    contactMap:{value:rockMap()},contactArea:{value:new T.Vector4(0,0,0,0)},
    detailMap:{value:rockMap()},quarry:{value:mineralImages()?.[0]||rockMap()},
    cloudCover:{value:clouds},immersed:{value:sea?1:0}}
 scene.environment=bounce({sky,mist:haze,soil:[soil,soil]})
 scene.fog=new T.FogExp2(haze,fog)
 const skyMat=new T.ShaderMaterial({uniforms:u,depthWrite:false,side:T.BackSide,
   vertexShader:'varying vec3 ray;void main(){ray=position;vec4 p=projectionMatrix*vec4(mat3(viewMatrix)*ray,1.);gl_Position=p.xyww;}',
   fragmentShader:atmosphere})
 const skyMesh=new T.Mesh(new T.SphereGeometry(1,32,20),skyMat)
 skyMesh.frustumCulled=false;skyMesh.renderOrder=2;skyMesh.name='Local atmosphere'
 const fill=new T.HemisphereLight(sea?0x6ef5ff:0xddeeff,soil,1)
 const key=new T.DirectionalLight(0xffeacc,3.6)
 const high=new T.Color(sea?0xa3ffff:0xfff0db),low=new T.Color(0xffa469)
 key.target.position.set(...focus)
 key.castShadow=true
 const shadow=key.shadow
 shadow.mapSize.setScalar(quality.shadow)
 Object.assign(shadow.camera,{left:-radius,right:radius,top:radius,bottom:-radius,near:.5,far:radius*5.4})
 shadow.camera.updateProjectionMatrix()
 shadow.normalBias=.00041*radius;shadow.bias=-.000052;shadow.radius=1.56
 scene.add(skyMesh,key,fill,key.target)
 const angle=Math.atan2(initial.x,initial.z),pitch=Math.asin(initial.y)
 function update(time,hour){
   u.earthTime.value=time
   const el=sea?pitch:.56+.695*Math.sin(Math.asin(T.MathUtils.clamp((pitch-.56)/.695,-1,1))+hour*.0121)
   const az=angle+hour*.0098
   dir.set(Math.sin(az)*Math.cos(el),Math.sin(el),Math.cos(az)*Math.cos(el))
   const rise=sea?1:T.MathUtils.smoothstep(dir.y,-.144,.22),tint=sea?0:1-T.MathUtils.smoothstep(dir.y,.034,.63)
   air.copy(base).lerp(warm,tint*.57).lerp(night,1-rise)
   scene.fog.color.copy(air)
   key.color.lerpColors(high,low,tint)
   key.intensity=sea?2.32:(.21+3.59*rise)*(1-.23*clouds)
   key.position.copy(key.target.position).addScaledVector(dir,2.63*radius)
   fill.intensity=.22+(.63+.39*clouds)*rise
   scene.environmentIntensity=.102+.41*rise
   return u
 }
 update(0,0)
 return {u,update}
}
