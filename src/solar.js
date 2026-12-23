import {Vector3 as V,Quaternion,MathUtils as M} from 'three'
import {home,solarLimit,solarGap,heading,corridor,maxSpeed,cruiseSpeed} from './systems.js'

// Guided travel compresses the long cruise. The final leg is radial, so cut
// it at the thermal boundary and leave the ship stationary on the safe side.
export class SolarApproach {
 constructor(sim){
   const centre=home.star.centre
   this.path=corridor(home,sim.pos,centre,centre).route
   this.length=this.path.getLength()
   this.travel=Math.max(0,this.length-solarLimit-.8)
   this.duration=M.clamp(4+this.travel/17000,4,14)
   this.initial=sim.renderQ.clone()
   this.turn=new Quaternion()
   this.dir=new V();this.t=0;this.done=false
   sim.pitch=sim.yaw=sim.roll=sim.bank=sim.boost=sim.kick=sim.throttle=0
   sim.events.length=0;sim.vel.setScalar(0)
 }
 step(sim,dt){
   this.t+=dt
   const u=Math.min(1,this.t/this.duration)
   const f=1-(1-u)**3*(1+3*u)
   const at=f*this.travel/this.length
   this.path.getPoint(at,sim.pos)
   const gap=solarGap(sim)
   if(gap<0)sim.pos.sub(home.star.centre).setLength(solarLimit).add(home.star.centre)
   const aim=this.path.getPoint(Math.min(1,at+.045))
   this.dir.subVectors(aim,sim.pos).normalize()
   // Drift the bow to port on arrival, framing the limb and its prominences.
   sim.q.slerpQuaternions(this.initial,heading(this.dir),M.smoothstep(u,0,.24))
   sim.q.multiply(this.turn.setFromAxisAngle(Y,.46*M.smoothstep(u,.44,.94)))
   sim.renderQ.copy(sim.q)
   sim.forward.set(0,0,-1).applyQuaternion(sim.q)
   sim.up.set(0,1,0).applyQuaternion(sim.q)
   const speed=12*u*(1-u)**2*this.travel/this.duration
   sim.vel.copy(this.dir).multiplyScalar(Math.min(maxSpeed,speed))
   sim.throttle=Math.min(1,speed/cruiseSpeed)
   this.done=u>=1
 }
}
const Y=new V(0,1,0)
