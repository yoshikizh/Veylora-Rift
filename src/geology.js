import * as T from 'three'
import {surfaceMaps} from './resources.js'

// Rock Face 03 · Dario Barresi / Rico Cilliers, Poly Haven, CC0.
// Embedded by build.mjs. Normals and ORM must remain in linear data space.
let maps
export const mineralImages=()=>maps
export function loadRock(images){
 const set=surfaceMaps(images,(tex,i)=>{
    tex.wrapS=tex.wrapT=T.RepeatWrapping
    tex.anisotropy=4
    tex.colorSpace=i===0?T.SRGBColorSpace:T.NoColorSpace
    tex.name=['Fissures / albedo','Fissures / GL normal','Fissures / ARM'][i]
 })
 maps=set.maps
 return set.load
}

// Project in metres, not in each instance's UVs. Project the normal slopes
// onto the actual surface tangent plane so normals agree across axis blends.
const paint=`
  vec3 stoneUV=p*.364;
  vec3 weights=wt*wt;
  weights/=dot(weights,vec3(1.));
  vec3 mineral=rockSample(rockBase,stoneUV,weights);
  vec2 aoRough=rockSample(rockARM,stoneUV,weights).rg;
  vec2 slopeX=texture2D(rockNormal,stoneUV.zy).xy*2.-1.;
  vec2 slopeY=texture2D(rockNormal,stoneUV.xz).xy*2.-1.;
  vec2 slopeZ=texture2D(rockNormal,stoneUV.xy).xy*2.-1.;
  vec3 perturb=vec3(0.,slopeX.yx)*weights.x+vec3(slopeY.x,0.,slopeY.y)*weights.y+vec3(slopeZ,0.)*weights.z;
  perturb-=slope*dot(slope,perturb);
  float reflectance=dot(mineral,vec3(.24,.67,.09));
  float pores=clamp((reflectance-.154)*5.4+.98,.23,1.82);
  float cavity=smoothstep(.44,.99,aoRough.x);
  float ledge=smoothstep(.32,.86,slope.y+.64*(face.r-.51)+.26*(grain.r-.5)+.39*(pores-.96));
  float hardness=1.14;
  float stoneRoughness=aoRough.y;
  vec3 rockColor=diffuseColor.rgb;
  #if PLANET==4
     // Reduce pitting on water ice and on rounded, wet shoreline cobbles.
     float polish=clamp(.64*rockSpec.z+.92*rockSpec.w,0.,1.);
     hardness=mix(1.06,.24,polish);
     pores=mix(pores,1.,.57*polish);
     stoneRoughness=mix(aoRough.y,.22+.37*grain.r,polish);
     rockColor*=1.-.47*rockSpec.w*(1.-smoothstep(-.84,.32,strataP.y));
  #elif PLANET==2
     float salt=1.-smoothstep(.08,.55,p.y+.27*(face.r-.5));
     float damp=1.-smoothstep(-.33,.18,p.y+.21*(grain.r-.5));
     rockColor=mix(rockColor,mineral*vec3(1.36,1.38,1.21),.36);
     rockColor=mix(rockColor,vec3(.24,.216,.16),.38*salt);
     rockColor*=1.-.53*damp;
     #ifdef TIDAL
       float polish=wetShore(p,grain.r);
       float algae=smoothstep(.36,.78,face.r+.19*grain.b)*damp;
       rockColor*=mix(vec3(1.),vec3(.34,.56,.33),algae);
       rockColor*=sunNet(p)*(1.-.19*polish);
       stoneRoughness=mix(.82,.207,max(.67*damp,polish));
     #else
       stoneRoughness=mix(.8,.29,damp);
     #endif
  #elif defined(TIDAL)
     float coating=wetShore(p,grain.r);
     #ifdef AZURE_COAST
       // Pale salt veins in vitreous dark stone.
       float split=1.-smoothstep(.008,.047,abs(face.g+.16*grain.r-.118));
       rockColor=mix(rockColor*vec3(.34,.237,.51),mineral*vec3(.147,.236,.392),.42);
       rockColor+=vec3(.079,.136,.197)*split*(.24+.76*grain.r);
       rockColor+=vec3(.013,.139,.16)*coating*split;
       hardness=.53;
       stoneRoughness=mix(.54,.163,coating);
     #else
       float cutting=p.y+.075*p.x+.11*p.z+.284*face.r;
       float bands=.71+.21*sin(5.73*cutting)+.111*cos(17.43*cutting);
       vec3 bare=mineral*vec3(1.24,.937,.614)*bands;
       rockColor=mix(rockColor,bare,.57);
       rockColor=mix(rockColor,vec3(.078,.129,.026),ledge*.66*smoothstep(.27,.79,grain.r));
       rockColor*=1.-.41*coating;
       stoneRoughness=mix(.79,.247,coating);
     #endif
     rockColor*=sunNet(p);
  #elif PLANET==3
     rockColor=mix(rockColor,mineral*vec3(.91,.73,.63),.21);
     rockColor+=vec3(.106,.048,.023)*ledge;
     hardness=.77;
     stoneRoughness=.91;
  #elif REGION==2
     // Packed snow fills sheltered recesses, exposed blue ice reflects skylight.
     float frost=ledge*smoothstep(.26,.71,grain.r+.23*face.r-.19*(pores-.94));
     vec3 schist=mix(vec3(.028,.054,.083),rockColor,clamp(.32+.63*crag,.15,.89));
     schist=mix(schist,vec3(.056,.228,.325),.46*smoothstep(.29,.74,hills.r)*cavity);
     rockColor=mix(schist,vec3(.63,.804,.933)*(.62+.65*grain.r),frost);
     rockColor+=vec3(.056,.157,.208)*smoothstep(.62,.83,face.r)*cavity;
     hardness=mix(1.02,.52,frost);
     stoneRoughness=mix(clamp(.31+(aoRough.y-.65)*.72,.28,.73),.84,frost);
     pores=mix(pores,1.,.45*frost);
  #elif REGION==1
     rockColor=mix(rockColor,mineral*vec3(2.03,.861,.434),.23);
     rockColor+=vec3(.103,.041,.018)*ledge;
     stoneRoughness=clamp(aoRough.y+.046,.67,.98);
  #else
     vec3 bare=mineral*vec3(.46,.619,.812);
     rockColor=mix(rockColor,bare,.32);
     float wet=1.-smoothstep(-.45,.75,p.y+.14*grain.r);
     stoneRoughness=mix(aoRough.y,.35,wet);
     rockColor*=1.-.34*wet;
  #endif
  diffuseColor.rgb=rockColor*pores*(.53+.54*cavity);
`
export function applyRock(shader){
 if(!maps)return
 const [base,normal,arm]=maps
 Object.assign(shader.uniforms,{rockBase:{value:base},rockNormal:{value:normal},rockARM:{value:arm}})
 shader.fragmentShader=`
 uniform sampler2D rockBase,rockNormal,rockARM;
 vec3 rockSample(sampler2D tex,vec3 uv,vec3 w){
    return texture2D(tex,uv.zy).rgb*w.x+texture2D(tex,uv.xz).rgb*w.y+texture2D(tex,uv.xy).rgb*w.z;
 }
 `+shader.fragmentShader
 .replace('#include <roughnessmap_fragment>',paint+'\n#include <roughnessmap_fragment>\n roughnessFactor=stoneRoughness;')
 .replace('#include <normal_fragment_maps>',`
    #include <normal_fragment_maps>
    normal=normalize(normal+mat3(viewMatrix)*perturb*hardness);
 `)
}
