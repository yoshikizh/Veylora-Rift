import * as T from 'three'
import {mergeVertices} from 'three/addons/utils/BufferGeometryUtils.js'
import {surfaceImage} from './solar-bodies.js'
import {applyRock} from './geology.js'
import {seeded} from './dynamics.js'
import {sampleHeight,shoreAt,channels} from './survey.js'
import {grid,noise,fractal} from './relief.js'
import {quality} from './quality.js'
import {seaLevel} from './island.js'
export {noise}
const {lerp,smoothstep:s}=T.MathUtils
const C=T.Color,tau=2*Math.PI,{abs,sin,cos,pow,hypot}=Math

export const path=(x,z)=>s(abs(x+5.3+.81*sin(.36*z)),1.32,3.78)
export const vegetation=(x,z,r)=>s(r,8.3,13.8)*(1-s(r+3*sin(.14*x)+1.6*cos(.28*z),38,56))*path(x,z)*s(fractal(x*.15,z*.15+7),.258,.59)
export function islandCover(x,z,w,shore=shoreAt(x,z,w)){
 const edge=z-.25*x+7.6*(noise(x*.11,z*.13)-.45)
 const thicket=Math.max(s(edge,3,17),s(-x+.22*z,9,23))
 return thicket*s(hypot(x,z),10,16)*(1-s(shore,35,49))
}
let strata
// Packed tileable fBm, fracture distance and mineral noise. Mipmaps stop the
// centimetre-scale grit shimmering in orbit and under the moving chase cam.
// Only the current landing cache holds a moon's tile. Four packed channels
// supply rock albedo, distance to a fracture, small-scale roughness and grit.
export function rockMap(w=null){
 if(!w&&strata)return strata
 const size=w?(quality.mobile?128:256):512,out=new Uint8Array(size*size*4)
 const key=w?1+w.seed:0,cells=w?4+key%6:6
 const warp=w?.profile.fracture??.5,dx=key*.618034%1,dz=key*.414214%1
 const seed=key*113,scale=Math.min(256,size>>1)
 for(let i=0;i<size*size;i++){
   const x=(i%size)/size+dx,z=Math.floor(i/size)/size+dz
   let h=0,weight=.454
   for(let k=4;k<=scale;k*=2){
      h+=weight*noise(x*k,z*k,k-1);weight*=.55
   }
   const u=x*cells+h*(.21+.72*warp),v=z*cells+.24*noise(x*8,z*8,7)+h*.24
   let near=8,next=8
   for(let a=Math.floor(u)-1;a<=Math.floor(u)+1;a++)for(let b=Math.floor(v)-1;b<=Math.floor(v)+1;b++){
      const j=seed+(a+cells)%cells+cells*((b+cells)%cells)
      const d=(a+.086+.83*grid[j]-u)**2+(b+.11+.78*grid[(w?103:73)+j]-v)**2
      if(d<near){next=near;near=d}else next=Math.min(next,d)
   }
   out[i*4]=h*255
   out[i*4+1]=Math.min(255,490*(Math.sqrt(next)-Math.sqrt(near)))
   out[i*4+2]=(noise(x*64,z*64,63)*.39+noise(x*scale,z*scale,scale-1)*.61)*255
   out[i*4+3]=grid[(i+seed)&65535]*255
 }
 const tile=new T.DataTexture(out,size,size)
 tile.wrapS=tile.wrapT=T.RepeatWrapping
 tile.generateMipmaps=true;tile.magFilter=T.LinearFilter;tile.minFilter=T.LinearMipmapLinearFilter
 tile.anisotropy=4;tile.needsUpdate=true
 if(!w)strata=tile
 else tile.name=w.name+' / breccia and regolith'
 return tile
}
const weathering=`
  vec3 slope=normalize(strataN);
  vec3 wt=pow(abs(slope),vec3(4.));
  wt/=dot(wt,vec3(1.));
  vec3 p=strataP;
  #if PLANET==4
    p*=rockSpec.x;
    #ifdef DIRT
       // Warp the grain with the regional strata. Breaking phase at the
       // metre scale hides the tiling without a second texture.
       vec4 drift=texture2D(minerals,p.xz*.031);
       p.xz=mat2(bedding.x,bedding.y,-bedding.y,bedding.x)*p.xz;
       p.xz+=(drift.rb-.5)*vec2(1.41,.25);
    #endif
  #endif
  #ifdef DIRT
    vec4 face=texture2D(minerals,p.xz*.105);
    vec4 grain=texture2D(minerals,p.zx*.55);
    vec4 grit=texture2D(minerals,p.xz*2.75);
  #else
    vec4 face=texture2D(minerals,p.zy*.144)*wt.x+texture2D(minerals,p.xz*.144)*wt.y+texture2D(minerals,p.xy*.144)*wt.z;
    vec4 grain=texture2D(minerals,p.zy*.616)*wt.x+texture2D(minerals,p.xz*.616)*wt.y+texture2D(minerals,p.xy*.616)*wt.z;
    vec4 grit=texture2D(minerals,p.zy*2.8)*wt.x+texture2D(minerals,p.xz*2.8)*wt.y+texture2D(minerals,p.xy*2.8)*wt.z;
  #endif
  vec4 hills=texture2D(minerals,p.xz*.023+p.y*.017);
  float crag=.65*face.r+.35*grain.r;
  float fault=1.-smoothstep(.007,.093,face.g);
  float fine=1.-smoothstep(.003,.072,grain.g);
  float relief=.014*grain.r+.003*grit.r;
  float tint=.42+.52*crag+.31*hills.r+.16*grit.b+.12*grain.b+.066*grit.a;
  #ifdef DIRT
    float dune=p.x*4.68+p.z*1.63+3.7*face.r+1.3*grain.r+2.3*hills.g;
    float ripples=smoothstep(-1.,1.,sin(dune*5.))*smoothstep(.38,.72,face.r);
    #if PLANET==4
       float span=length(fwidth(p.xz));
       float closeGrain=1.-smoothstep(.019,.109,span);
       float exposed=smoothstep(.30,.76,drift.r+.14*grain.r);
       // Fractures taper with projected size to avoid dotted lines in the distance.
       fault=(1.-smoothstep(.032,.21,face.g))*(1.-smoothstep(.058,.31,span));
       fine=(1.-smoothstep(.018,.18,grain.g))*closeGrain;
       float bed=sin(13.*p.y+12.*p.x+.63*grain.r+4.7*face.r+2.8*drift.r)*closeGrain;
       float crack=rockSpec.y*(fault+.24*fine)*exposed;
       relief+=.014*(hills.r-.5)-.007*crack+.0017*bed*exposed;
       tint+=.43*(grain.r-.45)+.26*(face.r-.51)-.18*crack+.053*bed*exposed;
       tint+=.24*(grit.a-.5)+.15*(grit.b-.5);
       diffuseColor.rgb=mix(diffuseColor.rgb,veinColor,min(.44,.52*crack));
       if(deposit==1){
          // Dark mare regolith and dust around shallow impact pits.
          float debris=smoothstep(.58,.82,face.r+.29*grain.r);
          float pit=(1.-smoothstep(.0,.16,grain.r))*debris;
          tint+=.26*(drift.r-.5)+.45*(grit.b-.5)-.4*pit;
          relief=.003*grain.r+.004*grit.r-.009*pit;
       }else if(deposit==2){
          // Black crust shows through sulfur-rich deposits near Loki.
          float basalt=smoothstep(.51,.72,.51*hills.r+.34*grain.r+.15*face.r);
          diffuseColor.rgb=mix(diffuseColor.rgb,vec3(.029,.021,.019),basalt*.65);
          tint+=.28*smoothstep(.54,.89,grain.r)-.17*basalt;
          relief+=.018*basalt;
       }else if(deposit==3){
          float vein=1.-smoothstep(.006,.069,abs(sin(.48*p.x+.16*p.z+1.3*drift.r+.46*face.r)));
          vein*=smoothstep(.31,.73,hills.r+.21*grain.r);
          diffuseColor.rgb=mix(diffuseColor.rgb,veinColor,.67*vein);
          relief-=.009*vein;
       }else if(deposit==4){
          float dust=smoothstep(.19,.71,grain.r+.36*slope.y-.23*face.r);
          diffuseColor.rgb=mix(diffuseColor.rgb,vec3(.58,.78,.96),dust*.49);
          relief=mix(relief,.007*grain.r+.003*grit.r,dust);
       }else if(rockSpec.w>.5){
          float wrack=sin(14.*strataP.y+1.7*hills.r+.74*face.r);
          tint+=.073*wrack-.29*(1.-smoothstep(-.81,-.07,strataP.y));
          relief=.005*grain.r+.002*grit.r+.001*wrack;
       }
    #elif REGION==2
       float slab=1.-smoothstep(.29,.69,hills.r+face.r*.31+grain.r*.16);
       float vein=(1.-smoothstep(.005,.068,hills.g+face.r*.03))*smoothstep(.20,.51,face.r);
       float blue=clamp(slab*(.68+.4*face.r)+.86*vein,0.,1.);
       diffuseColor.rgb=mix(diffuseColor.rgb,vec3(.016,.20,.325)*(.59+.65*grain.r),blue);
       diffuseColor.rgb+=vec3(.048,.26,.37)*(fault+.42*fine)*slab;
       diffuseColor.rgb+=vec3(.19,.42,.54)*smoothstep(.54,.97,vein);
       relief-=.027*vein+.006*fault;
    #else
       float chips=smoothstep(.49,.74,hills.r+.21*(grain.r-.5));
       relief+=.0037*ripples-.008*(fault+.3*fine)*chips;
       tint+=.12*ripples-.11-(.28*fine+.4*fault)*chips;
       #if REGION==0
          diffuseColor.rgb=mix(diffuseColor.rgb,vec3(.64,.47,.257),.69*smoothstep(.64,.92,face.r+.23*grain.r));
          tint+=.34*(grain.r-.5)+.13*(grit.r-.5);
       #else
          diffuseColor.rgb=mix(diffuseColor.rgb,vec3(.31,.069,.038),.92*chips*crag);
          tint+=.32*(face.r-.49);
       #endif
    #endif
  #else
    float level=p.y+.137*sin(.86*p.x+.52*p.z)+face.r*.27+.078*grain.r;
    float seams=.5+.5*sin(9.6*level+sin(level*5.87)*1.9);
    float band=.52*seams+.31*cos(27.*level)+.17*sin(67.*level);
    float cap=smoothstep(.38,.88,slope.y+.69*(face.r-.5)+.38*(grain.r-.5));
    relief=.016*face.r+.003*grain.r-.004*fault-.001*fine;
    tint+=.91*(crag-.5)+.29*(grain.r-.5)-.27*fault-.14*fine;
    #if PLANET==3
       // Ash-dark layers erode faster than the harder pale beds above them.
       float deltaBed=p.y+.045*p.z+.025*p.x+.13*face.r+.023*grain.r;
       float seam=sin(31.*deltaBed+1.8*sin(5.7*deltaBed));
       float split=1.-smoothstep(.022,.113,abs(seam));
       relief=.006*grain.r+.009*face.r-.007*split;
       tint=.83+.29*(crag-.51)-.2*split-.21*fault+.13*sin(11.4*deltaBed);
    #elif PLANET==4
       relief+=rockSpec.y*(.008*band-.01*fault);
       tint+=rockSpec.y*(.27*band-.38*fault);
       diffuseColor.rgb=mix(diffuseColor.rgb,veinColor,.39*fault*rockSpec.y);
       diffuseColor.rgb+=rockSpec.z*vec3(.074,.097,.119)*cap*(.3+.8*face.r);
    #elif REGION==1
       relief+=.005*band;
       float bed=sin(level*1.65+.44*sin(level*3.49)+hills.r*.43);
       tint+=.22*band+.13*bed-.27*smoothstep(.66,1.,band);
       diffuseColor.rgb=mix(diffuseColor.rgb,vec3(.96,.424,.182),.46*smoothstep(.22,.91,bed)+cap*.28);
    #elif REGION==2
       diffuseColor.rgb=mix(diffuseColor.rgb,vec3(.55,.797,.99),cap);
       tint-=.15*(1.-cap)*fault;
    #else
       diffuseColor.rgb=mix(diffuseColor.rgb,vec3(.105,.194,.043),cap*smoothstep(.24,.68,hills.r)*.91);
       tint+=.092*band;
    #endif
  #endif
  #if defined(OBSERVED_PATCH) || PLANET==0 || PLANET==1 || PLANET==3
     // Low-frequency albedo from the observed patch. The metre-scale
     // relief above is synthetic and does not imply a surveyed landing spot.
     vec2 patchUV=area.xy+area.zw*clamp((p.xz+.37*p.y)/105.,vec2(-.84),vec2(.84));
     vec3 groundMap=texture2D(regionMap,patchUV).rgb;
     float terrainLuma=dot(groundMap,vec3(.25,.61,.14));
     tint*=.83+.58*sqrt(terrainLuma);
     diffuseColor.rgb=mix(diffuseColor.rgb,groundMap,.16*smoothstep(.004,.12,terrainLuma));
  #endif
  #if PLANET==0
     diffuseColor.rgb=vec3(1.04,1.,.973)*dot(diffuseColor.rgb,vec3(.35,.46,.19));
  #elif PLANET==1
     diffuseColor.rgb*=vec3(.79,.75,.64)*(.74+.3*face.r);
  #elif PLANET==2 || defined(TIDAL)
     #ifdef DIRT
       // The exposed beach uses the same wetting front as the sea, but
       // keeps its polish for several seconds after the water has ebbed.
       #ifdef TIDAL
         float polish=wetShore(p,grain.r);
         float tideMark=sin(22.*(p.z+.21*p.x)+3.5*hills.r+4.*face.r+.54*grain.r);
         float comb=pow(.5+.5*tideMark,2.)*smoothstep(.29,.78,face.r+.14*grain.r);
         float dryLine=1.-smoothstep(.002,.036,abs(p.y+.076+.06*(grain.r-.5)));
         float gritMask=smoothstep(.42,.68,grain.r+.15*grit.b);
         #ifdef BREAKERS
           // Fine heavy minerals sort into curved seams on the windward beach.
           float seam=.5+.5*sin(63.*p.y+2.4*face.r+4.9*hills.r+grain.r);
           float sorted=smoothstep(.57,.82,.72*seam+.34*grain.r)*smoothstep(.38,.76,face.r);
           vec3 sand=diffuseColor.rgb*mix(vec3(1.),vec3(.441,.372,.299),polish);
           sand*=1.-.39*sorted*(1.-smoothstep(.21,.58,p.y));
           comb=.38*comb+.62*pow(.5+.5*sin(17.*p.z-.93*p.x+7.13*face.r+.67*grain.r),3.);
         #elif defined(AZURE_COAST)
           // Dark vitreous sand, pale tidal salt fans and fine mica.
           float tongue=3.8*sin(.32*p.x+.17*p.z+4.21*hills.r)+8.4*hills.r;
           float fan=.5+.5*sin(p.z*2.78+p.x*1.38+9.28*face.r+2.41*grain.r+tongue);
           float salt=smoothstep(.61,.856,fan*.34+face.r*.55+.14*grain.g+.22*hills.r);
           vec3 sand=diffuseColor.rgb*mix(vec3(1.),vec3(.199,.236,.319),polish);
           sand+=vec3(.071,.105,.162)*salt*(1.-.7*polish)*smoothstep(.26,.65,hills.r);
           sand+=vec3(.069,.16,.32)*smoothstep(.7,.92,grit.b)*smoothstep(.53,.76,grain.r);
           comb=.59*fan*smoothstep(.31,.74,face.r)+.41*comb;
         #else
           vec3 sand=diffuseColor.rgb*mix(vec3(1.),vec3(.573,.502,.426),polish);
         #endif
         sand*=1.-.24*dryLine*gritMask;
         vec2 cloudAt=p.xz*.0036+vec2(-.003,.0011)*coastTime;
         float veil=smoothstep(.49,.721,texture2D(coastTile,cloudAt).r);
         sand*=1.-.179*veil*smoothstep(.04,.34,coastSun.y);
         #ifndef AZURE_COAST
           sand+=vec3(.21,.18,.14)*smoothstep(.75,.94,grit.a)*gritMask;
         #endif
         diffuseColor.rgb=sand*sunNet(p);
         tint=.976+.33*(face.r-.5)+.16*(grain.r-.49)+.42*(grit.b-.5)+.071*comb;
         relief=.0039*grit.r+.0012*grit.b+.0038*comb+.005*grain.r;
       #endif
     #else
       tint=.79+.43*face.r+.22*(grain.r-.5)-.21*fault;
     #endif
  #elif PLANET==3
     #ifdef DIRT
       float dunePhase=p.x*9.7+p.z*2.21+2.2*sin(p.z*.75+p.x*.21)+3.7*face.r;
       float lee=pow(.5+.5*cos(dunePhase+.37*sin(dunePhase)),2.);
       float sand=smoothstep(.34,.64,hills.r+.12*face.r);
       float plates=(1.-sand)*smoothstep(.34,.65,grain.r);
       tint=.88+.37*(crag-.44)+.24*(grit.a-.5)+sand*.16*lee-plates*fault*.52;
       diffuseColor.rgb=mix(diffuseColor.rgb,vec3(.117,.078,.061),.34*plates);
       relief=.009*grain.r+.003*grit.r+.012*sand*lee-.019*plates*fault;
     #endif
  #endif
  #ifdef CALDERA
    vec3 basalt=mix(vec3(.014,.012,.023),vec3(.177,.112,.092),smoothstep(.24,.89,crag));
    diffuseColor.rgb=mix(diffuseColor.rgb,basalt,.84);
    relief+=.028*face.r-.043*fault-.008*fine;
    tint+=.23*(hills.r-.45)-.44*fault;
  #elif defined(AZURE_COAST)
    #ifndef DIRT
      float salt=smoothstep(.52,.8,face.r+.12*grain.r)*smoothstep(-.5,1.6,p.y);
      diffuseColor.rgb=mix(vec3(.019,.089,.099),vec3(.5,.72,.58),.51*salt+.13*band+.11*grain.r);
      tint+=.11*cos(19.*p.y+1.1*hills.g);
    #else
      diffuseColor.rgb*=mix(vec3(.43,.72,.71),vec3(.89,1.,.98),smoothstep(-.21,.13,p.y));
    #endif
  #endif
  diffuseColor.rgb*=clamp(tint,.19,1.57);
`
const lava=`
  // Emission is restricted to fractures and the vent. The ship's pad is cold.
  float vent=length(p.xz+vec2(27.,39.));
  float pool=1.-smoothstep(7.,12.,vent+face.r+2.3*hills.r);
  float flow=p.x+16.-.29*p.z+.94*sin(.31*p.z)+3.1*hills.r+.83*face.r;
  float channel=(1.-smoothstep(.19,1.23,abs(flow)))*(1.-smoothstep(-1.,29.,p.z));
  float fissure=fault*smoothstep(.26,.71,hills.r+.22*grain.r)+fine*.21*smoothstep(.43,.64,face.r);
  float heat=smoothstep(9.,15.,length(p.xz))*(pool*.96+channel*.88+.71*fissure);
  float surge=.68+.21*sin(p.z*.93+p.x*.16+5.2*face.r-1.5*lavaTime)+.29*grain.r;
  totalEmissiveRadiance+=heat*surge*mix(vec3(1.32,.053,.004),vec3(5.5,1.14,.026),min(1.,heat*surge));
`
const normalDetail=`
 vec3 dx=dFdx(-vViewPosition),dy=dFdy(-vViewPosition);
 vec3 rS=cross(dy,normal),rT=cross(normal,dx);
 float det=dot(dx,rS);
 vec3 surf=(dFdx(relief)*rS+dFdy(relief)*rT)*sign(det);
 normal=normalize(max(abs(det),1e-9)*normal-surf*.79);
`
// Broad colour samples from the rocky worlds. Keep terrain detail at walking scale.
const rockRegions={
  0:{file:'mercury',crop:[.95,.33,.048,.084]},
  1:{file:'venusground',crop:[.46,.76,.062,.12]},
  3:{file:'mars',crop:[.715,.398,.042,.082]}
}
export function stone(k,floor=false,colors=true,planet=-1,w=null){
 const mat=new T.MeshStandardMaterial({vertexColors:colors,roughness:k===2?.47:.91,defines:{REGION:k,PLANET:planet,...(floor?{DIRT:1}:{})}})
 if(w?.ember){mat.defines.CALDERA=1;mat.roughness=.56}
 if(w?.azure){mat.defines.AZURE_COAST=1;mat.roughness=.69}
 if(w?.tidal)mat.defines.TIDAL=1
 if(w?.coast?.breaking)mat.defines.BREAKERS=1
 const map=w?.tile||rockMap()
 const patch=w?.satellite?(w.chart.source==='analogue'?null:w.chart):rockRegions[planet]
 if(w?.satellite&&patch)mat.defines.OBSERVED_PATCH=1
 mat.onBeforeCompile=shader=>{
    if(w?.tidal){
       Object.assign(shader.uniforms,w.tidal)
       shader.fragmentShader=`
         uniform sampler2D coastMap,coastTile;
         uniform float coastTime,sheenStrength;
         uniform sampler2D sheenMap;
         uniform mat4 sheenVP;
         uniform vec3 coastSun;
         float wetShore(vec3 p,float grain){
            return texture2D(coastMap,p.xz/192.+.5).a*(1.-smoothstep(-.17,.025,p.y+.052*(grain-.5)));
         }
         // Refracted moving light nets across the bed and submerged granite.
         vec3 sunNet(vec3 p){
            float depth=max(0.,-.19-p.y);
            #ifdef AZURE_COAST
              float gain=smoothstep(.023,.27,depth)*(1.-smoothstep(1.2,4.,depth))*.92;
            #else
              float gain=smoothstep(.018,.29,depth)*(1.-smoothstep(1.52,4.7,depth))*smoothstep(.07,.54,coastSun.y);
            #endif
            if(gain<.001)return vec3(1.);
            vec2 at=(p.xz-coastSun.xz*.66*depth)*.17;
            vec4 slope=texture2D(coastTile,at*.43+vec2(.025,-.032)*coastTime);
            vec4 a=texture2D(coastTile,at+.095*(slope.gb-.5)+.021*coastTime);
            vec4 b=texture2D(coastTile,at.yx*1.25+vec2(-.013,.023)*coastTime+.134*a.r);
            float net=.41*a.a+.36*b.a+.67*a.a*b.a;
            return vec3(1.)+vec3(.87,1.,.96)*gain*(net-.232);
         }
       `+shader.fragmentShader
       if(floor)shader.fragmentShader=shader.fragmentShader.replace('#include <roughnessmap_fragment>',`
          #include <roughnessmap_fragment>
          #ifdef AZURE_COAST
            roughnessFactor=mix(.67,.115,polish)+.082*(grit.b-.5);
          #else
            roughnessFactor=mix(.91,.167,polish)+.073*(grit.b-.5);
          #endif
       `).replace('#include <opaque_fragment>',`
          // A shallow film remains on the sloping beach as the wave drains.
          if(polish*sheenStrength>.02){
             vec4 project=sheenVP*vec4(p.x,${seaLevel},p.z,1.);
             vec2 ray=project.xy/max(.001,project.w)*.5+.5+.021*(grain.rb-.5);
             float fade=smoothstep(.0,.09,min(min(ray.x,ray.y),min(1.-ray.x,1.-ray.y)));
             float low=1.-clamp(dot(normal,normalize(vViewPosition)),.0,1.);
             float sheen=polish*sheenStrength*fade*pow(low,2.8);
             outgoingLight=mix(outgoingLight,texture2D(sheenMap,ray).rgb,.72*sheen);
          }
          #include <opaque_fragment>
       `)
    }
    if(w?.satellite){
       const p=w.profile,ice=+w.icy,wet=+(w.feature==='ligeia')
       const split=({hadley:.1,loki:.72,tiger:.33,linea:.44,ligeia:.08})[w.feature]??.41+.65*p.fracture
       shader.uniforms.rockSpec={value:new T.Vector4(p.grain,split,ice,wet)}
       shader.uniforms.deposit={value:({hadley:1,loki:2,linea:3,tiger:4})[w.feature]||0}
       shader.uniforms.bedding={value:new T.Vector2(Math.cos(p.alignment),Math.sin(p.alignment))}
       shader.uniforms.veinColor={value:new C(w.feature==='linea'?0xaa4c2f:w.icy?0x338098:w.soil[0])}
       shader.fragmentShader='uniform int deposit;uniform vec4 rockSpec;uniform vec2 bedding;uniform vec3 veinColor;\n'+shader.fragmentShader
       if(floor)shader.fragmentShader=shader.fragmentShader.replace('#include <roughnessmap_fragment>',`
          #include <roughnessmap_fragment>
          float polish=rockSpec.z*smoothstep(.18,.82,face.r+.14*grain.r);
          float damp=rockSpec.w*(1.-smoothstep(-.84,.23,strataP.y+.14*(grain.r-.5)));
          roughnessFactor=clamp(.88-.45*polish-.58*damp+.21*(grit.b-.5),.21,.97);
       `)
    }
    if(patch){
       const [x,y,a,b]=patch.crop||[.25+(w.seed%50)*.01,.48,.17,.21]
       shader.uniforms.regionMap={value:surfaceImage(patch.file)}
       shader.uniforms.area={value:new T.Vector4(x,1-y,a*.73,b*.73)}
       shader.fragmentShader='uniform sampler2D regionMap;uniform vec4 area;\n'+shader.fragmentShader
    }
    shader.uniforms.minerals={value:map}
    const vary='varying vec3 strataP,strataN;\n'
    shader.vertexShader=vary+shader.vertexShader.replace('#include <project_vertex>',`
     #include <project_vertex>
     vec4 rp=vec4(transformed,1.);
     #ifdef USE_INSTANCING
     rp=instanceMatrix*rp;
     #endif
     strataP=(modelMatrix*rp).xyz;
     strataN=inverseTransformDirection(transformedNormal,viewMatrix);
    `)
    shader.fragmentShader=vary+'uniform sampler2D minerals;\n'+shader.fragmentShader
      .replace('#include <color_fragment>','#include <color_fragment>\n'+weathering)
      .replace('#include <normal_fragment_maps>','#include <normal_fragment_maps>\n'+normalDetail)
    if(w?.azure)shader.fragmentShader=shader.fragmentShader.replace('#include <emissivemap_fragment>',`
       #include <emissivemap_fragment>
       vec4 washState=texture2D(coastMap,p.xz/192.+.5);
       float living=washState.g*(1.-smoothstep(-.22,.023,p.y));
       float seep=smoothstep(.63,.826,.53*grain.r+.23*grit.b+.35*face.r);
       float bright=.69+.31*sin(1.67*coastTime+p.z+.64*p.x+6.28*grain.r);
       totalEmissiveRadiance+=vec3(.004,.49,.38)*living*(.22+1.73*seep)*bright;
    `)
    if(floor&&w?.ember){
       shader.uniforms.lavaTime=w.lavaClock
       shader.fragmentShader='uniform float lavaTime;\n'+shader.fragmentShader
          .replace('#include <emissivemap_fragment>','#include <emissivemap_fragment>\n'+lava)
    }
    if(!floor)applyRock(shader)
 }
 return mat
}
export function earthwork(scene,w){
 const k=w.type,res=362,deepSand=new C(0x80553a)
 const geo=new T.PlaneGeometry(2,2,res,res).rotateX(-Math.PI/2)
 const p=geo.attributes.position,colors=[],c=new C(),palette=w.soil.map(c=>new C(c))
 const warp=x=>x*(w.coast?50+26*x*x+68*x**14:k===0?55+38*x*x:73+144*x*x)
 for(let i=0;i<p.count;i++){
    const x=warp(p.getX(i)),z=warp(p.getZ(i)),r=hypot(x,z)
    const patch=fractal(x*.113,z*.122),wave=fractal(-z*.21,x*.36+39)
    const shore=w.coast?.shore(x,z)
    let h=w.coast?w.coast.floor(x,z,shore):sampleHeight(w,x,z)
    if(w.solarIndex===3)h+=s(r,62,125)*(1.4+5*(fractal(x*.035,z*.022)-.53))
    else if(k!==0)h+=s(r,64,114)*(4+29*(fractal(x*.035,z*.022)-.5)+4.3*(patch-.5))
    p.setXYZ(i,x,h,z)
    if(w.coast){
       if(w.coast.breaking){
          c.copy(palette[1]).lerp(palette[2],.46+.47*wave)
          if(shore<43)c.lerp(palette[0],vegetation(x,z,r)*(1-s(shore,31,43))*.98)
          c.lerp(deepSand,s(shore,58,83)*(.16+.48*patch))
       }else if(w.coast.luminous){
          c.copy(palette[0]).lerp(palette[2],.093+.31*wave+.22*patch)
          c.lerp(palette[1],.57*s(shore,43,55))
       }else{
          c.copy(palette[2]).lerp(palette[1],.12+.24*wave+.27*s(shore,46,56))
          c.lerp(palette[0],islandCover(x,z,w,shore)*(.74+.24*patch))
       }
    }else if(w.solarIndex===3){
       const bed=1-s(channels(x,z),2,8)
       c.copy(palette[1]).lerp(palette[2],.23+.51*patch+.195*s(z,0,24))
       c.lerp(palette[0],bed*(.2+.43*wave)+.11*(1-patch))
    }else{
       let tone=k===0?.69+.51*patch-vegetation(x,z,r)*(.77+.23*wave):.14+.71*patch+.24*wave+.062*h+.144*cos(z*.43+x*.22+wave*4)
       if(k===2)tone=.17+.87*patch+.34*wave+.17*h
       c.copy(palette[0]).lerp(palette[1],s(tone,.03,.57)).lerp(palette[2],s(tone,.46,.98))
       if(k===0){
          const shore=shoreAt(x,z,w)
          c.lerp(palette[2],s(shore,35,48)).multiplyScalar(1.-.55*s(shore+2.*wave,49,57))
       }
    }

    const fall=.68+.38*wave
    colors.push(c.r*fall,c.g*fall,c.b*fall)
 }
 geo.setAttribute('color',new T.Float32BufferAttribute(colors,3));geo.computeVertexNormals()
 const soil=stone(k,true,true,w.solarIndex,w),mesh=new T.Mesh(geo,soil)
 mesh.name='Survey terrain';mesh.castShadow=mesh.receiveShadow=true;scene.add(mesh)
 return soil
}

