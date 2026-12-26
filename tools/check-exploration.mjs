import assert from 'node:assert/strict'
import {Vector3 as V,Group,PerspectiveCamera,MeshBasicMaterial} from 'three'
import {accessLift} from '../src/access.js'
import {worlds,solWorlds,Walker,Passage,approachHeight,contact,hullBounds,sampleHeight,radius,spawn,pad} from '../src/survey.js'
import {approachRoute} from '../src/return-path.js'
import {landscape} from '../src/landscape.js'
import {FlightDynamics} from '../src/dynamics.js'
import {systemSolids,sirius,solarGap} from '../src/systems.js'

import {landingGear} from '../src/landing-gear.js'
import {drives} from '../src/particles.js'

// A short, renderer-free check for the optional Earth models only.
if(process.argv.includes('--atlas')){
 const {destinations}=await import('../src/earth-catalog.js')
 const {locales}=await import('../src/i18n.js')
 const {studio}=await import('../src/earth-studio.js')
 const {elevations}=await import('../src/earth-elevations.js')
 const {decodeRelief}=await import('../src/earth-relief.js')
 const {observation}=await import('../src/earth-eye.js')
 assert.equal(new Set(destinations.map(p=>p.id)).size,destinations.length)
 const camera=new PerspectiveCamera(50,16/9),stick={x:0,z:0,reset(){}}
 for(const site of destinations){
    for(const labels of [site.title,site.region,site.note])assert(labels.length===locales.length&&labels.every(Boolean),site.id)
    const parts=site.category==='heritage'?['site','room']:['site']
    for(const part of parts){
       const {config,build}=await import('../src/'+part+'-'+site.id+'.js')
       if(elevations[site.id])config.relief=await decodeRelief(elevations[site.id])
       const g=studio(site,config)
       try{
          build(g);g.flush()
          assert(g.scene.children.some(m=>m.isMesh&&m.receiveShadow),site.id)
          const lens=observation(g,camera,()=>false,stick,()=>{},{cue(){}})
          assert.equal(config.views.length,3)
          if(part==='room')for(const [x,,z] of config.views){
             const [l,r,n,s]=config.bounds
             assert(x>=l&&x<=r&&z>=n&&z<=s&&g.room.clear(x,z),site.id+' blocked view '+[x,z])
          }
          for(let i=0;i<4;i++){
             if(i===3)lens.toggle()
             else lens.view(i)
             assert.equal(lens.tick(.02).scene,g.scene)
             assert(camera.matrixWorld.elements.every(Number.isFinite),site.id+' camera '+i)
          }
       }finally{g.dispose()}
       assert.equal(g.scene.children.length,0)
    }
 }
 console.log('Earth atlas checked',destinations.length,'sites, indoor routes, camera presets, ground view and disposal')
 process.exit(0)
}

// --coasts checks just the connected beaches. --island stays available for Earth.
function checkCoast(w){
 const {coast}=w,level=landscape(w),a=new Walker(w,level.solids)
 const {scene,shore}=level
 const water=scene.children.filter(o=>o.material?.uniforms?.tideAtlas)
 assert.equal(water.length,1,'one tidal surface for '+w.name)
 const {defines,uniforms}=water[0].material
 if(coast.breaking){
    assert(defines.BREAKERS&&scene.getObjectByName('Spindrift / sandbar')&&scene.getObjectByName('Sea arch / windward gate'))
    const {data,width}=uniforms.tideAtlas.value.image
    for(const [x,z] of coast.abutments){
       const cell=v=>Math.floor((v/192+.5)*width)
       assert(data[4*(cell(x)+width*cell(z))+2]>0,'missing foam at the arch')
    }
 }
 if(w.azure)assert(defines.BIO_BAY&&scene.getObjectByName('Reef life / tide bells'))
 const cam=new PerspectiveCamera(55,1,.06,2200),ship=new V(0,pad,0)
 try{
   for(const out of [false,true]){
     let overWater=false
     for(let i=0;i<=40;i++){
        const p=coast.flight(i/40,out,154),h=sampleHeight(w,p.x,p.z)
        assert(Number.isFinite(p.height+p.yaw+p.x+p.z+p.bank))
        assert(p.height+.1>=h)
        if(coast.surface(p.x,p.z,0)>h&&p.height<6){
           overWater=true
           ship.set(p.x,pad+p.height,p.z)
        }
     }
     assert(overWater)
   }
   level.tick(0,.04,cam,ship,1,false,ship,null)
   assert(uniforms.trail.value&&uniforms.jet.value.z>0)
   ship.set(0,pad,0)
   let sampled=false,splash=false,print=false
   for(let i=0;i<296;i++){
      a.update(.05,0,1,0,true,i===230,i*.05)
      sampled||=a.toBeacon<3.65
      if(i%5||!a.ground)continue
      level.tick(i*.05,.25,cam,a.pos,0,false,ship,a.pos)
      if(shore.step(a.pos,a.yaw,i%2?1:-1,1))splash=true
      else print=true
   }
   assert(print&&splash&&sampled&&a.pos.z<-40)
   assert(uniforms.ripples.value.some(r=>r.w>0)&&uniforms.jet.value.z===0)
   assert(approachRoute(a.pos,a.solids))
   console.log(coast.name,'low pass, sample, wading and return route verified')
 }finally{level.dispose()}
}
checkCoast(solWorlds[2])
if(process.argv.includes('--island'))process.exit(0)
for(const w of worlds.filter(w=>w.coast))checkCoast(w)
if(process.argv.includes('--coasts'))process.exit(0)

