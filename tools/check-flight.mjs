import assert from 'node:assert/strict'
import {readFileSync} from 'node:fs'
import {DoubleSide, Raycaster, Vector3} from 'three'
import {GLTFLoader} from 'three/addons/loaders/GLTFLoader.js'
import {MeshoptDecoder} from 'meshoptimizer'
import {course, FlightDynamics, guidance, obstacles, rocks} from '../src/dynamics.js'

// Check the actual exported cabin. The roof must open independently of the hull.
const bytes=readFileSync(new URL('../public/models/kite.glb',import.meta.url))
// Preserve material names and actual accessors, but skip DOM image decoding in Node.
const len=bytes.readUInt32LE(12), gltf=JSON.parse(bytes.subarray(20,20+len))
const shell=gltf.materials.find(m=>m.name.includes('Flight alloy'))
const maps=[shell.pbrMetallicRoughness.baseColorTexture,shell.pbrMetallicRoughness.metallicRoughnessTexture,shell.normalTexture]
for(const map of maps){
  assert.equal(map.texCoord??0,0)
  const image=gltf.images[gltf.textures[map.index].source]
  assert.ok(gltf.bufferViews[image.bufferView].byteLength>0)
}
for(const m of gltf.meshes)for(const p of m.primitives){
  if(gltf.materials[p.material]===shell)assert.ok(Number.isInteger(p.attributes.TEXCOORD_0))
}
gltf.materials=gltf.materials.map(m=>({name:m.name}))
delete gltf.images;delete gltf.textures
const buf=Buffer.from(JSON.stringify(gltf))
assert.ok(buf.length<=len)
bytes.fill(32,20,20+len);buf.copy(bytes,20)
const {scene}=await new GLTFLoader().setMeshoptDecoder(MeshoptDecoder).parseAsync(bytes.buffer.slice(bytes.byteOffset,bytes.byteOffset+bytes.byteLength),'')
scene.updateMatrixWorld(true)
scene.traverse(o=>{if(o.isMesh)o.material.side=DoubleSide})
assert.ok(scene.getObjectByName('KITE_Canopy'))
// Check actual exported vertices in the module frame.
for(const s of ['L','R']){
  for(const [part,limit] of [['Wing',7.55],['Drive',3.84]]){
     const module=scene.getObjectByName('KITE_'+part+'_'+s)
     let span=0
     module.traverse(o=>{
        if(!o.isMesh)return
        const p=o.geometry.attributes.position
        for(let k=0;k<p.count;k++)span=Math.max(span,Math.abs(p.getX(k)))
     })
     assert(span<=limit,module.name+' part outside module bounds: '+span)
  }
}
for(const z of [1.24,2.01,2.7]){
  const hits=new Raycaster(new Vector3(0,4,z),new Vector3(0,-1,0)).intersectObject(scene)
  assert.equal(hits[0].object.parent.name,'KITE_Hatch')
  assert.match(hits[0].object.material.name,/sapphire/)
  const floor=hits.find(h=>h.object.parent.name!=='KITE_Hatch')
  assert.ok(Math.abs(floor.point.y+.41)<.01,'clear cavity at z='+z)
}
console.log('GLB canopy and cabin floor OK')

const solids=obstacles(rocks())
const flight=new FlightDynamics(solids)
for(const fps of [30,60,120]){
  flight.reset()
  const events=[]
  for(let i=0;i<34*fps&&!flight.finish;i++){
    flight.update(1/fps,guidance(flight))
    events.push(...flight.events)
  }
  assert.deepEqual(events,[...course.map(()=>'gate'),'finish'])
  assert.ok(flight.finish>20&&flight.finish<25)
  assert.equal(flight.shield,100)
  assert.ok(Math.hypot(flight.pos.x,flight.pos.y)<30)
  console.log(fps+' fps, 5 gates + station in '+flight.finish.toFixed(2)+' s, shield 100%')
}
const sim=new FlightDynamics()
function run(seconds,keys={}){
  for(let i=0;i<Math.round(seconds*60);i++)sim.update(1/60,keys)
}
run(2,{accel:1})
assert.ok(sim.vel.z<-120)
run(.5,{boost:true})
assert.ok(sim.vel.z<-180&&sim.energy<100)
run(4,{boost:true})
assert.ok(sim.hot&&sim.energy<3)
run(2,{brake:true})
assert.equal(sim.vel.length(),0)
run(1,{accel:-1})
assert.ok(sim.vel.z>10&&!sim.hot)
sim.reset()
run(1,{yaw:1})
assert.ok(sim.pos.x>0&&sim.forward.x>.6)
sim.reset()
run(1,{pitch:1})
assert.ok(sim.forward.y>.6)
sim.reset()
run(1,{roll:1})
assert.ok(sim.up.x>.9)
sim.reset()
run(.75,{lift:1})
assert.ok(sim.pos.y>15)
sim.pos.set(120,0,course[0][2]+1)
run(.2)
assert.equal(sim.checkpoint,0,'passing outside a ring must not advance the course')
console.log('Thrust, boost cutoff, recovery, brakes, reverse, steering and missed gate OK')

const impact=new FlightDynamics([{p:new Vector3(0,0,-23),r:10}])
impact.update(.25,{})
assert.ok(impact.events.includes('impact')&&impact.vel.z>0)
assert.equal(impact.throttle,0)
const damaged=impact.shield
assert.ok(damaged<100&&damaged>0)
impact.update(4,{})
assert.equal(impact.shield,damaged)
impact.update(2,{})
assert.ok(impact.shield>damaged)
impact.reset()
impact.shield=5
impact.update(.25,{})
assert.equal(impact.wrecked,true)
const frozen=impact.pos.clone()
impact.update(1,{accel:1})
assert.deepEqual(impact.pos,frozen)
impact.reset()
assert.equal(impact.wrecked,false)
assert.equal(impact.shield,100)
assert.equal(impact.finish,0)
assert.equal(impact.checkpoint,0)
assert.equal(impact.pos.length(),0)
console.log('Impact, shield regeneration, shutdown and restart OK')
