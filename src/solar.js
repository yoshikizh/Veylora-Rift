import {Vector3 as V,Quaternion,MathUtils as M} from 'three'
import {systems,solarGap,heading,corridor,maxSpeed,cruiseSpeed} from './systems.js'

// Guided travel compresses the long cruise. The final leg is radial, so cut
// it at the thermal boundary and leave the ship stationary on the safe side.
export class SolarApproach {
 constructor(sim){
   const sys=systems[sim.system],centre=this.centre=sys.star.centre
   this.limit=sys.star.limit
   const from=sim.pos.clone().sub(centre)
   const entry=from.setLength(this.limit+.8).add(centre)
   this.path=corridor(sys,sim.pos,entry,centre).route
   this.length=this.path.getLength()
   this.duration=M.clamp(3.5+this.length/(sys.star.r*.39),3.5,14)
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
   const at=f
   this.path.getPoint(at,sim.pos)
   const gap=solarGap(sim)
   if(gap<0)sim.pos.sub(this.centre).setLength(this.limit).add(this.centre)
   const aim=this.path.getPoint(Math.min(1,at+.025)).lerp(this.centre,M.smoothstep(u,.28,.95))
   this.dir.subVectors(aim,sim.pos).normalize()
   // Drift the bow to port on arrival, framing the limb and its prominences.
   sim.q.slerpQuaternions(this.initial,heading(this.dir),M.smoothstep(u,0,.24))
   sim.q.multiply(this.turn.setFromAxisAngle(Y,.46*M.smoothstep(u,.44,.94)))
   sim.renderQ.copy(sim.q)
   sim.forward.set(0,0,-1).applyQuaternion(sim.q)
   sim.up.set(0,1,0).applyQuaternion(sim.q)
   const speed=12*u*(1-u)**2*this.length/this.duration
   sim.vel.copy(this.dir).multiplyScalar(Math.min(maxSpeed,speed))
   sim.throttle=Math.min(1,speed/cruiseSpeed)
   this.done=u>=1
 }
}
const Y=new V(0,1,0)

// Join a sunlit high pass above the visible clouds. No surface transition.
export class CloudPass{
 constructor(sim,body){
   this.body=body
   const sys=systems[sim.system]
   this.radial=sys.star.centre.clone().sub(body.centre).normalize()
   this.side=new V().crossVectors(Y,this.radial).normalize()
   this.pole=Y.clone().applyAxisAngle(new V(1,0,0),body.tilt)
   if(this.pole.dot(this.radial)<0)this.pole.negate()
   this.entry=this.point(0)
   this.route=corridor(sys,sim.pos,this.entry).route
   this.length=this.route.getLength()
   this.duration=M.clamp(3+this.length/31000,4,12)
   this.initial=sim.renderQ.clone();this.t=0
   sim.pitch=sim.yaw=sim.roll=sim.bank=sim.boost=sim.kick=sim.throttle=0
   sim.events.length=0;sim.vel.setScalar(0)
 }
 point(u){
   const angle=(u-.34)*1.32
   const dir=this.radial.clone().multiplyScalar(Math.cos(angle)).addScaledVector(this.side,Math.sin(angle))
   // Remain above the ring plane even for Uranus and Saturn.
   dir.addScaledVector(this.pole,Math.max(0,.24-dir.dot(this.pole)))
   return dir.setLength(this.body.r*(1.113+2.06*(1-u)**2)).add(this.body.centre)
 }
 step(sim,dt){
   this.t+=dt
   const f=Math.min(1,this.t/this.duration),u=M.smoothstep(this.t-this.duration,0,16)
   const pos=f<1?this.route.getPoint(1-(1-f)**3*(1+3*f)):this.point(u)
   const speed=Math.min(maxSpeed,pos.distanceTo(sim.pos)/Math.max(.001,dt))
   sim.pos.copy(pos)
   const aim=this.body.centre.clone().sub(pos).normalize()
   const tangent=this.point(u+.002).sub(this.point(u)).normalize()
   aim.lerp(tangent,.75*M.smoothstep(u,.16,1)).normalize()
   sim.q.slerpQuaternions(this.initial,heading(aim),M.smoothstep(f,0,.27))
   sim.renderQ.copy(sim.q)
   sim.forward.set(0,0,-1).applyQuaternion(sim.q);sim.up.set(0,1,0).applyQuaternion(sim.q)
   this.done=u===1
   sim.vel.copy(sim.forward).multiplyScalar(this.done?0:speed)
   sim.throttle=Math.min(1,sim.vel.length()/cruiseSpeed)
 }
}
