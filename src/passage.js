import {Vector3 as V,MathUtils as M,Euler,Quaternion} from 'three'
import {systems,gateRoute,heading,exitPoint,spaceFar,cruiseSpeed,maxSpeed,speedFactor} from './systems.js'

// Preserve the throat's original timing. The second leg is a cinematic
// speed scale, never a velocity applied to flight physics or collisions.
export const tunnelDuration=12.7, lightDuration=10.3
export const duration=tunnelDuration+lightDuration
export const lightAt=3.25, brakeAt=7.45
// Spin up the forward star field inside the throat, on the same clock.
const rampAt=-2.75,clearAt=brakeAt+1.48

// Integral of smoothstep. Each star advances by the same distance at any FPS.
function travel(t,start,end){
   const u=M.clamp((t-start)/(end-start),0,1)
   return (end-start)*u*u*u*(1-.5*u)+Math.max(0,t-end)
}
function lightProfile(t){
   const up=M.smoothstep(t,rampAt,lightAt),down=M.smoothstep(t,brakeAt,lightDuration)
   const surge=pulseAt(t,lightAt,.34),brake=pulseAt(t,brakeAt+.47,.45)
   const speed=up-down
   const distance=travel(t,rampAt,lightAt)-travel(t,brakeAt,lightDuration)
   const blend=M.smoothstep(t,rampAt,0)
   // Unbend the cubemap before crossfading to the live scene. Blending
   // while their projections differ shows a second copy of each planet.
   const optics=speed*(1-M.smoothstep(t,brakeAt,clearAt))
   // Reveal live geometry as soon as the lens has straightened.
   const fade=blend*(1-M.smoothstep(t,clearAt,clearAt+.32))
   const carry=blend*(1-M.smoothstep(t,0,lightAt-.28))
   return {t,speed,optics,distance,fade,carry,surge,brake}
}
export function pulseAt(u,peak,width){return Math.exp(-(((u-peak)/width)**2))}

