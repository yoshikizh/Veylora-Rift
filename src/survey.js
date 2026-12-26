import {Vector3 as V,Quaternion as Q,MathUtils as M,Matrix4} from 'three'
import {sirius,sol,corridor,exclusionRadius} from './systems.js'
import {moonWorlds,moonHeight} from './moon-sites.js'
const {clamp,smoothstep:step,damp,lerp}=M
export const worlds=[
 {site:'潮汐海岸',gravity:1,sky:0x085aa2,mist:0xa2def1,sun:0xffedcd,accent:'#6ce2e5',sample:'潮间带水文',atmos:'海洋云层',soil:[0x294721,0x888846,0xe6c995]},
 {site:'风蚀峡谷',gravity:.62,sky:0x683343,mist:0xfab07e,sun:0xffd9a6,accent:'#ffac66',sample:'风蚀岩层',atmos:'赤色沙尘',soil:[0x732d23,0xb9502c,0xf3a462]},
 {site:'极光冰原',gravity:.24,sky:0x080f2d,mist:0x4f81ac,sun:0xc6e6ff,accent:'#94f8dc',sample:'冰芯成分',atmos:'高空冰晶',soil:[0x336381,0x94c4de,0xdaedff]},
 {site:'暮海玄武崖',gravity:.83,sky:0x263f76,mist:0xffac80,sun:0xffb578,accent:'#ee9e85',sample:'玄武岩成分',atmos:'暮光海雾',soil:[0x313746,0x4f4f5b,0x887775],reef:true},
 {site:'EmberCaldera',type:1,ember:true,gravity:1.28,sky:0x1b101b,mist:0xab4932,sun:0xffdbc7,accent:'#ff8658',sample:'obsidian',atmos:'ashVeil',soil:[0x1b1720,0x4a3f42,0x926b5a],fog:.0078},
 {site:'AzureCoves',type:0,azure:true,gravity:.71,sky:0x083758,mist:0x84ede1,sun:0xb2e8ff,accent:'#57ffd7',sample:'seaGlow',atmos:'saltHaze',soil:[0x153c49,0x446b66,0xe2dcb6],fog:.0045}
].map((w,i)=>{
 const body=sirius.planets[i]
 // Frost Moon uses its original aurora site, separate from the Sol catalogue.
 return {...body,...w,visualType:body.type,satellite:false,slot:i,system:sirius}
})
export const solWorlds=[
 {site:'Caloris',gravity:.38,sky:0x000106,mist:0x292738,sun:0xfff6dd,accent:'#c8bcaf',sample:'regolith',atmos:'exosphere',soil:[0x383537,0x807971,0xbfb6a4],fog:.0013},
 {site:'Lavinia',gravity:.904,sky:0x91551d,mist:0xffb749,sun:0xffc872,accent:'#ffc275',sample:'volcanics',atmos:'venusHaze',soil:[0x362118,0x764220,0xbe7937],fog:.017},
 {site:'Jiajing',gravity:1,sky:0x0967c6,mist:0x98dcf3,sun:0xfff5dc,accent:'#66ead7',sample:'coral',atmos:'lagoon',soil:[0x36552a,0xc2996d,0xffedcd],fog:.0032},
 {site:'Jezero',gravity:.379,sky:0x806051,mist:0xe6b28a,sun:0xffedd7,accent:'#ff9766',sample:'delta',atmos:'martianAir',soil:[0x49352e,0xa06142,0xdb995c],fog:.0046}
].map((w,i)=>({...sol.planets[i],...w,slot:i,system:sol}))
// Primary tours are local to the current system. The Solar System also has a moon directory.
export const sitesFor=id=>id===sol.id?solWorlds:worlds
export const solSurfaces=solWorlds.concat(moonWorlds)
export const surfacesFor=id=>id===sol.id?solSurfaces:worlds
export const pad=1.56, radius=63, spawn=new V(-5.3,0,-4.6)
export const stationXZ=[-5.3,-27]
// The tidal inlet curls towards the parked ship. Shore coordinate is also
// evaluated by the ocean shader for wave run-up and shallows.
export function shoreAt(x,z,w){
 // Jiajing's crescent beach opens toward the water sample, opposite the rocky headland.
 if(w?.solarIndex===2)return Math.hypot(.98*x,1.14*z)+30*step(-z+.37*x,2,25)*Math.exp(-((x-4)**2)/770)
    +2.3*Math.sin(.147*x+.062*z)+1.28*Math.cos(z*.21)
 if(w?.azure)return Math.hypot(.96*x,1.13*z)+4.8*Math.sin(.23*z+.074*x)
     +25*step(z,1,37)*Math.exp(-(((x-5)/14)**2))+16*step(x,11,38)*Math.exp(-(((z+16)/8)**2))
 const r=Math.hypot(x,z)
 return r+Math.sin(x*.096+z*.048)*3+Math.sin(z*.136)*2+32*step((z*.77+x*.64)/Math.max(.1,r),.26,.96)*step(r,4,37)
}
// Braided dry channels fan out across the Jezero floor. Both the ground mesh
// and walking physics sample this same field, including the exposed banks.
export function channels(x,z){
 const main=x+5.3+5.4*Math.sin(.091*z+.25)+2.1*Math.sin(.31*z)
 const arm=Math.abs(x-11+.56*z-3.1*Math.cos(.16*z))
 return Math.min(Math.abs(main),arm+11*(1-step(z,-32,2)))
}
const craters=[[24,17,11],[-22,-21,10],[22,-29,14],[-37,12,14],[6,30,5],[-8,-42,9],[38,-4,8],[11,-17,5],[-3,61,11]]
export function sampleHeight(w,x,z){
 const type=w.type??w,planet=w.solarIndex
 const r=Math.hypot(x,z)
 if(w.satellite)return moonHeight(w,x,z,r)
 const edge=step(r,9,36)
 if(w.ember){
    const d=Math.hypot(x+27,z+39)
    const rim=5.6*Math.exp(-(((d-15-1.3*Math.sin(z*.46))/4.7)**2))
    const shelves=1.6*step(d,16,24)+.84*Math.sin(x*.16-z*.08)+.35*Math.cos(.38*x+.12*z)
    return step(r,9,27)*(rim+shelves-1.7+.14*Math.sin(.5*z-.38*x)+.047*Math.sin(1.9*x+z))
 }
 if(w.azure){
    const shore=shoreAt(x,z,w)
    const crest=(1-step(shore,29,49))*(1.9+.63*Math.sin(.46*x-.07*z)+.48*Math.cos(.32*z))
    return step(r,8,24)*(.09*Math.sin(.5*x+.29*z)+crest)-.53*step(shore,49,65)-6*step(r,63,88)
 }
 if(planet===2){
    const shore=shoreAt(x,z,w),inland=step(z-.29*x,-6,30)*(1-step(shore,28,49))
    const ridge=inland*(8.1+1.9*Math.sin(.19*x)+.73*Math.sin(z*.41+x*.23))
    const sand=.19+.095*Math.cos(.25*x+.14*z)+.08*Math.sin(.44*z)
    const erosion=.5*step(shore,48,65)+5.4*step(r,64,95)
    return step(r,8,17)*(ridge+sand*(1-step(shore,34,54))+.015*Math.sin(2.67*x-1.57*z))-erosion
 }
 if(planet===3){
    const d=channels(x,z),bank=step(d,2.9,8.7)
    const sand=.18*Math.sin(x*.39+z*.13)+.22*Math.cos(.21*z-.25*x)
    const slip=.5+.5*Math.sin(.71*x+.29*z+1.3*Math.sin(.154*z))
    const dune=step(z-.13*x,3,23)*(.87+1.9*slip**3)
    const terrace=step(-z,23,56)*(step(d,6,12)+1.39*step(d,14,18))
    return step(r,8.2,20)*(.76*bank+terrace+dune+sand-.41+.026*Math.sin(3.78*x+1.1*z+slip))
 }
 let h=(1.14*Math.sin(.116*x-.8)*Math.sin(.103*z+.57)+.37*Math.sin(.26*x+.151*z)+.26*Math.cos(.21*x-.29*z)
   +.062*Math.sin(.91*x)*Math.cos(.69*z)+.083*Math.cos(.48*x-.57*z))*edge
 if(type===0||type===3){
    const shore=shoreAt(x,z,w)
    h=(Math.max(-.28,h)+.33*edge)*(1-step(shore,38,54))
     -.49*step(shore,49,66)-step(r,64,83)*6
 }else if(type===1)h+=edge*(.42*Math.sin(x*.2+z*.05)+.11*Math.sin(x*.11+z*.73))
 else h*=.63
 if(planet===0){
    h*=.56
    for(const [a,b,size] of craters){
       const q=Math.hypot(x-a,z-b)/size
       if(q<1.6)h+=edge*size*(.092*Math.exp(-((q-1)**2)*26)-.206*(1-step(q,.42,1)))
    }
 }else if(planet===1){
    const lava=.6*Math.sin(x*.073+z*.1)+.35*Math.cos(z*.19)
    h=edge*(.33*h+1.5*lava+.12*Math.sin(18*lava))
 }
 // Slight wind-carved ripples belong to the collision surface as well as the rendered mesh.
 return h+step(r,7,14)*(1-step(r,51,62))*(.047*Math.sin(2.11*x+.38*z+Math.sin(.76*z))+.018*Math.cos(x*.62-2.7*z))
}
export const approachHeight=w=>w.satellite?Math.max(51,w.r*.31):Math.max(315,w.r*.22)
const orbitEdge=w=>w.r+(w.satellite?clamp(w.r*.45,31,164):Math.max(160,.038*w.r+22))
const departureRadius=w=>w.r+(w.satellite?Math.max(189,w.r*.64):Math.max(800,w.r*.32))
// Pick a lit arrival and departure corridor clear of neighbouring moons,
// the pressure boundary and primary landing zones in the compressed orbits.
function satelliteNormal(w,from){
 const sunny=w.star.centre.clone().sub(w.centre).normalize()
 const pole=new V(0,1,0).applyAxisAngle(new V(1,0,0),w.parent.tilt)
 const outward=w.centre.clone().sub(w.parent.centre).normalize()
 const end=new V(),best=outward.clone()
 let score=-Infinity
 for(let i=0;i<27;i++){
    const d=sunny.clone().addScaledVector(pole,((i%9)-4)*.56)
      .addScaledVector(outward,Math.floor(i/9)*1.31).normalize()
    if(i===26)d.copy(outward)
    end.copy(w.centre).addScaledVector(d,departureRadius(w))
    if(end.distanceTo(w.parent.centre)<exclusionRadius(w.parent)+60||contact(end,solSurfaces))continue
    const fit=2*d.dot(sunny)+.44*d.dot(from)+.34*Math.abs(d.dot(pole))
    if(fit>score){best.copy(d);score=fit}
 }
 return best
}
export function contact(pos,sites=worlds){
 let next,ratio=1
 for(const w of sites){
    const r=(pos.distanceTo(w.centre)-w.r)/approachHeight(w)
    if(r<ratio){ratio=r;next=w}
 }
 return next
}
// Leave the course intact while a star-to-surface passage is in progress.
const Y=new V(0,1,0)
function facing(dir){
 return new Q().setFromRotationMatrix(new Matrix4().lookAt(new V(),dir,Math.abs(dir.y)>.985?new V(1,0,0):Y))
}
export class Passage{
 constructor(w,sim){
   this.w=w
   this.start=sim.pos.clone()
   this.original=sim.renderQ.clone()
   const v=this.start.clone().sub(w.centre)
   this.range=v.length()
   this.normal=v.normalize()
   this.edge=orbitEdge(w)
   const points=w.satellite?[]:corridor(w.system,this.start,w.centre,w.centre).points
   if(w.satellite){
      this.normal=satelliteNormal(w,this.normal)
      const end=w.centre.clone().addScaledVector(this.normal,this.edge)
      this.route=corridor(w.system,this.start,end).route
   }else if(points.length>2){
      this.normal.subVectors(points.at(-2),w.centre).normalize()
      const end=w.centre.clone().addScaledVector(this.normal,this.edge)
      this.route=corridor(w.system,this.start,end,w.centre).route
   }
   if(w.solarIndex===2&&this.range>w.r*1.42){
      // The Earth's map is centred at 110.5 E. Follow the rotating island
      // to the last orbital frame, including approaches from the far side.
      const lat=M.degToRad(18.66)
      this.normal.set(0,Math.sin(lat),Math.cos(lat)).applyAxisAngle(Y,.003*w.system.time)
        .applyAxisAngle(new V(1,0,0),w.tilt)
      const end=w.centre.clone().addScaledVector(this.normal,this.edge)
      this.route=corridor(w.system,this.start,end).route
   }
   this.inward=facing(this.normal.clone().negate())
   this.escape=this.normal.clone()
   const release=w.centre.clone().addScaledVector(this.normal,departureRadius(w))
   if(!w.satellite&&contact(release,w.system===sol?solSurfaces:worlds)){
     // The moon's departure corridor can intersect the larger ocean planet's
     // upper atmosphere. Arc toward the station while climbing in that case.
     this.escape.copy(w.centre).normalize().negate()
   }
   this.outward=facing(this.escape)
   this.arc=clamp((this.range-w.r-440)*.146,0,1260)
   if(!this.route){
      for(const body of [w.system.star,...w.system.planets,...(w.system.major||[])]){
         if(body.centre===w.centre)continue
         const off=body.centre.clone().sub(w.centre)
         const distance=clamp(off.dot(this.normal),this.edge,this.range)
         const clearance=off.addScaledVector(this.normal,-distance).length()-exclusionRadius(body)*1.055-45
         this.arc=Math.min(this.arc,Math.max(0,clearance))
      }
   }
   this.up=new V(0,1,0).applyQuaternion(this.inward)
   this.duration=lerp(3.35,6.2,step(this.range-w.r,400,5400))
 }
 position(u,out,sim){
   const {w,edge,range,normal}=this
   // On long transfers, reserve the last part of the shot for low orbit.
   const eased=range>45000?(range-edge*(range/edge)**(1-step(u,0,1)))/(range-edge):1-(1-u)**3*(1+3*u)
   const d=out?lerp(edge,departureRadius(w),u*(2-u)):lerp(range,edge,eased)
   const arc=out?0:this.arc*Math.sin(Math.PI*u)**2*(1-.92*u)
   const radial=out?normal.clone().lerp(this.escape,step(u,0,.81)).normalize():normal
   sim.pos.copy(w.centre).addScaledVector(radial,d).addScaledVector(this.up,arc)
   if(!out&&this.route){
     this.route.getPoint(eased,sim.pos)
     this.inward.copy(facing(w.centre.clone().sub(sim.pos).normalize()))
   }
   if(out)sim.q.copy(this.outward)
   else sim.q.slerpQuaternions(this.original,this.inward,step(u,0,.37))
   sim.renderQ.copy(sim.q)
   sim.renderQ.multiply(new Q().setFromAxisAngle(new V(0,0,1),(out?-.28:.39)*Math.sin(u*Math.PI)))
   sim.forward.set(0,0,-1).applyQuaternion(sim.q)
   sim.up.set(0,1,0).applyQuaternion(sim.q)
   sim.vel.copy(sim.forward).multiplyScalar(out?260*(1-step(u,.57,1)):75+220*step(u,.04,.71))
 }
 release(sim){
    this.position(1,true,sim)
    sim.pitch=sim.yaw=sim.roll=sim.bank=sim.boost=sim.kick=sim.throttle=0
    sim.vel.setScalar(0)
    sim.events.length=0
 }
}
export const hullBounds=[
  [0,-6.25,.94],[0,-4.55,1.48],[0,-2.3,1.66],[0,0,2.47],[0,2.65,2.19],[0,4.77,1.35],
  ...[-1,1].flatMap(s=>[[s*2.52,-1.25,1.26],[s*2.52,1.04,1.43],[s*2.52,3.23,1.49],[s*2.54,5,1.14],[s*4.35,1.88,1.27],[s*5.65,2.78,1.13],[s*6.86,3.69,.74]])
]
export class Walker{
 constructor(w,solids=[]){
   this.world=w
   this.beacon=w.beacon||stationXZ
   // The suit's downward jets bound airtime on the smallest satellites.
   this.downforce=w.satellite?Math.max(.85,9.81*w.gravity):9.81*w.gravity
   this.solids=[...hullBounds,...solids]
   this.pos=spawn.clone()
   this.vel=new V()
   this.forward=new V(0,0,-1)
   this.jump=false
   this.ground=true
   this.speed=0;this.yaw=Math.PI;this.air=0
 }
 get distance(){return Math.hypot(this.pos.x,this.pos.z)}
 get nearby(){return this.distance<=10.5&&this.ground}
 get toBeacon(){return Math.hypot(this.pos.x-this.beacon[0],this.pos.z-this.beacon[1])}
 update(dt,side,forward,heading,run,jump){
   const speed=run?4.6:1.48
   const mag=speed/Math.max(1,Math.hypot(side,forward))
   const vx=(side*Math.cos(heading)+forward*Math.sin(heading))*mag
   const vz=(side*Math.sin(heading)-forward*Math.cos(heading))*mag
   this.launched=this.landed=false
   if(this.ground&&jump&&!this.jump){
     this.ground=false
     this.vel.y=this.world.satellite?Math.min(3.4,Math.sqrt(6.2*this.downforce)):4.2
     this.launched=true
   }
   this.jump=jump
   const g=this.downforce,p=this.pos,v=this.vel
   const n=Math.ceil(dt*90)
   for(let i=0;i<n;i++){
      const h=dt/n
      v.x=damp(v.x,vx,this.ground?13:3.9,h)
      v.z=damp(v.z,vz,this.ground?13:3.9,h)
      p.x+=v.x*h;p.z+=v.z*h
      for(const [x,z,r] of this.solids){
         const dx=p.x-x,dz=p.z-z,rr=r+.35
         if(dx*dx+dz*dz>=rr*rr)continue
         const d=Math.hypot(dx,dz)||.0001
         p.x=x+dx*rr/d;p.z=z+dz*rr/d
      }
      const d=this.distance
      if(d>radius){p.x*=radius/d;p.z*=radius/d}
      const floor=sampleHeight(this.world,p.x,p.z)
      if(!this.ground){
         p.y+=v.y*h-.5*g*h*h;v.y-=g*h
         if(p.y<=floor&&v.y<0){this.ground=true;this.landed=true}
      }
      if(this.ground){p.y=floor;v.y=0}
      this.air=Math.max(0,p.y-floor)
   }
   this.speed=Math.hypot(v.x,v.z)
   if(this.speed>.12){
     const angle=Math.atan2(v.x,v.z)-this.yaw
     this.yaw+=Math.atan2(Math.sin(angle),Math.cos(angle))*(1-Math.exp(-dt*14))
   }
 }
}
