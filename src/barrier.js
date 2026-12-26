import * as T from 'three'
import {systems,solarGap,solarWarning} from './systems.js'

// Render just the tangent patch facing the ship. A tessellated planet-sized
// sphere would sag through the nose clearance at Sirius's radius.
export const standoff=36
const localZ=new T.Vector3(0,0,1)
export function energyField(scene,clock){
 const uniforms={tm:clock,proximity:{value:0},gap:{value:0},nearest:{value:new T.Vector3()},
    radius:{value:1},span:{value:1},blue:{value:false}}
 const material=new T.ShaderMaterial({
   transparent:true,depthWrite:false,uniforms,
   vertexShader:`
     uniform float radius,span;
     varying vec3 offset;
     void main(){
       vec2 p=position.xy*span;
       float d2=dot(p,p);
       float sag=d2/(radius+sqrt(max(0.,radius*radius-d2)));
       vec3 patchPos=vec3(p,-sag);
       offset=mat3(modelMatrix)*patchPos;
       gl_Position=projectionMatrix*modelViewMatrix*vec4(patchPos,1.);
     }`,
   fragmentShader:`
     uniform vec3 nearest;
     uniform bool blue;
     uniform float tm,proximity,gap;
     varying vec3 offset;
     // Distance to a hex seam, and a stable per-cell phase.
     vec3 cell(vec2 p){
       vec2 stepSize=vec2(1.,1.7320508);
       vec2 a=mod(p,stepSize)-stepSize*.5;
       vec2 b=mod(p+stepSize*.5,stepSize)-stepSize*.5;
       vec2 delta=dot(a,a)<dot(b,b)?a:b;
       vec2 v=abs(delta);
       float seam=.5-max(v.x,dot(v,vec2(.5,.8660254)));
       float aa=clamp(length(fwidth(p))*.5,.002,.14);
       float edge=1.-smoothstep(.004,.012+aa,seam);
       float phase=dot(p-delta,vec2(2.19,4.73));
       float glyph=1.-smoothstep(.003,.012+aa,abs(length(delta)-.044));
       return vec3(edge+.26*glyph,exp(-seam*16.),.5+.5*sin(phase+tm*1.63));
     }
     vec3 lattice(vec3 p,vec3 weights){
       return cell(p.xy)*weights.z+cell(p.xz)*weights.y+cell(p.zy)*weights.x;
     }
     void main(){
       vec3 point=nearest+offset;
       float r=length(offset);
       float range=gap+${standoff.toFixed(1)};
       float mask=1.-smoothstep(range*1.08+65.,range*2.35+180.,r);
       if(mask<.003)discard;
       vec3 w=pow(abs(normalize(point)),vec3(9.));
       w/=dot(w,vec3(1.));
       // Use nested pitches rather than moving the seams across the hull.
       vec3 grid=lattice(point/42.,w);
       grid=mix(grid,lattice(point/336.,w),smoothstep(210.,820.,gap));
       float near=1.-smoothstep(22.,210.,gap);
       grid=mix(grid,lattice(point/10.5,w)+.31*grid,near*.92);
       float phase=r/(59.+gap*.48)-tm*.54;
       float wave=exp(-24.*pow(abs(fract(phase)-.5),2.));
       float glint=exp(-410.*pow(abs(fract(phase)-.5),2.));
       float energy=grid.x*(.35+.24*grid.z+.22*wave)+grid.y*.14;
       float alpha=(.054+.027*grid.z+.071*wave+.095*glint+energy)*mask*proximity;
       vec3 glow=blue?vec3(.63,.91,1.64):vec3(.26,1.,1.35);
       vec3 color=mix(vec3(.025,.17,.38),glow,.4*wave+.35*grid.z+.25*glint);
       alpha*=.52+.38*smoothstep(.24,1.25,r/range)+.18*glint;
       gl_FragColor=vec4(color*(.57+.48*grid.x+.24*wave),min(.76,alpha));
       #include <tonemapping_fragment>
       #include <colorspace_fragment>
     }`
 })
 const thermal=new T.Mesh(new T.PlaneGeometry(2,2,56,56),material)
 thermal.name='Stellar thermal shield'
 thermal.renderOrder=12;thermal.frustumCulled=false;thermal.visible=false;scene.add(thermal)
 return (sim,enabled)=>{
   const star=systems[sim.system].star,dist=Math.max(0,solarGap(sim))
   thermal.visible=!!enabled&&dist<solarWarning
   if(!thermal.visible)return
   const normal=uniforms.nearest.value.subVectors(sim.pos,star.centre).normalize()
   thermal.quaternion.setFromUnitVectors(localZ,normal)
   thermal.position.copy(normal).multiplyScalar(-dist-standoff)
   uniforms.radius.value=star.limit-standoff
   normal.multiplyScalar(uniforms.radius.value)
   uniforms.span.value=2.4*(dist+standoff)+190
   uniforms.blue.value=star.cool
   uniforms.gap.value=dist
   uniforms.proximity.value=1-T.MathUtils.smoothstep(dist,85,solarWarning)
 }
}
