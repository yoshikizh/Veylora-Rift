import * as T from 'three'
import {quality} from './quality.js'
import {earthwork,formations,rockMap} from './landforms.js'
import {moonGround,moonRocks} from './moon-land.js'
import {moonEffects} from './moon-effects.js'
import {grow} from './flora.js'
import {downwash} from './particles.js'
import {landscapeSky} from './weather.js'
import {seeded} from './dynamics.js'
import {stationXZ} from './survey.js'
import {observatory} from './station.js'
import {daylight} from './daylight.js'
import {lagoon} from './lagoon.js'
const V=T.Vector3
// Static contact occlusion extends past the moving sun shadow frustum.
function contactMap(scene){
 const size=quality.terrain,meters=144,ppm=size/meters
 const data=new Uint8Array(size*size)
 const m=new T.Matrix4(),p=new T.Vector3(),q=new T.Quaternion(),scale=new T.Vector3()
 const direction=new T.Vector3()
 scene.traverse(o=>{
    if(!o.isInstancedMesh||!(/^(Scree|Talus|Glacial crystals|Weathered cliffs|Basalt|Loose sediment|Moon )/.test(o.name)))return
    for(let i=0;i<o.count;i++){
       o.getMatrixAt(i,m);m.decompose(p,q,scale)
       if(scale.x<.09||Math.abs(p.x)>73||Math.abs(p.z)>73)continue
       const cx=(.5*meters+p.x)*ppm,cz=(.5*meters+p.z)*ppm
       direction.set(1,0,0).applyQuaternion(q)
       const a=Math.atan2(direction.z,direction.x),c=Math.cos(a),s=Math.sin(a)
       const w=scale.x*ppm+.47,d=scale.z*ppm+.47,extent=Math.ceil(Math.max(w,d)*1.83)
       const power=Math.min(.62,scale.y*.49+.19)
       for(let y=Math.max(0,Math.floor(cz)-extent);y<=Math.min(size-1,cz+extent);y++){
          for(let x=Math.max(0,Math.floor(cx)-extent);x<=Math.min(size-1,cx+extent);x++){
             const u=x+.5-cx,v=y+.5-cz
             const r2=((u*c+v*s)/w)**2+((v*c-u*s)/d)**2
             if(r2>=3.24)continue
             const contact=power*Math.exp(-1.27*r2)
             data[y*size+x]=Math.max(data[y*size+x],Math.round(contact*255))
          }
       }
    }
 })
 const map=new T.DataTexture(data,size,size,T.RedFormat)
 map.name='Stone contact / 144 m'
 map.magFilter=T.LinearFilter;map.generateMipmaps=true;map.minFilter=T.LinearMipmapLinearFilter;map.needsUpdate=true
 return map
}
function ground(scene,w){
 const shadows=contactMap(scene)
 const soil=w.satellite?moonGround(scene,w):earthwork(scene,w),minerals=soil.onBeforeCompile
 soil.addEventListener('dispose',()=>shadows.dispose())
 const walker={value:new V(0,100,0)},flyer={value:new V(0,100,0)}
 // Multiply the soft contact term into the lit material, following the deformed ground.
 soil.onBeforeCompile=shader=>{
    minerals(shader)
    shader.uniforms.footprints={value:shadows}
    shader.uniforms.siteWeather=w.weather
    shader.uniforms.celestial=w.celestial
    shader.uniforms.beaconXZ={value:new T.Vector2(...(w.beacon||stationXZ))}
    shader.uniforms.walker=walker;shader.uniforms.flyer=flyer
    shader.vertexShader='varying vec3 floorPos;\n'+shader.vertexShader.replace('#include <begin_vertex>','#include <begin_vertex>\n floorPos=position;')
    shader.fragmentShader='varying vec3 floorPos;uniform vec3 celestial;uniform vec4 siteWeather;uniform vec3 walker, flyer;uniform vec2 beaconXZ;uniform sampler2D footprints;\n'+shader.fragmentShader.replace('#include <opaque_fragment>',`
       vec2 delta=floorPos.xz-flyer.xz;
       float lift=max(0.,flyer.y-1.56);
       vec2 wing=vec2(abs(delta.x),delta.y)-vec2(2.6,2.);
       float body=exp(-dot(delta*vec2(.36,.19),delta*vec2(.36,.19)));
       float fin=exp(-dot(wing*vec2(.32,.29),wing*vec2(.32,.29)));
       float block=max(fin,body)*exp(-lift*.28);
       float shoe=length(floorPos.xz-walker.xz);
       float high=max(.0,walker.y-floorPos.y);
       float contact=exp(-shoe*shoe*4.6-high*.91);
       float base=length(floorPos.xz-beaconXZ);
       outgoingLight*=1.-.69*max(max(block,contact),exp(-base*base*.74));
       outgoingLight*=1.-texture2D(footprints,.5+floorPos.xz/144.).r;
       // On Io the thin SO2 atmosphere condenses onto the cool regolith.
       // Keep the incandescent floor of Loki Patera free of frost.
       if(celestial.z>.001){
          float relief=dot(outgoingLight,vec3(.23,.66,.11));
          float streak=.31*sin(.476*floorPos.x+1.3*sin(.275*floorPos.z))+.23*cos(.76*floorPos.z);
          float cover=smoothstep(.079,.91,celestial.z+.3*streak+.42*min(.5,relief));
          vec3 crystals=vec3(.97,.824,.624)*(.11+1.91*relief)*(.93+.24*streak);
          outgoingLight=mix(outgoingLight,crystals,cover*.91);
       }
       float rain=siteWeather.x;
       if(rain>.001){
          float glaze=pow(1.-abs(dot(normal,normalize(vViewPosition))),3.);
          outgoingLight=mix(outgoingLight,outgoingLight*.69+glaze*vec3(.21,.236,.269),rain);
       }
       #include <opaque_fragment>
    `)
 }
 return (ship,pilot)=>{flyer.value.copy(ship);if(pilot)walker.value.copy(pilot);else walker.value.y=100}
}
export function landscape(w){
 if(w.reef)w={...w,type:0}
 if(w.satellite)w={...w,tile:rockMap(w)}
 if(w.ember)w={...w,lavaClock:{value:0}}
 if(w.coast)w={...w,tidal:{}}
 // x: precipitation, y: suspended dust, z: luminous effects, w: sheet lightning
 const weather={value:new T.Vector4()}
 const celestial={value:new T.Vector3()} // sunset, occultation path and frost coverage
 w={...w,weather,celestial}
 const scene=new T.Scene(),k=w.type,rnd=seeded(w.satellite?14852+w.seed:w.solarIndex!=null?9343+w.solarIndex*319:w.ember?42015:w.azure?85012:w.reef?83174:57154+17*k)
 const solids=[[...(w.beacon||stationXZ),w.solarIndex===3?1.18:w.satellite||w.solarIndex===2?.26:.69]]
 const solar=daylight(scene,w)
 scene.fog=new T.FogExp2(w.mist,w.fog??[.0056,.0094,.0067][k])
 const sky=landscapeSky(scene,w,solar.direction)
 if(w.satellite)moonRocks(scene,w,solids,rnd)
 else formations(scene,w,solids,rnd)
 const effects=w.satellite&&moonEffects(scene,w,solar.direction,rnd)
 const contact=ground(scene,w);grow(scene,w,solids,rnd)
 const updateBeacon=observatory(scene,w,solids)
 const wash=downwash(scene,w)
 const shore=w.tidal?lagoon(scene,solar.direction,w):null
 const flakes=new Float32Array(1350*3)
 for(let j=0;j<flakes.length;j++)flakes[j]=(rnd()-.5)*(j%3===1?36:94)
 const flakeGeo=new T.BufferGeometry()
 flakeGeo.setAttribute('position',new T.BufferAttribute(flakes,3))
 const motes=new T.Points(flakeGeo,new T.PointsMaterial({color:[0xfff2bd,0xffca76,0xbbf4ff][k],size:[.034,.036,.059][k],depthWrite:false,transparent:true,opacity:k===2?.84:.5}))
 if(w.ember){
    motes.material.color.set(0xff8335);motes.material.size=.086
    motes.material.opacity=.78;motes.material.blending=T.AdditiveBlending
 }
 if(k===2||w.ember){
    const pixels=new Uint8Array(32*32*4).fill(255)
    for(let y=0;y<32;y++)for(let x=0;x<32;x++){
       const r=Math.hypot(x-15.5,y-15.5)
       pixels[(y*32+x)*4+3]=Math.round(255*(1-T.MathUtils.smoothstep(r,1,16)))
    }
    const flake=motes.material.map=new T.DataTexture(pixels,32,32)
    flake.minFilter=flake.magFilter=T.LinearFilter
    flake.needsUpdate=true
 }
 if(!shore&&w.solarIndex!==0&&!w.airless)scene.add(motes)
 function tick(clock,dt,cam,focus,thrust,sampled,ship,pilot,sunRate=1){
   if(w.ember)w.lavaClock.value=clock
   if(effects)effects(clock)
   contact(ship,pilot)
    solar.update(dt*sunRate,focus,clock)
    sky(clock,cam);updateBeacon(clock,sampled)
    const wet=shore?.tick(clock,dt,focus,ship,thrust)??0
    wash(clock,dt,ship,thrust*(1-wet))
   if(!motes.parent)return
   for(let i=0;i<flakes.length;i+=3){
      if(w.ember){
         flakes[i]+=dt*(1.64+.67*Math.sin(clock+.59*flakes[i+1]))
         flakes[i+1]+=dt*(1.14+.41*Math.cos(clock+i))
         if(flakes[i+1]>26)flakes[i+1]-=30
      }else{
         flakes[i]+=dt*(k===1?4.3:.54);flakes[i+1]-=dt*(k===2?1.24:.18)
      }
      if(flakes[i]>focus.x+47)flakes[i]-=94
      if(flakes[i]<focus.x-47)flakes[i]+=94
      if(flakes[i+1]<-4)flakes[i+1]+=34
      if(flakes[i+2]>focus.z+47)flakes[i+2]-=94
      if(flakes[i+2]<focus.z-47)flakes[i+2]+=94
   }
   flakeGeo.attributes.position.needsUpdate=true;motes.frustumCulled=false
 }
 // The ship and pilot are attached later and must never be disposed with a site.
 // Keep the shared rock maps resident. Release only the site's own render resources.
 const owned=new Set([scene.environment,flakeGeo,motes.material])
 if(motes.material.map)owned.add(motes.material.map)
 if(w.satellite)owned.add(w.tile)
 if(shore)owned.add(shore)
 scene.traverse(o=>{
   if(o.isInstancedMesh)owned.add(o)
   if(o.geometry)owned.add(o.geometry)
   if(o.shadow)owned.add(o.shadow)
   if(o.material)for(const mat of [].concat(o.material))owned.add(mat)
 })
 function dispose(){
   for(const resource of owned)resource.dispose()
   owned.clear()
 }
 return {scene,solids,tick,dispose,shore,weather,celestial,sunDirection:solar.direction}
}