// Indexed rings keep ridge silhouettes continuous across the full horizon.
export function lattice(cols,rows,fn,flip=false,loop=true){
 const xyz=[],rgb=[],idx=[]
 for(let j=0;j<=rows;j++)for(let i=0;i<cols;i++){
   const [x,y,z,c]=fn(i/(loop?cols:cols-1),j/rows,i,j)
   xyz.push(x,y,z);rgb.push(c.r,c.g,c.b)
   if(j===rows||!loop&&i===cols-1)continue
   const a=i+j*cols,b=(i+1)%cols+j*cols
   if(flip)idx.push(a,a+cols,b,b,a+cols,b+cols)
   else idx.push(a,b,a+cols,b,b+cols,a+cols)
 }
 const g=new T.BufferGeometry()
 g.setAttribute('position',new T.Float32BufferAttribute(xyz,3))
 g.setAttribute('color',new T.Float32BufferAttribute(rgb,3))
 g.setIndex(idx);g.computeVertexNormals()
 return g
}
export function scatter(scene,geo,mat,items,name,cast=true){
 if(!items.length)return
 const mesh=new T.InstancedMesh(geo,mat,items.length),ob=new T.Object3D()
 items.forEach(([x,y,z,w,h,d,roll,turn,tilt,color],i)=>{
    ob.position.set(x,y,z);ob.scale.set(w,h,d);ob.rotation.set(tilt||0,turn||0,roll||0,'YXZ')
    ob.updateMatrix();mesh.setMatrixAt(i,ob.matrix)
    if(color)mesh.setColorAt(i,color)
 })
 mesh.name=name;mesh.castShadow=cast;mesh.receiveShadow=true;scene.add(mesh)
 return mesh
}
function ranges(scene,k,mat,w){
 for(let j=0;j<2;j++){
    const offset=[164,111,103][k]+j*105
    const side=new C([0x304942,0x933e2c,0x203e64][k]),crest=new C([0x609344,0xe89552,0xc5e2fe][k])
    const g=lattice(w.coast?452:824,w.coast?33:59,(u,v)=>{
       const a=u*tau,dx=cos(a),dz=sin(a)
       const span=offset+v*147+23*(noise(dx*6,dz*6)-.5)
       const x=dx*span,z=dz*span
       const warp=fractal(x*.042,z*.042)*.45
       const h1=fractal(dx*5.58+11*j,dz*5.58+.81*v)
       const h2=fractal(x*.026+warp,z*.021+warp)
       const erosion=abs(fractal(x*.061,z*.078)-.49)
       const broken=abs(fractal(x*.137,z*.137)-.44)
       const front=1-abs(dz)
       const rim=pow(Math.max(0,sin(v*Math.PI)),k===0?.79:1.4)
       let mass=(.65*h1+.36*h2-.59*erosion-.32*broken+.028)*rim
       if(k===0)mass*=s(h1+.11*front,.31,.61)*(.48+.52*s(front,.012,.35))
       else mass*=.48+.54*s(front,.017,.3)
       if(w.solarIndex===0)mass*=.67
       const y=([79,65,97][k]+j*32)*mass-13
       const col=side.clone().lerp(crest,k===2?s(y+38*broken+12*h2,13+8*j,23+7*j):.25+.7*(h2-erosion))
       return [x,y,z,col.multiplyScalar(.54+.67*h2-.45*broken)]
    })
    const backdrop=mat
    const mountain=new T.Mesh(g,backdrop);mountain.name='Distant ranges '+j;scene.add(mountain)
 }
}
// Fractured beveled blocks, shaped by a set of cutting planes per outcrop.
export function block(seed,detail,k,shape=null){
 const rnd=seeded(seed),raw=new T.IcosahedronGeometry(1,detail)
 // The original non-indexed icosahedron split normals on every triangle.
 // Weld first so every vertex follows one deformation and one smooth normal.
 raw.deleteAttribute('normal');raw.deleteAttribute('uv')
 const g=mergeVertices(raw,.00001),p=g.attributes.position,cols=[]
 raw.dispose()
 const planes=Array.from({length:11},()=>[rnd()*2-1,rnd()*2-1,rnd()*2-1,.61+rnd()*.45])
 const exponent=shape?.exponent??(k===1?.65:.835)
 const bevel=v=>Math.sign(v)*pow(abs(v),exponent)
 for(let i=0;i<p.count;i++){
    let x=bevel(p.getX(i)),y=bevel(p.getY(i)),z=bevel(p.getZ(i)),t=1
    if(shape&&!shape.round)y=Math.min(y,shape.cap+.08*x-.06*z)
    if(!shape?.round)for(const [a,b,c,d] of planes)t=Math.min(t,d/Math.max(.1,a*x+b*y+c*z))
    const wear=fractal(x*2+y*3.1+seed,z*3+y*2.2)
    const r=t*(1+(shape?.wear??1)*(-.074+.172*wear+.019*sin(11*x+5*z+seed)*cos(7*y+seed)))
    p.setXYZ(i,(x+(shape?.round?.025:.21)*y)*r,(y+.08*x-.027*z)*r,z*r)
    const q=(.54+.76*wear)*(.59+.48*s(y,-.4,.66));cols.push(q,q,q)
 }
 g.computeVertexNormals();g.setAttribute('color',new T.Float32BufferAttribute(cols,3))
 return g
}
// Differential erosion exposes the cap rock and cuts flutes into a broad talus skirt.
function buttress(seed,k,coastal=false){
 const c=new C([0x363d42,0x8d351e,0x244465][k]),high=new C([0x77934b,0xd77742,0x9bcbef][k])
 return lattice(coastal?(quality.mobile?22:32):48,coastal?(quality.mobile?16:28):43,(u,v)=>{
   const a=u*tau,dx=cos(a),dz=sin(a)
   const x=dx*2+seed,z=dz*2
   const top=k===0?.62:k===1?.904:.73
   const f=Math.min(v/top,1),lip=s(v,top-.023,1)
   const vertical=fractal(x*1.45,z*1.45+f*.6),notch=abs(noise(x*2.1+f*.27,z*2.1)-.56)
   const hump=fractal(x+7.1*f,z+f*8)
   const root=.49*(1-s(f,.03,.354))+.16*(1-s(f,.34,.58))
   const bedding=f*(26+seed*5)+seed*79+1.28*vertical
   const band=k===1?.025*sin(bedding)+.021*cos(f*96+seed)+.078*s(f,.76,.92):.042*(hump-.5)
   const vault=k===1?s(f,.23,.58)*(1-s(f,.58,.88))*.14:k===0?.39*f:.22*f
   const flutes=abs(noise(dx*4.6+seed*2,dz*4.6+.57*f)-.54)
   const edge=(.96+root+band+.87*(vertical-.5)+.32*(hump-.5)-.38*notch-vault-.32*flutes)*(1-lip*.999)
   const shift=k===1?.118:.52
   const y=(.94*f+shift*v*(vertical-.47)+.038*(hump-.5))*(1.-lip)+(.99+.033*cos(seed))*lip
   const col=c.clone().lerp(high,.35*vertical+.18*lip+.45*s(f,.86,.94))
   col.multiplyScalar(.58+.67*vertical+.55*band-.43*notch)
   return [dx*edge+.18*f,y,dz*edge-.127*f,col]
 },true)
}
// Paired sea stacks, cut through the soft beds by the westward surf.
// The feet land on the seabed on either side of a walkable opening.
function surfArch(scene,mat){
 const g=lattice(57,119,(u,v)=>{
    const a=tau*u,b=Math.PI*(1.-v)
    const ring=cos(a),cross=sin(a),span=cos(b),height=sin(b)
    const flake=fractal(v*15+cross,.95+2.2*ring)-.45
    const edge=fractal(v*39+cross,3.3*ring)-.47
    const thickness=2.44+2.78*pow(abs(span),4)+1.69*flake+.92*edge+.54*cos(21*v)
    const skew=span*(10.19+ring*thickness)
    const x=-24.8+skew+1.13*flake
    const y=-2.19+height*(14.32+ring*thickness+.9*span+1.41*flake)+.48*edge
    const ledge=.33*sin(1.74*y+3.2*flake)+.21*cos(3.12*y)
    const z=-54.3+.25*skew+cross*(1.28*thickness+.83+ledge)
    const c=new C(0x484444).lerp(new C(0x855832),s(y,-.36,9.44))
    c.lerp(new C(0x6e8038),s(y+.92*ledge,10.1,12.89)).multiplyScalar(.67+.42*ring+.5*edge+.21*ledge)
    return [x,y,z,c]
 })
 const arch=new T.Mesh(g,mat);arch.castShadow=arch.receiveShadow=true
 arch.name='Sea arch / windward gate';scene.add(arch)
}
function bridge(scene,mat,solids){
 // An eroded arch with asymmetric abutments and a flat wind-cut roof.
 const base=new C(0xaf4a2c),top=new C(0xe79450)
 const g=lattice(47,107,(u,v)=>{
    const a=tau*u,dx=cos(a),dz=sin(a),f=2*v-1,b=abs(f)
    const z=dz*(3.38+2.56*b*b)
    const crest=13.3-1.93*b+1.51*f+1.6*noise(v*9,dz*.64+17)
    const soffit=10.5-18.6*pow(b,3.45)+1.4*(noise(v*16,dz+3)-.5)
    const y=lerp(soffit,crest,.5+.5*Math.sign(dx)*pow(abs(dx),.53))
    const chisel=fractal(v*18+dz,y*.59)
    const x=-2+f*(14.8+2.4*dx)+.092*y+1.48*(chisel-.5)
    const d=-48.2+.11*x+z*(.85+.54*(chisel-.5)+.087*sin(4.7*y))
    const c=base.clone().lerp(top,.16+.27*dx+.24*chisel).multiplyScalar(.71+.59*chisel+.29*dx)
    return [x,y,d,c]
 })
 const arch=new T.Mesh(g,mat);arch.name='Wind-carved bridge';arch.castShadow=arch.receiveShadow=true;scene.add(arch)
 for(const [x,z,r] of [[-16,-50,4],[12,-47,4]])solids.push([x,z,r])
}
function icePrism(rnd){
 const deep=new C(0x08588c),rim=new C(0x93ffff),shift=.53*rnd()-.26
 const geo=lattice(6,6,(u,v,i,j)=>{
   const a=tau*u,xx=cos(a),zz=sin(a)
   const r=[1,.95,.8,.74,.49,.22,.006][j]*(.94+.065*cos(i*4.6))
   const y=[0,.18,.43,.74,.86,.94,1][j]+xx*r*.125*s(v,.16,.51)+zz*r*shift
   const c=deep.clone().lerp(rim,.12+.75*pow(v,1.73)+.087*zz)
   return [r*xx+.32*v,y,r*zz,c.multiplyScalar(.6+.42*noise(i*.8,j*.8)+.13*i)]
 },true)
 return geo
}

