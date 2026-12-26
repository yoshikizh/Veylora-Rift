import {Vector3 as V, Quaternion, MathUtils as M} from 'three'
import {nadir,sirius,exitPoint,heading,corridor,maxSpeed} from './systems.js'

const {centre,normal,r:rs}=nadir
const {smoothstep,clamp,lerp}=M
const X=new V(1,0,0),Y=new V(0,1,0),Z=new V(0,0,1)
const ease=t=>t*t*t*(10+t*(-15+6*t))
// The camera, pressure sounds and cockpit instruments all use simulation
// seconds. Pausing or opening the chart must freeze the entire sequence.
export const horizonAt=26,blackoutAt=40,restoreAt=42
const crest=(t,at,span)=>Math.exp(-(((t-at)/span)**2))
// World units are compressed for flight. Only the optical calculation uses
// Schwarzschild null rays. This is a local, softened-by-distance flight model.
const lightSpeed=370,mu=.5*lightSpeed**2*rs
export const fieldRadius=20
const field=r=>1-smoothstep(r,15,fieldRadius)
export const pull=r=>mu*field(r)/Math.max(rs,r*rs)**2
const range=pos=>pos.distanceTo(centre)/rs

function steer(sim,q){
 sim.q.copy(q);sim.renderQ.copy(q)
 sim.forward.set(0,0,-1).applyQuaternion(q)
 sim.up.set(0,1,0).applyQuaternion(q)
}
function idle(sim){
 sim.pitch=sim.yaw=sim.roll=sim.bank=sim.kick=sim.throttle=sim.boost=0
 sim.vel.setScalar(0);sim.events.length=0
}
function radial(axis,lat,turn,out){
 return out.copy(axis).applyAxisAngle(normal,turn).multiplyScalar(Math.cos(lat)).addScaledVector(normal,Math.sin(lat))
}

