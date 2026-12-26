import assert from 'node:assert/strict'
import {readFileSync} from 'node:fs'
import {Vector3 as V,Vector4,PerspectiveCamera,Group} from 'three'
import {photonTable} from '../src/black-hole.js'
import {horizonAt,blackoutAt,restoreAt} from '../src/nadir.js'
import {systems,sol,sirius,nadir,locate,gateEntry,systemSolids,gateRoute,exitPoint,
        solarGap,solarWarning,maxSpeed,cruiseSpeed,exclusionRadius,spaceFar} from '../src/systems.js'
import {climates,confidence} from '../src/climate.js'
import {GiantDive,stormRoutes,stormNames,events} from '../src/giant-dive.js'
import {SolarApproach,CloudPass} from '../src/solar.js'
import {RingFlight,ringRoutes,ringsOf} from '../src/rings.js'
import {energyField,standoff} from '../src/barrier.js'
import {Jump,duration,tunnelDuration,lightDuration} from '../src/passage.js'
import {FlightDynamics,obstacles,rocks} from '../src/dynamics.js'
import {moonWorlds,featuredSites} from '../src/moon-sites.js'
import {worlds,solWorlds,solSurfaces,sitesFor,surfacesFor,Walker,Passage,contact,sampleHeight} from '../src/survey.js'
import {language,locales,setLanguage,tr} from '../src/i18n.js'
import {messages,touchMessages} from '../src/messages.js'

// Cheap height signatures catch a fallback to one terrain or one shared palette.
const sites=moonWorlds.filter(w=>w.feature)
assert.deepEqual(sites.map(w=>w.name),Object.keys(featuredSites))
const profiles=new Set(),palettes=new Set()
for(const w of moonWorlds){
  const samples=[[32,14],[-27,19],[10,18],[-28,-16],[-3,-29],[55,-3]].map(([x,z])=>sampleHeight(w,x,z))
  assert(samples.every(Number.isFinite)&&tr(w.site)&&tr(w.sample),w.name)
  assert(sampleHeight(w,0,0)===0,w.name)
  profiles.add(samples.map(y=>y.toFixed(2)).join())
  palettes.add(w.soil.join())
}
assert.equal(profiles.size,moonWorlds.length)
assert.equal(palettes.size,moonWorlds.length)
if(process.argv.includes('--moon-sites')){
  const {landscape}=await import('../src/landscape.js')
  const {approachRoute}=await import('../src/return-path.js')
  const {moonRoutes}=await import('../src/wonders.js')
  assert.deepEqual(moonRoutes.map(([,name,site])=>[name,site]),sites.map(w=>[w.name,w.site]))
  for(const w of [...sites,moonWorlds.find(w=>w.chart.source==='analogue'),moonWorlds.at(-1)]){
    const level=landscape(w),pilot=new Walker(w,level.solids)
    for(let i=0;i<180&&pilot.toBeacon>2.7;i++)pilot.update(.05,0,1,w.yaw,true,false)
    assert(pilot.toBeacon<3.65&&approachRoute(pilot.pos,pilot.solids),w.name)
    level.dispose()
  }
  console.log(profiles.size+' distinct moon profiles. Five direct routes and seven sample walks OK')
  process.exit(0)
}