// Keep the central flight path, moon and mouth in view on narrow displays.
export function lens(aspect){
 const fov=M.clamp(Math.atan(.704/aspect)*360/Math.PI,57,94)
 const compact=1-M.smoothstep(aspect,.85,1.32)
 const range=(1+.114*compact)*Math.max(1,1.03/aspect)*Math.tan(57*Math.PI/360)/Math.tan(fov*Math.PI/360)
 // Give the pilot a view above the ship, leaving the bottom clear for thumbs.
 const portrait=1-M.smoothstep(aspect,.52,.87)
 return {fov,range,rise:2.45*compact+1.25*portrait}
}
// Split guided approach from capture, so flying into the mouth by hand and
// taking the guided path share one transition and identical exit conditions.
export class Jump {
 constructor(sim,manual=false,gate=systems[sim.system].gate){
   this.origin=sim.system
   this.mouth=gate
   this.exit=gate.peer
   this.target=systems[this.exit.system]
   this.mode='approach';this.u=0;this.t=0
   this.orientation=sim.renderQ.clone()
   this.range=sim.pos.distanceTo(this.mouth.centre)
   this.time=M.clamp(4.35+this.range*.00104,3.85,9.1)
   this.swap=false;this.done=false;this.light=null
   this.dir=new V();this.roll=new Quaternion()
   this.path=gateRoute(systems[this.origin],sim.pos,gate).route
   this.length=this.path.getLength()
   this.end=Math.max(0,1-this.mouth.r*.999/Math.max(.1,this.length))
   if(manual||this.range<=this.mouth.r)this.capture(sim)

 }
 get inTransit(){return this.mode!=='approach'}
 get progress(){return this.inTransit?Math.min(1,this.t/duration):this.u}
 get phase(){
    if(this.mode==='approach')return 'approach'
    if(this.mode==='tunnel')return this.u<.19?'enterRift':'inRift'
    return this.light.t<lightAt?'lightAccel':this.light.t<brakeAt?'lightCruise':'lightBrake'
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
       this.u=Math.min(1,this.t/tunnelDuration)
       const elapsed=this.t-tunnelDuration
       if(elapsed>=rampAt)this.light=lightProfile(Math.min(lightDuration,elapsed))
       if(this.u===1)this.mode='lightspeed'
       if(this.u>=.54&&!this.swap){
          sim.system=this.exit.system
          sim.pos.copy(exitPoint(this.target,this.exit))
          sim.q.identity();sim.renderQ.identity()
          sim.forward.set(0,0,-1);sim.up.set(0,1,0)
          this.swap=true
       }
       if(this.t>=duration){
          this.done=true
          this.stop(sim)
          sim.throttle=(sim.system?.036:.16)/speedFactor;sim.vel.copy(sim.forward).multiplyScalar(sim.throttle*cruiseSpeed)
       }
    }
 }
 // Frame the vanishing point above the wings. A short push in precedes the
 // snap to a wider lens. End on the exact chase transform for either system.
 lightCamera(cam,frame){
    const {t,speed,surge,brake,carry}=this.light,base=lens(cam.aspect)
    const sign=this.origin===0?-1:1
    const beat=Math.sin(Math.PI*t/lightDuration)
    const recoil=M.smoothstep(t,lightAt-.42,lightAt+.48)
    const pull=M.smoothstep(t,0,lightAt-.28)*(1-recoil)
    const coast=recoil*(1-M.smoothstep(t,brakeAt,lightDuration))
    const kick=pulseAt(t,lightAt+.47,.72)*beat
    const tremor=beat*(.02*coast+.089*surge+.035*brake)
    const bank=sign*beat*(.14*Math.sin(t*1.04)-.08*speed)
    const x=sign*beat*(1.84*Math.sin(.98*t)+.82*speed)
    cam.position.set(x+tremor*Math.sin(97*t),5.9+base.rise-1.12*pull+.64*coast+tremor*Math.cos(115*t),
       20.7+2.25*carry-3.1*pull+4.85*coast+5.5*kick+1.5*brake*beat).multiplyScalar(base.range)
    cam.quaternion.identity()
    cam.rotateY(.025*x);cam.rotateX(-.14+.026*pull-.017*coast)
    cam.rotateZ(-bank*.37)
    frame.quaternion.setFromEuler(new Euler(.035*beat*Math.cos(2*t),.038*x,bank))
    cam.fov=base.fov+(10*carry-6.4*pull+18*coast+17*kick+4.5*brake*beat)*(1-(base.fov-57)*.017)
    cam.updateProjectionMatrix()
 }
 camera(cam,frame,sim){
   if(this.mode==='lightspeed')return this.lightCamera(cam,frame)
   const u=this.u,tunnel=this.mode==='tunnel'
   const carry=this.light?.carry??0
   const f=tunnel?Math.sin(u*Math.PI)*(1-carry):0
   const dive=tunnel?1:M.smoothstep(1-sim.pos.distanceTo(this.mouth.centre)/(this.mouth.r*6),0,.83)
   const rush=tunnel?pulseAt(u,.215,.09)+.46*pulseAt(u,.772,.058):0
   const pivot=tunnel?this.orientation.clone().slerp(new Quaternion(),M.smoothstep(u,.28,.52)):sim.renderQ
   cam.near=.42;cam.far=spaceFar
   const base=lens(cam.aspect),shift=1-M.smoothstep(u,.64,.96)
   const close=tunnel?shift:dive
   const shake=.072*rush
   const lateral=tunnel?f*3.74*Math.sin(u*8):Math.sin(u*Math.PI)**2*2.85
   cam.position.set(lateral+shake*Math.sin(u*341),5.9+base.rise*(1-f)+close*1.1-2.4*f+shake*Math.cos(u*263),20.7+f*7.6+3.8*rush+2.25*carry)
     .multiplyScalar(base.range).applyQuaternion(pivot)
   cam.quaternion.copy(pivot);cam.rotateX(-.14+f*.068+.028*close)
   frame.quaternion.copy(pivot)
   if(tunnel){
     const sign=this.origin===0?-1:1
     const roll=sign*f*(.61*Math.sin(u*9.6)+.19)
     frame.quaternion.multiply(this.roll.setFromEuler(new Euler(.087*f*Math.cos(u*13.),.111*f*Math.sin(u*8),roll)))
     cam.rotateZ(-roll*.35)
   }
   const delta=tunnel?9*close+18*f+12*rush+10*carry-8*pulseAt(u,.69,.044):9*dive-4.3*Math.sin(u*Math.PI)**2
   cam.fov=base.fov+delta*(1-(base.fov-57)*.017)
   cam.updateProjectionMatrix()
 }
}
