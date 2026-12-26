import {Vector3 as V,Quaternion as Q,Euler,MathUtils as M,Color} from 'three'
import {systems,heading,corridor,maxSpeed,cruiseSpeed} from './systems.js'

import {atmosphere,events,stormNames,probes} from './atmospheric-paths.js'

export {events,stormNames}
export const stormRoutes=['jupiter','saturn','uranus','neptune','halo','crimson']
const {damp,smoothstep:ramp,lerp,clamp}=M
const cruise=43
const weather=[
 // Wind scale (m/s) and pressure envelope (bar) are illustrative, not measurements.
 {jet:186,bar:9,light:0xffac75},
 {jet:151,bar:7,light:0xffd088},
 {jet:205,bar:5,light:0x91ede5},
 {jet:510,bar:6,light:0x879fff},
 {jet:345,bar:8,light:0x7fddff},
 {jet:435,bar:12,light:0xff98cc}
]
const axis=new V(1,0,0)
const tau=2*Math.PI

// The approach uses orbital coordinates. Within the clouds we integrate in
// a moving local frame to resolve metres without losing precision at orbital scale.
export class GiantDive{
 constructor(sim,body,special=false){
   this.mode=Number(special)
   this.eye=new V();this.course=new V()
   this.sweep=this.change=this.sleet=0
   this.body=body
   this.kind=body.storm
   this.profile=weather[this.kind]
   this.tint=new Color(this.profile.light)
   this.gentle=globalThis.matchMedia?.('(prefers-reduced-motion: reduce)').matches
   const pole=new V(0,1,0).applyAxisAngle(axis,body.tilt)
   const sun=body.star.centre.clone().sub(body.centre).normalize()
   const equator=sun.clone().addScaledVector(pole,-sun.dot(pole)).normalize()
   const season=Math.sign(sun.dot(pole)||1)
   const lat=(this.probe?[.999,.24,.74*season,-.37]:special?[.18,.56,.67*season,-.43,.46,-.15]:[-.33,.999,.82*season,-.25,.38,-.46])[this.kind]
   this.normal=equator.clone().multiplyScalar(Math.sqrt(1-lat*lat)).addScaledVector(pole,lat)
   this.entry=this.normal.clone().multiplyScalar(body.r*1.48).add(body.centre)
   this.route=corridor(systems[sim.system],sim.pos,this.entry).route
   this.duration=clamp(3+this.route.getLength()/32000,4,11)
   this.initial=sim.renderQ.clone()
   this.base=heading(this.normal.clone().negate())
   this.rotation=new Q();this.euler=new Euler()
   // Phase the rotating spot onto the sunlit entry meridian during cruise.
   this.phase=body.phaseOffset||0
   if(!special&&(this.kind===0||this.kind===3)){
     const longitude=equator.applyAxisAngle(axis,-body.tilt)
     this.spot=Math.atan2(longitude.x,longitude.z)+Math.asin(.13/Math.sqrt(1-lat*lat))
   }
   this.track=new V()
   this.t=this.age=this.cover=this.depth=this.wind=this.gust=this.flash=this.bank=0
   this.time=this.leave=this.exit=this.yaw=this.pitch=this.power=this.burst=0
   this.stage='compressed'
   this.done=this.abort=this.snap=this.thunder=false
   sim.pitch=sim.yaw=sim.roll=sim.bank=sim.boost=sim.kick=sim.throttle=0
   sim.events.length=0;sim.vel.setScalar(0)
 }
 get approaching(){return this.t<this.duration}
 skip(){if(this.approaching){this.t=this.duration;this.snap=true}}
 get special(){return this.mode===1}
 get probe(){return this.mode===2}
 get next(){return (this.mode+1)%(this.kind<probes.length?3:2)}
 get title(){return [stormNames,events,probes][this.mode][this.kind]}
 get action(){return [stormNames,events,probes][this.next][this.kind]}
 get legend(){
    if(this.kind>=4)return 'fictionModel'
    if(this.probe)return this.kind%2?'modelHypothesis':'irModel'
    return this.special&&this.kind===0?'modelHypothesis':'stormSim'
 }
 get probeInfo(){return ['irScan','pressureModel','highLayer','pressureModel'][this.kind]}
 get changing(){return this.change>0}
 toggleWeather(){
    if(this.done||this.leave||this.changing)return
    if(this.age<=3.55)this.mode=this.next
    else this.change=.001
 }
 updateWeather(dt){
    if(!this.change)return
    const last=this.change
    this.change+=dt
    if(last<1&&this.change>=1){
       // Change region inside a bank of completely opaque cloud.
       this.mode=this.next
       this.age=7.05;this.burst=0;this.track.setScalar(0)
    }
    this.sweep=ramp(this.change,0,.82)*(1-ramp(this.change,1.12,2.07))
    if(this.change>=2.07)this.change=0
 }
 ascend(){
   if(this.abort||this.leave)return
   this.abort=true;this.change=this.sweep=0
   if(this.approaching||!this.age)this.done=true
   else this.startExit()
 }
 startExit(){
   this.leave=this.age
   this.exitTime=2+7*this.cover
   this.fromDepth=this.depth
   this.fromRadius=this.radius
 }
 step(sim,dt,controls){
   this.thunder=false
   if(this.done){this.release(sim);return}
   if(this.approaching||this.snap){
      this.t=Math.min(this.duration,this.t+dt)
      const u=this.t/this.duration
      const p=this.route.getPoint(1-(1-u)**3*(1+3*u))
      const speed=Math.min(maxSpeed,p.distanceTo(sim.pos)/dt)
      sim.pos.copy(p)
      if(this.spot!=null){
         // Unwrap once and compensate for the planet's rotation during flight.
         const spin=.014*(this.body.cloudTime||0)
         this.startSpin??=spin
         const offset=M.euclideanModulo(this.spot-this.startSpin-this.phase+Math.PI,tau)-Math.PI
         this.body.phaseOffset=this.phase+(offset+this.startSpin-spin)*ramp(u,0,.94)
      }
      const aim=heading(this.body.centre.clone().sub(p).normalize())
      sim.q.slerpQuaternions(this.initial,aim,ramp(u,0,.24))
      sim.throttle=Math.min(1,speed/cruiseSpeed)
      this.pose(sim,speed)
      this.snap=false
      return
   }
   this.age+=dt
   if(!this.leave)this.updateWeather(dt)
   if(this.age>=cruise&&!this.leave&&!this.changing)this.startExit()
   const a=this.age,exit=this.exit=this.leave?ramp(a-this.leave,0,this.exitTime):0
   this.depth=this.leave?this.fromDepth*(1-exit):ramp(a,4,cruise)
   this.radius=this.leave?lerp(this.fromRadius,1.41,exit):1.48-.477*ramp(a,0,8)-.014*this.depth
   this.cover=1-ramp(this.radius,1.058,1.341)
   const input=controls.brake?-.95:controls.boost?1.55:controls.accel||0
   this.power=damp(this.power,input,3,dt)
   this.time+=dt*(1+this.power*.45)
   this.yaw=damp(this.yaw,controls.yaw||0,3,dt)
   this.pitch=damp(this.pitch,clamp((controls.pitch||0)+(controls.lift||0),-1,1),3,dt)
   this.bank=damp(this.bank,controls.roll||0,3,dt)
   const flow=1+this.power*.49
   this.track.x=clamp(this.track.x+this.yaw*flow*dt*1.32,-4,4)
   this.track.y=clamp(this.track.y+this.pitch*flow*dt*.62,-1.36,1.36)
   this.track.z=clamp(this.track.z-this.power*dt*.39,-2.81,2.81)
   atmosphere(this)
   const f=this.time
   sim.pos.copy(this.normal).multiplyScalar(this.body.r*this.radius).add(this.body.centre)
   const roll=-.35*this.yaw-.77*this.bank+(this.gentle?.036:.247)*Math.sin(f*.72)*this.gust
   const pitch=.32*this.pitch+(this.gentle?.009:.072)*this.gust*Math.cos(2.8*f)
   const yaw=-.45*this.yaw+.12*Math.sin(f*.43)*this.gust
   this.euler.set(pitch*this.cover,yaw*this.cover+1.19*exit,roll*this.cover,'YXZ')
   sim.q.copy(this.base).multiply(this.rotation.setFromEuler(this.euler))
   sim.kick=this.gentle?0:.33*this.gust+.34*this.flash
   sim.boost=Math.max(0,this.power*.57)*this.cover
   sim.throttle=(.6+.28*this.power)*(1-exit)
   this.pose(sim,(185+this.jet*.46+this.power*96)*(1-exit))
   if(exit>=1){this.done=true;this.release(sim)}
 }
 pose(sim,speed){
   sim.renderQ.copy(sim.q)
   sim.forward.set(0,0,-1).applyQuaternion(sim.q)
   sim.up.set(0,1,0).applyQuaternion(sim.q)
   sim.vel.copy(sim.forward).multiplyScalar(speed)
 }
 release(sim){
   sim.vel.setScalar(0)
   sim.throttle=sim.boost=sim.kick=0
 }
}