// The lift must meet the ground actor and the seated rig in both directions.
const hull=new Group(),chair=new Group(),door=new Group()
const mats=Array.from({length:9},()=>new MeshBasicMaterial())
const angles=new Map()
const lift=accessLift(hull,chair,door,mats,(key,...values)=>angles.set(key,values))
const platform=hull.getObjectByName('Port service lift')
const deck=platform.getObjectByName('Lift deck'),stowed=deck.position.clone()
assert(stowed.y<0)
for(const ground of [true,false]){
 const points=[]
 for(let frame=0;frame<=180;frame++){
    const u=frame/180
    lift.ride(u,u*7.35,ground)
    hull.updateMatrixWorld()
    assert(deck.scale.equals(new V(1,1,1)))
    hull.traverse(o=>assert(o.matrixWorld.elements.every(Number.isFinite)))
    assert([...angles.values()].flat().every(Number.isFinite))
    if(frame===0){
       assert(platform.visible&&door.rotation.z===0)
       if(ground)assert(new V(-chair.position.x,pad+chair.position.y-.973,-chair.position.z).distanceTo(spawn)<.001)
    }
    if(u>.3&&u<.72)assert(door.rotation.z>1.63)
    if(frame>0)assert(chair.position.distanceTo(points[frame-1])<.21)
    points.push(chair.position.clone())
 }
 assert(deck.position.distanceTo(stowed)<1e-5&&door.rotation.z===0)
 assert(chair.position.distanceTo(new V(0,.491,1.247))<1e-5)
 for(let frame=180;frame>=0;frame--){
    lift.ride(frame/180,12-frame/24,ground)
    assert(chair.position.distanceTo(points[frame])<1e-5)
 }
}
lift.deploy(.3)
assert(deck.position.x>stowed.x&&deck.position.y===stowed.y)
lift.hide()
assert(deck.position.equals(stowed))
console.log('Hatch and lift, ground alignment, seated position and return OK')

// Guard against restoring the old solid or crossed-plane jets.
const mount=new Group(),gear=landingGear(mount),drive=drives(mount)
const feet=mount.getObjectsByProperty('name','Landing foot')
assert.equal(feet.length,3)
const parked=feet.map(o=>o.getWorldPosition(new V()))
gear(.49,0,0)
feet.forEach((o,i)=>{
   const extended=o.getWorldPosition(new V())
   assert(Math.abs(extended.y-parked[i].y)<1e-6&&extended.distanceTo(parked[i])>.9)
})
gear(1,0,0)
feet.forEach(o=>assert(Math.abs(o.getWorldPosition(new V()).y-.15+pad)<1e-6))
gear(0,0,0)
feet.forEach((o,i)=>assert(o.getWorldPosition(new V()).distanceTo(parked[i])<1e-6))
mount.position.y=3.6
gear(1,.92,.46);drive(.46,1)
const exhaust=[]
mount.traverse(o=>{if(o.name.startsWith('Exhaust'))exhaust.push(o)})
assert.equal(exhaust.length,7)
for(const o of exhaust){
  assert(o.visible&&o.geometry.isInstancedBufferGeometry)
  assert(o.geometry.instanceCount>800)
  for(const name of ['launch','traits']){
    const attr=o.geometry.getAttribute(name)
    assert.equal(attr.count,o.geometry.instanceCount)
    assert(attr.array.every(a=>a>=0&&a<=1))
  }
  assert.equal(o.material.depthWrite,false)
  assert.equal(o.children[0].material.uniforms,o.material.uniforms)
}
const initial=exhaust.map(a=>a.material.uniforms.cycles.value)
gear(1,.08,.46);drive(.46,.05)
exhaust.forEach((o,i)=>assert.equal(o.material.uniforms.cycles.value,initial[i]))
gear(0,0,.55);drive(.55,0)
assert(exhaust.every(o=>!o.visible))
console.log('Four lift jets, three engines, ignition, throttle and shutdown OK')

