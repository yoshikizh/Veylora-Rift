import {Vector3 as V,Quaternion,Matrix4,MathUtils as M} from 'three'
import {home,corridor,heading,maxSpeed,cruiseSpeed} from './systems.js'

export const chixia=home.planets[1]
export const ringNormal=new V(.28,.891,.395).normalize()
const U=new V(...chixia.xyz).negate().projectOnPlane(ringNormal).normalize()
const B=new V().crossVectors(ringNormal,U)
export const ringFrame=new Matrix4().makeBasis(U,B,ringNormal)
const inverse=ringFrame.clone().transpose()
const R=chixia.r,lane=R*1.565
const arcSeconds=21,accel=.08,brake=.2,travel=1-(accel+brake)/2
const {smoothstep:s,lerp}=M
export const innerRing=1.18,outerRing=2.13
export const meshStart=1080,meshEnd=1420

// One radial distribution drives the distant profile, particle orbits and shadow.
export function ringDensity(r){
 const gap=(r>1.72&&r<1.781)||(r>1.93&&r<1.95)
 return Math.min(1,(.64+.14*Math.sin(77*r)+.2*Math.cos(19*r)+.1*Math.sin(340*r))
    *s(r,innerRing,1.32)*(1-s(r,1.92,outerRing))*(gap ? .055 : 1))
}

// Thin annuli shear at different angular velocities. Only resolve the
// neighbouring arc into individual rocks; keep the rest in polar coordinates.
export class RingBelt {
 constructor(seed){
   this.seed=seed
   this.local=new V()
   this.near=[];this.solids=[]
   this.reset()
 }
 reset(){
   this.detail=0;this.near.length=this.solids.length=0
 }
 get active(){return this.detail>0}
 populate(){
   const rng=this.seed(71863),rows=[],bands=96,samples=1024
   const grains=new Float32Array(bands*samples*4)
   const width=(outerRing-innerRing)/bands
   let i=0
   for(let k=0;k<bands;k++){
      const r=innerRing+(k+.5)*width
      const rate=-.0041*(1.6/r)**1.5
      const density=ringDensity(r)
      const rocks=[]
      for(let j=0;j<samples;j++){
         if(rng()>density)continue
         const radius=(r+(rng()-.5)*width)*R,a=rng()*Math.PI*2
         const z=(rng()+rng()+rng()-1.5)*(55+53*rng())
         if(j%3){
            grains[i++]=radius;grains[i++]=a;grains[i++]=z*.79;grains[i++]=rate
         }else{
            const size=1.1+7.5*rng()**3+13*rng()**24
            // A narrow natural division provides a clear path for the guided flyby.
            if(Math.abs(radius-lane)<21+size*1.25)continue
            rocks.push({x:radius*Math.cos(a),y:radius*Math.sin(a),z,size,
               shape:Math.floor(rng()*6),spin:(rng()-.5)*.29,phase:a})
         }
      }
      rows.push({radius:r*R,rate,rocks})
   }
   this.rows=rows;this.grains=grains.slice(0,i)
 }
 sample(sim,time){
   this.reset()
   if(sim.system||sim.pos.distanceToSquared(chixia.centre)>11000**2)return
   const p=this.local.subVectors(sim.pos,chixia.centre).applyMatrix4(inverse)
   const radial=Math.hypot(p.x,p.y)
   // Resolve the whole annulus together, even at a grazing viewing angle.
   // A fade per fragment would leave a hard arc between two representations.
   const gap=Math.hypot(p.z,Math.max(0,innerRing*R-radial,radial-outerRing*R))
   this.detail=1-s(gap,2000,6500)
   if(!this.active)return
   this.time=time
   if(!this.rows)this.populate()
   if(gap>meshEnd+165)return
   for(const row of this.rows){
      if(Math.abs(radial-row.radius)>meshEnd+20)continue
      const a=time*row.rate,c=Math.cos(a),b=Math.sin(a)
      for(const o of row.rocks){
         const x=o.x*c-o.y*b,dx=x-p.x
         if(Math.abs(dx)>meshEnd)continue
         const y=o.x*b+o.y*c,d2=dx*dx+(y-p.y)**2+(o.z-p.z)**2
         if(d2>meshEnd**2)continue
         o.rx=x;o.ry=y;o.distance=Math.sqrt(d2)
         this.near.push(o)
         if(d2<235**2&&o.size>=3){
            o.solid??={p:new V(),r:o.size*.94}
            o.solid.p.set(x,y,o.z).applyMatrix4(ringFrame).add(chixia.centre)
            this.solids.push(o.solid)
         }
      }
   }
 }
}

// Descend over the outer bands, then bank into a division above the automatic
// landing threshold. The orbit is frozen during compressed travel, as at Xihe.
function arc(u,out){
 const a=-.23-1.83*u,r=lerp(2.34*R,lane,1-(1-Math.min(1,u/.27))**2)
 const h=lerp(690,0,s(u,0,.42))+Math.sin(16*u)*23+75*s(u,.87,1)
 return out.set(r*Math.cos(a),r*Math.sin(a),h).applyMatrix4(ringFrame).add(chixia.centre)
}
export class RingFlight {
 constructor(sim){
    this.ring=true;this.t=0;this.done=false
    this.entry=arc(0,new V())
    this.route=corridor(home,sim.pos,this.entry).route
    this.length=this.route.getLength()
    this.duration=M.clamp(2+this.length/15700,2,13)
    this.initial=sim.renderQ.clone()
    this.frame=new Matrix4()
    this.turn=new Quaternion();this.aim=new V();this.next=new V()
    sim.pitch=sim.yaw=sim.roll=sim.bank=sim.boost=sim.kick=sim.throttle=0
    sim.events.length=0;sim.vel.setScalar(0)
 }
 step(sim,dt){
    this.t+=dt
    const approach=this.t<this.duration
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
       this.turn.setFromRotationMatrix(this.frame.lookAt(this.entry,arc(.028,this.next),ringNormal))
       sim.q.slerp(this.turn,s(f,.77,1))
    }else{
       arc(u,sim.pos)
       const rate=Math.min(1,t/accel,(1-t)/brake)/(arcSeconds*travel)
       sim.vel.subVectors(arc(u+.0001,this.next),sim.pos).multiplyScalar(rate/.0001)
       arc(u+.028,look).sub(sim.pos)
       // Keep the illuminated limb in view as the near rim passes the wings.
       const inward=this.next.subVectors(chixia.centre,sim.pos).normalize()
       look.addScaledVector(inward,look.length()*(.34*s(u,0,.4)+.58*s(u,.85,1))).add(sim.pos)
       sim.q.setFromRotationMatrix(this.frame.lookAt(sim.pos,look,ringNormal))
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
