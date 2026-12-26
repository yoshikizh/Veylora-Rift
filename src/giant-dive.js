import {Vector3 as V,Quaternion as Q,Euler,MathUtils as M,Color} from 'three'
import {systems,heading,corridor,maxSpeed,cruiseSpeed} from './systems.js'

export const stormRoutes=['jupiter','saturn','uranus','neptune','halo','crimson']
export const stormNames=['redSpot','hexJet','polarMist','darkSpot','twinVortex','crimsonShear']
const {damp,smoothstep:ramp,lerp,clamp}=M
const cruise=38
const weather=[
 // Wind scale (m/s) and pressure envelope (bar) are illustrative, not measurements.
 {jet:165,bar:9,light:0xffac75,bursts:[12.8,19.3,24.5,28.1,34.2,37]},
 {jet:127,bar:7,light:0xffd088,bursts:[19,26.4,31,36.2]},
 {jet:205,bar:5,light:0x91ede5,bursts:[]},
 {jet:510,bar:6,light:0x879fff,bursts:[]},
 {jet:345,bar:8,light:0x7fddff,bursts:[11.4,17.6,18.8,25.2,34.9]},
 {jet:435,bar:12,light:0xff98cc,bursts:[10.5,16.1,22.9,24.5,29.5,33.1,36.3]}
]
const axis=new V(1,0,0)
const tau=2*Math.PI

// The approach uses orbital coordinates. Within the clouds we integrate in
// a moving local frame to resolve metres without losing precision at orbital scale.
export class GiantDive{
 constructor(sim,body){
   this.body=body
   this.kind=body.storm
   this.profile=weather[this.kind]
   this.tint=new Color(this.profile.light)
   this.gentle=globalThis.matchMedia?.('(prefers-reduced-motion: reduce)').matches
   const pole=new V(0,1,0).applyAxisAngle(axis,body.tilt)
   const sun=body.star.centre.clone().sub(body.centre).normalize()
   const equator=sun.clone().addScaledVector(pole,-sun.dot(pole)).normalize()
   const lat=[-.33,.999,.82*Math.sign(sun.dot(pole)||1),-.25,.38,-.46][this.kind]
   this.normal=equator.clone().multiplyScalar(Math.sqrt(1-lat*lat)).addScaledVector(pole,lat)
   this.entry=this.normal.clone().multiplyScalar(body.r*1.48).add(body.centre)
   this.route=corridor(systems[sim.system],sim.pos,this.entry).route
   this.duration=clamp(3+this.route.getLength()/32000,4,11)
   this.initial=sim.renderQ.clone()
   this.base=heading(this.normal.clone().negate())
   this.rotation=new Q();this.euler=new Euler()
   // Phase the rotating spot onto the sunlit entry meridian during cruise.
   this.phase=body.phaseOffset||0
   if(this.kind===0||this.kind===3){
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
 ascend(){
   if(this.abort||this.leave)return
   this.abort=true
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
   if(this.age>=cruise&&!this.leave)this.startExit()
   const a=this.age,exit=this.exit=this.leave?ramp(a-this.leave,0,this.exitTime):0
   this.depth=this.leave?this.fromDepth*(1-exit):ramp(a,4,cruise)
   this.radius=this.leave?lerp(this.fromRadius,1.41,exit):1.48-.477*ramp(a,0,8)-.014*this.depth
   this.cover=1-ramp(this.radius,1.058,1.341)
   this.stage=this.leave?'stormRise':a<7?'cloudEntry':a<21?stormNames[this.kind]:a<30?'shearZone':'deepDeck'
   const input=controls.brake?-.95:controls.boost?1.55:controls.accel||0
   this.power=damp(this.power,input,3,dt)
   this.time+=dt*(1+this.power*.45)
   this.yaw=damp(this.yaw,controls.yaw||0,3,dt)
   this.pitch=damp(this.pitch,clamp((controls.pitch||0)+(controls.lift||0),-1,1),3,dt)
   this.bank=damp(this.bank,controls.roll||0,3,dt)
   const flow=1+this.power*.49
   this.track.x=clamp(this.track.x+this.yaw*flow*dt*1.32,-4,4)
   this.track.y=clamp(this.track.y+this.pitch*flow*dt*.62,-1.36,1.36)
   this.track.z-=dt*(.64+.79*this.depth)*flow
   const f=this.time,beat=.5+.28*Math.sin(f*1.6)+.22*Math.cos(f*3.8)
   this.gust=this.cover*(.15+.85*ramp(a,7,21))*(.42+.58*beat)
   this.wind=this.cover*(.26+.73*this.gust+.32*this.depth)
   this.pressure=.09*(this.profile.bar/.09)**this.depth
   this.jet=this.profile.jet*(.26+.38*this.depth+.36*this.gust)
   const bursts=this.profile.bursts
   if(!this.leave&&a>=bursts[this.burst]){
     this.burst++;this.thunder=true
   }
   const delay=a-(bursts[this.burst-1]??-10)
   this.flash=(Math.exp(-delay*7.8)+.52*Math.exp(-Math.abs(delay-.24)*17))*this.cover*(this.gentle?.21:1)
   sim.pos.copy(this.normal).multiplyScalar(this.body.r*this.radius).add(this.body.centre)
   const roll=-.35*this.yaw-.77*this.bank+.24*Math.sin(f*.72)*this.gust
   const pitch=.32*this.pitch+.072*this.gust*Math.cos(2.8*f)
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
