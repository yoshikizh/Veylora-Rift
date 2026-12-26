import * as T from 'three'
import {systems,solarGap,solarLimit,solarWarning,observationRadius} from './systems.js'

// The limit in dynamics is measured at the centre of the craft. Leave a
// standoff for the nose and the chase camera at zero radial speed.
export const warningRange=680,standoff=36
export function clearance(sim){
 return sim.system===1?Math.max(0,observationRadius-sim.pos.length()):Infinity
}
export function energyField(scene,clock){
 const uniforms={tm:clock,solar:{value:false},proximity:{value:0},gap:{value:0},nearest:{value:new T.Vector3()}}
 const radius=observationRadius+standoff
 const material=new T.ShaderMaterial({
   side:T.BackSide,transparent:true,depthWrite:false,uniforms,
   vertexShader:`
     varying vec3 point;
     void main(){
       point=position;
       gl_Position=projectionMatrix*modelViewMatrix*vec4(position,1.);
     }`,
   fragmentShader:`
     uniform vec3 nearest;
     uniform bool solar;
     uniform float tm,proximity,gap;
     varying vec3 point;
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
       float r=length(point-nearest);
       float range=gap+${standoff.toFixed(1)};
       float mask=1.-smoothstep(range*1.08+65.,range*2.35+180.,r);
       if(mask<.003)discard;
       vec3 w=pow(abs(normalize(point)),vec3(9.));
       w/=dot(w,vec3(1.));
       // Use nested pitches rather than moving the seams across the hull.
       vec3 grid=lattice(point/42.,w);
       if(solar)grid=mix(grid,lattice(point/336.,w),smoothstep(210.,820.,gap));
       float near=1.-smoothstep(22.,210.,gap);
       grid=mix(grid,lattice(point/10.5,w)+.31*grid,near*.92);
       float phase=r/(59.+gap*.48)-tm*.54;
       float wave=exp(-24.*pow(abs(fract(phase)-.5),2.));
       float glint=exp(-410.*pow(abs(fract(phase)-.5),2.));
       float drift=.5+.5*sin(point.y*.023+point.x*.011+tm*.8);
       vec3 color=mix(vec3(.24,.34,1.),vec3(.07,.94,1.),.35+.65*drift);
       color=mix(color,vec3(.98,.79,.51),near*glint*.74);
       float energy=grid.x*(.35+.24*grid.z+.22*wave)+grid.y*.14;
       float alpha=(.054+.027*grid.z+.071*wave+.095*glint+energy)*mask*proximity;
       if(solar){
          color=mix(vec3(.025,.17,.38),vec3(.26,1.,1.35),.4*wave+.35*grid.z+.25*glint);
          alpha*=.52+.38*smoothstep(.24,1.25,r/range)+.18*glint;
       }
       gl_FragColor=vec4(color*(.57+.48*grid.x+.24*wave),min(.76,alpha));
       #include <tonemapping_fragment>
       #include <colorspace_fragment>
     }`
 })
 const shell=new T.Mesh(new T.SphereGeometry(radius,256,128),material)
 shell.name='霁蓝 · 观测区能量场'
 shell.renderOrder=12;shell.visible=false;scene.add(shell)
 const inner=solarLimit-standoff
 const thermal=new T.Mesh(new T.SphereGeometry(inner,256,128),material.clone())
 thermal.material.side=T.FrontSide
 thermal.material.uniforms=uniforms
 thermal.name='羲和 · 恒星热屏障'
 thermal.renderOrder=12;thermal.visible=false;scene.add(thermal)
 return (sim,enabled)=>{
   const solar=sim.system!==1,range=solar?solarWarning:warningRange
   const dist=solar?Math.max(0,solarGap(sim)):clearance(sim)
   thermal.visible=!!enabled&&solar&&dist<range
   shell.visible=!!enabled&&!solar&&dist<range
   if(!thermal.visible&&!shell.visible)return
   const surface=solar?thermal:shell
   surface.position.copy(sim.pos).negate()
   if(solar)surface.position.add(systems[sim.system].star.centre)
   uniforms.solar.value=solar
   uniforms.nearest.value.copy(surface.position).negate().setLength(solar?inner:radius)
   uniforms.gap.value=dist
   uniforms.proximity.value=1-T.MathUtils.smoothstep(dist,85,range)
 }
}
