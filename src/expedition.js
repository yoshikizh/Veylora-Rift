import * as T from 'three'
import {playAction} from './animation.js'
import {tr,onLanguageChange,handheld} from './i18n.js'
import {moonName} from './moon-directory.js'
import {approachHeight,sitesFor,surfacesFor,pad,contact,Passage,Walker,spawn,sampleHeight} from './survey.js'
import {approachRoute} from './return-path.js'
import {landscape} from './landscape.js'
import {spaceFar} from './systems.js'
import {atmosphere} from './weather.js'
import {climateControl} from './climate.js'
import {earthTravel} from './earth-travel.js'
import {landingUI} from './landing-ui.js'
import {jetStream} from './particles.js'
import {landingGear} from './landing-gear.js'
const {smoothstep:s,clamp,lerp}=T.MathUtils,V=T.Vector3,PI=Math.PI
const smoothAngle=(a,b,t)=>a+Math.atan2(Math.sin(b-a),Math.cos(b-a))*t
export function expedition({renderer,space,frame,ship,cam,pilot,mixer,clips,cockpit,sim,audio,ui,clear,on,prepare,release,blocked,completeTour,hideGuide,openEras}){
 const cache=new Map(),logs=new Map()
 // Keep a bounded cache even when a tour spans six primary sites.
 const cacheLimit=handheld.matches?2:4
 const sites=()=>sitesFor(sim.system)
 function records(){
   if(!logs.has(sim.system))logs.set(sim.system,{visited:new Set(),surveyed:new Set()})
   return logs.get(sim.system)
 }
 const air=atmosphere(),gear=landingGear(frame,ship,cockpit.alloy)
 air.plane.visible=false;frame.add(air.plane)
 let autoplay=-1,walked=false,localSample=false,fastSun=false
 // A short-throw visor light travels with the rig, not the camera.
 let rig
 pilot.traverse(o=>{if(o.isSkinnedMesh)rig=o.skeleton})
 const head=rig?.bones.findIndex(b=>b.name==='Head')??-1
 const visor=new T.PointLight(0xffebd2,.0037,.209)
 visor.name='Visor reading light'
 if(head>=0)visor.position.set(.061,5.758,.49).applyMatrix4(rig.boneInverses[head])
 const view=landingUI(renderer,begin,()=>chart(false),id=>{if(id!=='pass-skip')stop();button(id)},()=>{stop();jumpQueued=true},play,stop)
 function play(direct=false){
    if(blocked()||(!choosing&&direct!==true))return
    autoplay=0;begin(sites()[0])
 }
 function stop(){
    if(autoplay<0)return
    autoplay=-1;view.auto(-1)
 }
 const actor=new T.Group(),target=new V(),hip=new V(),offset=new V(),startCam=new V(),startFocus=new V()
 const departure=new T.Spherical(),bank=new T.Quaternion()
 const liftStart=new V(-9,3.75,-8.51),liftDuration=7.35
 const liftView=new V(-6.7,1.81,-6.3),liftAim=new V(-1.19,pad,-2.14)
 let legSeconds=0,route=[],routeLength=0
 const jets=new T.Group();actor.add(jets)
 const micro=[-1,1].map(s=>jetStream(jets,[s*.359,3.596,-.516],[s*.133,-1,-.095],.084,1.42,381,127+s))
 jets.visible=false
 let m='',choosing=false,site,level,pass,walker,t=0,span=0,force=0,boost=0,wind=0
 const climate=climateControl({renderer,cam,audio,clear,blocked,prepare(){stop();hideGuide()}})
 const atlas=earthTravel({renderer,cam,on,clear,audio,blocked,openEras,notify:ui.toast,
    prepare(){stop();hideGuide();climate.stop()},suspend(){level.shore?.release()}})
 const walkTilt=.077
 let parkTilt=.224,parkAngle=-2.39
 let yaw=0,tilt=0,zoom=0,jumpQueued=false,pose='',lastTouch=-5
 function chart(open){
    if(m||blocked())return
    choosing=open;clear();view.map(open,records().visited,records().surveyed,sites());audio.cue('click')
    document.activeElement?.blur()
 }
 function phase(name,seconds=0){
   t=0;m=name;span=seconds;clear();view.mode(m,site)
   climate.phase(site,level,m)
   atlas.available(site?.solarIndex===2&&(m==='park'||m==='walk'))
   if(!m||m==='in'||m==='out'){fastSun=false;view.solar(false)}
   if(m==='walk'&&head>=0)rig.bones[head].add(visor)
   else visor.removeFromParent()
   document.activeElement?.blur()
 }
 function attach(parent){
    if(frame.parent!==parent)parent.add(frame)
 }
 function reset(){
    atlas.reset();stop();choosing=false;view.map(false)
    if(!m)return
    level?.shore?.release()
    mixer.stopAllAction()
    cockpit.mount();cockpit.pose(10,0,false)
    actor.removeFromParent();attach(space);frame.position.setScalar(0);frame.quaternion.identity()
    cam.up.set(0,1,0);cam.far=spaceFar
    gear(0,0,0);air.plane.visible=jets.visible=false
    phase('')
 }
 function begin(w){
   if(!w||!surfacesFor(sim.system).includes(w)||m||blocked())return
   choosing=false;view.map(false);prepare()
   site=w
   // Look out over the reef from inland, and down the old delta toward the low sun.
   parkAngle=w.ember?.52:w.satellite?w.view[0]:w.coast?w.coast.park[0]:w.solarIndex===3?.63:-2.39
   parkTilt=w.ember?.18:w.satellite?w.view[1]:w.coast?w.coast.park[1]:w.solarIndex===3?.137:w.type===2?.112:.224
   pass=new Passage(w,sim);walked=false;localSample=false;view.auto(autoplay,sites().length)
   level=cache.get(w)
   if(level)cache.delete(w)
   else{
      if(cache.size>=cacheLimit){
         const oldest=cache.keys().next().value
         cache.get(oldest).dispose()
         cache.delete(oldest)
      }
      level=landscape(w)
   }
   cache.set(w,level)
   phase('in',pass.duration+(level.shore?10.6:8.1));audio.cue('ignition')
 }
 function park(){
    if(pilot.parent===actor){mixer.stopAllAction();actor.removeFromParent();cockpit.mount()}
    phase('park');records().visited.add(site.slot);audio.cue('gate')
    yaw=parkAngle;tilt=parkTilt;zoom=19.5
    attach(level.scene)
    frame.position.set(0,pad,0);frame.quaternion.identity();air.plane.visible=jets.visible=false
    cockpit.pose(10,0,false);gear(1,0,0)
 }
 function foot(){
   phase('walk');walked=true;lastTouch=-5
   jets.visible=false;cockpit.hideSeat()
   cockpit.deploy(1)
   walker=new Walker(site,level.solids)
   level.scene.add(actor);actor.add(pilot)
   actor.scale.setScalar(.303);actor.position.copy(spawn);actor.rotation.y=PI
   pilot.position.set(0,0,0);pilot.rotation.set(0,0,0);pilot.scale.setScalar(1)
   yaw=site.yaw??0;tilt=walkTilt;zoom=4.65;jumpQueued=false
   clips.Idle.reset().setEffectiveTimeScale(1).setEffectiveWeight(1).play()
   pose='Idle';mixer.update(0)
 }
 function finish(){
   const previous=autoplay
   pass.release(sim);reset();release()
   audio.cue('finish')
   if(previous>=0){
     if(previous+1<sites().length){autoplay=previous+1;begin(sites()[autoplay])}
     else if(!completeTour())chart(true)
   }else ui.toast('orbitAgain',3.5)
 }
 function button(id){
    if(blocked())return
    if(id==='day-speed'&&(m==='walk'||m==='park')){
      fastSun=!fastSun;view.solar(fastSun);audio.cue('click');return
   }
   if(id==='pass-skip'){
       if(m==='in'||m==='enter')park()
       else if(m==='exit')foot()
       else if(m==='out')finish()
       return
    }
    if(id==='lift'&&m==='park'){
       offset.copy(cam.position);offset.y-=pad
       departure.setFromVector3(offset);phase('out',level.shore?11.8:10.1);audio.cue('ignition')
    }else if(id==='eva'&&m==='park'){
       startCam.copy(cam.position);startFocus.copy(target)
       phase('exit',liftDuration);audio.cue('hatch')
    }else if(id==='board'&&m==='walk'){
       if(!walker.ground){ui.toast('groundFirst',1.6);return}
       route=approachRoute(walker.pos,walker.solids)
       if(!route){ui.toast('blocked',3);return}
       routeLength=route.slice(1).reduce((d,p,i)=>d+p.distanceTo(route[i]),0)
       legSeconds=routeLength<.14?0:Math.max(.38,routeLength/(routeLength>3?4.32:1.44))
       jets.visible=false;startCam.copy(cam.position);startFocus.copy(target)
       if(legSeconds===0)cockpit.deploy(1)
       phase('enter',legSeconds+liftDuration)
    }
 }
 function key(k){
   if(!atlas.active&&m&&climate.key(k))return
   if(atlas.active||atlas.enabled&&k==='KeyV')return atlas.key(k)
   if(m){
     if(['KeyW','KeyA','KeyS','KeyD','KeyT','KeyE','KeyR','ArrowLeft','ArrowRight','ArrowDown','ArrowUp','Space'].includes(k))stop()
     if(k==='KeyH'&&(m==='walk'||m==='park')){stop();button('day-speed')}
     if(k==='Enter')button('pass-skip')
     if(m==='walk'){
        if(k==='Space')jumpQueued=true
        if(k==='KeyE'&&walker.nearby||k==='KeyR')button('board')
     }else if(m==='park'){
        if(k==='KeyE')button('eva')
        if(k==='KeyT'||k==='Space')button('lift')
     }
     return
   }
   if(k==='KeyL'&&!choosing&&aimed?.satellite){begin(aimed);return}
   if(k==='KeyL'||choosing&&k==='Escape')chart(!choosing)
   if(/^Digit[1-6]$/.test(k))begin(sites()[+k.at(-1)-1])
 }
 function look(dx,dy){
    if(climate.remote)return climate.look(dx,dy)
    if(atlas.active)return atlas.look(dx,dy)
    stop()
    if(m==='park'){yaw-=dx*.006;tilt=clamp(tilt+dy*.005,.035,1.34)}
    else if(m==='walk'){yaw+=dx*.005;tilt=clamp(tilt+dy*.004,-PI/2,1.23)}
 }
 function wheel(d){
   if(climate.remote)return climate.wheel(d)
   if(atlas.active)return atlas.wheel(d)
   stop()
   if(m==='park')zoom=clamp(zoom+d*.009,11.5,31)
   if(m==='walk')zoom=clamp(zoom+d*.003,2.7,8.4)
 }
 function camera(fov,elevation=0){
    cam.near=.06;cam.far=2200;cam.fov=fov;cam.up.set(0,1,0)
    if(elevation>0){
       // Keep the heading even at the zenith, where lookAt loses its up axis.
       cam.rotation.set(elevation,-yaw,0,'YXZ')
       // Boarding blends from the point the player was actually looking at.
       const distance=cam.position.distanceTo(target)
       cam.getWorldDirection(target).multiplyScalar(distance).add(cam.position)
    }else cam.lookAt(target)
    cam.updateProjectionMatrix()
 }
 function parkCamera(){
    const dist=zoom*Math.max(1,1.23/cam.aspect)
    target.set(0,pad,0)
    cam.position.setFromSphericalCoords(dist,PI/2-tilt,yaw).add(target)
    if(site.satellite)cam.position.y=Math.max(cam.position.y,sampleHeight(site,cam.position.x,cam.position.z)+.65)
    target.y+=climate.lift*dist
    camera(48)
 }
 function spaceLeg(u,out,clock){
    attach(space)
    pass.position(u,out,sim);frame.position.setScalar(0);frame.quaternion.copy(sim.renderQ)
    gear(0,0,clock)
    const angle=out?2.48*(1-s(u,.32,1)):.36*Math.sin(u*PI)
    const tilt=.21*Math.sin(PI*u)
    const mul=Math.max(1,1.03/cam.aspect)
    cam.position.set(Math.sin(angle)*20.7,5.9+tilt*17,Math.cos(angle)*20.7).multiplyScalar(mul).applyQuaternion(sim.renderQ)
    target.set(0,2.35*mul,0).applyQuaternion(sim.renderQ)
    cam.up.set(0,1,0).applyQuaternion(sim.renderQ)
    cam.lookAt(target);cam.near=.32;cam.far=spaceFar;cam.fov=57+16*Math.sin(u*PI);cam.updateProjectionMatrix()
    force=out?1.65-1.3*s(u,.63,1):1.16+.53*Math.sin(u*PI);boost=force*.48
    return sim.pos.distanceTo(site.centre)-site.r-7
 }
 // The deck boundary is fully occluded by the same cloud layer on both sides.
 function lowLeg(u,out,clock){
    attach(level.scene)
    const v=out?u:1-u
    const atEdge=pass.edge-site.r-7
    const beach=site.coast,delta=site.solarIndex===3
    const passOverWater=beach?.flight(v,out,atEdge)
    const slide=passOverWater?.z??(out?-198*Math.pow(v,2.65):218*Math.pow(v,2.82))
    // On a tiny moon the orbital handoff can be lower than the new skyline.
    const clearance=site.satellite?Math.abs(slide)*.52:0
    const a=passOverWater?.height??Math.max(clearance,(atEdge-6)*Math.pow(v,2.42)+6*s(v,.012,.37))
    frame.position.set(passOverWater?.x??0,pad+a,slide)
    frame.rotation.set((out?.73:-.47)*s(v,beach?.54:.19,.96),passOverWater?.yaw??0,
       passOverWater?.bank??(out?-.22:.21)*Math.sin(v*PI)*s(a,.03,.86),'YXZ')
    const jet=s(v,.002,.069)*(.73+.27*s(v,.052,.23))*(1-s(v,.4,.72))
    gear(clamp((.54-v)/.29,0,1),jet,clock)
    force=s(v,.06,.67)*(out?1.62:1.05);boost=out?v*.87:.28*v
    // Swing under the wing while the carriages are in motion. Work in
    // aircraft space here, so banking cannot hide the rails behind the wing.
    const mul=Math.max(1,1.23/cam.aspect)
    const arc=s(v,.225,.76),under=s(v,.145,.28)*(1-s(v,.52,.735))
    const join=out?s(v,0,.275):1
    const approach=beach?beach.approach:delta?1.62:0
    const angle=smoothAngle(departure.theta,lerp(parkAngle,out?-.32:approach,arc),join)
    const pitch=out?.135:beach?.76:delta?.43:.77
    const height=lerp(lerp(parkTilt,pitch,arc),beach?.passTilt??(delta?-.11:-.315),under)
    const range=lerp(lerp(19.5,beach?32:delta?28:23.2,arc),beach?22:16.7,under)*mul
    offset.setFromSphericalCoords(lerp(departure.radius,range,join),lerp(departure.phi,PI/2-height,join),angle)
    if(!beach)offset.applyQuaternion(bank.identity().slerp(frame.quaternion,under))
    offset.y=Math.max(offset.y,1.25-frame.position.y)
    const thrum=.095*Math.sin(clock*46)*s(v,.44,1)
    cam.position.copy(frame.position).add(offset);cam.position.x+=thrum
    if(site.satellite)cam.position.y=Math.max(cam.position.y,sampleHeight(site,cam.position.x,cam.position.z)+.65)
    target.copy(frame.position);target.y+=lerp((out?4:1.5)*arc,-.57,under)
    camera(lerp(48+arc*13,46,under))
    level.scene.fog.density=lerp(site.fog??[.0056,.0094,.0067,.0056][site.type],(site.airless||site.solarIndex===0)?.0011:.0048,s(v,.35,.95))
    return a
 }
 function flightPath(out,clock){
    const u=clamp(t/span,0,1)
    const boundary=out?(level.shore?7.4:5.7):pass.duration
    const elapsed=t-boundary
    const orbital=out?elapsed>=0:elapsed<0
    const leg=t<boundary?t/boundary:clamp(elapsed/(span-boundary),0,1)
    const h=orbital?spaceLeg(leg,out,clock):lowLeg(leg,out,clock)
    air.set(site,clock,out?-elapsed:elapsed,out)
    const name=(site.airless||site.solarIndex===0)&&Math.abs(elapsed)<1.55?'vacuumTransfer':out?(u<.14?'takeoff':elapsed<-1.55?'climb':elapsed<1.45?'exitAir':'orbit'):
       (elapsed< -1.52?'approachOrbit':elapsed<1.5?'entry':leg<.46?'low':leg<.75?'gear':'vertical')
    view.pass(out?tr('ascent')+'  /  02':tr('descent')+'  /  01',name,u,h)
    cockpit.pose(10,clock,false)
    wind=(site.airless||site.solarIndex===0)?0:Math.max(0,1-Math.abs(elapsed)/3.6)
    if(t>=span){if(out)finish();else park()}
 }
 // Distance covered per full cycle in model units, from the planted part
 // of the MK8 foot curves (fore-aft travel divided by stance time fraction).
 const travel={Walk:2*1.16/.61,Run:2*1.33/.315}
 function footfall(side,impact){
    const walking=m==='walk'
    const wet=level.shore?.step(walking?walker.pos:actor.position,walking?walker.yaw:actor.rotation.y,side,impact)
    audio.cue(wet?'splash':'step')
 }
 function movePilot(next,distance,dt){
    const action=clips[next]
    if(pose!==next){
       playAction(clips[pose],action,.14)
       pose=next
    }
    if(next!=='Idle'&&dt>0){
       const cycles=distance/(actor.scale.x*travel[next])
       const duration=action.getClip().duration
       action.setEffectiveTimeScale(cycles*duration/dt)
       const phase=action.time/duration
       const beat=Math.floor(2*(phase+cycles))
       if(beat>Math.floor(2*phase)&&!(m==='walk'&&walker.landed))footfall(beat%2?1:-1,next==='Run'?1.39:.91)
    }
    mixer.update(dt)
 }
 function approachLift(dt){
    let d=routeLength*t/legSeconds,i=0
    while(i<route.length-2&&d>route[i].distanceTo(route[i+1])){
       d-=route[i].distanceTo(route[i+1]);i++
    }
    const p=route[i],q=route[i+1],left=legSeconds-t
    const x=actor.position.x,z=actor.position.z
    actor.position.lerpVectors(p,q,clamp(d/Math.max(1e-6,p.distanceTo(q)),0,1))
    actor.position.y=sampleHeight(site,actor.position.x,actor.position.z)
    const turn=smoothAngle(Math.atan2(q.x-p.x,q.z-p.z),PI,1-s(left,0,.32))
    actor.rotation.y=smoothAngle(actor.rotation.y,turn,1-Math.exp(-dt*14))
    movePilot(routeLength>3?'Run':'Walk',Math.hypot(actor.position.x-x,actor.position.z-z),dt)
    const f=s(t,0,Math.min(.68,legSeconds))
    target.copy(startFocus).lerp(hip.copy(actor.position).add(new V(0,1.04,0)),f)
    offset.copy(actor.position).add(new V(-3,3.1,-4.6)).lerp(liftStart,1-s(left,0,1.3))
    cam.position.copy(startCam).lerp(offset,f)
    cam.position.y=Math.max(cam.position.y,sampleHeight(site,cam.position.x,cam.position.z)+.5)
    cockpit.deploy(Math.max(1-s(left,0,1.63),1-s(actor.position.distanceTo(spawn),.6,2.45)))
    view.pass('PIP-07  /  '+tr('return'),'returnWalk',t/span,null)
    camera(52)
 }
 function transfer(out,clock,dt){
    const approach=out?0:legSeconds
    if(t<approach){approachLift(dt);return}
    if(!out&&pilot.parent===actor){
       mixer.stopAllAction();actor.removeFromParent();cockpit.mount();audio.cue('hatch')
    }
    const u=clamp((t-approach)/liftDuration,0,1),v=out?1-u:u
    cockpit.transfer(v,clock)
    const p=cockpit.seat.position
    hip.set(-p.x,pad+p.y,-p.z)
    target.copy(hip);target.y+=.15
    cam.position.copy(liftStart).lerp(new V(-5.64,5.28,-5.79),s(v,.115,.414))
       .lerp(new V(-2.47,4.12,-3.58),s(v,.4,.735))
    // Clear the path of the returning guard and frame the belly cassette.
    const track=s(v,.613,.775)
    cam.position.lerp(liftView,track)
    target.lerp(liftAim,track)
    const locked=s(v,.821,1)
    offset.setFromSphericalCoords(19.5*Math.max(1,1.23/cam.aspect),PI/2-parkTilt,parkAngle).add(new V(0,pad,0))
    cam.position.lerp(out?startCam:offset,locked)
    target.lerp(new V(0,pad,0),locked)
    if(out){
       offset.set(spawn.x+.59,1.05,spawn.z)
       target.lerp(offset,1-s(v,0,.21))
       offset.y+=4.65*Math.sin(walkTilt);offset.z+=4.65*Math.cos(walkTilt)
       cam.position.lerp(offset,1-s(v,0,.21))
    }else if(approach===0){
       cam.position.lerp(startCam,1-s(u,0,.167))
       target.lerp(startFocus,1-s(u,0,.167))
    }
    camera(48+4*(1-s(v,.1,.5))+3*(1-s(v,0,.16)))
    const stage=out?(u<.26?'openHatch':u<.64?'leaveSeat':'liftDown'):(v<.4?'liftReady':v<.74?'takeSeat':'lockHatch')
    view.pass('PIP-07  /  '+tr(out?'eva':'return'),stage,t/span,null)
    if(t>=span){if(out)foot();else park()}
 }
 function stride(dt,clock){
   const a=walker
   const auto=autoplay>=0
   const stick=view.stick
   const x=auto?0:stick.x+(+on('KeyD','ArrowRight')-on('KeyA','ArrowLeft'))
   const z=auto?+(t>.24&&a.toBeacon>2.95&&t<5.65):stick.z+(+on('KeyW','ArrowUp')-on('KeyS','ArrowDown'))
   if(auto)yaw=(site.yaw??0)-1.54*s(t,5.68,7.67)
   if(dt>0){
      a.update(dt,x,z,yaw,auto?t>1.12:stick.run||on('ShiftLeft','ShiftRight'),auto?t>=1.64&&t-dt<1.64:jumpQueued||on('Space'),clock)
      jumpQueued=false
      if(a.launched)audio.cue('hop')
      if(a.landed){
         footfall(-1,2.04)
         level.shore?.step(a.pos,a.yaw,1,2.04)
         lastTouch=clock
      }
   }
   const travelled=Math.hypot(a.pos.x-actor.position.x,a.pos.z-actor.position.z)
   const speed=dt>0?travelled/dt:a.speed
   const next=!a.ground?'Idle':speed>2.94?'Run':speed>.23?'Walk':'Idle'
   movePilot(next,travelled,dt)
   actor.position.copy(a.pos);actor.rotation.y=a.yaw
   const since=clock-lastTouch
   const compression=a.ground?s(since,0,.067)*(1-s(since,.067,.235)):0
   actor.position.y-=.068*compression
   if(!a.ground||compression>0)cockpit.jumpPose(s(a.air,0,.53),compression)
   jets.visible=!a.ground&&a.vel.y>1.48
   if(jets.visible)for(const j of micro)j(clock,.48,a.air/.303+3.4)
   cockpit.deploy(1-s(a.pos.distanceTo(spawn),.6,2.45))
   if(!localSample&&a.toBeacon<3.65){
      localSample=true;records().surveyed.add(site.slot);audio.cue('finish')
      ui.toast('sampleCount',3.5,()=>tr(site.sample),auto?autoplay+1:records().surveyed.size,auto?sites().length:surfacesFor(sim.system).length)
   }
   const sky=s(-tilt,0,.48)
   const airborne=Math.min(1,a.air/3.75)*(1-sky)
   const viewTilt=Math.min(1.27,tilt+.21*airborne)
   // Once level, pitch the view in place instead of swinging below the ground.
   const armTilt=Math.max(0,viewTilt),foot=Math.cos(armTilt)
   target.copy(a.pos);target.y+=1.05+.55*sky-Math.min(1.08,.53*a.air)*(1-sky)
   target.x+=.59*Math.cos(yaw);target.z+=.59*Math.sin(yaw)
   offset.set(-Math.sin(yaw)*foot,Math.sin(armTilt),Math.cos(yaw)*foot)
   let distance=(zoom+2.96*airborne)*Math.max(1,.79/cam.aspect)
   // Keep the camera on the pilot's side of the hull or a nearby outcrop.
   for(const bounds of a.solids){
      if(site.pools?.includes(bounds))continue
      const [cx,cz,r]=bounds
      const dx=cx-target.x,dz=cz-target.z
      if(dx*dx+dz*dz>(distance+r+1)**2)continue
      const h=dx*offset.x+dz*offset.z
      if(h<0)continue
      const side=dx*offset.z-dz*offset.x
      const left=(r+.13)**2-(side/foot)**2
      if(left>0&&a.air<1.56)distance=Math.min(distance,Math.max(1.24,h/(foot*foot)-Math.sqrt(left)/foot))
   }
   cam.position.copy(target).addScaledVector(offset,distance)
    const ground=sampleHeight(site,cam.position.x,cam.position.z)
    const surface=site.coast?Math.max(ground,site.coast.surface(cam.position.x,cam.position.z,clock)):ground
    const lift=Math.max(0,surface+.32-cam.position.y)
   cam.position.y+=lift
   target.y+=lift*(1-s(armTilt,0,.3))
   camera(55,-viewTilt)
   view.walk(site,a,localSample,cam,viewTilt<-.43)
 }
 function tick(dt,clock){
   if(atlas.active)return atlas.tick(dt)
   if(climate.remote)return climate.tick(dt)
   t+=dt;force=boost=wind=0
   if(dt>0&&autoplay>=0){
      if(m==='park'&&t>1.74)button(walked?'lift':'eva')
      if(m==='walk'&&t>8.04)button('board')
   }
   if(m==='in'||m==='out')flightPath(m==='out',clock)
   else if(m==='exit'||m==='enter')transfer(m==='exit',clock,dt)
   else if(m==='park')parkCamera()
   else if(m==='walk')stride(dt,clock)
   if(!m)return null
   const local=frame.parent===level.scene
   if(local){
      const pilotPos=m==='walk'?walker.pos:m==='enter'&&t<legSeconds?actor.position:null
      const ptr=pilotPos||frame.position,alt=frame.position.y-pad
      const power=m==='in'||m==='out'?s(alt,0,.49)*(1-(level.shore?s(alt,4.7,12):s(alt,2.8,7.3))):0
      level.tick(clock,dt,cam,ptr,power,localSample,frame.position,pilotPos,fastSun?18:1)
      climate.tick(dt)
      level.shore?.capture(renderer,cam,actor)
   }
   return {scene:local?level.scene:space,force,boost,wind:Math.max(wind,climate.wind),surf:local?Math.max(level.shore?.surf||0,climate.surf):0,quiet:m!=='in'&&m!=='out'}
 }
 let aimed=null
 const tempDir=new V()
 const toPlanet=document.getElementById('f-land')
 let targetRange=0,labelSystem=-1
 function landingLabel(){
    labelSystem=sim.system
    const list=tr(labelSystem===0?'rockySites':'land')
    toPlanet.title=aimed?tr('directLand',moonName(aimed)):handheld.matches?list:tr('chooseKey')+' (L)'
    const range=targetRange>1000?(targetRange/1000).toFixed(1)+' km':Math.round(targetRange)+' m'
    const label=aimed?moonName(aimed)+(handheld.matches?'':' ↓ '+range):list
    toPlanet.setAttribute('aria-label',toPlanet.title)
    const node=toPlanet.querySelector('.destination')
    if(node.textContent!==label)node.textContent=label
    toPlanet.querySelector('kbd').textContent=aimed&&!aimed.satellite?String(aimed.slot+1):'L'
 }
 onLanguageChange(landingLabel)
 function near(guided=false){
    if(guided){
       if(aimed||labelSystem!==sim.system){
          aimed=null;toPlanet.classList.remove('aimed');landingLabel()
       }
       return
    }
    const surfaces=surfacesFor(sim.system)
    const w=contact(sim.pos,surfaces)
    if(w){begin(w);return}
    let best=null,t=Infinity
    for(const body of surfaces){
       const range=tempDir.copy(body.centre).sub(sim.pos).length()
       const alignment=tempDir.normalize().dot(sim.forward)
       const height=range-body.r
       if(height<=approachHeight(body)+2450&&alignment>Math.sqrt(Math.max(0,1-(body.r/range)**2))&&height<t){
          best=body;t=height
       }
    }
    if(labelSystem!==sim.system||aimed!==best||best&&targetRange!==t){
       aimed=best;targetRange=t
       toPlanet.classList.toggle('aimed',!!aimed)
       landingLabel()
    }
 }
 function land(){if(aimed)begin(aimed);else chart(true)}
 return {tick,reset,key,look,wheel,chart,stop,land,near,play,records,
   moon:w=>{stop();begin(surfacesFor(sim.system)[4+w.index])},get aimingMoon(){return !!aimed?.satellite},
   releaseTouch(){view.stick.reset();atlas.releaseTouch();jumpQueued=false},
   get receiver(){
      if(atlas.active||climate.remote||climate.open||autoplay>=0||m!=='walk'&&m!=='park')return ''
      return site?.name==='Moon'?'cvMoon':site?.solarIndex===2?'cvScreen':''
   },
   get touring(){return autoplay>=0},
   get weatherPanel(){return !atlas.active&&climate.open},get directory(){return atlas.open},get earth(){return atlas.active?'atlas':atlas.enabled?'earth':false},
   get active(){return !!m},get choosing(){return choosing||atlas.open},get mode(){return atlas.active?'walk':m}}
}
