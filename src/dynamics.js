import {Vector3 as V,Quaternion as Q,MathUtils as M} from 'three'
import {RingBelt} from './rings.js'
import {NadirFlight} from './nadir.js'
import {sol,systems,systemSolids,cruiseSpeed,maxSpeed,speedFactor,solarGap} from './systems.js'
const {clamp,damp}=M
const Z=new V(0,0,1)
export const station=[0,0,-2260]
export const course=[
  [0,0,-285,43],[0,6,-632,46],[67,34,-1040,50],[117,10,-1440,49],[46,-28,-1840,48],[...station,113]
]
export function seeded(seed){
 return ()=>{seed=Math.imul(1664525,seed)+1013904223|0;return (seed>>>0)/4294967296}
}
export function rocks(){
 const random=seeded(407)
 const result=[]
 for(let i=0;i<222;i++){
   const z=i<45?45-random()*2600:1300-random()*6800
   const y=i<45?(random()-.5)*315:(random()-.5)*1900
   const x=i<45?(random()-.5)*560:(random()-.5)*6200
   const r=2+random()**3*(i<45?17:73)
   const point=new V(x,y,z)
   if(point.length()<190||Math.hypot(x,y)<r+48||point.distanceTo(new V(...station))<r+289)continue
   if(course.some(([gx,gy,gz,gr])=>Math.hypot(x-gx,y-gy,z-gz)<r+gr+32))continue
   if(x>0&&x<186&&Math.abs(y)<80&&z<-655&&z>-1890)continue
   // Clear sight lines to the satellite, the jump aperture and the station.
   if(z<0){
      const anchors=[sol.star,sol.gate,...sol.planets]
      if(anchors.some(b=>{
         const u=b.centre,s=-u.z
         return Math.hypot(x/(-z)-u.x/s,y/(-z)-u.y/s)<b.r/s*1.19+.041+r/(-z)
      }))continue
   }
   if(sol.gate.centre.distanceTo(point)<r+480)continue
   result.push({p:point,r})
 }
 for(const [x,y,z,r] of [[-108,9,-122,5],[134,-9,-155,4],[-103,-131,-258,5],[86,-102,-198,5],[-218,70,-336,6],[247,11,-427,6]]){
    result.push({p:new V(x,y,z),r})
 }
 return result
}
export function obstacles(asteroids){
 const all=asteroids.map(a=>({p:a.p,r:a.r*.94}))
 all.push(...systemSolids(sol))
 for(let i=0;i<80;i++){
   const a=i*Math.PI/40
   all.push({p:new V(149*Math.cos(a),149*Math.sin(a),station[2]),r:17})
   if(i%10===0)for(const r of [175,204,232])all.push({p:new V(r*Math.cos(a),r*Math.sin(a),station[2]),r:19})
   if(i%10===0)for(let d of [-1,1])for(let n of [26,44]){
     const u=204*Math.cos(a)-d*n*Math.sin(a),v=204*Math.sin(a)+d*n*Math.cos(a)
     all.push({p:new V(u,v,station[2]),r:17})
   }
 }
 return all
}
// Optional heading & throttle assistance. Uses the same inputs as manual flight.
export function guidance(sim){
 const next=course[sim.checkpoint]
 if(!next)return {}
 const delta=new V(...next.slice(0,3)).sub(sim.pos)
 const range=delta.length()
 const local=delta.clone().applyQuaternion(sim.q.clone().invert()).normalize()
 const error=Math.acos(clamp(-local.z,-1,1))
 const yaw=Math.atan2(local.x,-local.z)
 const pitch=Math.asin(clamp(local.y,-1,1))
 // Hold course as the nose passes through the target instead of steering back to its centre.
 const transit=range<next[3]*.65 && sim.forward.dot(delta)>0
 const cruise=error>.96?.02:error>.36?.37:.8
 return {yaw:transit?0:clamp(yaw*1.82,-1,1),pitch:transit?0:clamp(pitch*1.82,-1,1),
         accel:clamp((cruise/speedFactor-sim.throttle)*8,-1,1),brake:!transit&&error>1.2}
}
// Compress empty stretches under boost. Reserve full local physics around
// rings, moon orbits, gates, the station and the black hole. The extra
// displacement is bounded by the clearance, even on a slow frame.
function transferScale(sim,dt){
 const sys=systems[sim.system],pos=sim.pos
 let gap=Math.min(solarGap(sim),pos.distanceTo(sys.gate.centre)-sys.gate.r)
 if(sys===sol)gap=Math.min(gap,pos.length()-6800)
 else gap=Math.min(gap,pos.distanceTo(sys.blackHole.centre)-1800)
 for(const b of sys.planets)gap=Math.min(gap,pos.distanceTo(b.centre)-b.r*(b.giant?2.65:2.2))
 if(sys.moons&&gap>2600)for(const m of sys.moons)gap=Math.min(gap,pos.distanceTo(m.centre)-m.r)
 const free=Math.max(0,gap-2600)
 return 1+Math.min(sys===sol?88:208,free/1450,.35*free/(dt*maxSpeed))*sim.boost**2
}
export class FlightDynamics{
 constructor(solids=[]){
    this.solids=solids
    this.belt=new RingBelt(seeded)
    this.well=new NadirFlight()
    this.pos=new V();this.vel=new V();this.q=new Q();this.renderQ=new Q()
    this.forward=new V();this.up=new V();this.delta=new V();this.aim=new V();this.old=new V()
    this.reset()
 }
 reset(){
    this.well.reset();this.belt.reset()
    this.pos.set(0,0,0);this.vel.set(0,0,-29)
    this.q.identity();this.renderQ.identity()
    this.forward.set(0,0,-1);this.up.set(0,1,0)
    this.pitch=this.yaw=this.roll=this.bank=0
    this.energy=this.shield=100;this.throttle=29/cruiseSpeed;this.boost=0;this.hot=false
    this.cooldown=this.quiet=this.kick=0;this.checkpoint=0;this.elapsed=0;this.finish=0;this.wrecked=false
    this.system=0;this.events=[];this.transfer=1
 }
 update(dt,inputs){
    this.events.length=0
    this.transfer=1
    if(this.wrecked||!(dt>0))return
    if(this.system===1&&this.well.mode){
       this.well.fly(this,dt)
       this.well.monitor(this,dt)
       return
    }
    if(inputs.boost&&!inputs.brake&&!this.hot)this.transfer=transferScale(this,dt)
    // Substep fast approaches so even the smallest rocks cannot be skipped.
    const n=Math.ceil(dt*Math.max(120,this.vel.length()/6))
    for(let i=0;i<n&&!this.wrecked&&!this.well.locked;i++)this.step(dt/n,inputs)
    if(this.system===1)this.well.monitor(this,dt)
 }
 step(dt,k){
    if(this.system===0)this.elapsed+=dt
    this.pitch=damp(this.pitch,clamp(k.pitch||0,-1,1)*1.04,5.8,dt)
    this.yaw=damp(this.yaw,-clamp(k.yaw||0,-1,1)*1.02,5.6,dt)
    this.roll=damp(this.roll,-(k.roll||0)*1.85,6,dt)
    this.bank=damp(this.bank,this.yaw*.48,4.2,dt)
    const turn=new Q().set(this.pitch*dt/2,this.yaw*dt/2,this.roll*dt/2,1).normalize()
    this.q.multiply(turn).normalize()
    this.renderQ.copy(this.q).multiply(turn.setFromAxisAngle(Z,this.bank))
    this.forward.set(0,0,-1).applyQuaternion(this.q)
    this.up.set(0,1,0).applyQuaternion(this.q)
    this.throttle=clamp(this.throttle+(k.accel||0)*.59*dt,-.38,1)
    if(k.brake)this.throttle=0
    if(this.energy>=27)this.hot=false
    const afterburn=k.boost&&!k.brake&&!this.hot
    this.energy=clamp(this.energy+(afterburn?-23/Math.sqrt(this.transfer):10)*dt,0,100)
    if(this.energy<=0)this.hot=true
    this.boost=damp(this.boost,+!!afterburn,4.4,dt)
    const targetSpeed=cruiseSpeed*this.throttle*(1-this.boost)+maxSpeed*this.boost
    this.aim.copy(this.forward).multiplyScalar(targetSpeed).addScaledVector(this.up,(k.lift||0)*48).clampLength(0,maxSpeed)
    if(k.brake)this.aim.setScalar(0)
    if(this.system!==1||!this.well.drift(this,dt,k))this.vel.lerp(this.aim,1-Math.exp(-dt*(k.brake?5.8:2.74)))
    if(k.brake&&this.vel.length()<.1)this.vel.setScalar(0)
    this.old.copy(this.pos)
    const sys=systems[this.system]
    for(const planet of sys.planets){
      if(!planet.giant)continue
      const limit=planet.r*1.09,normal=this.delta.subVectors(this.pos,planet.centre)
      const gap=normal.length()-limit
      if(gap>2400)continue
      // A pressure cutoff brakes radial descent without blocking lateral flight.
      if(!normal.lengthSq())normal.set(0,0,1)
      normal.normalize()
      if(gap<0)this.pos.copy(planet.centre).addScaledVector(normal,limit)
      const closing=-normal.dot(this.vel),cap=Math.max(0,gap*.84)
      if(closing>cap)this.vel.addScaledVector(normal,closing-cap)
      if(gap<1&&this.forward.dot(normal)<-.97&&!k.accel)this.throttle=Math.min(this.throttle,0)
    }
    if(solarGap(this)<2500){
       const solarLimit=sys.star.limit
       // Only cancel the inward component. Reverse and lateral flight stay live.
       const n=this.delta.subVectors(this.pos,sys.star.centre)
       const gap=n.length()-solarLimit
       if(n.lengthSq()<1e-8)n.set(0,0,1)
       n.normalize()
       if(gap<0)this.pos.copy(sys.star.centre).addScaledVector(n,solarLimit)
       const closing=-n.dot(this.vel),cap=Math.max(0,gap*.92)
       if(closing>cap)this.vel.addScaledVector(n,closing-cap)
       if(gap<.1&&this.throttle>0&&this.forward.dot(n)<-.98&&!k.accel)this.throttle=0
    }
    this.pos.addScaledVector(this.vel,dt*this.transfer)
    if(this.system===1)this.well.capture(this)
    this.quiet+=dt;this.cooldown=Math.max(0,this.cooldown-dt)
    this.kick*=Math.exp(-5*dt)
    if(this.quiet>5)this.shield=Math.min(100,this.shield+dt*4.5)
    for(const list of [this.solids,this.belt.solids])for(const {p,r} of list){
      const radius=r+6
      if(this.pos.distanceToSquared(p)>radius*radius)continue
      const normal=this.delta.subVectors(this.pos,p)
      if(normal.lengthSq()<1e-8)normal.copy(this.forward).negate()
      normal.normalize()
      const closing=-normal.dot(this.vel)
      this.pos.copy(p).addScaledVector(normal,radius+.02)
      if(closing<=0)continue
      this.vel.addScaledVector(normal,closing*1.36+4)
      this.throttle=0;this.boost=0
      if(!this.cooldown){
        this.shield=Math.max(0,this.shield-6-Math.min(61,closing*.28))
        this.kick=1;this.quiet=0;this.cooldown=1.1;this.events.push('impact')
        if(this.shield===0)this.wrecked=true
      }
    }
    const goal=this.system===0&&course[this.checkpoint]
    if(goal){
      const [x,y,z,r]=goal
      if((this.old.z-z)*(this.pos.z-z)<=0 && this.old.z!==this.pos.z){
        const f=(z-this.old.z)/(this.pos.z-this.old.z)
        const dist=Math.hypot(M.lerp(this.old.x,this.pos.x,f)-x,M.lerp(this.old.y,this.pos.y,f)-y)
        if(dist<r){
           this.checkpoint++;this.events.push('gate')
           if(this.checkpoint===course.length){this.finish=this.elapsed;this.events.push('finish')}
        }
      }
    }
    const boundary=this.delta.subVectors(this.pos,sys.star.centre)
    if(boundary.lengthSq()>sys.bound**2){
       boundary.normalize()
       this.pos.copy(sys.star.centre).addScaledVector(boundary,sys.bound-5)
       this.vel.copy(boundary).multiplyScalar(-18);this.throttle=0;this.boost=0
       if(!this.cooldown){this.events.push('limit');this.cooldown=1}
    }
 }
}