// Sea-worn granite points on either side of a wide crescent of pale sand.
// Small coral heads break the surface of the lagoon along two curved reefs.
function reefCoast(scene,w,mat,solids,rnd){
 const granite=[[],[],[]],shingle=[],coral=[]
 function boulder(x,z,r,submerged=false){
    const height=r*(.41+.65*rnd()),floor=sampleHeight(w,x,z)+(submerged?.07:0)
    const shade=new C(0x807b70).lerp(new C(0xbdb9a9),rnd()).multiplyScalar(.57+.43*rnd())
    granite[Math.floor(rnd()*3)].push([x,floor-height*.23,z,r,height,r*(.56+.49*rnd()),rnd()*.36-.22,tau*rnd(),rnd()*.34-.17,shade])
    if(r>.42&&hypot(x,z)<64)solids.push([x,z,.83*r])
 }
 for(const [cx,cz,extent] of [[-29,-16,6.4],[-37,-8,4],[39,3,5.6],[48,11,3.8],[24,22,4.7],[-42,19,5.2],[-16,33,3.6]]){
    for(let i=0;i<40;i++){
       const a=rnd()*tau,b=Math.sqrt(rnd()),r=extent*(.095+.88*(1.-b))*(.52+.72*rnd())
       boulder(cx+extent*1.63*b*cos(a),cz+extent*1.34*b*sin(a),r)
    }
 }
 for(const [cx,cz] of [[16,-45],[-34,-39],[48,-24],[79,-19],[-51,-44]]){
    for(let i=0;i<15;i++)boulder(cx+9*rnd()-4.5,cz+4*rnd()-2,.47+2.52*rnd()**3,true)
 }
 for(let j=0;j<540;j++){
    const a=tau*(.48+.564*rnd()),d=79+8*sin(4*a)+4.4*cos(7*a)+rnd()*10
    const size=.21+rnd()**3*1.47
    const x=cos(a)*d,z=sin(a)*.8*d,bed=sampleHeight(w,x,z)
    coral.push([x,bed,z,size,size*(.34+.23*rnd()),size*.56,.17*rnd(),rnd()*tau,0,new C(0x624737).lerp(new C(0xb09b7a),rnd())])
 }
 for(let i=0;i<2950;i++){
    const a=rnd()*tau,d=5+Math.sqrt(rnd())*50,x=d*cos(a),z=d*sin(a)
    const shore=shoreAt(x,z,w)
    if(shore>59||shore<43&&rnd()>.23)continue
    const r=.018+.108*rnd()**3
    shingle.push([x,sampleHeight(w,x,z),z,r,r*.31,r*.55,rnd()*.24,a,rnd()*.16,new C(rnd()<.67?0xe0ccaa:0x865b3c)])
 }
 granite.forEach((items,i)=>{
    // Small beach stones don't need the silhouette budget of the headlands.
    const fine=[],coarse=[],large=[]
    for(const b of items)(b[3]<.58?fine:b[3]<1.34?coarse:large).push(b)
    const name='Talus / granite '+i
    scatter(scene,block(13+47*i,quality.mobile?6:10,0),mat,large,name)
    scatter(scene,block(15+47*i,quality.mobile?3:5,0),mat,coarse,name+' / medium')
    scatter(scene,block(21+47*i,quality.mobile?1:2,0),mat,fine,name+' / small',!quality.mobile)
 })
 scatter(scene,block(406,2,0),mat,coral,'Fringing reef',false)
 scatter(scene,block(737,1,0),mat,shingle,'Loose sediment / shells',false)
}