const sim=new FlightDynamics(systemSolids(sirius))
sim.system=sirius.id
const hold=[],directions=[]
for(const w of worlds){
 const {scene,solids,tick}=landscape(w)
 const cam=new PerspectiveCamera(),point=new V(),vessel=new V(0,2,0)
 const stone=scene.getObjectByName('Talus 0')
 assert(stone.geometry.index&&stone.geometry.index.count>11000)
 assert(stone.geometry.index.count>stone.geometry.attributes.position.count*5)
 assert(stone.geometry.attributes.normal.array.every(Number.isFinite))
 assert(!stone.material.flatShading)
 const spray=scene.getObjectByName('Ground spray')
 assert(spray.geometry.isInstancedBufferGeometry&&spray.geometry.instanceCount>1000)
 const station=scene.getObjectByName('Tracking antenna')
 const heading=station.rotation.y
 tick(.4,.04,cam,point,1,false,vessel,null)
 assert(spray.visible&&heading!==station.rotation.y)
 vessel.y=30
 tick(.44,.04,cam,point,0,true,vessel,spawn)
 assert(!spray.visible)
 const sun=scene.children.find(o=>o.isDirectionalLight)
 const ray=scene.children.find(o=>o.material?.uniforms?.zenith).material.uniforms.sun.value
 const water=scene.getObjectByName('Shoaling waves')
 if(w.type===0||w.reef){
    assert(water.receiveShadow&&water.material.lights)
    assert.equal(water.material.uniforms.sun.value,ray)
 }
 assert(scene.environment&&sun.castShadow&&stone.castShadow&&stone.receiveShadow)
 const terrain=scene.getObjectByName('Survey terrain')
 assert(terrain.castShadow&&terrain.receiveShadow)
 const checkRay=()=>assert(new V().subVectors(sun.position,sun.target.position).normalize().distanceTo(ray)<1e-6)
 checkRay()
 const before=ray.clone()
 for(const prior of directions)assert(prior.angleTo(before)>.29)
 directions.push(before)
 cam.position.set(-15,4,29)
 tick(.44,0,cam,new V(9,0,4),0,true,vessel,spawn)
 checkRay()
 assert(before.distanceTo(ray)<1e-8,'moving camera changed star direction')
 tick(1.44,1,cam,point,0,true,vessel,spawn,18)
 checkRay()
 assert(before.angleTo(ray)>.11&&ray.y>0,'solar lapse did not advance')
 if(w.ember)assert(terrain.material.defines.CALDERA)
 else if(w.azure)assert(water.material.defines.BIO_BAY&&terrain.material.defines.AZURE_COAST)
 else assert(scene.getObjectByName(['Pinnate canopy','Wind-carved bridge','Glacial crystals 0','Basalt colonnade'][w.type]))
 // Return from the far side of the vehicle and from the survey marker.
 for(const p of [new V(8,0,0),new V(0,0,11),new V(-5.3,0,-24),spawn.clone()]){
    const walker=new Walker(w,solids)
    walker.pos.copy(p);walker.update(.01,0,0,0,false,false)
    const waypoints=approachRoute(walker.pos,walker.solids)
    assert(waypoints&&waypoints.at(-1).equals(spawn),w.name+' unreachable from '+p.toArray())
    for(let i=1;i<waypoints.length;i++){
       const a=waypoints[i-1],b=waypoints[i]
       for(let j=0;j<=100;j++){
          const pos=a.clone().lerp(b,j/100)
          assert(pos.length()<=radius+.001)
          for(const [x,z,r] of walker.solids)assert(Math.hypot(pos.x-x,pos.z-z)>=r+.344)
       }
    }
 }
 const direct=new V().sub(w.centre).normalize()
 const p=w.centre.clone().addScaledVector(direct,w.r+approachHeight(w))
 assert(!contact(p.clone().addScaledVector(direct,1)))
 assert.equal(contact(p.clone().addScaledVector(direct,-1)),w)
 const geometries=new Set()
 scene.traverse(o=>{
   if(!o.isMesh||geometries.has(o.geometry))return
   geometries.add(o.geometry)
   const xyz=o.geometry.attributes.position.array
   assert(xyz.every(Number.isFinite),'non-finite terrain vertex')
   if(o.isInstancedMesh)assert(o.instanceMatrix.array.every(Number.isFinite),'non-finite transform')
   for(const key of ['normal','color']){
     const attr=o.geometry.attributes[key]
     if(attr)assert(attr.array.every(Number.isFinite),'non-finite '+key)
   }
   const index=o.geometry.getIndex()
   if(index)assert(index.array.every(i=>i<xyz.length/3),'bad triangle index')
 })
 const pass=new Passage(w,sim)
 pass.release(sim)
 hold.push(sim.pos.clone())
 assert(!contact(sim.pos))
 for(const fps of [15,30,60,120]){
    const person=new Walker(w,solids)
    assert(person.nearby)
    let apex=0,land=0
    for(let j=0;j<fps*5;j++){
       person.update(1/fps,0,0,0,false,j===0)
       apex=Math.max(apex,person.air)
       if(person.landed)land=(j+1)/fps
    }
    assert(Math.abs(apex-4.2**2/(2*w.gravity*9.81))<.008)
    assert(Math.abs(land-8.4/(w.gravity*9.81))<=1/fps+.0001)
    assert(person.ground&&person.air===0)
    if(fps===60)console.log(w.name,w.gravity+' g, jump',apex.toFixed(2)+' m, flight time',land.toFixed(2)+' s')
    const dt=1/fps
    for(let j=1;j<=8*fps;j++){
       const t=j*dt
       person.update(dt,0,+(t>.24&&person.toBeacon>2.95&&t<5.65),0,t>1.12,t>=1.64&&t-dt<1.64)
    }
    assert(person.toBeacon<3.65&&person.ground,'automatic survey failed at '+fps+' fps')
    person.update(dt,0,0,0,false,false)
    assert(!person.nearby)
    for(let i=0;i<6*fps;i++){
      person.update(dt,0,-1,0,true,false)
      if(person.nearby)break
    }
    assert(person.nearby)
    const edge=new Walker(w)
    for(let i=0;i<15*fps;i++)edge.update(dt,-1,0,0,true,false)
    assert(Math.abs(edge.distance-radius)<.001)
    const toward=new Walker(w)
    for(let j=0;j<2*fps;j++)toward.update(dt,1,0,0,true,false)
    for(const [x,z,r] of hullBounds)assert(Math.hypot(x-toward.pos.x,z-toward.pos.z)>r)
    assert(toward.pos.x<0)
 }
 if(!w.type||w.reef)for(let x=-radius;x<=radius;x++)for(let z=-radius;z<=radius;z++)
    if(Math.hypot(x,z)<=radius)assert(sampleHeight(w,x,z)>-.62)
}
for(const start of [new V(),...hold])for(const w of worlds){
 sim.reset();sim.system=sirius.id
 sim.pos.copy(start)
 sim.checkpoint=3
 const pass=new Passage(w,sim)
 const begin=sim.pos.clone()
 pass.position(0,false,sim)
 assert(sim.pos.distanceTo(begin)<1e-6)
 let d=pass.range
 for(let j=1;j<=240;j++){
    pass.position(j/240,false,sim)
    const r=sim.pos.distanceTo(w.centre)
    assert((pass.route||r<=d+.0001)&&r>w.r&&solarGap(sim)>0)
    d=r
    assert(Math.abs(sim.q.length()-1)<1e-6)
 }
 const boundary=sim.pos.clone()
 pass.position(0,true,sim)
 assert(sim.pos.distanceTo(boundary)<1e-6)
 pass.release(sim)
 assert(!contact(sim.pos),'return location must not retrigger landing')
 for(let i=0;i<60;i++)sim.update(1/60,{})
 assert.equal(sim.checkpoint,3)
 assert.equal(sim.shield,100)
 assert.equal(sim.vel.length(),0)
 sim.update(.5,{accel:1})
 assert(sim.vel.length()>1)
}
console.log('Six Sirius sites, surface bounds, collision, flight recovery and all interplanetary transfers OK')