// Every language must cover static controls and the same dynamic flight data.
assert.equal(language,'en')
assert.deepEqual(locales,['en','ja','zh-CN','zh-TW','es','fr','de','pt-BR','ko','ru'])
assert.equal(tr('start'),'Start engines')
const slots=text=>(text.match(/\{\d+\}/g)||[]).sort()
for(const [key,translations] of [...Object.entries(messages),...Object.entries(touchMessages)]){
  assert.equal(translations.length,locales.length,key)
  assert.doesNotMatch(translations[0],/[\p{Script=Han}\p{Script=Hiragana}\p{Script=Katakana}]/u,key)
  for(const text of translations){
    assert(text.trim(),key)
    assert.deepEqual(slots(text),slots(translations[0]),key)
  }
}
for(const file of ['index.html','main.js','flight-ui.js','flight.js','expedition.js','landing-ui.js','navigation.js','nadir-ui.js','earth-travel.js','climate.js']){
  const source=readFileSync(new URL('../src/'+file,import.meta.url),'utf8')
  for(const [,key] of source.matchAll(/(?:data-(?:t|tip|label)="|\b(?:tr|toast)\(')(\w+)['"](?!\s*\+)/g)){
    assert(Object.hasOwn(messages,key),file+' missing translation for '+key)
  }
}
const {destinations}=await import('../src/earth-catalog.js')
for(const site of destinations)if(site.category==='heritage')assert(tr('room_'+site.id))
for(const [i,code] of locales.entries()){
  setLanguage(code,false)
  assert.equal(language,code)
  assert.equal(tr('start'),['Start engines','エンジン始動','启动引擎','啟動引擎','Iniciar motores','Démarrer les moteurs','Triebwerke starten','Ligar motores','엔진 시동','Запуск двигателей'][i])
  assert.equal(tr('gate','03'),messages.gate[i].replace('{0}','03'))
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
console.log('Interface checks passed',locales.length,'languages',Object.keys(messages).length,'messages')
if(process.argv.includes('--languages'))process.exit(0)

// Narrow smoke check for route choice, visibility and local/remote labels.
for(const w of [...solSurfaces,...worlds]){
   const actions=climates(w)
   assert(actions?.length,w.name)
   for(const action of actions){
      assert(tr(action)&&tr(confidence(w,action)),w.name)
      if(w.airless)assert(!['wxRain','wxSand','wxSnow','wxBreeze'].includes(action))
      if(['wxDryIce','wxAcid','wxThaw','wxSodium'].includes(action))assert.equal(confidence(w,action),'wxRemote')
   }
}
assert(climates(solWorlds[3]).includes('wxDryIce'))
assert.equal(confidence(moonWorlds.find(w=>w.name==='Europa'),'wxPossible'),'modelHypothesis')
for(const sys of systems){
   const craft=new FlightDynamics(systemSolids(sys))
   craft.system=sys.id
   if(sys===sirius)craft.pos.copy(exitPoint(sys))
   for(const body of sys.planets.filter(b=>b.giant)){
      const dive=new GiantDive(craft,body)
      dive.skip()
      let rim=0,centre=0,seenProbe=false
      for(let i=0;i<448&&!dive.done;i++){
         dive.step(craft,.25,{})
         if(!dive.age)continue
         assert(tr(dive.stage)&&[...dive.eye,...dive.course,dive.jet,dive.pressure].every(Number.isFinite))
         if(dive.probe){
            seenProbe=true
            assert(tr(dive.probeInfo)&&tr(dive.legend)&&!dive.flash)
            assert.equal(dive.action,stormNames[body.storm])
         }else if(dive.special){
            assert.equal(dive.title,events[body.storm])
            if(body.storm<4&&dive.age>=32&&!dive.changing)dive.toggleWeather()
         }else{
            assert.equal(dive.action,events[body.storm])
            if(dive.age===16)rim=dive.jet
            if(dive.age===30)centre=dive.jet
            if(dive.age===32)dive.toggleWeather()
         }
      }
      if(body.storm===0)assert(rim>centre*3)
      assert((body.storm<4?seenProbe:dive.special)&&dive.done&&!dive.cover&&!dive.sweep)
   }
}
if(process.argv.includes('--weather')){
   console.log('Checked all giant routes, ascent and event labels on',solSurfaces.length+worlds.length,'surface sites')
   process.exit(0)
}

const brief=process.argv.includes('--merge')
const rates=brief?[30]:[15,30,60,120]
assert.deepEqual(systems.map(s=>s.name),['Sol','SiriusSystem'])
assert.equal(sol.star.r,31520*4)
assert.equal(sirius.star.r,6*sol.star.r)
assert.equal(sirius.blackHole,nadir)
assert.equal(sirius.planets.length,8)
assert.equal(worlds.length,6)
assert.equal(stormRoutes.length,6)
assert.deepEqual(systems.flatMap(s=>s.planets.filter(b=>b.giant).map(b=>b.storm)),[0,1,2,3,4,5])
for(const key of stormNames)assert(Object.hasOwn(messages,key))

// A hand-flown ship in the same area should still meet solid debris.
assert.equal(ringRoutes.length,6)
for(const layout of ringRoutes){
 const system=systems.findIndex(s=>s.star===layout.body.star)
 const craft=new FlightDynamics()
 craft.system=system
 if(system)craft.pos.copy(exitPoint(systems[system]))
 const tour=new RingFlight(craft,layout)
 tour.step(craft,tour.duration)
 let peak=0,hazards=0
 for(let i=0;i<125&&!tour.done;i++){
    tour.step(craft,.25);craft.belt.sample(craft,tour.t)
    const {detail,near,solids}=craft.belt
    assert.equal(detail,1,'Flat ring must stay hidden throughout the flyby')
    assert(!contact(craft.pos,surfacesFor(system)))
    for(const {p,r} of solids)assert(p.distanceTo(craft.pos)>r+6)
    peak=Math.max(peak,near.length)
    hazards=Math.max(hazards,solids.length)
 }
 assert(peak>500&&hazards>0&&tour.done&&craft.vel.length()<.01)
 craft.system=1-system;craft.belt.sample(craft,tour.t)
 assert(!craft.belt.active&&!craft.belt.solids.length)
 craft.reset()
 assert(!craft.belt.active&&!craft.belt.solids.length&&craft.belt.detail===0)
}
console.log('Six guided ring passes, debris and collision lanes OK')
if(process.argv.includes('--rings'))process.exit(0)

const sim=new FlightDynamics(obstacles(rocks()))
// The training course and the Solar System now share one launch point.
{
 const craft=new FlightDynamics()
 assert.equal(craft.system,sol.id)
 assert.deepEqual(sol.planets.map(b=>b.moons.length),[0,0,1,2,115,293,29,16])
 assert.equal(new Set(sol.moons.map(m=>m.name)).size,456)
 for(const t of [0,100,1350]){
   locate(sol,t)
   for(const body of sol.orbiters)assert(body.centre.toArray().every(Number.isFinite))
 }
 locate(sol,0)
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
 for(const w of brief?[moonWorlds[0],moonWorlds.at(-1)]:moonWorlds){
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
 if(!brief)console.log('All 456 satellite approaches and releases clear. Low gravity jumps OK')
}
for(const sys of systems){
 const craft=new FlightDynamics(systemSolids(sys))
 craft.system=sys.id
 if(sys===sirius)craft.pos.copy(exitPoint(sys))
 for(const giant of sys.planets.filter(b=>b.giant)){
   assert(!contact(giant.centre,surfacesFor(sys.id)))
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
 console.log(sys.name, 'cloud passes, storm profiles, climb-outs and pressure floor OK')
}
if(process.argv.includes('--sol'))process.exit(0)
assert.equal(maxSpeed,1525)
assert.equal(cruiseSpeed,660)
for(const [index,sys] of systems.entries()){
  const obstacles=systemSolids(sys),sites=sitesFor(index)
  assert.equal(sys.gates.length,1)
  assert.equal(sys.gate.peer,systems[1-index].gate)
  assert(sys.bound*2<spaceFar)
  for(const b of sys.planets){
    assert(b.orbit.parent===sys.star||b.satellite)
    if(!b.giant)assert.equal(sites[b.index].centre,b.centre)
    assert(obstacles.some(s=>s.p===b.centre))
  }
  const eye=index?exitPoint(sys):new V()
  const anchors=index?[sys.star,sys.planets[0],sys.planets[2],sys.planets[6],nadir]:[sys.star,sys.planets[2],sys.planets[5],sys.gate]
  const radius=b=>b.r*(ringsOf(b)?.outer||(b===nadir?5.75:1))
  for(const [i,b] of anchors.entries()){
     const v=b.centre.clone().sub(eye)
     assert(v.z<0)
     for(const c of anchors.slice(i+1)){
        const u=c.centre.clone().sub(eye)
        const free=v.angleTo(u)-Math.asin(radius(b)/v.length())-Math.asin(radius(c)/u.length())
        assert(free>.02,'Opening sky overlap: '+b.name+' / '+c.name+' '+free)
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
  for(let t=0;t<=(brief?0:5400);t+=120){
     locate(sys,t)
     for(const [i,d] of sys.planets.entries()){
        const {parent,a,e=0}=d.orbit
        assert(Math.abs(d.centre.distanceTo(parent.centre)-a)<=e*a+.001)
        for(const other of [sys.star,sys.gate,...sys.planets.slice(i+1)]){
           assert(d.centre.distanceTo(other.centre)>d.r+exclusionRadius(other)+80,d.name+' orbit conflict')
        }
     }
     const starts=[eye,exitPoint(sys)]
     starts.push(sys.star.centre.clone().negate().setLength(sys.star.limit+.8).add(sys.star.centre))
     for(const site of sites){
        sim.reset();sim.system=index
        const pass=new Passage(site,sim)
        pass.release(sim)
        assert(!contact(sim.pos,surfacesFor(index)))
        starts.push(sim.pos.clone())
     }
     for(const start of brief?[eye]:starts){
        if(obstacles.some(o=>o.p.distanceTo(start)<o.r+30))continue
        const curve=gateRoute(sys,start).route
        for(let k=0;k<=120;k++){
           const p=curve.getPoint(k/120)
           assert(p.toArray().every(Number.isFinite))
           for(const o of [sys.star,...sys.planets])assert(p.distanceTo(o.centre)>exclusionRadius(o),'Gate approach intersects '+o.name+' @ '+t)
        }
        {
           sim.reset();sim.system=index;sim.pos.copy(start)
           const guide=new SolarApproach(sim)
           for(let k=0;k<=120;k++){
              guide.step(sim,k?guide.duration/120:0)
              assert(solarGap(sim)>=-1e-6)
              for(const o of sys.planets)assert(sim.pos.distanceTo(o.centre)>o.r+12,'Solar approach intersects '+o.name)
           }
           assert(solarGap(sim)<1&&sim.vel.length()<.001)
        }
        for(const site of sites){
           sim.reset();sim.system=index;sim.pos.copy(start)
           const pass=new Passage(site,sim)
           for(let k=0;k<=90;k++){
              pass.position(k/90,false,sim)
              for(const o of [sys.star,...sys.planets]){
                 assert(sim.pos.distanceTo(o.centre)>exclusionRadius(o),'Approach to '+site.name+' intersects '+o.name+' @ '+t)
              }
           }
        }
     }
  }
  locate(sys,0)
}
console.log('Launch skies, two-way gates, orbits and all primary surface transfers OK')
const fieldScene=new Group(),drawBarrier=energyField(fieldScene,{value:0})
const [thermal]=fieldScene.children
for(const sys of systems)for(const fps of rates){
   sim.reset();sim.system=sys.id;sim.solids=systemSolids(sys)
   sim.pos.copy(sys.star.centre).add(new V(0,0,sys.star.limit+solarWarning+92000))
   drawBarrier(sim,true);assert(!thermal.visible)
   let top=0
   for(let k=0;k<fps*21;k++){
      sim.update(1/fps,{accel:1,boost:true})
      top=Math.max(top,sim.vel.length())
      assert(solarGap(sim)>=-1e-6)
      assert(!sim.events.includes('impact'))
   }
   assert(top>maxSpeed-.1&&top<=maxSpeed+.0001)
   drawBarrier(sim,true);assert(thermal.visible)
   assert.equal(thermal.material.uniforms.radius.value,sys.star.limit-standoff)
   assert.equal(thermal.material.uniforms.blue.value,sys.star.cool)
   assert(Math.abs(thermal.position.length()-standoff)<.1)
   assert(sim.vel.length()<.1&&sim.shield===100)
   for(let k=0;k<fps;k++)sim.update(1/fps,{lift:1})
   assert(sim.vel.y>40&&solarGap(sim)>=0)
   for(let k=0;k<fps*4;k++)sim.update(1/fps,{accel:-1})
   assert(solarGap(sim)>120)
   drawBarrier(sim,false);assert(!thermal.visible)
   sim.reset();sim.system=sys.id;const quick=new SolarApproach(sim)
   quick.step(sim,quick.duration)
   assert(quick.done&&sim.vel.length()===0&&Math.abs(solarGap(sim)-.8)<1e-5)
}
console.log('Sun and Sirius thermal shields, boost, lateral flight and reverse OK')
for(const sys of systems){
   sim.reset();sim.solids=systemSolids(sys);sim.system=sys.id
   sim.pos.copy(sys.star.centre).add(new V(0,0,sys.star.limit+85000))
   sim.update(.05,{accel:1,boost:true})
   for(let i=0;i<35;i++)sim.update(.05,{accel:1,boost:true})
   assert(sim.transfer>1&&solarGap(sim)>0)
}
const cam=new PerspectiveCamera(),frame=new Group()
for(const fps of rates){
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
    sim.solids=sim.system?systemSolids(sirius):obstacles(rocks())
    sim.update(1/fps,{})
    assert(!sim.wrecked&&!sim.events.includes('impact'))
    assert.equal(sim.checkpoint,3)
    if(sim.system)assert.equal(sim.elapsed,19)
    else assert(!contact(sim.pos,solSurfaces))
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
 const ship=new FlightDynamics(systemSolids(sirius)),well=ship.well
 ship.pos.copy(exitPoint(sirius));ship.system=1;ship.checkpoint=2
 const events=[]
 function run(seconds){
    for(let i=0;i<seconds*30;i++){
       ship.update(1/30,{})
       assert(solarGap(ship)>0)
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
