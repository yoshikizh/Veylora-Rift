import * as T from 'three'
import {quality} from './quality.js'
import {ringRoutes,meshStart,meshEnd} from './rings.js'

// Integrate the same orbital distribution at a distance. Mipmaps remove
// subpixel stripes as the ring recedes or turns edge-on.
function profile({inner,outer,density,opacity},size){
 const samples=new Uint8Array(size)
 for(let i=0;i<size;i++){
    const r=T.MathUtils.lerp(inner,outer,(i+.5)/size)
    samples[i]=Math.round(255*opacity*density(r))
 }
 const map=new T.DataTexture(samples,size,1,T.RedFormat)
 map.generateMipmaps=true
 map.minFilter=T.LinearMipmapLinearFilter
 map.magFilter=T.LinearFilter
 map.needsUpdate=true
 return map
}
const profiles=new Map(ringRoutes.map(r=>[r,profile(r,2048)]))
export const ringProfile=layout=>profiles.get(layout)??null

// Give every seed a small family of fragments on adjacent orbits. Draw the
// diffuse dust first, then the chips and finally the distant faces of the
// same boulders that become collidable meshes. One immutable GPU buffer.
function particles(belt){
 const {grains,rows}=belt.field
 const wide=belt.layout.sector<6.28
 const count=grains.length/4,random=belt.seed(wide?82214:90812)
 const boulders=rows.reduce((sum,row)=>sum+row.rocks.length,0)
 const layers=Math.ceil(6*quality.particles)
 const data=new Float32Array((count*layers+boulders)*5)
 let i=0
 function add(r,a,z,rate,diameter){
    data[i++]=r;data[i++]=a;data[i++]=z;data[i++]=rate;data[i++]=diameter
 }
 for(let layer=0;layer<layers;layer++){
    const soft=layer<2
    for(let j=0;j<grains.length;j+=4){
       const g=grains,r=g[j],dr=(random()-.5)*27
       const a=g[j+1]+(random()-.5)*125/r
       const z=soft?g[j+2]*.61+(random()-.5)*31:g[j+2]+(random()-.5)*52
       // Negative diameters represent unresolved clouds of fine grains.
       const diameter=soft?-(44+random()*34)*(wide?Math.sqrt(6.283/belt.layout.sector):1):.28+1.63*random()**2
       add(r+dr,a,z,g[j+3]*(1-1.5*dr/r),diameter)
    }
 }
 for(const row of rows)for(const o of row.rocks)
    add(o.radius,o.phase,o.z,row.rate,2*o.size)
 return data
}

// Keep the cloud in the planet's depth pass so the limb occludes the far arc.
function fragments(belt,centre,starPosition){
 const {layout}=belt
 const g=new T.BufferGeometry()
 const polar=new T.InterleavedBuffer(particles(belt),5)
 g.setAttribute('position',new T.InterleavedBufferAttribute(polar,3,0))
 g.setAttribute('orbit',new T.InterleavedBufferAttribute(polar,2,3))
 const dust=new T.Points(g,new T.ShaderMaterial({
    transparent:true,depthWrite:false,defines:layout.ice?{ICY_RING:1}:{},
    uniforms:{time:{value:0},height:{value:1},detail:{value:0},centre:{value:centre},
       azimuth:{value:0},sector:{value:layout.sector},dustOpacity:{value:layout.opacity},
       star:{value:starPosition},radius:{value:layout.body.r},fade:{value:new T.Vector2(meshStart,meshEnd)}},
    vertexShader:`
      uniform float time,height,radius,detail,sector,azimuth,dustOpacity;
      uniform vec2 fade;
      uniform vec3 centre,star;
      attribute vec2 orbit;
      varying vec4 shade;
      varying vec3 sun;
      varying vec2 axis;
      void main(){
        float a=position.y+orbit.x*time;
        bool cloud=orbit.y<0.;
        // The CPU and GPU use the same angular slice only for resolved debris.
        if(!cloud&&sector<6.28)a+=sector*floor(.5+(azimuth-a)/sector);
        vec3 p=vec3(cos(a)*position.x,sin(a)*position.x,position.z);
        vec4 eye=modelViewMatrix*vec4(p,1.);
        float d=length(eye.xyz);
        float alpha=detail*smoothstep(16.,48.,d);
        if(cloud)alpha*=smoothstep(480.,3000.,d)*dustOpacity;
        else if(sector<6.28)alpha*=1.-smoothstep(1580.,1890.,d);
        if(orbit.y>2.)alpha*=smoothstep(fade.x-130.,fade.y-40.,d);
        if(eye.z>=-12.||alpha<=0.){
           gl_Position=vec4(2.,2.,2.,1.);gl_PointSize=1.;return;
        }
        gl_Position=projectionMatrix*eye;
        vec3 v=mat3(modelMatrix)*p;
        vec3 light=normalize(star-centre);
        vec3 pole=modelMatrix[2].xyz;
        float lit=smoothstep(.953,1.055,length(v-light*min(0.,dot(v,light)))/radius);
        float exposed=smoothstep(-53.,41.,p.z*sign(dot(pole,light)));
        float illumination=(.12+.88*lit)*(.58+.42*exposed);
        float seed=fract(position.x*.883+position.z*.72);
        float pixels=abs(orbit.y)*.5*height*projectionMatrix[1][1]/(-eye.z);
        sun=mat3(viewMatrix)*light;
        if(cloud){
           // Each soft point integrates a patch of dust. Avoid a bright line
           // when the camera looks down the much longer grazing column.
           float slope=abs(dot(normalize(centre+v-cameraPosition),pole));
           float column=.15+.85*sqrt(slope);
           gl_PointSize=min(pixels,clamp(height*.043,16.,64.));
           axis=vec2(0.);
           #ifdef ICY_RING
             vec3 dust=mix(vec3(.51,.43,.34),vec3(.97,.91,.78),smoothstep(1.5,1.98,position.x/radius));
             shade=vec4(dust*(.78+.28*seed)*illumination,.29*column*alpha);
           #else
             shade=vec4(mix(vec3(.43,.26,.155),vec3(.92,.62,.38),seed)*illumination,
                        .24*column*alpha);
           #endif
        }else{
           float spin=seed*37.+(seed-.5)*time*.44;
           axis=vec2(cos(spin),sin(spin));
           gl_PointSize=clamp(pixels,1.4,38.);
           #ifdef ICY_RING
             vec3 ore=mix(vec3(.31,.29,.26),vec3(.81,.91,1.),seed);
             ore=mix(ore,vec3(.99,.91,.74),smoothstep(.78,.97,seed));
           #else
             vec3 ore=mix(vec3(.18,.115,.093),vec3(.77,.51,.32),seed);
             ore=mix(ore,vec3(.57,.54,.52),smoothstep(.78,.97,seed));
           #endif
           shade=vec4(ore*illumination,alpha*min(.98,.52*pixels*pixels));
        }
      }`,
    fragmentShader:`
      varying vec4 shade;
      varying vec3 sun;
      varying vec2 axis;
      void main(){
        vec2 p=vec2(gl_PointCoord.x,1.-gl_PointCoord.y)*2.-1.;
        if(dot(axis,axis)<.5){
           float w=max(0.,1.-dot(p,p));
           gl_FragColor=vec4(shade.rgb,shade.a*w*w);
        }else{
           // A rotating irregular silhouette and a sun-facing edge, including
           // for fragments too small to justify an individual triangle mesh.
           vec2 q=vec2(dot(p,axis),dot(p,vec2(-axis.y,axis.x)));
           q.y*=1.08+.25*abs(axis.y);
           float r2=dot(q,q)+q.x*q.y*(.42*q.x-.32*q.y);
           float w=1.-smoothstep(.57,1.,r2);
           vec3 normal=normalize(vec3(p+.14*axis,sqrt(max(0.,1.-r2))));
           float light=.18+.93*max(0.,dot(normal,sun));
           gl_FragColor=vec4(shade.rgb*light,shade.a*w);
        }
        #include <tonemapping_fragment>
        #include <colorspace_fragment>
      }`
 }))
 dust.frustumCulled=false
 dust.setRotationFromMatrix(layout.frame)
 return dust
}

