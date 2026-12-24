import * as T from 'three'
import {chixia,ringFrame} from './rings.js'

// Small fragments share one GPU draw. Keep them in the planetary depth pass
// so the far side of the rings disappears behind the limb.
function fragments(grains,centre,starPosition){
 const g=new T.BufferGeometry()
 const polar=new T.InterleavedBuffer(grains,4)
 g.setAttribute('position',new T.InterleavedBufferAttribute(polar,3,0))
 g.setAttribute('rate',new T.InterleavedBufferAttribute(polar,1,3))
 const dust=new T.Points(g,new T.ShaderMaterial({
    transparent:true,depthWrite:false,
    uniforms:{time:{value:0},height:{value:1},centre:{value:centre},star:{value:starPosition},radius:{value:chixia.r}},
    vertexShader:`
      uniform float time,height,radius;
      uniform vec3 centre,star;
      attribute float rate;
      varying vec4 shade;
      void main(){
        float a=position.y+rate*time;
        vec3 p=vec3(cos(a)*position.x,sin(a)*position.x,position.z);
        vec3 v=mat3(modelMatrix)*p;
        vec3 light=normalize(star-centre);
        float lit=smoothstep(.953,1.055,length(v-light*min(0.,dot(v,light)))/radius);
        vec4 eye=modelViewMatrix*vec4(p,1.);
        float d=length(eye.xyz);
        float t=fract(position.x*.883+position.z*.72);
        float size=(.24+1.6*t*t)*height*projectionMatrix[1][1]/max(1.,-eye.z);
        gl_PointSize=clamp(size,1.2,10.);
        gl_Position=projectionMatrix*eye;
        float alpha=smoothstep(19.,65.,d)*(1.-smoothstep(2700.,6600.,d));
        shade=vec4(mix(vec3(.12,.076,.051),vec3(.82,.54,.32),t)*(.12+.88*lit),
             alpha*min(.9,.48*size));
      }`,
    fragmentShader:`
      varying vec4 shade;
      void main(){
        vec2 p=gl_PointCoord*2.-1.;
        float a=1.-smoothstep(.46,1.,dot(p,p));
        gl_FragColor=vec4(shade.rgb*(.64-.4*p.y),shade.a*a);
        #include <tonemapping_fragment>
        #include <colorspace_fragment>
      }`
 }))
 dust.frustumCulled=false
 dust.setRotationFromMatrix(ringFrame)
 return dust
}

export function ringField(scene,sky,renderer,{rock,shapes,shape},starPosition){
 const group=new T.Group()
 group.setRotationFromMatrix(ringFrame)
 group.visible=false;scene.add(group)
 const centre=group.position
 const rotation=new T.Euler(),m=new T.Matrix4(),scale=new T.Vector3()
 let dust,high,low
 function initialize(belt){
    dust=fragments(belt.grains,centre,starPosition);sky.add(dust)
    const mat=new T.ShaderMaterial({
       uniforms:{...rock.uniforms,ringCentre:{value:centre},radius:{value:chixia.r}},
       defines:{CHIXIA:1},vertexShader:rock.vertexShader,fragmentShader:rock.fragmentShader
    })
    function pool(geometry,n){
       const mesh=new T.InstancedMesh(geometry,mat,n)
       mesh.count=0;mesh.frustumCulled=false
       mesh.instanceMatrix.setUsage(T.DynamicDrawUsage)
       group.add(mesh);return mesh
    }
    high=shapes.slice(0,6).map(g=>pool(g,96))
    low=high.map((_,i)=>pool(shape(i,1),640))
 }
 return (sim,visible)=>{
   const belt=sim.belt
   if(!visible||!belt.active){
      group.visible=false
      if(dust)dust.visible=false
      return
   }
   if(!dust)initialize(belt)
   centre.subVectors(chixia.centre,sim.pos)
   dust.position.copy(centre);dust.visible=true
   dust.material.uniforms.time.value=belt.time
   dust.material.uniforms.height.value=renderer.domElement.height
   group.visible=belt.near.length>0
   if(!group.visible)return
   for(const mesh of group.children)mesh.count=0
   for(const o of belt.near){
      const size=o.size*(1-T.MathUtils.smoothstep(o.distance,890,1420))
      const mesh=(size>.034*o.distance?high:low)[o.shape]
      if(mesh.count>=mesh.instanceMatrix.count)continue
      rotation.set(o.phase*3.1,o.phase+belt.time*o.spin,o.phase*4.2+belt.time*o.spin*.67)
      m.makeRotationFromEuler(rotation).scale(scale.setScalar(size)).setPosition(o.rx,o.ry,o.z)
      mesh.setMatrixAt(mesh.count++,m)
   }
   for(const mesh of group.children){
      mesh.visible=mesh.count>0
      if(mesh.visible){
         mesh.instanceMatrix.clearUpdateRanges()
         mesh.instanceMatrix.addUpdateRange(0,mesh.count*16)
         mesh.instanceMatrix.needsUpdate=true
      }
   }
 }
}
