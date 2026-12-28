import * as T from 'three'
import {quality} from './quality.js'
import {prepareOrbit} from './resources.js'
import {wonders,moonRoutes} from './wonders.js'
import {bindUI,handheld,tr} from './i18n.js'
import {arrangeDeck,steerTouch} from './touch.js'
import {chapterIndex} from './chapters.js'
import {civilization} from './civilization.js'
import {FlightDynamics,rocks,obstacles,course,guidance,station} from './dynamics.js'
import {expedition} from './expedition.js'
import {systems,locate,systemSolids,gateEntry,exitPoint,spaceFar,nadir} from './systems.js'
import {GiantDive,stormRoutes} from './giant-dive.js'
import {SolarApproach,CloudPass} from './solar.js'
import {RingFlight,nearestRing,ringRoutes} from './rings.js'
import {Jump,lens,duration,pulseAt,lightAt,brakeAt,lightDuration} from './passage.js'
import {moonDirectory} from './moon-directory.js'
import {navigation} from './navigation.js'
import {sector} from './sector.js'
import {cabin,smooth} from './cockpit.js'
import {EngineAudio} from './engine-audio.js'
import {instruments} from './flight-ui.js'
const {clamp,lerp,damp}=T.MathUtils, V=T.Vector3, Q=T.Quaternion
const $=id=>document.getElementById(id),PI=Math.PI
const keysUsed=['KeyW','KeyS','KeyA','KeyD','ArrowUp','ArrowDown','ArrowLeft','ArrowRight','KeyQ','KeyE','KeyX','Space','KeyZ','ControlLeft','ControlRight','ShiftLeft','ShiftRight','AltLeft','AltRight']
const moonLegs=new Map(moonRoutes.map(([id,name])=>[id,systems[0].moons.find(m=>m.name===name)]))
const landings={landing:1,aurora:3,earth:3,ember:5,azure:6}
const isLanding=id=>moonLegs.has(id)||Object.hasOwn(landings,id)
const tourId=sim=>sim.system?'tour':'sol-tour'
const distLabel=d=>d>1000?(d/1000).toFixed(2)+' km':Math.round(d)+' m'
export function flight({renderer,showcase,ship,pilot,hull,person,mixer,clips,exhaust,exit,infallSound,surface,deck,launch}){
 const ui=instruments(),audio=new EngineAudio(infallSound),cockpit=cabin(ship,pilot)
 const canvas=renderer.domElement,cam=new T.PerspectiveCamera(56,1,.3,spaceFar)
 const world=new T.Scene(),frame=new T.Group(),model=new T.Group(),orbit=new Q()
 const asteroids=rocks(),sim=new FlightDynamics(obstacles(asteroids))
 const well=sim.well
 world.environment=showcase.environment;world.environmentIntensity=.48
 model.rotation.y=PI;frame.add(model);world.add(frame)
 world.add(new T.HemisphereLight(0xc6e2ff,0x435977,.62))
 const warpBlue=new T.Color(0x6dc6ff),hotLight=new T.Color(0xff501c)
 const key=new T.DirectionalLight(0xffebcf,2.8)
 key.position.set(12,22,-14);key.castShadow=true;key.shadow.mapSize.setScalar(quality.shadow)
 Object.assign(key.shadow.camera,{left:-10,right:10,top:10,bottom:-10,near:4,far:64})
 key.shadow.camera.updateProjectionMatrix();key.shadow.normalBias=.009;key.shadow.bias=-.00021
 const rim=new T.DirectionalLight(0x68bafe,2.34);rim.position.set(-9,5,4)
 const fill=new T.DirectionalLight(0xffccb0,.83);fill.position.set(7,5,12)
 const pulse=new T.PointLight(0x44cfff,0,3);pulse.position.set(0,1.7,-2.06);frame.add(pulse)
 const instrumentLight=new T.PointLight(0xffecd4,0,1.47)
 instrumentLight.position.set(-.32,1.26,-1.66);frame.add(instrumentLight)
 world.add(key,rim,fill)
 let background,opening=false
 const keys=new Set(),touchKeys=new Map(),taps=new Set()
 let pinch=null
 let assisted=false,state='',paused=false,first=false,t=0,clock=0,drag=null,lookX=0,lookY=0,zoom=0,boosting=false
 const on=(...names)=>names.some(k=>{
    if(keys.has(k)||taps.has(k))return true
    for(const held of touchKeys.values())if(held===k)return true
    return false
 })
 function releasePointers(){touchKeys.clear();taps.clear();drag=pinch=null;survey.releaseTouch()}
 function clear(){keys.clear();releasePointers()}
 window.addEventListener('resize',releasePointers)
 function sound(){
    ui.sound(audio.enabled)
    if(!state||paused||!audio.enabled)audio.diveAt(-1)
    audio.level(!!state&&!paused,Math.abs(sim.throttle),sim.boost,first)
 }
 const show=wonders({
    play:id=>state?visit(id):launch(id),pause,
    take:()=>{
       if(well.locked)return
       well.cancel();excursion=null;assisted=false;clear()
       sim.throttle=sim.boost=0;ui.toast('manualOn',1.4)
    }
 })
 const survey=expedition({openEras:()=>voyage.start('eras','present'),hideGuide:show.hide,completeTour:()=>show.finish(tourId(sim)),renderer,space:world,frame,ship,cam,pilot,mixer,clips,cockpit,sim,audio,ui,clear,on,
    blocked:()=>paused||state!=='flight'||sim.wrecked||well.locked||!!trip||!!dive,
    prepare:()=>{
       leaveWell();excursion=null;assisted=first=boosting=false;zoom=lookX=lookY=0;clear()
       cockpit.glass.visible=true;ui.show(state)
    },
    release:()=>{orbit.copy(sim.renderQ);frame.quaternion.copy(sim.renderQ);ui.show(state)}
 })
 const priorCamera=new T.PerspectiveCamera()
 const voyage=civilization({renderer,deck,environment:showcase.environment,ship,pilot,glass:cockpit.glass,audio,toggleSound,
    resume(){clear();sound()},travel(id){visit(id);if(id!=='blackhole')show.hide()},
    renderSpace({sim:guest,jump,shutter},layer,camera,dt){
       // Borrow the existing lens and its large render targets for this
       // frame only. Never replace the active flight or its landing camera.
       priorCamera.copy(cam,false)
       try{
          cam.copy(camera,false)
          background(guest,dt,false,jump,0,null,layer,shutter)
       }finally{cam.copy(priorCamera,false)}
    }})
 function chapterHint(){
    if(paused||nav.open||trip||dive||survey.choosing||sim.wrecked||state!=='flight')return ''
    if(survey.active)return survey.receiver
    if(!sim.system&&sim.pos.distanceTo(systems[0].star.centre)<systems[0].star.r*3.12)return 'cvDyson'
    return !sim.system&&Math.hypot(sim.pos.x-station[0],sim.pos.y-station[1],sim.pos.z-station[2])<540?'cvHome':''
 }
 const solids=[sim.solids,systemSolids(systems[1])]
 let trip=null,excursion=null,dive=null,restoreView=false
 const prior=new V()
 function landMoon(body){
    if(sim.system!==0||trip||dive||paused||survey.active||sim.wrecked||state!=='flight')return
    show.hide();nav.map(false);survey.moon(body)
 }
 const openMoons=moonDirectory(survey.records,landMoon)
 $('land-moons').onclick=openMoons
 function visitBody(i){
    if(trip||dive||paused||well.locked||survey.active||state!=='flight')return
    if(systems[sim.system].planets[i]?.giant)return flyby(i)
    show.hide();nav.map(false);survey.key('Digit'+(i+1))
 }
 function leaveWell(){
    sim.transfer=1
    if(well.range!==Infinity||well.mode)well.reset()
 }
 const nav=navigation(sim,cam,{openMoons,landMoon,jump:()=>bridge(),flyby,beginDive,sun:seekSun,belt:seekRing,nadir:seekNadir,
    land:visitBody,chart:chartSystem,skip:()=>trip?.mode==='approach'?stopApproach():skipJump()})
 arrangeDeck()
 bindUI($('flight'))
 function chartSystem(){
    if(dive||paused||trip||well.locked||state!=='flight'||survey.active||survey.choosing)return
    clear();nav.map(!nav.open);audio.cue('click')
    document.activeElement?.blur()
 }
 function resetSpace(){
    show.hide()
    trip=excursion=dive=null;restoreView=false
    $('flight').classList.remove('diving','storm-ready')
    $('f-dive').hidden=$('f-climb').hidden=$('f-weather').hidden=true
    for(const body of systems[0].planets)body.phaseOffset=0
    well.reset()
    nav.reset()
    for(const sys of systems)locate(sys,0)
    sim.solids=solids[0];sim.system=0
 }
 function nearbyGiant(){
    if(well.watching||trip||dive||survey.active||sim.wrecked)return
    return excursion?.body||systems[sim.system].planets.find(p=>p.giant&&sim.pos.distanceTo(p.centre)<3.3*p.r)
 }
 function beginDive(i,special=false){
    const body=systems[sim.system].planets[i]
    if(!body?.giant||dive||well.locked||paused||trip||state!=='flight'||survey.active||survey.choosing||sim.wrecked)return
    show.hide();nav.map(false);clear();document.activeElement?.blur()
    leaveWell();assisted=false;excursion=null;lookX=lookY=zoom=0
    dive=new GiantDive(sim,body,special)
    $('f-weather').hidden=false
    weatherLabel()
    nav.read(null);$('flight').classList.add('diving')
    $('f-dive').hidden=true;$('f-climb').hidden=false
    audio.cue('align');ui.toast(dive.probe?dive.legend:dive.special&&body.storm===0?'slushFall':dive.kind>=4?'fictionModel':'stormIntro',3.6)
 }
 function weatherLabel(){
    const b=$('f-weather'),title=tr(dive.action)
    if(b.querySelector('span').textContent!==title){
       b.querySelector('span').textContent=title
       b.title=tr('eventsMenu')+' · '+title
    }
    b.disabled=!!dive.leave||dive.changing
 }
 function switchWeather(){
    if(!dive||paused||dive.leave||dive.changing)return
    const notice=dive.next===2?(dive.kind%2?'modelHypothesis':'irModel'):
       dive.kind===0&&dive.next===1?'slushFall':'weatherChange'
    dive.toggleWeather();clear();audio.cue('align')
    ui.toast(notice,2.4)
 }
 function stormFlight(dt,data){
    const snap=dive.snap
    dive.step(sim,dt,data)
    if(snap)orbit.copy(sim.renderQ)
    if(dive.thunder)audio.cue('thunder')
    if(!dive.done)return
    const notice=dive.age?'stormFree':'manualOn'
    if(dive.abort)show.hide()
    else show.finish(stormRoutes[dive.kind])
    dive=null;clear();orbit.copy(sim.renderQ);lookX=lookY=zoom=0
    $('flight').classList.remove('diving');$('f-climb').hidden=$('f-weather').hidden=true
    audio.cue('arrival');ui.toast(notice,2.5)
 }
 function flyby(i){
    if(dive||well.locked||!systems[sim.system].planets[i]?.giant||paused||trip||state!=='flight'||survey.active||survey.choosing||sim.wrecked)return
    const body=systems[sim.system].planets[i]
    show.hide();nav.map(false);clear();document.activeElement?.blur()
    if(excursion?.body===body){excursion=null;sim.throttle=0;ui.toast('manualOn',1.4);return}
    leaveWell();assisted=false;lookX=lookY=zoom=0
    excursion=new CloudPass(sim,body)
    audio.cue('align');ui.toast('cloudTour',4,()=>tr(body.name))
 }
 function seekSun(){startGuide(null)}
 function seekRing(layout=excursion?.layout||nearestRing(sim)){startGuide(layout)}
 function startGuide(ring){
    if(dive||paused||trip||state!=='flight'||well.locked||survey.active||survey.choosing||sim.wrecked)return
    if(ring&&ring.body.star!==systems[sim.system].star)return
    show.hide();nav.map(false);clear();document.activeElement?.blur()
    if(ring?excursion?.layout===ring:excursion instanceof SolarApproach){
       excursion=null;sim.throttle=0;ui.toast('manualOn',1.4);return
    }
    leaveWell();assisted=false;lookX=lookY=0;zoom=0
    excursion=ring?new RingFlight(sim,ring):new SolarApproach(sim)
    audio.cue('align')
    if(ring){
       const target=excursion.planet.name
       ui.toast('ringToast',4,()=>tr(target))
    }else ui.toast('solarToast',2.8)
 }
 function seekNadir(action='approach'){
    if(sim.system!==1||trip||dive||survey.active||survey.choosing||well.locked||paused||state!=='flight'||sim.wrecked)return
    if(action!=='approach'&&(!well.near||well.mode===action))return
    if(action!=='dive')show.hide()
    nav.map(false);clear();document.activeElement?.blur()
    if(action==='approach'&&well.mode){
       well.cancel();sim.throttle=sim.boost=0;ui.toast('manualOn',1.4);return
    }
    lookX=lookY=zoom=0
    excursion=null;sim.transfer=1;well.guide(sim,action)
    audio.prepareDive()
    audio.cue('align')
    ui.toast(action==='approach'?'bhGuide':action==='dive'?'bhPlunge':'bhBurn',2.6)
 }
 function bridge(manual=false,gate=systems[sim.system].gate){
    if(dive||gate.system!==sim.system)return
    if(paused||well.locked||state!=='flight'||survey.active||survey.choosing||sim.wrecked)return
    if(trip){
       if(trip.mode==='approach')stopApproach()
       return
    }
    show.hide();nav.map(false)
    leaveWell()
    excursion=null;assisted=false;restoreView=first;first=false;lookX=lookY=0;clear()
    trip=new Jump(sim,manual,gate);ui.show(state)
    if(trip.target===systems[1])audio.prepareDive()
    cockpit.glass.visible=true
    audio.cue(trip.mode==='tunnel'?'transit':'align')
    document.activeElement?.blur()
 }
 function skipJump(){if(trip?.inTransit)trip.t=duration}
 function skipApproach(){
    if(dive){dive.skip();return}
    if(well.mode==='approach')well.t=well.duration
    else if(excursion&&excursion.t<excursion.duration){
       excursion.t=excursion.duration;excursion.snap=true
    }
 }
 function stopApproach(){
    if(!trip||trip.mode!=='approach')return
    show.hide();trip.stop(sim);trip=null;first=restoreView;orbit.copy(sim.renderQ)
    clear();ui.show(state);nav.read(null);ui.toast('jumpOff',1.6)
 }
 function warp(dt){
    const before=trip.mode,phase=trip.u,previousLight=trip.light?.t??-Infinity
    trip.step(sim,dt)
    if(before==='approach'&&trip.inTransit)audio.cue('transit')
    if(trip.light&&!trip.done){
       if(previousLight<lightAt&&trip.light.t>=lightAt)audio.cue('fold')
       if(previousLight<brakeAt&&trip.light.t>=brakeAt)audio.cue('release')
    }
    if(before==='tunnel'&&!trip.done&&phase<.19&&trip.u>=.19)audio.cue('fold')
    if(trip.done){
       const remote=sim.system===1
       sim.solids=solids[sim.system]
       trip=null;clear();first=restoreView;orbit.copy(sim.renderQ);zoom=0
       ui.show(state);audio.cue('arrival')
       ui.toast(remote?'siriusArrival':'solArrival',4.5)
       show.finish(remote?'wormhole':'solar')
       return
    }
    cockpit.pose(10,clock,false)
    trip.camera(cam,frame,sim)
    nav.read(trip)
 }
 async function start(explore=false,linked=false){
    if(state||opening)return
    document.activeElement?.blur()
    // Browsers require a user gesture for audio on an automatic deep link.
    if(linked)audio.enabled=false
    else audio.init()
    if(!background){
       const wait=$('flight-wait')
       opening=true;wait.hidden=false
       const next=()=>new Promise(resolve=>requestAnimationFrame(resolve))
       try{
          // Give the browser a paint before building the two lens captures.
          // A missing atlas falls back to the original individual maps.
          const atlas=prepareOrbit().catch(e=>console.warn('Orbital preview unavailable',e))
          await next();await next()
          // Build the flight geometry and link shaders while the atlas arrives.
          background=sector(world,asteroids,renderer,cam)
          renderer.compile(ship,cam,world)
          renderer.compile(pilot,cam,world)
          await Promise.race([atlas,new Promise(resolve=>setTimeout(resolve,2000))])
       }finally{
          opening=false
          requestAnimationFrame(()=>requestAnimationFrame(()=>{wait.hidden=true}))
       }
    }
    state='boarding';paused=false;first=false;assisted=false;clock=t=0;lookX=lookY=zoom=0
    resetSpace();clear()
    sim.reset();sound()
    ui.show(state);ui.queued(false);ui.pause(false);audio.cue('ignition')
    surface()
    mixer.stopAllAction()
    model.add(ship);cockpit.mount()
    frame.quaternion.identity()
    orbit.identity()
    cockpit.pose(0,0,false)
    cockpit.draw(sim)
    if(typeof explore==='string'){
       visit(explore)
       if(linked)ui.toast('wonderMuted',2.4)
    }
    else if(explore){takeoff(false);survey.chart(true)}
 }
 // Enter the same navigation and physics paths as the flight controls.
 function visit(id){
    if(chapterIndex(id)>=0){
       if(state==='boarding')takeoff(false)
       else if(paused)pause(false)
       clear();audio.diveAt(-1);voyage.start(id);return
    }
    assisted=false
    takeoff(false)
    cockpit.glass.visible=true
    const ring=ringRoutes.find(r=>r.id===id),storm=stormRoutes.indexOf(id)
    // A direct link starts in its destination system. J always travels to the other one.
    if(['solar','sirius','landing','aurora','blackhole','tour','ember','azure','free-sirius'].includes(id)
       ||storm>=4||ring?.body.star===systems[1].star){
       sim.system=1;sim.solids=solids[1]
       sim.pos.copy(exitPoint(systems[1]))
    }
    if(id==='free-sirius'){audio.prepareDive();ui.toast('siriusArrival',2);return}
    if(id==='star'||id==='sirius')seekSun()
    else if(ring)seekRing(ring)
    else if(id==='wormhole'||id==='solar')bridge()
    else if(storm>=0)beginDive(systems[sim.system].planets.find(p=>p.storm===storm).index)
    else if(moonLegs.has(id))survey.moon(moonLegs.get(id))
    else if(id==='blackhole')seekNadir()
    else if(id===tourId(sim))survey.play(true)
    else if(isLanding(id))survey.key('Digit'+landings[id])
    show.begin(id)
 }
 function leave(){
    if(!state)return
    voyage.close();survey.reset();resetSpace();state='';clear();paused=false
    sound();ui.pause(false);ui.show('')
    cockpit.unmount();hull.add(ship);person.add(pilot)
    exit()
 }
 function pause(value){
    if(survey.choosing||nav.open)return
    paused=value;clear()
    ui.pause(value,sim.wrecked,state==='boarding',survey.earth||survey.active,sim.system,trip,!!dive)
    sound()
    if(!value)document.activeElement?.blur()
 }
 function takeoff(showHint=true){
    survey.reset();resetSpace()
    assisted=state==='boarding'&&assisted
    state='flight';t=10;boosting=false
    sim.reset();clear();first=false;lookX=lookY=zoom=0
    orbit.identity();frame.quaternion.identity()
    pause(false);ui.show(state);audio.cue('ignition')
    if(assisted)ui.toast('assistOn',2)
    else if(showHint&&handheld.matches)ui.toast('touchIntro',4)
 }
 function changeCamera(){
    if(state!=='flight'||paused||trip||nav.open)return
    first=!first;lookX=lookY=0;drag=pinch=null
    if(first)deck()
    if(well.locked)return
    audio.cue('click');ui.toast(first?'cockpit':'chase',1.2)
 }
 function toggleSound(){
    audio.enabled=!audio.enabled
    if(audio.enabled){
       audio.init()
       if(sim.system===1||trip?.target===systems[1])audio.prepareDive()
       audio.cue('click')
    }
    sound()
 }
 function assist(){
    if(!state||sim.finish||paused||survey.active||survey.choosing||sim.system||trip||nav.open)return
    show.hide();excursion=null;assisted=!assisted
    clear();audio.cue('click')
    if(state==='boarding'){ui.queued(assisted);return}
    ui.toast(assisted?'assistOn':'manualOn',2)
 }
 const controls={
   'f-dive':()=>beginDive(nearbyGiant()?.index),'f-climb':()=>dive?.ascend(),'f-weather':switchWeather,
   'f-land':()=>{if(!well.locked&&!trip&&!dive)survey.land()},'f-assist':assist,'f-queue':assist,
   'f-skip':takeoff,'f-arrive':skipApproach,'f-camera':changeCamera,'f-sound':toggleSound,'f-pause':()=>pause(true),
   'f-earth':()=>{pause(false);survey.key('KeyV')},'f-resume':()=>pause(false),'f-exit':leave,'f-retry':takeoff,'f-hint':()=>pause(true)
 }
 for(const [id,fn] of Object.entries(controls))$(id).onclick=()=>{fn();$(id).blur()}
 for(const b of document.querySelectorAll('[data-hold]')){
    b.onpointerdown=e=>{
       survey.stop();e.preventDefault();b.setPointerCapture(e.pointerId)
       const key=b.dataset.hold
       touchKeys.set(e.pointerId,key)
       if(survey.active)return
       // Even a quick tap between rendered frames should reach the simulation.
       taps.add(key)
       if((handheld.matches||e.pointerType==='touch')&&!drag&&!pinch&&['KeyW','KeyS','ShiftLeft'].includes(key)){
          drag=startDrag(e,false,true)
       }
    }
    b.onpointermove=e=>{if(drag?.pid===e.pointerId)moveDrag(e)}
    b.onlostpointercapture=b.onpointerup=b.onpointercancel=e=>{
       if(e.type==='pointercancel')taps.delete(b.dataset.hold)
       touchKeys.delete(e.pointerId)
       if(drag?.pid===e.pointerId)drag=null
    }
 }
 window.addEventListener('keydown',e=>{
   if(!state||e.metaKey||document.querySelector('dialog[open]'))return
   if(!paused&&nav.open){
      e.preventDefault()
      if(e.repeat)return
      if(['KeyV','Escape'].includes(e.code))chartSystem()
      else if(e.code==='KeyJ')bridge()
      else if(/^Digit[1-8]$/.test(e.code))visitBody(+e.code.at(-1)-1)
      else if(e.code==='KeyU')seekSun()
      else if(e.code==='KeyI')seekRing()
      else if(e.code==='KeyB')seekNadir()
      return
   }
   if(!paused&&survey.choosing){
      if(e.code==='KeyL'||e.code==='Escape'||/^Digit[1-6]$/.test(e.code)){
         e.preventDefault();if(!e.repeat)survey.key(e.code)
      }
      if(e.code==='KeyF'&&!e.repeat&&!e.ctrlKey)$('full').click()
      return
   }
   if(!paused&&e.code==='Escape'&&survey.weatherPanel){
      e.preventDefault();survey.key(e.code);return
   }
   if(e.code==='Escape'||e.code==='KeyP'){
     e.preventDefault();if(!e.repeat&&!sim.wrecked)pause(!paused);return
   }
   if(paused)return
   if(e.code==='KeyO'&&!e.ctrlKey&&!e.repeat&&voyage.shortcut()){e.preventDefault();return}
   if(dive){
      if(e.code==='Enter'){e.preventDefault();if(!e.repeat)skipApproach()}
      if(!e.repeat&&e.code==='KeyR')dive.ascend()
      if(!e.repeat&&e.code==='KeyY'&&!e.ctrlKey)switchWeather()
      if(!e.repeat&&e.code==='KeyC')changeCamera()
      if(!e.repeat&&e.code==='KeyM')toggleSound()
      if(!e.repeat&&e.code==='KeyF'&&!e.ctrlKey)$('full').click()
      if(keysUsed.includes(e.code)){e.preventDefault();keys.add(e.code)}
      return
   }
   if(well.locked){
      if(!e.repeat&&e.code==='KeyC')changeCamera()
      if(!e.repeat&&e.code==='KeyM')toggleSound()
      if(!e.repeat&&e.code==='KeyF')$('full').click()
      return
   }
   if(trip){
      if(!e.repeat&&e.code==='KeyJ')bridge()
      if(!e.repeat&&e.code==='Enter'){e.preventDefault();skipJump()}
      if(!e.repeat&&e.code==='KeyM')toggleSound()
      if(!e.repeat&&e.code==='KeyF')$('full').click()
      return
   }
   if(state==='flight'&&!survey.active){
      if(sim.system===1&&!e.ctrlKey){
         if(e.code==='KeyB'||well.near&&['KeyK','KeyR'].includes(e.code)){
            e.preventDefault()
            if(!e.repeat)seekNadir(e.code==='KeyK'?'dive':e.code==='KeyR'?'escape':'approach')
            return
         }
         if(e.code==='Enter'&&well.mode==='approach'){e.preventDefault();skipApproach();return}
      }
      if(e.code==='KeyK'&&!e.ctrlKey){if(!e.repeat)beginDive(nearbyGiant()?.index);return}
      if(/^Digit[1-8]$/.test(e.code)){if(!e.repeat)visitBody(+e.code.at(-1)-1);return}
      if(e.code==='KeyU'&&!e.ctrlKey){if(!e.repeat)seekSun();return}
      if(e.code==='KeyI'&&!e.ctrlKey){if(!e.repeat)seekRing();return}
      if(excursion&&e.code==='Enter'){
         e.preventDefault()
         skipApproach()
         return
      }
      if(e.code==='KeyJ'){if(!e.repeat)bridge();return}
      if(e.code==='KeyV'){if(!e.repeat)chartSystem();return}
   }
   if(e.code==='KeyG'&&!e.repeat)assist()
   if(e.code==='KeyM'&&!e.repeat)toggleSound()
   if(e.code==='KeyF'&&!e.repeat&&!e.ctrlKey)$('full').click()
   if(state==='boarding'){
      if(e.code==='Enter'&&!e.repeat){e.preventDefault();takeoff()}
      return
   }
   if(survey.active||e.code==='KeyL'){
      if(!e.repeat&&!e.ctrlKey)survey.key(e.code)
      if(e.code==='Enter'||e.code==='Space')e.preventDefault()
      if(survey.mode!=='walk')return
   }
   if(e.code==='KeyC'&&!e.repeat&&!survey.active)changeCamera()
   if(keysUsed.includes(e.code)){e.preventDefault();keys.add(e.code)}
 })
 window.addEventListener('keyup',e=>keys.delete(e.code))
 window.addEventListener('blur',()=>{clear();if(state&&!paused&&!voyage.active)pause(true)})
 document.addEventListener('visibilitychange',()=>{if(document.hidden&&state&&!paused)pause(true)})
 function startDrag(e,view,hold=false){
   const x=e.clientX,y=e.clientY
   return {pid:e.pointerId,view,hold,touch:handheld.matches||e.pointerType==='touch',x0:x,y0:y,x,y,dx:0,dy:0}
 }
 canvas.addEventListener('pointerdown',e=>{
   if(state!=='flight'||paused||pinch||survey.choosing||trip||well.locked||nav.open)return
   // A second thumb on the sky can steer independently of a held throttle.
   if(drag&&!drag.hold){
      if(!drag.touch||e.pointerType!=='touch'||first)return
      if(survey.active&&!['park','walk'].includes(survey.mode))return
      canvas.setPointerCapture(e.pointerId)
      const a=drag.point||[drag.x,drag.y],b=[e.clientX,e.clientY]
      pinch={points:new Map([[drag.pid,a],[e.pointerId,b]]),zoom,distance:Math.hypot(a[0]-b[0],a[1]-b[1])}
      drag=null
      return
   }
   canvas.setPointerCapture(e.pointerId)
   drag=startDrag(e,e.altKey||e.button===2)
 })
 canvas.addEventListener('contextmenu',e=>{if(state)e.preventDefault()})
 function moveDrag(e){
   if(pinch?.points.has(e.pointerId)){
      pinch.points.set(e.pointerId,[e.clientX,e.clientY])
      const [a,b]=pinch.points.values()
      const distance=Math.hypot(a[0]-b[0],a[1]-b[1])
      if(survey.active){
         survey.wheel((pinch.distance-distance)*7)
         pinch.distance=distance
      }else zoom=clamp(pinch.zoom+(pinch.distance-distance)*.052,-4,11)
      return
   }
   if(!drag||drag.pid!==e.pointerId)return
   if(survey.active)survey.look(e.clientX-drag.x,e.clientY-drag.y)
   else if(drag.touch&&!drag.view){
      drag.point=[e.clientX,e.clientY]
      steerTouch(drag,e.clientX,e.clientY,innerWidth,innerHeight)
      return
   }
   drag.x=e.clientX;drag.y=e.clientY
   const scale=clamp(Math.min(innerWidth,innerHeight)*.2,72,185)
   drag.dx=(drag.x-drag.x0)/scale;drag.dy=(drag.y-drag.y0)/scale
 }
 canvas.addEventListener('pointermove',moveDrag)
 for(const event of ['pointerup','pointercancel','lostpointercapture'])canvas.addEventListener(event,e=>{
   if(drag?.pid===e.pointerId)drag=null
   if(pinch?.points.has(e.pointerId))pinch=null
 })
 canvas.addEventListener('wheel',e=>{if(survey.active&&!paused){survey.wheel(e.deltaY);return}if(state==='flight'&&!paused&&!survey.choosing)zoom=clamp(zoom+e.deltaY*.013,-4,11)},{passive:true})
 const thrustButtons=[...document.querySelectorAll('#fly-readings [data-hold]')]
 function input(){
   for(const b of thrustButtons)b.classList.toggle('pushed',on(b.dataset.hold)||b.dataset.hold==='ShiftLeft'&&on('ShiftRight'))
   const axis=x=>Math.sign(x)*clamp((Math.abs(x)-.04)/.96,0,1)
   const mouse=drag&&!drag.view?drag:null
   return {
     accel:+on('KeyW')-on('KeyS'),yaw:clamp(+on('KeyD','ArrowRight')-on('KeyA','ArrowLeft')+axis(mouse?.dx||0),-1,1),
     pitch:clamp(+on('ArrowUp')-on('ArrowDown')-axis(mouse?.dy||0),-1,1),
     roll:+on('KeyE')-on('KeyQ'),lift:+on('Space')-on('ControlLeft','ControlRight','KeyZ'),boost:on('ShiftLeft','ShiftRight'),brake:on('KeyX')
   }
 }
 // Coordinates for the boarding dolly, keyed in seconds in the local ship frame.
 const shot=[
   [0,-11,6.3,-13, -2.65,1.49,-2.4],
   [1.36,-8.6,3.57,-8.7,-5.21,2.24,-4.53],
   [3.22,-5.04,3.99,-5.33,-1.42,2.11,-1.73],
   [4.6,-3.25,3.23,-3.95,-.49,1.84,-1.508],
   [6.14,-2.19,2.24,-3.21,0,1.11,-1.41],
   [7.79,-3.64,2.38,-4.55,0,1.08,-1.35],
   [8.96,-12,6.15,3.14,0,.44,-.1],
   [10,0,5.9,20.7,0,3.01,0]
 ]
 const path=[1,4].map(i=>new T.CatmullRomCurve3(shot.map(a=>new V(...a.slice(i,i+3)))))
 const target=new V(),base=new V(),camOffset=new V(),swing=new Q()
 function dolly(){
   let j=0
   while(j<shot.length-2&&t>shot[j+1][0])j++
   const f=(t-shot[j][0])/(shot[j+1][0]-shot[j][0])
   const u=(j+lerp(f,smooth(f,0,1),j===shot.length-2?.68:.23))/(shot.length-1)
   path[0].getPoint(u,cam.position);path[1].getPoint(u,target)
   const wide=lens(cam.aspect),align=smooth(t,8.65,10)
   cam.position.sub(target).multiplyScalar(lerp(Math.max(1,.97/cam.aspect),wide.range,align)).add(target)
   cam.position.y+=wide.rise*wide.range*align;target.y+=wide.rise*wide.range*align
   cam.near=.04;cam.fov=lerp(47,wide.fov,align);cam.up.set(0,1,0)
   cam.lookAt(target);cam.updateProjectionMatrix()
 }
 function chase(dt){
   const {range:multiplier,fov,rise}=lens(cam.aspect)
   const s=well.sequence,stress=well.strain
   const rush=pulseAt(s,10,2.2),inner=smooth(s,25,33)
   const edge=smooth(s,17,26)
   cam.near=first?.037:.42
   const free=drag?.view
   lookX=damp(lookX,free?clamp(drag.dx*1.18,-PI,PI):0,10,dt)
   lookY=damp(lookY,free?clamp(drag.dy,-.97,1.15):0,10,dt)
   orbit.slerp(sim.renderQ,1-Math.exp(-dt*8.5))
   const rushFov=sim.boost*16+Math.min(5,sim.vel.length()*.028)
   cam.fov=(first?Math.max(75,fov):fov)+rushFov*lerp(.45,1,smooth(cam.aspect,.56,1))
   if(first){
      cam.position.set(0,1.23,-1.413).applyQuaternion(sim.renderQ)
      cam.quaternion.copy(sim.renderQ)
      cam.rotateY(-clamp(lookX,-1.33,1.33));cam.rotateX(-.079-.05*inner-clamp(lookY,-.58,.63))
   }else{
      swing.copy(orbit).multiply(new Q().setFromEuler(new T.Euler(-lookY,-lookX,0,'YXZ')))
      // Slide along the wing, then pull away as the engines fail.
      const slip=s<0?0:6.8*pulseAt(s,7.3,2.6)-7.1*pulseAt(s,13,2.5)+4.9*pulseAt(s,22.2,2.7)
      const distance=s<0?1:1-.21*pulseAt(s,6,2.4)+.42*rush+.25*edge+1.38*inner+.93*smooth(s,33,39)
      camOffset.set(slip,5.9+rise+sim.boost*.97,20.7+zoom+sim.boost*3.4)
         .multiplyScalar(multiplier*distance).applyQuaternion(swing)
      cam.position.copy(camOffset)
      cam.quaternion.copy(swing);cam.rotateY(.039*slip);cam.rotateX(-.14-.055*inner)
   }
   const jitter=(sim.kick*.22+sim.boost*.014+well.heat*.052+well.tide*.048+stress*.185)*(first?.115:1)
   cam.position.x+=jitter*Math.sin(clock*103);cam.position.y+=jitter*Math.sin(clock*126)
   if(well.glow>0){
      cam.fov=Math.min(106,cam.fov+(1-inner)*(well.tide*14+15*rush+edge*6)+inner*4)
      cam.rotateZ((.0018*well.heat+.014*stress)*Math.sin(clock*13))
   }
   cam.updateProjectionMatrix()
 }
 const projected=new V()
 function targetInfo(){
    cam.updateMatrixWorld()
    const W=innerWidth,H=innerHeight
    projected.copy(sim.forward).multiplyScalar(500).project(cam)
    const rx=(projected.x+1)*W*.5,ry=(1-projected.y)*H*.5
    const info={rx,ry,x:0,y:0,angle:0,edge:false,hide:true,distance:''}
    const goal=sim.system?systems[sim.system].gate.centre.toArray():course[sim.checkpoint]
    if(!goal)return info
    const p=base.set(goal[0],goal[1],goal[2]).sub(sim.pos)
    info.distance=distLabel(p.length())
    const local=projected.copy(p).applyMatrix4(cam.matrixWorldInverse)
    const behind=local.z>=-.01
    const slope=Math.tan(cam.fov*PI/360)
    let x=local.x*H/(2*slope*Math.max(.01,Math.abs(local.z))),y=-local.y*H/(2*slope*Math.max(.01,Math.abs(local.z)))
    const maxX=W*.43,maxY=first?H*.188:handheld.matches?Math.min(.29*H,Math.max(.13*H,.5*H-195)):H*.32
    if(behind||Math.abs(x)>maxX||Math.abs(y)>maxY){
      if(behind&&Math.abs(x)<2&&Math.abs(y)<10){x=1;y=0}
      const m=Math.max(Math.abs(x)/maxX,Math.abs(y)/maxY,.000001)
      x/=m;y/=m;info.edge=true;info.angle=Math.atan2(y,x)
    }
    info.x=W*.5+x;info.y=H*.5+y
    info.hide=!info.edge&&Math.hypot(info.x-rx,info.y-ry)<22
    return info
 }
 function tick(dt){
    if(voyage.active){voyage.tick(dt);return}
   if(!state||survey.directory)return
   voyage.nearby(chapterHint())
    if(paused||survey.choosing||nav.open)dt=0
    cam.aspect=innerWidth/innerHeight
    clock+=dt
    if(state==='boarding'){
       const before=t;t+=dt
       if((before<.48&&t>=.48)||(before<6.21&&t>=6.21))audio.cue('hatch')
       if(before<5.94&&t>=5.94)audio.cue('click')
       if(t>=10)takeoff()
       else{ui.sequence(t);cockpit.pose(t,clock,false);dolly()}
    }
    const pathState=survey.active?survey.tick(dt,clock):null
    if(dt>0){
       if(show.active===tourId(sim)&&!survey.touring)show.hide()
       if(show.active==='blackhole'&&well.mode==='orbit'&&well.t>3.2)seekNadir('dive')
       if(survey.mode==='park'&&isLanding(show.active))show.finish(show.active)
       if(show.finished&&survey.active&&survey.mode!=='park')show.hide()
       if(show.active&&survey.active&&show.active!==tourId(sim)&&!isLanding(show.active))show.hide()
    }
    if(trip)warp(dt)
    const active=state==='flight'&&!pathState&&!trip
    if(pathState)ui.elapse(dt)
    if(active){
        let data=input()
        taps.clear()
        if(dt>0&&show.finished&&Object.values(data).some(Boolean))show.hide()
        if(dt>0&&!well.locked&&(assisted||excursion||well.mode)&&Object.values(data).some(Boolean)){
           if(well.mode){well.cancel();sim.throttle=sim.boost=0}
           show.hide();excursion=null;assisted=false;ui.toast('manualOn',1.25)
        }
        if(assisted)data=guidance(sim)
        const sys=systems[sim.system]
        prior.copy(sim.pos)
        const guiding=!!excursion||!!well.mode||!!dive
        if(guiding)sim.transfer=1
        if(dt>0&&dive)stormFlight(dt,data)
        else if(dt>0&&excursion){
           excursion.step(sim,dt)
           if(excursion.snap){orbit.copy(sim.renderQ);excursion.snap=false}
           if(excursion.done){
              if(!excursion.body)show.finish(excursion.ring?excursion.layout.id:sim.system?'sirius':'star')
              ui.toast(excursion.body?'cloudFree':excursion.ring?'ringArrival':'',excursion.body||excursion.ring?3:0)
              excursion=null;orbit.copy(sim.renderQ);audio.cue('arrival')
           }
        }else if(dt>0){
           locate(sys,sys.time+dt)
           sim.update(dt,data)
        }
        if(dt>0)for(const ev of sim.events){
           if(ev==='impact'){assisted=false;audio.cue('impact');ui.toast('impact')}
           if(ev==='gate'&&!sim.finish){audio.cue('gate');ui.toast('gatePassed',1.32,'0'+sim.checkpoint)}
           if(ev==='finish'){assisted=false;audio.cue('finish');ui.toast('finish',5,sim.finish.toFixed(1))}
           if(ev==='limit')ui.toast('limit')
           if(ev==='orbital'){orbit.copy(sim.renderQ);audio.cue('arrival');ui.toast(show.active==='blackhole'?'wonderPlunge':'bhOrbitReady',3.2)}
           if(ev==='tidal'){if(well.mode!=='dive')audio.cue('impact');ui.toast('bhDanger',2)}
           if(ev==='escaped'){audio.cue('arrival');ui.toast('bhEscaped',3)}
           if(ev==='horizon'){clear();ui.toast('',0)}
           if(ev==='recovered'){show.finish('blackhole');clear();zoom=lookX=lookY=0;orbit.copy(sim.renderQ);audio.cue('arrival');ui.toast('bhRestored',3)}
        }
        if(sim.hot&&!boosting)ui.toast('cool')
        boosting=sim.hot
        frame.quaternion.copy(sim.renderQ)
        cockpit.pose(10,clock,first,data.yaw,data.pitch)
        if(first)cockpit.draw(sim,dive||excursion)
        cockpit.glass.visible=!first
        chase(dt)
        $('f-arrive').hidden=dive?!dive.approaching:!handheld.matches||!(well.mode==='approach'||excursion&&excursion.t<excursion.duration)
        ui.read(sim,dt,targetInfo(),first,drag&&!drag.view&&(!drag.hold||drag.dx||drag.dy)?drag:null,sim.hot,assisted)
        if(sim.wrecked&&!paused)pause(true)
        if(!sim.wrecked&&!well.locked&&dt>0&&!guiding){
           const mouth=sys.gates.find(gate=>gateEntry(gate,prior,sim.pos))
           if(mouth)bridge(true,mouth)
           else survey.near()
        }
        if(guiding)survey.near(true)
        if(dive){
           weatherLabel()
           $('f-mode').textContent=tr(dive.body.name)+'  /  '+tr(dive.legend)
           $('f-target').textContent=tr(dive.approaching?dive.title:dive.stage)
           $('f-distance').textContent=!dive.age?distLabel(sim.pos.distanceTo(dive.entry)):
              dive.probe?tr(dive.probeInfo):tr('stormReadings',dive.pressure.toFixed(2),Math.round(dive.jet))
           $('f-climb').disabled=!!dive.leave
        }else if(!survey.active)nav.read(trip,excursion)
        const canDive=!survey.aimingMoon&&!!nearbyGiant()
        $('flight').classList.toggle('storm-ready',canDive)
        $('f-dive').hidden=!canDive
    }
    show.control(active&&!well.locked&&!!(handheld.matches&&excursion||well.mode))
    const star=systems[sim.system].star
    key.position.subVectors(star.centre,sim.pos)
    const distance=key.position.length()
    key.position.setLength(29)
    // Clamp irradiance at the shield and preserve the original light at launch.
    const solarLimit=star.limit,flareTint=star.cool?warpBlue:hotLight
    const flux=(solarLimit/Math.max(solarLimit,distance))**2
    const heat=active?1-smooth(distance,solarLimit,star.r*3.65):0
    key.intensity=2.8+heat*(4.3+8.5*flux+.32*Math.sin(clock*1.65))
    key.color.set(star.cool?0xc5e2ff:0xffe2bf).lerp(flareTint,heat*.53)
    rim.color.set(star.cool?0xc891ff:0x68bafe).lerp(flareTint,heat)
    fill.color.set(star.cool?0xbdeaff:0xffdfc3).lerp(flareTint,heat)
    const tunnel=trip?.inTransit,v=tunnel?trip.u:0
    const light=trip?.light
    const flash=tunnel?pulseAt(v,.215,.064)+.31*pulseAt(v,.772,.041):0
    if(tunnel){
       const cold=trip.origin?1-v:v
       fill.color.set(0xff874b).lerp(warpBlue,cold)
       rim.color.set(0x9584ff).lerp(warpBlue,flash)
    }
    rim.intensity=tunnel?2.34+flash*8+Math.sin(v*PI)*1.8:2.34+heat*1.7
    fill.intensity=trip?2.27+flash*5.7:1.28+heat*1.4
    world.environmentIntensity=(trip?.81:.54-.23*heat)+flash*.45
    const s=active?well.sequence:-1
    const cutoff=(1-smooth(s,20.4,25.9))*(1-.86*pulseAt(s,22.7,.34)-.91*pulseAt(s,24.1,.19))
    const slip=light?light.speed:0
    const jolt=light?light.surge+.59*light.brake:0
    const settle=light?smooth(light.t,brakeAt,lightDuration):0
    const drive=1.4+.53*slip+.44*jolt-settle
    const force=trip?drive+.46*Math.sin(trip.u*PI):pathState?pathState.force:active?cutoff*clamp(.38+sim.vel.length()/640,.28,1.7):.34*smooth(t,0,1.4)+smooth(t,8.32,10)*.38
    pulse.intensity=trip?.49:cutoff*(first?.099:.088)
    if(light){
       // The sky ahead collapses to a bright source. Let its light catch
       // the leading edges, leaving the engine silhouette visible at peak.
       rim.color.lerp(warpBlue,slip)
       rim.position.set(-9,5,4).lerp(target.set(1,7,-16),slip)
       rim.intensity+=4.2*slip+9*jolt
       key.intensity+=3.9*slip+7.4*jolt
       fill.color.lerp(warpBlue,slip*.62)
       fill.intensity+=2.7*jolt-.99*settle
       world.environmentIntensity+=.27*jolt-.27*settle
       pulse.intensity+=.26*jolt-.40*settle
    }
    instrumentLight.intensity=first&&!trip&&!pathState?.285:0
    instrumentLight.color.set(0xffecd4)
    if(active&&well.glow>0){
       // The disc lights the hull from the centre of the well, independent
       // of the view direction. Preserve the cold blue star as a rim light.
       const glow=well.glow*(1+.06*Math.sin(clock*4.5)+.034*Math.sin(clock*9.3))
       const night=smooth(s,25.6,27.5),blue=smooth(s,27,34)
       const light=glow*(1+well.heat*1.1+well.strain*1.45)*(1-.84*night)
       key.position.lerp(target.subVectors(nadir.centre,sim.pos).setLength(29),well.glow).setLength(29)
       key.color.lerp(hotLight,well.glow*.85);key.intensity+=light*6.1
       rim.color.lerp(warpBlue,well.glow);rim.intensity*=1-.38*well.glow
       fill.color.lerp(hotLight,well.glow);fill.intensity+=light*1.45
       instrumentLight.color.lerp(hotLight,well.glow)
       if(first)instrumentLight.intensity+=light*.73
       world.environmentIntensity*=1-.55*well.glow
       if(s>=0){
          const dim=1-.92*night
          key.color.lerp(warpBlue,blue);key.intensity*=dim
          fill.intensity*=dim;world.environmentIntensity*=dim
          rim.color.lerp(warpBlue,night);rim.intensity+=blue*(3.7+4*well.strain)
          rim.position.set(-9,5,4).lerp(target.set(4,6,-11).applyQuaternion(sim.renderQ),night)
          instrumentLight.intensity*=dim
       }
    }
    if(s<0&&!light)rim.position.set(-9,5,4)
    if(dive?.cover){
       const {cover,depth,tint,flash:lightning}=dive
       const dim=cover*(.29+.69*depth)
       key.position.lerp(target.set(-14,14,-20).applyQuaternion(sim.renderQ),cover).setLength(29)
       key.color.lerp(tint,cover);fill.color.lerp(tint,cover);rim.color.lerp(tint,.78*cover)
       key.intensity*=1-dim;rim.intensity*=1-.83*dim;fill.intensity*=1-.87*dim
       rim.color.lerp(warpBlue,Math.min(1,lightning));rim.intensity+=lightning*6
       fill.intensity+=lightning*2;world.environmentIntensity*=1-.93*dim
       if(first)instrumentLight.intensity+=lightning*.6
    }
    exhaust(clock,force)
    audio.diveAt(paused||nav.open?-1:s)
    const pressure=tunnel?.36+flash*.99+.27*Math.sin(v*PI)+.77*jolt-.26*slip-.36*settle:dive?.wind??pathState?.wind
    if(!paused)audio.level(!survey.choosing&&!nav.open&&cutoff>.01,force,trip?1-settle:(pathState?.boost??sim.boost),first,pathState?.quiet,pressure,cutoff*(1-.57*slip+.42*jolt),pathState?.surf,pathState?.ambience)
    if(!pathState||pathState.scene===world){
       // Cache this frame's closest rocks for the next physics substeps.
       sim.belt.sample(sim,clock)
       background(sim,dt,active,trip,heat,dive)
    }
    else renderer.render(pathState.scene,cam)
 }
 return {get active(){return opening||!!state},tick,start}
}
