import assert from 'node:assert/strict'
import {readFileSync} from 'node:fs'
import {AnimationMixer,Vector3} from 'three'
import {GLTFLoader} from 'three/addons/loaders/GLTFLoader.js'
import {MeshoptDecoder} from 'meshoptimizer'
import {playAction,startAtZero} from '../src/animation.js'

// Use the real pilot skeleton and animation accessors, without GPU or DOM textures.
const glb=readFileSync(new URL('../public/models/pip.glb',import.meta.url))
const length=glb.readUInt32LE(12)
const gltf=JSON.parse(glb.subarray(20,20+length))
assert.equal(gltf.skins[0].joints.length,37)
for(const n of ['Commander_Albedo','EVA_Skin','EVA_Normal','EVA_ORM','Ripstop_BaseColor','Ripstop_Normal','Ripstop_Roughness','Pressure_Color','Pressure_Normal','Pressure_Rough']){
  assert.ok(gltf.images.some(im=>im.name===n),n)
}
const imageName=slot=>gltf.images[gltf.textures[slot.index].source].name
const textiles=gltf.materials.filter(m=>m.name.startsWith('Pressure /'))
assert.equal(textiles.length,4)
for(const m of textiles){
  assert.equal(imageName(m.normalTexture),'Pressure_Normal')
  assert.equal(imageName(m.pbrMetallicRoughness.baseColorTexture),'Pressure_Color')
  assert.equal(imageName(m.pbrMetallicRoughness.metallicRoughnessTexture),'Pressure_Rough')
  assert(m.normalTexture.scale>.7)
}
for(const mesh of gltf.meshes)for(const prim of mesh.primitives){
  if(textiles.includes(gltf.materials[prim.material]))assert(Number.isInteger(prim.attributes.TEXCOORD_0))
  delete prim.material
}
delete gltf.materials
delete gltf.images
delete gltf.textures
const loader=new GLTFLoader().setMeshoptDecoder(MeshoptDecoder)
const bin=glb.subarray(28+length)
const json=Buffer.from(JSON.stringify(gltf))
const padding=(4-json.length%4)%4
const header=Buffer.from(glb.subarray(0,20))
header.writeUInt32LE(28+json.length+padding+bin.length,8)
header.writeUInt32LE(json.length+padding,12)
const stripped=Buffer.concat([header,json,Buffer.alloc(padding,32),glb.subarray(20+length,28+length),bin])
const {scene,animations}=await loader.parseAsync(stripped.buffer.slice(stripped.byteOffset,stripped.byteOffset+stripped.byteLength),'')
const expected={Idle:72,Walk:26,Run:16,Wave:60,Salute:60,Flight_check:336}
const mixer=new AnimationMixer(scene)
const hand=scene.getObjectByName('HandR')
assert.ok(hand)
for(const side of ['L','R']){
  const track=animations.find(a=>a.name==='Idle').tracks.find(t=>t.name==='Eye'+side+'.scale')
  assert.ok(track&&track.values[2]<.01&&track.values.some((v,i)=>i%3===2&&v>.95))
 }
assert.equal(animations.length,6)
for(const clip of animations){
  const frames=expected[clip.name]
  startAtZero(clip)
  assert.ok(Math.abs(clip.duration-frames/24)<.0001,clip.name+' duration')
  for(const track of clip.tracks)assert.ok(track.times[0]>=0,clip.name+' '+track.name)
  mixer.stopAllAction()
  mixer.clipAction(clip).reset().play()
  const points=[]
  for(let k=0;k<frames;k++){
    mixer.setTime(k/24)
    points.push(hand.getWorldPosition(new Vector3()))
  }
  const heights=points.map(p=>p.y)
  const lift=Math.max(...heights)-heights[0]
  console.log(clip.name,frames,'frames, hand lift',lift.toFixed(2))
  if(clip.name==='Wave'||clip.name==='Salute'){
    assert.ok(lift>2,'hand should rise above shoulder')
    assert.ok(points[frames/2].y>4.3,'gesture midway')
    assert.ok(points[0].distanceTo(points.at(-1))<.1,'smooth loop')
    if(clip.name==='Wave')assert.ok(points[17].distanceTo(points[23])>.12,'wave motion')
  }
}

// Keep the same support foot when Shift changes the stride length.
mixer.stopAllAction()
const walk=mixer.clipAction(animations.find(c=>c.name==='Walk'))
const run=mixer.clipAction(animations.find(c=>c.name==='Run'))
playAction(null,walk,0)
mixer.update(walk.getClip().duration*.63)
playAction(walk,run,.14)
assert.ok(Math.abs(run.time/run.getClip().duration-.63)<1e-5,'running phase matches walk')
