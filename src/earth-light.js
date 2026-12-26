import * as T from 'three'
import {quality} from './quality.js'
import {mineralImages} from './geology.js'
import {rockMap} from './landforms.js'
import {surfaces,photoLayer} from './earth-surfaces.js'
import {bounce} from './daylight.js'

// Shared meter-based material library. Blocks can be batched without stretching
// the grain. The same atlas supplies micro-relief for the foreground and mips
// for the long views from above the site.
const finishes={
 rock:[.87,0], ashlar:[.85,.01], paving:[.8,0], marble:[.36,.07],
 timber:[.64,.01], tile:[.36,.21], plaster:[.88,0], bronze:[.37,.68],
 glass:[.21,.58], leaf:[.85,0], turf:[.94,0], sand:[.91,0], ice:[.34,.06],
 lava:[.87,.04], linen:[.9,0], steel:[.39,.71], coral:[.71,0], gold:[.27,.74], frontage:[.84,.03],
 brick:[.81,0], slab:[.79,0], bough:[.87,0], forest:[.87,0]
}
for(const [name,params] of Object.entries(surfaces))finishes[name]=[params.rough,params.metal]
const type=Object.fromEntries(Object.keys(finishes).map((name,k)=>[name,k]))
const stonework=`
 vec3 p=groundPoint;
 vec3 N=normalize(groundNormal);
 vec3 w=pow(abs(N),vec3(4.));
 w/=max(dot(w,vec3(1.)),.001);
 vec2 face=abs(N.x)>abs(N.z)?p.zy:p.xy;
 vec2 uv=projectionMode>0?stoneUV:abs(N.y)>.74?p.xz:face;
 float range=length(vViewPosition);
 vec4 sand=texture2D(detailMap,uv*.293);
 vec4 fleck=texture2D(detailMap,uv*1.17);
 vec4 weather=texture2D(detailMap,(p.xz+vec2(.23,.61)*p.y)*.0317);
 vec2 normalUV=uv,normalSlope=vec2(0.);
 vec3 mineralSlope=vec3(0.);
 float tint=.88+.24*sand.r;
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
   vec2 a=texture2D(quarryNormal,X.zy).rg*2.-1.;
   vec2 b=texture2D(quarryNormal,X.xz).rg*2.-1.;
   vec2 c=texture2D(quarryNormal,X.xy).rg*2.-1.;
   mineralSlope=vec3(0.,a.yx)*w.x+vec3(b.x,0.,b.y)*w.y+vec3(c,0.)*w.z;
   mineralSlope=(mineralSlope-N*dot(N,mineralSlope))*(finish==12?.16:.34);
   if(finish==12){
      albedo=mix(albedo,vec3(.033,.292,.51),.56*crack+.19*(1.-erode.r));
      albedo+=vec3(.4,.52,.58)*smoothstep(.34,.91,weather.r)*max(0.,N.y);
      localGlow=vec3(.012,.118,.23)*(.31+erode.r)*max(0.,-dot(N,dayDir));
   }
   if(finish==13){
      float cut=1.-smoothstep(.012,.079,erode.g+abs(sand.r-.5)*.14);
      float flow=.49+.27*sin(p.z*.86+p.x*.25-1.73*earthTime+5.4*sand.r)+.39*weather.r;
      localGlow=vec3(3.8,.47,.019)*cut*flow*smoothstep(.31,.72,weather.r+.22*sand.r);
   }
 }else if(finish==1||finish==2||finish==3||finish==4||finish==6||finish==19||finish==20){
   // Calibrate the linear reflectance of each scan to the local palette.
   // Mortar, veins and cavities are in the photo and its filtered maps.
   vec2 size=vec2(3.48,3.18);
   float reference=.062,pigment=.83,reliefScale=.38;
   if(finish==2){size=vec2(3.97,2.69);reference=.268;pigment=.91;reliefScale=.48;}
   if(finish==3){size=vec2(3.07);reference=.645;pigment=.92;reliefScale=0.;}
   if(finish==4){size=vec2(1.57,2.83);reference=.134;pigment=.79;reliefScale=.32;}
   if(finish==6){size=vec2(3.13);reference=.174;pigment=.21;reliefScale=.085;}
   if(finish==19){size=vec2(2.95,2.43);reference=.139;pigment=.97;reliefScale=.56;}
   if(finish==20){size=vec2(1.31);reference=.174;pigment=.59;reliefScale=.22;}
   normalUV=uv/size;
   vec3 scan=texture2D(surfaceColor,normalUV).rgb;
   float value=dot(scan,vec3(.23,.67,.1));
   vec3 pattern=mix(vec3(value),scan,finish==20||finish==19?.26:.42)/reference;
   albedo*=clamp(mix(vec3(1.),pattern,pigment),vec3(.17),vec3(1.84));
   tint=.99+.115*(weather.r-.5)+.06*(sand.r-.5);
   if(finish!=3)normalSlope=(texture2D(surfaceNormal,normalUV).xy*2.-1.)*reliefScale;
   if(finish==1||finish==2||finish==19){
      vec2 arm=texture2D(surfaceMask,normalUV).rg;
      float runoff=texture2D(detailMap,uv*vec2(.12,.041)+.019*weather.rb).r;
      float damp=smoothstep(.43,.79,runoff+.14*weather.r);
      tint*=(.62+.38*arm.x)*(1.03-.19*damp);
      albedo*=mix(vec3(1.),vec3(.89,.95,.82),damp);
      shine=clamp(.44*(.71-arm.y)+.066*damp,-.14,.21);
   }
 }else if(finish==5){
   vec2 tile=uv*vec2(5.8,3.1);
   float fade=1.-smoothstep(.13,.63,length(fwidth(tile)));
   float seam=abs(sin(3.14159*tile.x))*(.89+.11*fract(tile.y));
   normalUV=tile/vec2(8.,6.);
   vec3 ceramic=texture2D(surfaceColor,normalUV).rgb;
   tint*=.76+.58*dot(ceramic,vec3(.35,.53,.12))+fade*(.29*seam-.16);
   shine=.08*ceramic.r;
   normalSlope=(vec2(.26*sin(6.28318*tile.x),.071*sin(6.28318*tile.y))+.49*(texture2D(surfaceNormal,normalUV).rg*2.-1.))*fade;
 }else if(finish==18){
   // Recessed windows, pale surrounds and projecting stone cornices at
   // city-block distances. Keep the distant skyline free of subpixel bars.
   vec2 floors=vec2(uv.x/2.99,p.y/3.41);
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
   vec3 front=texture2D(surfaceColor,vec2(floors.x,-floors.y)*.25).rgb;
   albedo*=mix(vec3(1.),.26+front*.91,side);
   albedo=mix(albedo,vec3(.057,.078,.092),opening*.46);
   tint*=.99+scale*side*(.12*trim-.28*line)-.17*side*(1.-scale);
   localGlow=vec3(1.04,.43,.13)*opening*nightLamp*(1.-smoothstep(.01,.33,dayDir.y));
 }else if(finish==8){
   vec2 panes=vec2(uv.x,p.y)/vec2(2.79,3.94);
   vec3 glass=texture2D(surfaceColor,panes*.25).rgb;
   vec2 a=abs(fract(panes)-.5);
   float louver=(1.-smoothstep(.419,.5,max(a.x,a.y)))*(1.-smoothstep(.2,.9,length(fwidth(panes))));
   float office=texture2D(detailMap,(floor(panes)+.5)*.0351).r;
   vec3 R=reflect(normalize(p-cameraPosition),N);
   float brokenCloud=texture2D(detailMap,.31*R.xz/(.58+abs(R.y))+earthTime*.00013).r;
   vec3 mirror=mix(skyFog,zenith,smoothstep(-.07,.6,R.y));
   mirror=mix(mirror,skyFog*1.36,smoothstep(.41,.72,brokenCloud)*.53);
   mirror*=.52+.39*smoothstep(-.32,.02,R.y);
   albedo=mix(albedo*(.53+1.23*glass),mirror,.21+.44*louver*office);
   tint=(.51+.68*louver)*(.83+.37*office);
   shine=.11*louver;
   localGlow=vec3(1.21,.61,.23)*louver*(.76+.54*glass)*smoothstep(.615,.755,office)*(1.-smoothstep(.0,.34,dayDir.y));
 }else if(finish==9){
   float scatter=pow(abs(dot(normalize(p-cameraPosition),dayDir)),3.);
   localGlow=albedo*(.13+.46*scatter)*smoothstep(-.05,.41,dayDir.y);
   tint*=.99+.055*sin(3.2*p.z+5.2*p.x+1.92*earthTime+3.*weather.r);
 }else if(finish==10){
   // The long view gets an aerial moss/rock sheet. Blend in individual
   // blades only at ground level. Keep both scales continuous over slopes.
   vec2 st=p.xz+vec2(.12,.29)*p.y;
   vec3 lawn=texture2D(surfaceColor,st/24.8).rgb;
   vec3 blades=texture2D(surfaceNormal,st/1.75).rgb;
   vec3 luma=vec3(.23,.67,.1);
   float field=clamp(dot(lawn,luma)/.13,.31,1.85);
   float grass=clamp(dot(blades,luma)/.24,.14,1.95);
   float close=1.-smoothstep(11.,48.,range);
   tint=(.69+.56*weather.r)*(.49+.51*field)*mix(1.,.26+.74*grass,close);
   albedo*=mix(vec3(.77,.89,.83),vec3(1.26,1.07,.84),smoothstep(.39,.77,sand.r));
   // Bare strata break through on steep ridges. Project from both sides to
   // avoid stretching a horizontal grass sheet over a near-vertical face.
   vec3 crag=p*.033;
   vec3 bedrock=mix(texture2D(quarry,crag.xy).rgb,texture2D(quarry,crag.zy).rgb,w.x/max(.001,w.x+w.z));
   float slopeRock=1.-smoothstep(.33,.86,abs(N.y)+.32*(weather.r-.5));
   albedo=mix(albedo,bedrock*vec3(.73,.78,.69),slopeRock*.78);
 }else if(finish==11){
   float phase=17.*p.x+4.26*p.z+5.2*weather.r+1.7*sand.r;
   float ripple=.5+.5*sin(phase);
   float wash=smoothstep(.25,.74,sand.r)*(1.-smoothstep(15.,82.,range));
   tint=.752+.43*weather.r+.081*fleck.r+.09*(ripple-.51)*wash;
   normalSlope=vec2(.137,.032)*cos(phase)*wash*(1.-smoothstep(.92,2.71,fwidth(phase)));
 }else if(finish==16){
   float spots=1.-smoothstep(.03,.32,sand.g);
   tint*=.72+.54*fleck.r+.14*spots;
 }else{
   tint=.856+.22*weather.r+.14*sand.b;
 }
 ${photoLayer(type)}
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
    tint*=1.-shade*(.16+.29*max(0.,geomN.y));
 }
 float cloud=texture2D(detailMap,p.xz*.00138+vec2(earthTime*.0016,-earthTime*.00054)).r;
 tint*=1.-(.11+.26*cloudCover)*smoothstep(.67-.28*cloudCover,.87-.28*cloudCover,cloud);
 if(bankHeight>-999.&&immersed<.5){
    float fringe=p.y-bankHeight-.098*(sand.r-.49)-.029*sin(earthTime*1.54+p.x*.11);
    float wet=1.-smoothstep(-.068,.38,fringe);
    tint*=1.-.31*wet;
    shine+=wet*.27;
    albedo=mix(albedo,albedo*vec3(.8,.97,1.02),wet);
 }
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
 // Build a tangent frame from metric texture coordinates. Never take a
 // derivative of a noise channel: one pixel of grain is not a height step.
 vec3 dpdx=dFdx(-vViewPosition),dpdy=dFdy(-vViewPosition);
 vec2 texDx=dFdx(normalUV),texDy=dFdy(normalUV);
 vec3 across=cross(dpdy,normal),along=cross(normal,dpdx);
 vec3 tU=across*texDx.x+along*texDy.x;
 vec3 tV=across*texDx.y+along*texDy.y;
 tU*=inversesqrt(max(1.e-18,dot(tU,tU)));
 tV*=inversesqrt(max(1.e-18,dot(tV,tV)));
 vec2 slope=clamp(normalSlope,vec2(-.37),vec2(.37));
 normal=normalize(normal+tU*slope.x+tV*slope.y+mat3(viewMatrix)*mineralSlope);
`
export function materials(u,paint,indoor=false){
 const library=new Map()
 return (name,painted,projection=0)=>{
   const id=name+Number(painted)+projection
   if(library.has(id))return library.get(id)
   if(name.startsWith('art/')){
      const [map,bump,glow]=paint.get(name)
      const mat=new T.MeshStandardMaterial({vertexColors:painted,roughness:.59,metalness:.083,
         side:T.DoubleSide,map:map||null,normalMap:bump||null,alphaTest:.37,alphaToCoverage:true})
      mat.name='Earth / '+name
      if(glow&&map){
          const glass=indoor&&['art/rose','art/stained'].includes(name)
          mat.emissive.setScalar(glass?2.17:glow);mat.emissiveMap=map
       }
      library.set(id,mat)
      return mat
   }
   if(!Object.hasOwn(finishes,name))throw new Error('Unknown Earth material '+name)
   const [roughness,metalness]=finishes[name]
   const mat=new T.MeshStandardMaterial({vertexColors:painted,roughness,metalness,side:T.DoubleSide})
   mat.name='Earth / '+name
   const [photo,gl,arm]=paint.get(name)
   if(name==='bough'||name==='forest'){
      // A two-sided leaf reflects a little light even when backlit. Bent
      // crown normals are shared across the overlapping planes.
      mat.map=photo??null
      mat.alphaTest=.34
      mat.alphaToCoverage=true
      mat.customProgramCacheKey=()=>'earth-foliage'
      mat.onBeforeCompile=shader=>{
         shader.uniforms.earthTime=u.earthTime
         shader.vertexShader='uniform float earthTime;\n'+shader.vertexShader.replace('#include <begin_vertex>',`
           #include <begin_vertex>
           #ifdef USE_INSTANCING
              vec3 origin=instanceMatrix[3].xyz;
              float gust=sin(1.39*earthTime+.18*origin.x+.23*origin.z);
              transformed.x+=uv.y*uv.y*.018*(gust+.39*sin(2.71*earthTime+origin.x));
           #endif
         `)
         shader.fragmentShader=shader.fragmentShader.replace('#include <normal_fragment_begin>',`
           #include <normal_fragment_begin>
           normal*=faceDirection;
         `).replace('#include <emissivemap_fragment>',`
           #include <emissivemap_fragment>
           totalEmissiveRadiance+=diffuseColor.rgb*.055;
         `)
      }
      library.set(id,mat)
      return mat
   }
   mat.customProgramCacheKey=()=>'earth-surface-3'
   const kind=type[name],scan=surfaces[name]
   mat.onBeforeCompile=shader=>{
     const fallback=u.detailMap.value
     Object.assign(shader.uniforms,u,{finish:{value:kind},projectionMode:{value:projection},
       scaleKey:{value:new T.Vector4(...(scan?.layer||[0,0,1,0]))},projectStone:{value:!!scan?.wrap},
       mapRelief:{value:scan?.strength||0},
       surfaceColor:{value:photo||fallback},surfaceNormal:{value:gl||fallback},surfaceMask:{value:arm?.isTexture?arm:fallback}})
     const vars='varying vec3 groundPoint,groundNormal; varying vec2 stoneUV; uniform int projectionMode;\n'
     shader.vertexShader=vars+'uniform float earthTime;uniform int finish;\n'+shader.vertexShader.replace('#include <project_vertex>',`
       vec4 absolutePoint=vec4(transformed,1.);
       stoneUV=projectionMode==1?uv:vec2(0.);
       #ifdef USE_INSTANCING
         absolutePoint=instanceMatrix*absolutePoint;
         if(projectionMode==3){
            stoneUV=uv*vec2(6.283185*length(instanceMatrix[0].xyz),length(instanceMatrix[1].xyz));
         }
         if(projectionMode==2){
            // Work in the block's unrotated metric frame even on a bend.
            vec3 q=position*vec3(length(instanceMatrix[0].xyz),length(instanceMatrix[1].xyz),length(instanceMatrix[2].xyz));
            stoneUV=abs(normal.y)>.74?q.xz:abs(normal.x)>abs(normal.z)?q.zy:q.xy;
            stoneUV+=vec2(dot(instanceMatrix[3].xz,vec2(.87,.54)),instanceMatrix[3].y);
         }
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
       uniform sampler2D detailMap,quarry,quarryNormal,contactMap;
       uniform sampler2D surfaceColor,surfaceNormal,surfaceMask;
       uniform vec4 scaleKey;
       uniform bool projectStone;
       uniform float mapRelief;
       uniform vec4 contactArea;
       uniform vec3 dayDir,skyFog,zenith;
       uniform float earthTime,immersed,bankHeight,cloudCover;
       uniform int finish;
     `+shader.fragmentShader
       .replace('#include <color_fragment>','#include <color_fragment>\n'+stonework)
       .replace('#include <roughnessmap_fragment>','#include <roughnessmap_fragment>\n roughnessFactor=clamp(roughnessFactor-shine+.064*(sand.r-.5),.094,.99);')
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
   float flank=texture2D(detailMap,cloudUV*.42+dayDir.xz*.033).r;
   float rim=smoothstep(.19,.82,cloud)*(1.-smoothstep(.74,1.,cloud));
   white*=.91+.27*smoothstep(-.034,.053,cover-flank);
   white+=warm*light*rim*(.22+1.27*pow(sun,19.));
   vec2 highUV=cloudUV*vec2(.58,1.97)+.089*cover+.0014*earthTime;
   float cirrus=smoothstep(.57,.77,texture2D(detailMap,highUV).r)*smoothstep(.004,.3,y);
   col=mix(col,mix(skyFog,warm,.48*red),cirrus*(.11+.28*cloudCover)*light);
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
 const r=g.opt.radius??90,[x,centre,z]=g.opt.focus||[0,0,0]
 let y=centre
 const size=g.low?384:g.mobile?640:1024
 const top=new T.OrthographicCamera(-r,r,r,-r,0,6*r)
 // Clip the ceiling during the indoor contact pass. Moving the camera
 // instead of changing near/far preserves the linear depth reconstruction.
 if(g.opt.indoor)y=2.41-3*r
 top.position.set(x,y+3*r,z);top.up.set(0,0,-1);top.lookAt(x,y,z)
 const depth=new T.DepthTexture(size,size,T.UnsignedIntType)
 const target=new T.WebGLRenderTarget(size,size,{depthTexture:depth})
 g.cleanup(()=>target.dispose())
 const previous=renderer.getRenderTarget(),shadow=renderer.shadowMap.enabled
 const mask=new T.MeshBasicMaterial({side:T.DoubleSide,colorWrite:false})
 const hidden=g.scene.children.filter(o=>o.visible&&!o.isLight&&(!o.castShadow||o.material?.alphaTest>0))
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
 const enclosed=options.indoor&&!options.openAir
 const initial=new T.Vector3(...sun).normalize(),dir=initial.clone()
 const base=new T.Color(haze),blue=new T.Color(sky),air=base.clone(),warm=new T.Color(0xffa369),night=new T.Color(0x192e51)
 const u={earthTime:{value:0},dayDir:{value:dir},skyFog:{value:air},zenith:{value:blue},
    contactMap:{value:rockMap()},contactArea:{value:new T.Vector4(0,0,0,0)},
    detailMap:{value:rockMap()},quarry:{value:mineralImages()?.[0]||rockMap()},
    quarryNormal:{value:mineralImages()?.[1]||rockMap()},
    bankHeight:{value:-1000},cloudCover:{value:clouds},immersed:{value:sea?1:0}}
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
 const initialCenter=key.target.position.clone(),front=new T.Vector3(),local=new T.Vector3()
 const coolFill=new T.Color(0xbdd8ff),amberFill=new T.Color(0xffbc8a)
 const radiusWalk=Math.min(radius,Math.max(24,Math.min(radius*.51,62)))
 const horizon=new T.DirectionalLight(0xb0d4ff,.3)
 horizon.target=key.target
 scene.add(horizon)
 function update(time,hour,camera,walking=false,subject=null){
   u.earthTime.value=time
   const el=sea?pitch:.56+.695*Math.sin(Math.asin(T.MathUtils.clamp((pitch-.56)/.695,-1,1))+hour*.0121)
   const az=angle+hour*.0098
   dir.set(Math.sin(az)*Math.cos(el),Math.sin(el),Math.cos(az)*Math.cos(el))
   const rise=sea?1:T.MathUtils.smoothstep(dir.y,-.144,.22),tint=sea?0:1-T.MathUtils.smoothstep(dir.y,.034,.63)
   air.copy(base).lerp(warm,tint*.57).lerp(night,1-rise)
   scene.fog.color.copy(air)
   key.color.lerpColors(high,low,tint)
   key.intensity=sea?2.32:(.21+3.59*rise)*(1-.23*clouds)
   // Use the shadow resolution on the visitor's stretch of ground. Move
   // in texel steps, retaining the full light depth for tall occluders.
   const extent=subject?Math.min(14,radius):walking?radiusWalk:radius
   if(shadow.camera.right!==extent){
      Object.assign(shadow.camera,{left:-extent,right:extent,top:extent,bottom:-extent})
      shadow.camera.updateProjectionMatrix()
   }
   shadow.normalBias=extent*.00032
   shadow.bias=-.000047*extent/radius
   if(camera&&(walking||subject)){
      if(subject)local.copy(subject)
      else{
         camera.getWorldDirection(front)
         local.copy(camera.position).addScaledVector(front,extent*.41)
      }
      const grid=shadow.mapSize.x/(2*extent)
      key.target.position.copy(local).multiplyScalar(grid).round().multiplyScalar(1/grid)
   }else key.target.position.copy(initialCenter)
   key.position.copy(key.target.position).addScaledVector(dir,2.63*radius)
   horizon.position.set(-dir.x,.3,-dir.z).multiplyScalar(radius).add(key.target.position)
   horizon.intensity=(sea?.05:.13+.19*clouds)*rise
   fill.color.lerpColors(coolFill,amberFill,tint*.4).lerp(night,(1-rise)*.53)
   if(sea)fill.color.setHex(0x6ef5ff)
   fill.intensity=.17+(.52+.37*clouds)*rise
   scene.environmentIntensity=.083+.39*rise
   if(enclosed){
      // The size of the openings controls indirect skylight. Burial
      // chambers are lit chiefly by their lamps.
      const aperture=options.opening??(options.closed?.13:.36)
      fill.intensity*=aperture
      horizon.intensity*=.41*aperture
      scene.environmentIntensity*=aperture
      key.intensity*=options.closed?.063:.83
   }
   return u
 }
 update(0,0)
 return {u,update}
}
