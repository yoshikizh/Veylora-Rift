import {Vector3 as V,Quaternion,Matrix4,MathUtils as M} from 'three'
import {home,sol,systems,corridor,heading,maxSpeed,cruiseSpeed} from './systems.js'

const {smoothstep:s,lerp}=M
export const meshStart=1080,meshEnd=1420
const tau=2*Math.PI
const accel=.08,brake=.2,travel=1-(accel+brake)/2

// Each planet uses one radial distribution for its shadow, distant rings,
// orbiting grains and solid fragments. All radii here are in planet radii.
function chixiaDensity(r){
 const gap=(r>1.72&&r<1.781)||(r>1.93&&r<1.95)
 return Math.min(1,(.64+.14*Math.sin(77*r)+.2*Math.cos(19*r)+.1*Math.sin(340*r))
    *s(r,1.18,1.32)*(1-s(r,1.92,2.13))*(gap ? .055 : 1))
}
function saturnDensity(r){
 const band=r<1.24?0:r<1.525?.24:r<1.526?0:r<1.95?.94:
    r<2.027?0:r<2.266?.68:r<2.317?0:r<2.331?.36:0
 const gap=r>2.205&&r<2.218
 const grooves=.09*Math.cos(271*r)+.08*Math.sin(652*r)+.09*Math.sin(437*r)
 return M.clamp(band*(.91+.075*Math.cos(62*r)+grooves)*(gap?.08:1),0,1)
}

function layout(body,normal,inner,outer,lane,density,sections){
 const u=new V(...body.xyz).negate().projectOnPlane(normal).normalize()
 const frame=new Matrix4().makeBasis(u,new V().crossVectors(normal,u),normal)
 return {body,normal,frame,inverse:frame.clone().transpose(),inner,outer,
    lane:lane*body.r,density,sector:tau/sections}
}
export const chixiaRing=layout(home.planets[1],new V(.28,.891,.395).normalize(),1.18,2.13,1.565,chixiaDensity,1)
const saturn=sol.planets[5]
// The nearest edge of a repeated sector is over 1.9 km away even in the C
// ring. Local fragments fade before that seam. Diffuse grains span all 360°.
export const saturnRing=layout(saturn,new V(0,Math.cos(saturn.tilt),Math.sin(saturn.tilt)),1.22,2.35,1.8,saturnDensity,20)
export const ringSystems=[chixiaRing,null,saturnRing]

// Thin annuli shear at different angular velocities. Only resolve the
// neighbouring arc into individual rocks; keep the rest in polar coordinates.
export class RingBelt {
 constructor(seed){
   this.seed=seed;this.fields=new Map()
   this.local=new V()
   this.near=[];this.solids=[]
   this.reset()
 }
 reset(){
   this.layout=this.field=null;this.detail=0;this.near.length=this.solids.length=0
 }
 get active(){return this.detail>0}
 populate(layout){
   const {inner,outer,body,lane,density}=layout
   const ice=layout===saturnRing
   const rng=this.seed(ice?512856:71863),rows=[],bands=ice?256:96
   const grains=new Float32Array(bands*1024*4)
   const width=(outer-inner)/bands
   let i=0
   for(let k=0;k<bands;k++){
      const r=inner+(k+.5)*width
      const rate=(ice?-.0017:-.0041)*(1.6/r)**1.5
      const base=density(r)
      const samples=ice?Math.round(344*r):1024
      const rocks=[]
      for(let j=0;j<samples;j++){
         const radial=ice?r+(rng()-.5)*width:r
         if(rng()>(ice?density(radial):base))continue
         const radius=(ice?radial:r+(rng()-.5)*width)*body.r,a=rng()*tau
         const z=(rng()+rng()+rng()-1.5)*(55+53*rng())
         if(j%3){
            grains[i++]=radius;grains[i++]=a;grains[i++]=z*.79;grains[i++]=rate
         }else{
            const size=1.1+7.5*rng()**3+13*rng()**24
            // Leave a narrow clear path for the guided flyby.
            if(Math.abs(radius-lane)<21+size*1.25)continue
            rocks.push({radius,z,size,shape:Math.floor(rng()*6),spin:(rng()-.5)*.29,phase:a})
         }
      }
      rows.push({radius:r*body.r,rate,rocks})
   }
   return {rows,grains:grains.slice(0,i)}
 }
 sample(sim,time){
   this.reset()
   const layout=ringSystems[sim.system]
   if(!layout)return
   const {body,inner,outer,inverse,frame,sector}=layout
   if(sim.pos.distanceToSquared(body.centre)>(outer*body.r+6500)**2)return
   const p=this.local.subVectors(sim.pos,body.centre).applyMatrix4(inverse)
   const radial=Math.hypot(p.x,p.y)
   const gap=Math.hypot(p.z,Math.max(0,inner*body.r-radial,radial-outer*body.r))
   this.detail=1-s(gap,2000,6500)
   if(!this.active)return
   this.time=time;this.layout=layout
   this.azimuth=Math.atan2(p.y,p.x)
   if(!this.fields.has(layout))this.fields.set(layout,this.populate(layout))
   this.field=this.fields.get(layout)
   if(gap>meshEnd+165)return
   for(const row of this.field.rows){
      if(Math.abs(radial-row.radius)>meshEnd+25)continue
      const turn=time*row.rate
      for(const o of row.rocks){
         let a=o.phase+turn
         // Select the same adjacent orbit as the GPU before collision tests.
         if(sector<tau)a+=sector*Math.round((this.azimuth-a)/sector)
         const x=o.radius*Math.cos(a),dx=x-p.x
         if(Math.abs(dx)>meshEnd)continue
         const y=o.radius*Math.sin(a),d2=dx*dx+(y-p.y)**2+(o.z-p.z)**2
         if(d2>meshEnd**2)continue
         o.rx=x;o.ry=y;o.distance=Math.sqrt(d2)
         this.near.push(o)
         if(d2<235**2&&o.size>=3){
            o.solid??={p:new V(),r:o.size*.94}
            o.solid.p.set(x,y,o.z).applyMatrix4(frame).add(body.centre)
            this.solids.push(o.solid)
         }
      }
   }
 }
}