// A low, continuous delta scarp made of overlapping sediment fans. The top
// narrows at each bedding contact and the talus apron hides the buried base.
function dryDelta(scene,w,mat,solids,rnd){
 const sand=new C(0xc08258),shale=new C(0x624435),cap=new C(0xdda57b)
 const rim=lattice(520,34,(a,v)=>{
    const dx=cos(a*tau),dz=sin(a*tau),d=121+v*192
    const r=d+16*(fractal(5*dx,5*dz)-.4)
    const peak=fractal(12*dx+1.7*v,12*dz)
    const rise=(.23+.77*fractal(4*dx,4*dz))*s(v,.0,.53)*(1-s(v,.57,.95))
    const ridge=rise*(33+35*peak)+7*fractal(dx*r*.079,dz*r*.091)-6
    return [dx*r,ridge,dz*r,shale.clone().lerp(sand,.13+.65*peak)]
 })
 const horizon=new T.Mesh(rim,mat);horizon.name='Jezero / basin rim';scene.add(horizon)
 const fans=[
   [-56,-53,29,16,12,.23],[-33,-67,19,14,9,-.12],[23,-61,24,12,8,-.53],
   [54,-37,19,14,7,.54],[72,-9,28,13,9,.05],[-67,3,26,14,7,.74],
   [22,74,46,16,8,.13],[-52,65,34,15,6,-.29]
 ]
 for(const [cx,cz,width,depth,height,turn] of fans){
    const seed=rnd()*117
    const geo=lattice(109,45,(u,v)=>{
       const a=tau*u,dx=cos(a),dz=sin(a)
       const bend=fractal(dx*4.7+seed,dz*3.9+.24*v)
       const ravine=noise(13*dx+seed,13*dz+.17*v)
       const heightFraction=Math.min(1,v/.78)
       const slab=heightFraction*height
       const terrace=Math.floor(slab*1.28)*.014+.017*sin(9*slab)
       const slope=1.01+.32*(1-s(v,.11,.39))-.185*s(v,.38,.62)-terrace
       const r=(slope+.29*(bend-.52)+.122*(ravine-.37))*(1-s(v,.78,1))
       const x=dx*r*width,z=dz*r*depth
       const px=cx+cos(turn)*x-sin(turn)*z,pz=cz+cos(turn)*z+sin(turn)*x
       const y=-2.2+slab+.031*(px-cx)+.29*(fractal(px*.18,pz*.18)-.5)+s(v,.75,1)*.55
       const col=shale.clone().lerp(sand,.25+.49*bend+.14*cos(4*slab)).lerp(cap,.69*s(v,.71,.82))
       return [px,y,pz,col.multiplyScalar(.76+.39*ravine)]
    },true)
    const fan=new T.Mesh(geo,mat);fan.name='Jezero / delta scarp';fan.castShadow=fan.receiveShadow=true
    scene.add(fan)
    // Cover the near lip with several small circles instead of blocking the river bed.
    for(let j=-3;j<=3;j++){
       const p=j*width*.27,x=cx+cos(turn)*p,z=cz+sin(turn)*p
       if(hypot(x,z)<65+depth)solids.push([x,z,depth*Math.sqrt(1-(p/width)**2)*1.07])
    }
 }
 const plates=[[],[],[]],gravel=[]
 for(let i=0;i<167;i++){
    const a=tau*rnd(),r=13+Math.sqrt(rnd())*54
    const cx=r*cos(a),cz=r*sin(a)
    if(channels(cx,cz)<4&&rnd()<.61)continue
    for(let j=0;j<12;j++){
       const x=cx+(rnd()-.5)*6,z=cz+(rnd()-.5)*4
       if(hypot(x,z)<11.8||abs(x+5.3)<2.9&&z<0&&z>-36)continue
       const size=.14+(j<3?2.42:.52)*rnd()**2
       const color=shale.clone().lerp(sand,rnd()*.43).multiplyScalar(.32+.96*rnd())
       const y=sampleHeight(w,x,z)-size*.078
       plates[i%3].push([x,y,z,size,size*(.14+.24*rnd()),size*(.46+.52*rnd()),-.08+.13*rnd(),.23+.4*rnd(),-.05+.18*rnd(),color])
       if(size>1.07&&hypot(x,z)<65)solids.push([x,z,.81*size])
    }
 }
 for(let i=0;i<5600;i++){
    const r=3+Math.sqrt(rnd())*59,a=tau*rnd(),x=cos(a)*r,z=sin(a)*r
    const size=.019+rnd()**4*(.06+.21*path(x,z))
    gravel.push([x,sampleHeight(w,x,z),z,size,size*.48,size*.73,.22*rnd(),rnd()*tau,.1,new C(0x473933).lerp(sand,rnd()*.68)])
 }
 plates.forEach((items,i)=>scatter(scene,block(83+i*39,4,1),mat,items,'Scree / eroded slabs '+i))
 scatter(scene,block(98,1,1),mat,gravel,'Loose sediment / basalt',false)
}

