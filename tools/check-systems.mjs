import assert from 'node:assert/strict'
import {readFileSync} from 'node:fs'
import {Vector3 as V,Vector4,PerspectiveCamera,Group} from 'three'
import {photonTable} from '../src/black-hole.js'
import {horizonAt,blackoutAt,restoreAt} from '../src/nadir.js'
import {systems,home,other,nadir,locate,gateEntry,systemSolids,gateRoute,exitPoint,observationRadius,
        systemScale,solarGap,solarLimit,solarWarning,maxSpeed,cruiseSpeed,flightRadius,spaceFar} from '../src/systems.js'
import {GiantDive} from '../src/giant-dive.js'
import {SolarApproach,CloudPass} from '../src/solar.js'
import {RingFlight} from '../src/rings.js'
import {energyField,clearance,standoff,warningRange} from '../src/barrier.js'
import {Jump,duration,tunnelDuration,lightDuration} from '../src/passage.js'
import {FlightDynamics,obstacles,rocks} from '../src/dynamics.js'
import {moonWorlds} from '../src/moon-sites.js'
import {worlds,solWorlds,solSurfaces,Walker,Passage,contact} from '../src/survey.js'
import {language,locales,setLanguage,tr} from '../src/i18n.js'
import {messages} from '../src/messages.js'