export class NadirFlight{
 constructor(){
   this.axis=new V();this.v=new V();this.rotation=new Quaternion()
   this.anchor=exitPoint(sirius)
   this.reset()
 }
 reset(){
   this.mode='';this.track=null;this.t=0;this.range=Infinity
   this.shipTime=this.baseTime=this.heat=this.tide=this.fade=this.glow=0
   this.rate=1;this.gravity=this.escapeSpeed=0
   this.safeShield=this.safePower=100;this.anchor.copy(exitPoint(sirius))
   this.closePass=false;this.warning=false
 }
 get locked(){return this.mode==='lost'}
 get sequence(){return this.locked?horizonAt+this.t:this.mode==='dive'?this.t:-1}
 get strain(){
   const s=this.sequence
   if(s<0)return .24*this.tide
   return .82*crest(s,10.2,1.62)+.42*crest(s,16.5,1.3)+.55*crest(s,24.7,2.1)
     +.67*crest(s,25.9,.16)+.74*crest(s,36.8,2.3)+.57*crest(s,38.5,.16)
 }
 get near(){return this.range<=fieldRadius}
 get watching(){return this.near||!!this.mode}
 cancel(){
   if(!this.locked){this.mode='';this.track=null}
 }
 guide(sim,action){
   if(!sim.system||this.locked||range(sim.pos)<=1)return
   if(action!=='approach'&&(!this.near||this.mode===action))return
   const offset=this.v.subVectors(sim.pos,centre).normalize()
   this.side=offset.dot(normal)<0?-1:1
   this.lat=Math.asin(clamp(offset.dot(normal),-1,1))
   this.axis.copy(offset).projectOnPlane(normal)
   if(this.axis.lengthSq()<1e-7)this.axis.set(0,0,1).projectOnPlane(normal)
   this.axis.normalize()
   this.initial=sim.renderQ.clone()
   this.start=range(sim.pos);this.t=0;this.mode=action;this.track=null
   if(action==='approach'){
      const target=radial(this.axis,.145*this.side,0,new V()).multiplyScalar(rs*12).add(centre)
      if(this.start>16)this.track=corridor(sirius,sim.pos,target,centre).route
      this.duration=clamp(3.6+sim.pos.distanceTo(target)/530,3.6,12)
   }else this.duration=action==='dive'?horizonAt:5.8
   idle(sim)
 }
 // Keep lateral momentum when the pilot cuts thrust. Braking applies drag,
 // not a position lock. In the well, cap engine speed to leave time to steer.
 drift(sim,dt,k){
   const r=range(sim.pos)
   if(r>=fieldRadius)return false
   const gain=field(r),speed=lerp(maxSpeed,335,gain)
   const power=clamp(Math.abs(sim.throttle)*3+sim.boost+Math.abs(k.lift||0),0,1)
   const drag=k.brake?5.8:lerp(2.74,1.55*power,gain)
   sim.vel.lerp(sim.aim.clampLength(0,speed),1-Math.exp(-dt*drag))
   sim.vel.clampLength(0,speed+95).addScaledVector(this.v.subVectors(centre,sim.pos).normalize(),pull(r)*dt)
   return true
 }
 capture(sim){
   if(this.locked||range(sim.pos)>1)return
   this.mode='lost';this.t=0;this.track=null;this.range=1
   this.axis.subVectors(sim.pos,centre).normalize()
   this.initial=sim.renderQ.clone()
   idle(sim);sim.events.push('horizon')
 }
 // Guidance is a camera-friendly tour. Releasing it inherits the tangent
 // velocity of the last segment, not an artificial kick toward the centre.
 fly(sim,dt){
   this.t+=dt;sim.events.length=0
   if(this.locked){
      // Beyond the horizon this is a visual epilogue. The flight controls
      // cannot change the trajectory or teleport the ship back out.
      const t=this.t,s=this.sequence,u=clamp(t/(blackoutAt-horizonAt),0,1)
      this.fade=smoothstep(s,blackoutAt-1.2,blackoutAt)
      sim.pos.copy(centre).addScaledVector(this.axis,rs*(1-.91*u))
      const roll=.38*Math.sin(t*.64)+1.04*smoothstep(t,1,6)-1.76*smoothstep(t,7,13)
      sim.q.copy(this.initial).multiply(this.rotation.setFromAxisAngle(Z,roll))
      sim.q.multiply(this.rotation.setFromAxisAngle(Y,.17*Math.sin(t*.71)*(1-u)))
      sim.q.multiply(this.rotation.setFromAxisAngle(X,.09*Math.sin(t*.91)*(1-u)))
      steer(sim,sim.q)
      if(s>=restoreAt){
         idle(sim);sim.pos.copy(this.anchor)
         sim.shield=this.safeShield;sim.energy=this.safePower;sim.hot=false
         sim.quiet=sim.cooldown=0
         steer(sim,heading(this.v.subVectors(centre,sim.pos).normalize()))
         this.mode='';this.fade=0;this.closePass=false;this.warning=false
         sim.events.push('recovered')
      }
      return
   }
   const u=Math.min(1,this.t/this.duration),f=ease(u)
   let yaw=0,bank=0,r,lat,angle
   sim.old.copy(sim.pos)
   if(this.mode==='approach'){
      r=lerp(this.start,12,f);lat=lerp(this.lat,.145*this.side,f);angle=0
      sim.throttle=.45*Math.sin(Math.PI*u)
   }else if(this.mode==='orbit'){
      angle=.183*(this.t-.85*(1-Math.exp(-this.t/.85)))
      const low=.5-.5*Math.cos(angle)
      r=12-4.65*low
      lat=this.side*(.145+.31*Math.sin(angle)**2-.099*low)
      bank=.085*Math.sin(angle*2)
   }else if(this.mode==='dive'){
      // A logarithmic spiral keeps the last few radii in view. Slice
      // through the disc, emerge below it and bank along the photon ring.
      const t=this.t
      r=this.start**(1-u*u*(1.8-.8*u))
      angle=t*(.145+.34*u*u)
      lat=lerp(this.lat,this.side*(.29-.57*smoothstep(t,6.4,13.6)+.68*smoothstep(t,14,22)),smoothstep(t,0,6))
      yaw=-.17*smoothstep(t,1,6)-.49*smoothstep(t,6,11)+.38*smoothstep(t,12,17)-.57*smoothstep(t,18,26)
      bank=this.side*(-.55*smoothstep(t,0,7)+1.56*smoothstep(t,7,13)-1.87*smoothstep(t,13,21)+1.22*smoothstep(t,22,26))
      sim.throttle=.33*crest(t,3,1.8)+.16*crest(t,11,1.5)
   }else{
      r=lerp(this.start,21,1-(1-u)**3*(1+2*u))
      angle=-.78*f;lat=lerp(this.lat,.21*this.side,f)
      sim.throttle=-.38*(1-u)
      sim.boost=.84*Math.sin(Math.PI*u)
   }
   if(this.track){
      // Preserve the final few radii of the approach from distant planets.
      const along=this.start>300?1-Math.expm1((1-f)*Math.log(this.start/12))/(this.start/12-1):f
      this.track.getPoint(along,sim.pos)
   }
   else radial(this.axis,lat,angle,sim.pos).multiplyScalar(r*rs).add(centre)
   sim.vel.subVectors(sim.pos,sim.old).multiplyScalar(1/dt).clampLength(0,maxSpeed)
   const aim=heading(this.v.subVectors(centre,sim.pos).normalize())
   aim.multiply(this.rotation.setFromAxisAngle(Y,yaw)).multiply(this.rotation.setFromAxisAngle(Z,bank))
   if(this.mode!=='orbit')aim.slerp(this.initial,1-smoothstep(this.t,0,1.35))
   steer(sim,aim)
   if(u===1&&this.mode==='approach'){
      this.mode='orbit';this.t=0;this.track=null;idle(sim);sim.events.push('orbital')
   }else if(u===1&&this.mode==='escape'){
      this.cancel();idle(sim);this.closePass=true
   }else if(u===1&&this.mode==='dive'){
      sim.pos.lerp(centre,.0001);this.capture(sim)
   }
 }
 monitor(sim,dt){
   const r=this.range=range(sim.pos)
   if(r>fieldRadius&&!this.locked&&sim.pos.distanceTo(sirius.gate.centre)>sirius.gate.r*1.4){
      this.anchor.copy(sim.pos);this.safePower=sim.energy;this.safeShield=sim.shield
   }
   if(r<13)this.closePass=true
   if(this.closePass&&r>=fieldRadius&&!this.mode){
      this.closePass=false;sim.events.push('escaped')
   }
   const gap=Math.abs(this.v.subVectors(sim.pos,centre).dot(normal))/rs
   const disc=smoothstep(r,2.1,4)*(1-smoothstep(r,7,14))*Math.exp(-gap*.88)
   this.tide=(1-smoothstep(r,1,6))**2
   this.heat=Math.min(1,disc+.64*this.tide)
   this.glow=1-smoothstep(r,5,25)
   this.gravity=pull(r)
   this.escapeSpeed=lightSpeed/Math.sqrt(Math.max(1,r))
   // Local proper time vs a distant reference. Bound the divergence for
   // the instrument display. No remote measurements after loss of signal.
   const beta=Math.min(.925,sim.vel.length()/lightSpeed)
   this.rate=lerp(1,1/Math.sqrt(Math.max(.003,(1-1/Math.max(r,1))*(1-beta*beta))),field(r))
   if(this.locked)return
   this.shipTime+=dt;this.baseTime+=dt*this.rate
   if(this.heat>.12){
      sim.quiet=0
      sim.shield=Math.max(Math.min(14,sim.shield),sim.shield-dt*(this.heat-.12)*9)
   }else if(this.mode)sim.shield=Math.min(100,sim.shield+dt*3)
   if(this.mode){
      sim.energy=clamp(sim.energy+dt*(7-24*sim.boost),0,100)
      if(sim.energy>=27)sim.hot=false
   }
   if(r<4.3&&!this.warning){sim.events.push('tidal');this.warning=true}
   if(r>6)this.warning=false
 }
}