export function formations(scene,w,solids,rnd){
 const k=w.type,mat=stone(k,false,true,w.solarIndex,w),earth=new C([w.reef?0x413e45:0x475050,0xb75635,0x476589][k])
 if(w.solarIndex===2)return reefCoast(scene,w,mat,solids,rnd)
 if(w.solarIndex===3)return dryDelta(scene,w,mat,solids,rnd)
 const talus=[[],[],[],[]],pebbles=[],peaks=[[],[],[]],crystals=[[],[]]
 const h=(x,z)=>sampleHeight(w,x,z)
 const slot=arr=>arr[Math.floor(rnd()*arr.length)]
 const inChannel=(x,z)=>w.coast&&z<0&&(abs(x+5.3)<2.36||abs(x+8.1)<3.1&&abs(z+25)<4.5)
 const clear=(x,z)=>inChannel(x,z)||(k===0&&shoreAt(x,z,w)>41&&z>0)||hypot(x,z)<14.7||abs(x)<10&&z>0||abs(x+5.3)<3.5&&z<0&&z>-33||hypot(x+14,z+14)<5.4
 ranges(scene,k,mat,w)
 if(w.reef){
    const cols=[],basalt=stone(0,false,false)
    const hex=new T.CylinderGeometry(.92,1,1,6,3,false).translate(0,.5,0)
    const surf=hex.attributes.position
    for(let i=0;i<surf.count;i++){
       const y=surf.getY(i),x=surf.getX(i),z=surf.getZ(i)
       surf.setY(i,y*(1.+.041*x+.026*z))
    }
    hex.computeVertexNormals()
    for(const [cx,cz,r,hgt] of [[-16,-27,5,12],[6,-25,4,7],[21,-17,5,12],[-31,6,5,14],[42,28,7,15],[-3,57,6,9],[51,-39,9,19],[-49,-18,6,15]]){
       for(let u=-r;u<=r;u++)for(let v=-r;v<=r;v++){
          const x=cx+u*1.02,z=cz+(v+.5*(u&1))*1.17,d=hypot(x-cx,z-cz)
          if(d>r)continue
          const b=hgt*(.32+.72*noise(.58*x,.58*z))*pow(1.-d/r,.65)
          const height=b+.4
          cols.push([x,h(x,z)-.37,z,.67,height,.67,0,.524,0,new C(0x343447).multiplyScalar(.4+1.6*rnd())])
       }
       if(hypot(cx,cz)<66)solids.push([cx,cz,r+.2])
    }
    scatter(scene,hex,basalt,cols,'Basalt colonnade')
 }
 function fragment(x,z,a,aspect=.65,cast=true){
    if(cast&&w.coast&&inChannel(x,z))return
    const tint=earth.clone().multiplyScalar(.47+.95*rnd())
    if(rnd()<.19)tint.lerp(new C(w.soil[2]),.59)
    const list=cast?slot(talus):pebbles
    list.push([x,h(x,z)-.065*a,z,a,aspect*a,a*(.56+.46*rnd()),rnd()*.39-.18,tau*rnd(),.3*(rnd()-.5),tint])
    if(cast&&a>.39&&hypot(x,z)<66)solids.push([x,z,a*.92])
 }
 function prism(x,z,a){
    // In the coves some outcrops are long split blades, others are squat
    // fans. Vary their habit with location without changing the walking path.
    const needle=w.azure ? .5+.5*cos(.26*x+.49*z):0
    const blades=w.azure?5+Math.round(5*noise(x*.29,z*.17)):10
    for(let j=0;j<10;j++){
       const b=rnd()*tau,t=j===0?0:.28+rnd()*.71
       const size=(1.13-.76*t)*a*(.87+.24*rnd())
       const px=x+a*t*cos(b),pz=z+a*t*sin(b)
       const group=slot(crystals)
       const shard=[px,h(px,pz)-.46*size,pz,.58*size,3.2*size,.47*size,.78*t+.25*rnd(),Math.PI-b,.27*(rnd()-.5)]
       if(w.azure){
          shard[3]*=1.12-.38*needle
          shard[4]*=(.595+.59*needle)*(.82+.31*noise(px*.95,pz*.69))
          shard[6]*=1.21-.49*needle
          shard[9]=new C(0x8977ec).lerp(new C(0xacfff4),noise(.64*px,.38*pz))
       }
       if(j<blades)group.push(shard)
    }
    if(hypot(x,z)<65)solids.push([x,z,a*1.39])
 }
 function outcrop(x,z,r,y,remote=false){
    const tall=k===2||k===0
    const f=remote?(k===0?-5:-10):h(x,z)-1.7
    slot(peaks).push([x,f,z,r,y,r*(.5+.46*rnd()),tall?(rnd()-.5)*.37:.035*rnd(),rnd()*tau,tall?.13*rnd():0])
    if(remote)return
    solids.push([x,z,r*1.38])
    for(let i=0;i<5;i++){
       const a=rnd()*tau,sz=(.32+rnd()*.62)*r
       const px=x+r*cos(a),pz=z+r*sin(a)
       slot(peaks).push([px,h(px,pz)-1.7,pz,sz,y*(.26+.67*rnd()),.87*sz,.08*(rnd()-.5),a,tall?.13*rnd():0])
       solids.push([px,pz,sz*1.24])
    }
    for(let i=0;i<24;i++){
       const a=tau*rnd(),d=r*(1.5+1.17*rnd())
       fragment(x+cos(a)*d,z+sin(a)*d,.22+r*.4*rnd()**3)
    }
 }
 if(k===0){
    if(w.azure){
       // Thin needle stacks frame two tidal channels and leave the sample path open.
       for(const [x,z,a] of [[-23,-16,3.36],[-32,6,3.6],[33,-11,4.51],[12,-28,2.47],[13,-39,3.26],[-18,-41,2.9],[-24,-47,4.42],[36,-38,3.76],[16,33,4.61],[-22,34,4.37],[44,3,2.87]]){
          prism(x,z,a);outcrop(x,z,a*.7,a*1.4)
       }
    }else if(w.coast?.breaking){
       surfArch(scene,mat)
       solids.push(...w.coast.abutments)
       for(const a of [[-36,-15,6.4,13],[32,-36,4.3,15],[43,-38,7.2,23],[-39,-42,4.9,7.5],[-43,12,7,21],[-21,36,6.2,10],[26,24,6,12]])outcrop(...a)
    }
    for(let j=0;j<22;j++){
      const a=rnd()*tau,r=104+47*rnd()
      if(w.coast&&sin(a)<0&&abs(cos(a))<.46)continue
      if(w.coast?.breaking&&sin(a)<-.15)continue
      outcrop(r*cos(a),r*sin(a),4+10*rnd(),9+rnd()*13,true)
    }
 }else{
    if(k===1&&!w.ember&&w.solarIndex==null)bridge(scene,mat,solids)
    const groups=w.ember?[[-50,-39,3.7,8],[-42,-19,5,10],[14,-38,4.9,9],[37,-31,6.1,16],[27,14,6,8],[-31,36,6,9],[14,42,3,4]]:k===1?[[-26,-31,5.6,19],[-16.8,-50,3.8,15],[13.1,-47,4.4,17],[34,-18,4.2,12],[44,14,6,16],[26,46,4,9],[-24,39,6,18],[-42,16,8,25],[-50,-12,6,12]]:
    [[-31,-42,7,17],[33,-28,6.8,16],[-51,5,5,15],[31,31,5,11],[-31,35,7,19]]
    for(const [x,z,r,y] of groups){
       if(w.solarIndex===0)continue
       const flat=w.solarIndex===1
       outcrop(x,z,r*(flat?1.25:1),y*(flat?.38:1))
    }
    for(let j=0;j<49;j++){
       const a=tau*j/49,r=88+40*rnd(),x=cos(a)*r
       if(abs(x)<28)continue
       const height=9+(k===2?24:30)*fractal(x*.06,sin(a)*4)
       outcrop(x,sin(a)*r,5+rnd()*15,(height+14*rnd())*(w.solarIndex===0?.48:w.solarIndex===1?.63:1),true)
    }
 }
 for(let j=0;j<119;j++){
    const a=rnd()*tau,r=Math.sqrt(rnd())*64,x=r*cos(a),z=r*sin(a)
    if(clear(x,z)||w.ember&&hypot(x+27,z+39)<11)continue
    const b=.18+1.68*rnd()**2
    if(k===2&&j%4===0)prism(x,z,b)
    else fragment(x,z,b,.38+.71*rnd())
    for(let i=0;i<12;i++){
       const m=rnd()*tau,d=.6+3.4*rnd()
       fragment(x+d*cos(m),z+d*sin(m),.041+rnd()**4*.176,.47,false)
    }
 }
  const clusters=w.coast?w.azure?[[7.2,-14,.47],[-13,-19,1.23],[11.9,-22,1.42],[-13,-32,.78],[18.2,-31,.94],[-12,10,.61]]:
    [[13,-21,.86],[-15,-10,.79],[22,-35,1.44],[-17,-36,1.78],[-24,-39,1.46],[16.7,-42,1.21]]:
    [[-.19,-13.9,1.16],[-10.1,-18.9,1.22],[-1.2,-23,.43],[-12,-29.5,1.56],[3.52,-32,2.21],[9.48,8.4,1.13],[-12.9,9.7,1.2]]
  for(const [x,z,a] of clusters){
    if(k===2)prism(x,z,a)
    else fragment(x,z,a,k===1?1.24:.76)
    for(let i=0;i<17;i++){
       const m=rnd()*tau,d=a*.85+1.86*rnd()
       fragment(x+d*cos(m),z+d*sin(m),.134+rnd()**2*.51)
    }
 }
  if(w.coast){
     // Scattered nearshore patches are also rasterised as obstacles in the foam field.
     const reef=[]
     for(let j=0;j<460;j++){
        const x=(rnd()-.5)*111,z=-32-rnd()*38,r=shoreAt(x,z,w)
        if(inChannel(x,z)||r<57||r>90||noise(x*.15,z*.13)<.52)continue
        const a=.073+rnd()**2*.46,y=a*(w.azure?.68:.46)
        const c=new C(w.azure?0x26697d:0x524431).multiplyScalar(.61+.49*rnd())
        reef.push([x,h(x,z)-.06,z,a,y,a*(.61+.67*rnd()),.22*rnd(),tau*rnd(),.16*rnd(),c])
     }
     scatter(scene,block(746,3,0),mat,reef,'Fringing reef',false)
  }
  for(let i=0;i<(w.coast?(quality.mobile?1870:3450):6650);i++){
    const angle=rnd()*tau,r=3.2+rnd()*63
    const x=cos(angle)*r,z=sin(angle)*r
    if(r<8&&rnd()<.72)continue
    if(w.coast){
       const shore=shoreAt(x,z,w)
       if(r<13||shore<40&&rnd()>.4||shore>70&&rnd()>.27)continue
    }else if(k===0&&shoreAt(x,z,w)>46&&rnd()>.12)continue
    const a=.019+rnd()**4*(.04+.095*path(x,z))
    fragment(x,z,a,.26+.54*rnd(),false)
 }
 if(w.coast){
    scatter(scene,block(915,0,k),mat,pebbles.filter(item=>item[3]<.075),'Loose sediment / grit',false)
    scatter(scene,block(27,1,k),mat,pebbles.filter(item=>item[3]>=.075),'Loose sediment / cobbles',false)
 }else scatter(scene,block(27,1,k),mat,pebbles,'Loose sediment',false)
 talus.forEach((items,i)=>{
    const seed=47+i*26
    if(w.coast)scatter(scene,block(seed,2,k),mat,items.filter(item=>item[3]<.38),'Scree fine '+i,false)
    scatter(scene,block(seed,w.coast&&quality.mobile?3:5,k),mat,items.filter(item=>(!w.coast||item[3]>=.38)&&item[3]<.58),'Scree '+i)
    if(w.coast)scatter(scene,block(seed,quality.mobile?4:6,k),mat,items.filter(b=>b[3]>=.58&&b[3]<1.18),'Talus shelf '+i)
    scatter(scene,block(seed,w.coast&&quality.mobile?7:13,k),mat,items.filter(item=>item[3]>=(w.coast?1.18:.58)),'Talus '+i)
 })
 peaks.forEach((items,i)=>scatter(scene,buttress(2.873*i+1,k,!!w.coast),mat,items,'Weathered cliffs '+i))
 if(k===2||w.azure){
    const ice=new T.MeshStandardMaterial({vertexColors:true,roughness:.31,metalness:.06,flatShading:false,emissive:0x035a79,emissiveIntensity:.24})
    if(w.azure){
       ice.color.set(0x738ed5);ice.emissive.set(0x12658f);ice.emissiveIntensity=.23
       ice.roughness=.218
    }
    ice.onBeforeCompile=shader=>{
       shader.uniforms.minerals={value:rockMap()}
       shader.vertexShader='varying vec3 facet;\n'+shader.vertexShader.replace('#include <begin_vertex>','#include <begin_vertex>\n facet=position;')
       shader.fragmentShader='varying vec3 facet;uniform sampler2D minerals;\n'+shader.fragmentShader.replace('#include <color_fragment>',`
         #include <color_fragment>
         vec2 icy=vec2(.32*facet.x+.17*facet.z,facet.y);
         vec4 rune=texture2D(minerals,icy*vec2(1.2,2.1));
         vec4 mist=texture2D(minerals,icy*vec2(3.4,.38));
         float v=.57*rune.r+.43*mist.r;
         diffuseColor.rgb*=.28+v*v*1.89+.18*mist.b;
         diffuseColor.rgb+=vec3(.15,.42,.52)*(1.-smoothstep(.001,.079,rune.g))*smoothstep(.21,.72,mist.r);
         diffuseColor.rgb+=vec3(.31,.54,.62)*smoothstep(.58,.84,v);
       `)
       if(w.azure){
          shader.uniforms.tideClock=w.tidal.coastTime
          shader.fragmentShader='uniform float tideClock;\n'+shader.fragmentShader.replace('#include <emissivemap_fragment>',`
             #include <emissivemap_fragment>
             float vein=(1.-smoothstep(.006,.089,rune.g))*(.41+.59*mist.r);
             float pulse=pow(.5+.5*cos(5.7*facet.y-.93*tideClock+4.2*mist.r),3.);
             totalEmissiveRadiance+=vec3(.013,.72,1.04)*vein*(.23+.85*pulse);
          `)
       }
    }
    crystals.forEach((items,i)=>scatter(scene,icePrism(rnd),ice,items,'Glacial crystals '+i))
 }
}