// Every language must cover static controls and the same dynamic flight data.
assert.equal(language,'en')
assert.deepEqual(locales,['en','ja','zh-CN'])
assert.equal(tr('start'),'Start engines')
const slots=text=>(text.match(/\{\d+\}/g)||[]).sort()
for(const [key,translations] of Object.entries(messages)){
  assert.equal(translations.length,locales.length,key)
  assert.doesNotMatch(translations[0],/[\p{Script=Han}\p{Script=Hiragana}\p{Script=Katakana}]/u,key)
  for(const text of translations){
    assert(text.trim(),key)
    assert.deepEqual(slots(text),slots(translations[0]),key)
  }
}
for(const file of ['index.html','main.js','flight-ui.js','flight.js','expedition.js','landing-ui.js','navigation.js','nadir-ui.js']){
  const source=readFileSync(new URL('../src/'+file,import.meta.url),'utf8')
  for(const [,key] of source.matchAll(/(?:data-(?:t|tip|label)="|\b(?:tr|toast)\(')(\w+)/g)){
    assert(Object.hasOwn(messages,key),file+' missing translation for '+key)
  }
}
for(const [i,code] of locales.entries()){
  setLanguage(code,false)
  assert.equal(language,code)
  assert.equal(tr('start'),['Start engines','エンジン始動','启动引擎'][i])
  assert.equal(tr('gate','03'),['Gate 03 / 05','ゲート 03 / 05','航标 03 / 05'][i])
  for(const sys of systems){
    assert(tr(sys.name))
    for(const body of [sys.star,...sys.planets])assert(tr(body.name))
  }
  for(const w of [...worlds,...solWorlds]){
    assert(tr(w.name)&&tr(w.site)&&tr(w.atmos)&&tr(w.sample))
    assert(tr('sampleCount',tr(w.sample),2,4).includes(tr(w.sample)))
  }
}
setLanguage('en',false)
setLanguage('unsupported',false)
assert.equal(language,'en')
console.log('English, Japanese and Simplified Chinese UI verified',Object.keys(messages).length,'messages')

// Skipping either cruise must leave a clean lane through a fully resolved
// ring. A hand-flown ship in the same area should still meet solid debris.
for(const system of [0,2]){
 const craft=new FlightDynamics()
 craft.system=system
 if(system)craft.pos.copy(exitPoint(systems[system]))
 const tour=new RingFlight(craft)
 tour.step(craft,tour.duration)
 let peak=0,hazards=0
 for(let i=0;i<125&&!tour.done;i++){
    tour.step(craft,.25);craft.belt.sample(craft,tour.t)
    const {detail,near,solids}=craft.belt
    assert.equal(detail,1,'Flat ring must stay hidden throughout the flyby')
    assert(!contact(craft.pos,system?solSurfaces:worlds))
    for(const {p,r} of solids)assert(p.distanceTo(craft.pos)>r+6)
    peak=Math.max(peak,near.length)
    hazards=Math.max(hazards,solids.length)
 }
 assert(peak>500&&hazards>0&&tour.done&&craft.vel.length()<.01)
 craft.system=1;craft.belt.sample(craft,tour.t)
 assert(!craft.belt.active&&!craft.belt.solids.length)
 craft.reset()
 assert(!craft.belt.active&&!craft.belt.solids.length&&craft.belt.detail===0)
}
if(process.argv.includes('--rings'))process.exit(0)

const sim=new FlightDynamics(obstacles(rocks()))
// The Solar System has its own arrival geometry and moving, eccentric orbits.
// The original launch-sky and observation-sphere assertions below apply to the original pair.
{
 const sol=systems[2],craft=new FlightDynamics()
 assert.deepEqual(sol.planets.map(b=>b.moons.length),[0,0,1,2,115,293,29,16])
 assert.equal(new Set(sol.moons.map(m=>m.name)).size,456)
 for(const t of [0,100,1350]){
   locate(sol,t)
   for(const body of sol.orbiters)assert(body.centre.toArray().every(Number.isFinite))
 }
 locate(sol,0)
 const jump=gate=>{
   const trip=new Jump(craft,false,gate)
   trip.step(craft,trip.time+.01);trip.step(craft,duration+.01)
   assert(trip.done&&craft.system===gate.peer.system)
   assert(craft.pos.equals(exitPoint(trip.target,gate.peer)))
   assert(!gateEntry(gate.peer,craft.pos,craft.pos))
 }
 jump(home.gates[1])
 craft.solids=systemSolids(sol)
 assert.deepEqual(solWorlds.map(w=>w.name),['Mercury','Venus','Earth','Mars'])
 for(const site of solWorlds){
   assert.equal(contact(site.centre,solWorlds),site)
   const pass=new Passage(site,craft)
   pass.position(1,false,craft)
   assert(Math.abs(craft.pos.distanceTo(site.centre)-pass.edge)<.01)
   const walker=new Walker(site)
   walker.update(.1,0,0,0,false,true)
   assert(walker.air>0)
   pass.release(craft)
   assert(!contact(craft.pos,solWorlds))
 }
 assert.equal(solSurfaces.length,460)
 assert.equal(new Set(solSurfaces.map(w=>w.slot)).size,460)
 assert.equal(moonWorlds.filter(w=>w.chart.source!=='analogue').length,33)
 for(const w of moonWorlds){
   assert(w.gravity>0&&w.chart.file&&w.centre===sol.moons[w.index].centre)
   assert(tr(w.site)&&tr(w.sample)&&tr(w.chart.source))
   assert.equal(contact(w.centre,solSurfaces),w)
   const hop=new Passage(w,craft)
   hop.position(1,false,craft)
   assert(Math.abs(craft.pos.distanceTo(w.centre)-hop.edge)<.05,w.name)
   hop.release(craft)
   assert(!contact(craft.pos,solSurfaces),'Departure overlap at '+w.name)
   assert(craft.pos.distanceTo(w.parent.centre)>w.parent.r*(w.parent.giant?1.09:1))
 }
 for(const w of [moonWorlds[0],moonWorlds[1],moonWorlds.at(-1)]){
   const walker=new Walker(w)
   walker.update(.05,0,0,0,false,true)
   assert(walker.air>0)
   for(let i=0;i<120&&!walker.ground;i++)walker.update(.05,0,0,0,false,false)
   assert(walker.ground)
 }
 console.log('All 456 satellite approaches and releases clear. Low gravity jumps OK')
 for(const giant of sol.planets.slice(4)){
   assert(!contact(giant.centre,solWorlds))
   const flyby=new CloudPass(craft,giant)
   for(let j=0;j<80&&!flyby.done;j++){
     flyby.step(craft,.5)
     assert(craft.pos.distanceTo(giant.centre)>=giant.r*1.09)
     assert(solarGap(craft)>=0)
   }
   assert(flyby.done)
   for(const early of [false,true]){
     const dive=new GiantDive(craft,giant)
     if(early)dive.skip()
     let inside=false
     for(let j=0;j<260&&!dive.done;j++){
       dive.step(craft,.25,{yaw:.4,boost:true})
       assert(craft.pos.toArray().every(Number.isFinite)&&Math.abs(craft.renderQ.length()-1)<1e-5)
       if(dive.cover===1)inside=true
       if(craft.pos.distanceTo(giant.centre)<giant.r*1.03)assert.equal(dive.cover,1)
       if(early&&inside)dive.ascend()
     }
     assert(inside&&dive.done&&craft.vel.length()===0&&dive.cover===0)
     assert(craft.pos.distanceTo(giant.centre)>giant.r*1.09)
   }
   craft.pos.copy(giant.centre).add(new V(0,0,giant.r))
   craft.update(.02,{pitch:0,roll:0,yaw:0,accel:1,lift:0})
   assert(craft.pos.distanceTo(giant.centre)>=giant.r*1.09-.001)
   assert.equal(craft.shield,100)
 }
 jump(sol.gate)
 console.log('Sol: moon catalog, return gate, four landings, four cloud passes, atmospheric dives, climb-outs and pressure floor OK')
}
if(process.argv.includes('--sol'))process.exit(0)
assert.equal(systemScale,10)
assert.equal(maxSpeed,1525)
assert.equal(cruiseSpeed,660)
assert(Math.abs(home.star.centre.length()-10*Math.hypot(5410,2710,17900))<1e-5)
const original=[[-6220,-3010,-8260],[8030,-2830,-10400],[-2405,517,-6380],[20120,5480,-30500]]
for(const [i,body] of home.planets.entries()){
  const parent=body.satellite?original[0]:[5410,2710,-17900]
  const separation=new V(...original[i]).distanceTo(new V(...parent))
  assert(Math.abs(body.orbit.a-separation*systemScale)<1e-5)
  assert(home.star.r>body.r*10)
  assert(body.centre.length()+body.r<flightRadius)
  assert(spaceFar>flightRadius+body.centre.length()+body.r)
}
assert.equal(worlds.length,4)
assert.equal(home.planets[2].orbit.parent,home.planets[0])
// At least a 3.4 degree disc at the new, more distant launch point.
assert(home.planets[2].r/home.planets[2].centre.length()>Math.sin(1.7*Math.PI/180))
for(const [index,sys] of [home,other].entries()){
  const obstacles=systemSolids(sys)
  for(const b of sys.planets){
    assert(b.orbit.parent===sys.star||b.satellite)
    if(!index)assert.equal(worlds[b.type].centre,b.centre)
    assert(obstacles.some(s=>s.p===b.centre))
  }
  // Projected discs at launch and at the scenic overlook must stay separate.
  const eye=index?exitPoint(sys):new V()
  const anchors=[sys.star,...sys.planets,...(index?[]:[sys.gate,{centre:new V(0,0,-2260),r:320}])]
  for(const [i,b] of anchors.entries()){
     const v=b.centre.clone().sub(eye)
     assert(v.z<0)
     for(const c of anchors.slice(i+1)){
        const u=c.centre.clone().sub(eye)
        const free=v.angleTo(u)-Math.asin(b.r/v.length())-Math.asin(c.r/u.length())
        assert(free>.043,'Opening sky overlap: '+b.name+' / '+c.name+' '+free)
     }
  }
  const mouth=sys.gate
  const a=mouth.centre.clone().add(new V(0,0,345))
  const b=mouth.centre.clone().sub(new V(0,0,345))
  assert(gateEntry(mouth,a,b)&&gateEntry(mouth,b,a))
  a.x+=mouth.r;b.x+=mouth.r
  assert(!gateEntry(mouth,a,b))
  // Crossing the visible sphere off-centre must engage without flying to its centre.
  a.x-=mouth.r*.06;b.x-=mouth.r*.06
  assert(gateEntry(mouth,a,b))
  const minClear=observationRadius+6300
  if(index)for(let t=0;t<48000;t+=60){
    locate(sys,t)
    for(const o of [sys.star,...sys.planets])assert(o.centre.length()-o.r>minClear)
  }
  for(let t=0;t<=5400;t+=120){
     locate(sys,t)
     for(const [i,d] of sys.planets.entries()){
        assert(Math.abs(d.centre.distanceTo(d.orbit.parent.centre)-d.orbit.a)<.001)
        for(const other of [sys.star,sys.gate,...sys.planets.slice(i+1)]){
           assert(d.centre.distanceTo(other.centre)>d.r+other.r+80,d.name+' orbit conflict')
        }
     }
     const starts=[new V(),exitPoint(sys)]
     if(!index)starts.push(sys.star.centre.clone().setLength(solarLimit+.8).add(sys.star.centre))
     if(!index)for(const site of worlds){
        sim.reset()
        const pass=new Passage(site,sim)
        pass.release(sim)
        assert(!contact(sim.pos))
        starts.push(sim.pos.clone())
     }
     for(const start of starts){
        if(obstacles.some(o=>o.p.distanceTo(start)<o.r+30))continue
        const curve=gateRoute(sys,start).route
        for(let k=0;k<=120;k++){
           const p=curve.getPoint(k/120)
           assert(p.toArray().every(Number.isFinite))
           for(const o of [sys.star,...sys.planets])assert(p.distanceTo(o.centre)>(o===home.star?solarLimit:o.r+12),'Gate approach intersects '+o.name+' @ '+t)
        }
        if(!index){
           sim.reset();sim.pos.copy(start)
           const guide=new SolarApproach(sim)
           for(let k=0;k<=120;k++){
              guide.step(sim,k?guide.duration/120:0)
              assert(solarGap(sim)>=-1e-6)
              for(const o of sys.planets)assert(sim.pos.distanceTo(o.centre)>o.r+12,'Solar approach intersects '+o.name)
           }
           assert(solarGap(sim)<1&&sim.vel.length()<.001)
        }
        if(!index)for(const site of worlds){
           sim.reset();sim.pos.copy(start)
           const pass=new Passage(site,sim)
           for(let k=0;k<=90;k++){
              pass.position(k/90,false,sim)
              for(const o of [sys.star,...sys.planets]){
                 assert(sim.pos.distanceTo(o.centre)>(o===home.star?solarLimit:o.r+10),'Approach to '+site.name+' intersects '+o.name+' @ '+t)
              }
           }
        }
     }
  }
  locate(sys,0)
}
console.log('Stellar orbits, ice moon, paired mouths and 90 minutes of sampled flight paths OK')
const fieldScene=new Group(),drawBarrier=energyField(fieldScene,{value:0})
const shell=fieldScene.children[0]
assert(shell.material.transparent&&!shell.material.depthWrite)
assert.equal(shell.geometry.parameters.radius,observationRadius+standoff)
const traveller={system:1,pos:new V()}
for(const dir of [new V(0,0,-1),new V(2,1,4).normalize(),new V(0,1,0)]){
 for(const gap of [warningRange+1,warningRange/2,54,0]){
   traveller.pos.copy(dir).multiplyScalar(observationRadius-gap)
   drawBarrier(traveller,true)
   assert(Math.abs(clearance(traveller)-gap)<.00001)
   assert.equal(shell.visible,gap<warningRange)
   if(shell.visible){
     const {nearest,proximity}=shell.material.uniforms
     assert(Math.abs(nearest.value.distanceTo(traveller.pos)-gap-standoff)<.00001)
     assert(proximity.value>0&&proximity.value<=1)
   }
 }
}
drawBarrier(traveller,false);assert(!shell.visible)
traveller.system=0;drawBarrier(traveller,true);assert(!shell.visible)
console.log('Observation membrane, display range and home-system exclusion OK')
const thermal=fieldScene.children[1]
assert.equal(thermal.geometry.parameters.radius,solarLimit-standoff)
for(const fps of [15,30,60,120]){
   sim.reset()
   sim.pos.copy(home.star.centre).add(new V(0,0,solarLimit+solarWarning+100))
   drawBarrier(sim,true);assert(!shell.visible&&!thermal.visible)
   let top=0
   for(let k=0;k<fps*21;k++){
      sim.update(1/fps,{accel:1,boost:true})
      top=Math.max(top,sim.vel.length())
      assert(solarGap(sim)>=-1e-6)
      assert(!sim.events.includes('impact'))
   }
   assert(top>maxSpeed-.1&&top<=maxSpeed+.0001)
   drawBarrier(sim,true);assert(!shell.visible&&thermal.visible)
   assert(Math.abs(thermal.position.clone().add(thermal.material.uniforms.nearest.value).length()-standoff)<.1)
   assert(sim.vel.length()<.1&&sim.shield===100)
   for(let k=0;k<fps;k++)sim.update(1/fps,{lift:1})
   assert(sim.vel.y>40&&solarGap(sim)>=0)
   for(let k=0;k<fps*4;k++)sim.update(1/fps,{accel:-1})
   assert(solarGap(sim)>120)
   drawBarrier(sim,false);assert(!thermal.visible)
   sim.reset();const quick=new SolarApproach(sim)
   quick.step(sim,quick.duration)
   assert(quick.done&&sim.vel.length()===0&&Math.abs(solarGap(sim)-.8)<1e-5)
}
console.log('10x orbits, solar tours, 1525 m/s boost, thermal braking, strafing and reverse OK')
// No impact or bounce, even under sustained boost toward the nearest planet.
for(const fps of [15,30,60,120]){
 const view=new FlightDynamics(systemSolids(other))
 view.system=1;view.pos.copy(exitPoint(other))
 let warnings=0
 for(let i=0;i<fps*32;i++){
    view.update(1/fps,{accel:1,boost:true})
    if(view.events.includes('vista'))warnings++
    assert(view.pos.length()<=observationRadius+.00001)
 }
 assert.equal(warnings,1)
 assert.equal(view.shield,100)
 assert(view.vel.length()<.1&&view.pos.length()>observationRadius-1)
 for(let i=0;i<fps*3;i++)view.update(1/fps,{yaw:-1,accel:1})
 assert(view.pos.length()<observationRadius-40)
}
console.log('Clear angular separation, spherical entry, remote safety buffer and soft speed limit OK')
const cam=new PerspectiveCamera(),frame=new Group()
for(const fps of [15,30,60,120]){
 sim.reset()
 sim.checkpoint=3;sim.elapsed=19
 for(let n=0;n<4;n++){
    const index=sim.system
    cam.aspect=[.85,1.78,.64,1.3][n]
    if(n>1)sim.pos.copy(systems[index].gate.centre)
    const warp=new Jump(sim,n>1)
    let toggles=0,captureFrames=0,lightFrames=0
    const stages=new Set()
    for(let i=0;i<fps*(duration+10)&&!warp.done;i++){
       if(warp.mode==='tunnel')captureFrames++
       if(warp.mode==='lightspeed'){
          lightFrames++
          stages.add(warp.phase)
          assert(warp.swap&&warp.light.speed>=0&&warp.light.speed<=1)
          if(warp.light.fade<1)assert.equal(warp.light.optics,0)
          if(warp.phase==='lightAccel')assert(warp.light.speed>.4&&warp.light.fade===1)
          if(warp.phase==='lightCruise')assert.equal(warp.light.speed,1)
       }
       const prev=sim.system
       warp.step(sim,1/fps);warp.camera(cam,frame,sim)
       toggles+=+(prev!==sim.system)
       assert(cam.position.toArray().every(Number.isFinite)&&cam.projectionMatrix.elements.every(Number.isFinite))
       assert(Math.abs(frame.quaternion.length()-1)<.001)
    }
    assert.equal(tunnelDuration,12.7)
    assert.deepEqual([...stages],['lightAccel','lightCruise','lightBrake'])
    assert(Math.abs(captureFrames/fps-tunnelDuration)<=1.001/fps)
    assert(Math.abs(lightFrames/fps-lightDuration)<=1.001/fps)
    assert(warp.done&&toggles===1&&sim.system===1-index)
    const dest=systems[sim.system]
    assert(!gateEntry(dest.gate,sim.pos,sim.pos))
    sim.solids=sim.system?systemSolids(other):obstacles(rocks())
    sim.update(1/fps,{})
    assert(!sim.wrecked&&!sim.events.includes('impact'))
    assert.equal(sim.checkpoint,3)
    if(sim.system)assert.equal(sim.elapsed,19)
    else assert(!contact(sim.pos))
    sim.elapsed=19
 }
}
for(const at of [2,tunnelDuration+4]){
   sim.reset()
   const crossing=new Jump(sim,true)
   crossing.step(sim,at)
   const progress=crossing.progress
   crossing.step(sim,0)
   assert.equal(crossing.progress,progress)
   crossing.t=duration
   crossing.step(sim,1/30)
   assert(crossing.done&&crossing.swap&&sim.system===1)
}
console.log('Wormhole and light-speed round trips, skip and pause OK')

// The shadow must shrink with distance. Check its apparent radius against
// the critical impact parameter for a stationary observer outside 4.7 Rs.
{
 const rays=photonTable(),params=new Vector4()
 for(const d of [10,42]){
    rays.trace(d,params)
    const radius=Math.asin(1.5*Math.sqrt(3*(1-1/d))/d)
    assert(Math.abs(params.z-radius)<radius*.01)
 }
}
// A safe orbit, an aborted dive and a second crossing with no way back.
{
 const ship=new FlightDynamics(systemSolids(other)),well=ship.well
 ship.pos.copy(exitPoint(other));ship.system=1;ship.checkpoint=2
 const events=[]
 function run(seconds){
    for(let i=0;i<seconds*30;i++){
       ship.update(1/30,{})
       assert(ship.pos.length()<observationRadius)
       events.push(...ship.events)
    }
 }
 well.guide(ship,'approach');run(26)
 assert.equal(well.mode,'orbit')
 assert(well.baseTime>well.shipTime&&ship.shield<100)
 well.guide(ship,'dive');run(horizonAt-1)
 assert(well.range<1.5&&well.range>1&&!well.locked)
 well.guide(ship,'escape');run(7)
 assert(!well.near&&events.filter(e=>e==='escaped').length===1)
 well.guide(ship,'approach');run(6)
 const safe=well.anchor.clone()
 well.guide(ship,'dive');run(8)
 const side=ship.pos.clone().sub(nadir.centre).dot(nadir.normal)
 run(4)
 assert(side*ship.pos.clone().sub(nadir.centre).dot(nadir.normal)<0)
 run(horizonAt-12+1)
 well.guide(ship,'escape')
 assert(well.locked&&events.includes('horizon'))
 run(blackoutAt-horizonAt-3)
 assert(well.locked&&well.fade===0)
 run(restoreAt-blackoutAt+3)
 assert(!well.locked&&ship.pos.distanceTo(safe)<.001&&ship.checkpoint===2&&ship.system===1)
 ship.pos.copy(nadir.centre).add(new V(0,0,nadir.r*5))
 ship.vel.setScalar(0);run(1)
 assert(ship.vel.z<0&&well.range<5)
 console.log('Nadir orbit, gravity, escape, horizon and recovery OK')
}
