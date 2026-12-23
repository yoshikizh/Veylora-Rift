import {Vector3 as V,MathUtils as M,Euler,Quaternion} from 'three'
import {systems,gateRoute,heading,exitPoint,spaceFar,cruiseSpeed,maxSpeed,speedFactor} from './systems.js'

export const duration=12.7
export function pulseAt(u,peak,width){return Math.exp(-(((u-peak)/width)**2))}

// Keep the central flight path, moon and mouth in view on narrow displays.
export function lens(aspect){
 const fov=M.clamp(Math.atan(.704/aspect)*360/Math.PI,57,94)
 const compact=1-M.smoothstep(aspect,.85,1.32)
 const range=(1+.114*compact)*Math.max(1,1.03/aspect)*Math.tan(57*Math.PI/360)/Math.tan(fov*Math.PI/360)
 return {fov,range,rise:2.45*compact}
}
// Split guided approach from capture, so flying into the mouth by hand and
// taking the guided path share one transition and identical exit conditions.
export class Jump {
 constructor(sim,manual=false){
   this.origin=sim.system
   this.mouth=systems[this.origin].gate
   this.target=systems[1-this.origin]
   this.mode='approach';this.u=0;this.t=0
   this.orientation=sim.renderQ.clone()
   this.range=sim.pos.distanceTo(this.mouth.centre)
   this.time=M.clamp(4.35+this.range*.00104,3.85,9.1)
   this.swap=false;this.done=false
   this.dir=new V();this.roll=new Quaternion()
   this.path=gateRoute(systems[this.origin],sim.pos).route
   this.length=this.path.getLength()
   this.end=Math.max(0,1-this.mouth.r*.999/Math.max(.1,this.length))
   if(manual||this.range<=this.mouth.r)this.capture(sim)

 }
 capture(sim){
    this.mode='tunnel';this.t=this.u=0
    this.orientation.copy(sim.renderQ)
    this.stop(sim)
 }
 stop(sim){
   sim.pitch=sim.yaw=sim.roll=sim.bank=sim.kick=sim.throttle=sim.boost=0
   sim.events.length=0;sim.vel.setScalar(0)
   sim.q.copy(sim.renderQ)
 }
 step(sim,dt){
    this.t+=dt
    if(this.mode==='approach'){
       const u=this.u=Math.min(1,this.t/this.time)
       // Decelerate at the lens, leaving the last third for the apparent sky to open.
       const f=this.end*(.91*(1-(1-u)**3*(1+3*u))+.09*u)
       const aim=this.path.getPoint(Math.min(1,f+.048))
       this.path.getPoint(f,sim.pos)
       this.dir.subVectors(aim,sim.pos)
       if(this.dir.lengthSq()>.001){
          this.dir.normalize()
          sim.q.slerpQuaternions(this.orientation,heading(this.dir),M.smoothstep(u,0,.246))
          sim.renderQ.copy(sim.q)
          sim.forward.set(0,0,-1).applyQuaternion(sim.q)
          sim.up.set(0,1,0).applyQuaternion(sim.q)
       }
       sim.vel.copy(this.dir).multiplyScalar(Math.min(maxSpeed,(.09+10.92*u*(1-u)**2)*this.end*this.length/this.time))
       if(u===1||sim.pos.distanceTo(this.mouth.centre)<=this.mouth.r)this.capture(sim)
    }else{
       this.u=Math.min(1,this.t/duration)
       if(this.u>=.54&&!this.swap){
          sim.system=1-this.origin
          sim.pos.copy(exitPoint(this.target))
          sim.q.identity();sim.renderQ.identity()
          sim.forward.set(0,0,-1);sim.up.set(0,1,0)
          this.swap=true
       }
       if(this.u===1){
          this.done=true
          this.stop(sim)
          sim.throttle=(sim.system?.036:.16)/speedFactor;sim.vel.copy(sim.forward).multiplyScalar(sim.throttle*cruiseSpeed)
       }
    }
 }
 camera(cam,frame,sim){
   const u=this.u,tunnel=this.mode==='tunnel'
   const f=tunnel?Math.sin(u*Math.PI):0
   const dive=tunnel?1:M.smoothstep(1-sim.pos.distanceTo(this.mouth.centre)/(this.mouth.r*6),0,.83)
   const rush=tunnel?pulseAt(u,.215,.09)+pulseAt(u,.772,.058):0
   const pivot=tunnel?this.orientation.clone().slerp(new Quaternion(),M.smoothstep(u,.28,.52)):sim.renderQ
   cam.near=.42;cam.far=spaceFar
   const base=lens(cam.aspect),shift=1-M.smoothstep(u,.64,.96)
   const close=tunnel?shift:dive
   const shake=.072*rush
   const lateral=tunnel?f*3.74*Math.sin(u*8):Math.sin(u*Math.PI)**2*2.85
   cam.position.set(lateral+shake*Math.sin(u*341),5.9+base.rise*(1-f)+close*1.1-2.4*f+shake*Math.cos(u*263),20.7+f*7.6+3.8*rush)
     .multiplyScalar(base.range).applyQuaternion(pivot)
   cam.quaternion.copy(pivot);cam.rotateX(-.14+f*.068+.028*close)
   frame.quaternion.copy(pivot)
   if(tunnel){
     const sign=this.origin===0?-1:1
     const roll=sign*f*(.61*Math.sin(u*9.6)+.19)
     frame.quaternion.multiply(this.roll.setFromEuler(new Euler(.087*f*Math.cos(u*13.),.111*f*Math.sin(u*8),roll)))
     cam.rotateZ(-roll*.35)
   }
   const delta=tunnel?9*close+18*f+12*rush-8*pulseAt(u,.69,.044):9*dive-4.3*Math.sin(u*Math.PI)**2
   cam.fov=base.fov+delta*(1-(base.fov-57)*.017)
   cam.updateProjectionMatrix()
 }
}