// All rings share the same mesh pools. Only the current orbit buffer is
// resident, so visiting six belts does not multiply GPU memory usage.
export function ringField(scene,sky,renderer,{rock,shapes,shape},starPosition,proxies){
 const group=new T.Group()
 group.visible=false;scene.add(group)
 const centre=group.position
 const rotation=new T.Euler(),m=new T.Matrix4(),scale=new T.Vector3()
 let dust,high,low,current
 const mat=new T.ShaderMaterial({
    uniforms:{...rock.uniforms,ringCentre:{value:centre},ringNormal:{value:null},radius:{value:1}},
    vertexShader:rock.vertexShader,fragmentShader:rock.fragmentShader
 })
 function initialize(belt){
    const layout=current=belt.layout
    if(dust){sky.remove(dust);dust.geometry.dispose();dust.material.dispose()}
    dust=fragments(belt,centre,starPosition);sky.add(dust)
    group.setRotationFromMatrix(layout.frame)
    mat.uniforms.ringNormal.value=layout.normal;mat.uniforms.radius.value=layout.body.r
    mat.defines={RING_ROCK:1,...(layout.ice?{ICY_RING:1}:{})}
    mat.needsUpdate=true
    if(high)return
    function pool(geometry,n){
       const mesh=new T.InstancedMesh(geometry,mat,n)
       mesh.count=0;mesh.frustumCulled=false
       mesh.instanceMatrix.setUsage(T.DynamicDrawUsage)
       group.add(mesh);return mesh
    }
    high=shapes.slice(0,6).map(g=>pool(g,96))
    low=high.map((_,i)=>pool(shape(i,1),960))
 }
 return (sim,visible)=>{
   const belt=sim.belt
   const {layout}=belt,detail=visible?belt.detail:0
   for(const [ring,proxy] of proxies){
      const alpha=ring===layout?1-detail:1
      proxy.visible=alpha>0
      proxy.material.uniforms.opacity.value=alpha
   }
   if(!detail){
      group.visible=false
      if(dust)dust.visible=false
      return
   }
   if(current!==layout)initialize(belt)
   centre.subVectors(layout.body.centre,sim.pos)
   dust.position.copy(centre);dust.visible=true
   dust.material.uniforms.detail.value=detail
   dust.material.uniforms.time.value=belt.time
   dust.material.uniforms.azimuth.value=belt.azimuth
   dust.material.uniforms.height.value=renderer.domElement.height
   group.visible=belt.near.length>0
   if(!group.visible)return
   for(const mesh of group.children)mesh.count=0
   for(const o of belt.near){
      const size=o.size*(1-T.MathUtils.smoothstep(o.distance,meshStart,meshEnd))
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