// Join a division from above the outer rim on the sunlit side of Saturn.
// The planetary orbits pause during guided travel, while the ring keeps moving.
export class RingFlight {
 constructor(sim){
    this.ring=true;this.t=0;this.done=false
    this.layout=ringSystems[sim.system]
    const {body,normal,inverse}=this.layout
    this.planet=body
    this.ice=this.layout===saturnRing
    this.seconds=this.ice?28:21
    const sunlight=body.star.centre.clone().sub(body.centre).applyMatrix4(inverse)
    this.angle=Math.atan2(sunlight.y,sunlight.x)
    this.side=this.ice&&sunlight.z<0?-1:1
    this.pole=normal.clone().multiplyScalar(this.side)
    this.entry=this.arc(0,new V())
    this.route=corridor(systems[sim.system],sim.pos,this.entry).route
    this.length=this.route.getLength()
    this.duration=M.clamp(2+this.length/15700,2,13)
    this.initial=sim.renderQ.clone()
    this.frame=new Matrix4()
    this.turn=new Quaternion();this.aim=new V();this.next=new V()
    sim.pitch=sim.yaw=sim.roll=sim.bank=sim.boost=sim.kick=sim.throttle=0
    sim.events.length=0;sim.vel.setScalar(0)
 }
 arc(u,out){
    const {body,lane,frame}=this.layout
    const a=this.ice?this.angle+this.side*(.61-.72*u):-.23-1.83*u
    const r=lerp((this.ice?2.4:2.34)*body.r,lane,1-(1-Math.min(1,u/(this.ice?.40:.27)))**2)
    const descent=this.ice?lerp(1700,0,s(u,0,.5)):lerp(690,0,s(u,0,.42))
    const h=this.side*(descent+Math.sin(16*u)*23+75*s(u,.87,1))
    return out.set(r*Math.cos(a),r*Math.sin(a),h).applyMatrix4(frame).add(body.centre)
 }
 step(sim,dt){
    this.t+=dt
    const approach=this.t<this.duration
    const arcSeconds=this.seconds
    const t=M.clamp((this.t-this.duration)/arcSeconds,0,1)
    // Integrate a trapezoidal speed profile, coasting to rest at both ends.
    const u=M.clamp((t-accel/2+Math.max(0,accel-t)**2/(2*accel)-
       Math.max(0,t-1+brake)**2/(2*brake))/travel,0,1)
    const look=this.aim
    if(approach){
       const f=this.t/this.duration
       const progress=1-(1-f)**3*(1+3*f)
       this.route.getPoint(progress,sim.pos)
       this.route.getPoint(Math.min(1,progress+.01),look).sub(sim.pos).normalize()
       sim.vel.copy(look).multiplyScalar(Math.min(maxSpeed,12*f*(1-f)**2*this.length/this.duration))
       sim.q.slerpQuaternions(this.initial,heading(look),s(f,0,.22))
       this.turn.setFromRotationMatrix(this.frame.lookAt(this.entry,this.arc(.028,this.next),this.pole))
       sim.q.slerp(this.turn,s(f,.77,1))
    }else{
       this.arc(u,sim.pos)
       const rate=Math.min(1,t/accel,(1-t)/brake)/(arcSeconds*travel)
       sim.vel.subVectors(this.arc(u+.0001,this.next),sim.pos).multiplyScalar(rate/.0001)
       this.arc(u+.028,look).sub(sim.pos)
       // Keep the illuminated limb in view as the near rim passes the wings.
       const inward=this.next.subVectors(this.planet.centre,sim.pos).normalize()
       look.addScaledVector(inward,look.length()*((this.ice?.51:.34)*s(u,0,.4)+.58*s(u,.85,1))).add(sim.pos)
       sim.q.setFromRotationMatrix(this.frame.lookAt(sim.pos,look,this.pole))
       sim.q.multiply(this.turn.setFromAxisAngle(Z,.115*Math.sin(u*11)*Math.sin(Math.PI*u)))
    }
    sim.forward.set(0,0,-1).applyQuaternion(sim.q)
    sim.up.set(0,1,0).applyQuaternion(sim.q)
    sim.renderQ.copy(sim.q)
    sim.throttle=Math.min(1,sim.vel.length()/cruiseSpeed)
    this.done=t>=1
 }
}
const Z=new V(0,0,1)
