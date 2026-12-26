import {Vector3 as V,Quaternion as Q,Matrix4,CurvePath,LineCurve3,QuadraticBezierCurve3,MathUtils as M} from 'three'

import {populateSol,moveSol} from './sol.js'

// A compressed circular-orbit model. Each orbit uses its own orthonormal basis
// about a primary, derived from the launch ephemeris. No per-frame integration drift.
const north=new V(-.033,1,.437).normalize()
// All flight coordinates are relative to the launch site. Keep the station,
// ship and pilot at metre scale while moving the celestial bodies farther out.
export const systemScale=10, flightRadius=43200*systemScale, spaceFar=900000
export const speedFactor=5, cruiseSpeed=132*speedFactor, maxSpeed=305*speedFactor
function system(name,stellar,at,r,cool,gate,width){
 return {name,star:{name:stellar,centre:new V(...at),r,cool},gate:{centre:new V(...gate),r:width},planets:[],time:0}
}
function add(sys,name,type,xyz,r,color,parent=sys.star,tilt=0){
 const centre=new V(...xyz),P=centre.clone().sub(parent.centre)
 const axis=(sys.star.cool?new V(.11,.52,1).normalize():north.clone()).applyAxisAngle(P.clone().normalize(),tilt)
 const B=new V().crossVectors(axis,P).setLength(P.length())
 const satellite=parent!==sys.star
 const scale=sys.star.cool?1:systemScale
 const rate=.00116*(10000*scale/P.length())**1.5
 const orbit={P,B,rate:(satellite?.00245:rate)/scale,a:P.length(),parent}
 const body={name,type,xyz,r,color,centre,orbit,star:sys.star,satellite}
 sys.planets.push(body);return body
}
const originalSun=new V(5410,2710,-17900)
// Move the launch bearing sideways to keep the new limb off the training gates.
const offset=new V(6280,2710,-Math.sqrt(5410**2+17900**2-6280**2)).sub(originalSun)
const systemPoint=v=>v.add(offset).multiplyScalar(systemScale).toArray()
export const home=system('羲和星系','羲和',systemPoint(originalSun.clone()),31520,false,[10350,-5000,-22300],2060)
const sea=add(home,'沧澜星',0,systemPoint(new V(-6220,-3010,-8260)),2848,'#60baff')
add(home,'赤霞星',1,systemPoint(new V(8030,-2830,-10400)),1872,'#ffb383')
add(home,'霜月',2,systemPoint(new V(-2405,517,-6380)),1987,'#96f5ff',sea,2.85)
add(home,'远望星',3,systemPoint(new V(20120,5480,-30500)),2800,'#6bdbcd')
export const solarLimit=home.star.r*1.48
export const solarWarning=6800
export const solarGap=sim=>sim.system===1?Infinity:sim.pos.distanceTo(systems[sim.system].star.centre)-solarLimit
export const exclusionRadius=body=>body===home.star||body===sol.star?solarLimit:body.giant?body.r*1.09:body.r
export const other=system('霁蓝星系','霁蓝',[-1050,1360,-20100],2210,true,[0,0,640],224)
// The remote system is viewed obliquely from outside its orbital plane.
// Keep all four discs in the forward sky at the scenic exit.
add(other,'烬海',4,[6380,-3090,-13300],1260,'#ff8f60')
add(other,'云环',5,[-14370,-4980,-24300],2040,'#78d1ff')
add(other,'绯岚',6,[5340,3040,-18900],1460,'#dd9bff')
add(other,'青隙',3,[-17200,5630,-32400],1890,'#5fdfd4')
export const observationRadius=3550
// Keep the whole encounter inside the remote observation sphere. The direct
// course out of the wormhole stays outside even the weak edge of the field.
export const nadir={
 name:'寂渊',centre:new V(1160,28,-1840),r:52,
 normal:new V(-.075,1,.138).normalize(),color:'#ffbd76'
}
export const sol=system('Sol','Sun',[0,0,0],home.star.r,false,[0,0,0],2010)
populateSol(sol)
export const systems=[home,other,sol]
// Cube views belong to an endpoint, not a system. Xihe has two different exits.
const terraGate={centre:new V(-12800,4450,-24500),r:1970}
home.gates=[home.gate,terraGate];other.gates=[other.gate];sol.gates=[sol.gate]
export const mouths=[home.gate,other.gate,sol.gate,terraGate]
for(const [i,gate] of mouths.entries()){
 gate.slot=i;gate.peer=mouths[i^1];gate.system=[0,1,2,0][i]
}
export const exitPoint=(sys,gate=sys.gate)=>gate.centre.clone().add(new V(0,0,-gate.r*2.75))
export function locate(sys,t){
 sys.time=t
 if(sys===sol)return moveSol(sys,t)
 for(const body of sys.planets){
   const {P,B,rate,parent}=body.orbit
   body.centre.copy(parent.centre).addScaledVector(P,Math.cos(rate*t)).addScaledVector(B,Math.sin(rate*t))
 }
}
export function systemSolids(sys){
 return [sys.star,...sys.planets,...(sys.major||[])].map(body=>({p:body.centre,r:body.r*1.033}))
}
export function gateEntry(gate,from,to){
 const dir=new V().subVectors(to,from)
 const u=M.clamp(new V().subVectors(gate.centre,from).dot(dir)/(dir.lengthSq()||1),0,1)
 return dir.multiplyScalar(u).add(from).distanceTo(gate.centre)<gate.r
}
export function heading(dir){
 return new Q().setFromRotationMatrix(new Matrix4().lookAt(new V(),dir,Math.abs(dir.y)>.998?new V(1,0,0):new V(0,1,0)))
}
// Build a flight corridor around primary bodies. Insert points only on
// obstructed legs and round their corners with a bounded quadratic fillet.
export function corridor(sys,start,end,target=null){
 const points=[start.clone(),end.clone()]
 const guards=[sys.star,...sys.planets,...(sys.major||[]),...sys.gates].filter(o=>o.centre!==target&&o.centre!==end)
 if(sys===other){
   if(target!==nadir.centre)guards.push({centre:nadir.centre,r:nadir.r*6})
 }
 for(let i=0;i<points.length-1&&points.length<64;){
   const a=points[i],b=points[i+1],leg=b.clone().sub(a),length=leg.length()
   if(length<.05){i++;continue}
   const line=leg.clone().normalize()
   let detour=null,at=Infinity
   for(const o of guards){
      const v=o.centre.clone().sub(a),d=v.dot(line)
      if(d<=0||d>=length||d>=at)continue
      const cross=a.clone().addScaledVector(line,d).sub(o.centre)
      const rr=Math.min(exclusionRadius(o)*1.123+72,start.distanceTo(o.centre)-.1,end.distanceTo(o.centre)-.1)
      if(cross.length()>=rr)continue
      if(cross.length()<.01)cross.set(0,1,0).cross(line)
      if(cross.length()<.01)cross.set(1,0,0).cross(line)
      detour=o.centre.clone().add(cross.setLength(rr*1.34));at=d
   }
   if(detour)points.splice(i+1,0,detour)
   else i++
 }
 const route=new CurvePath()
 let last=points[0]
 for(let i=1;i<points.length-1;i++){
    const p=points[i],prev=points[i-1],next=points[i+1]
    const r=Math.min(620,p.distanceTo(prev)*.34,p.distanceTo(next)*.34)
    const a=prev.clone().sub(p).setLength(r).add(p)
    const b=next.clone().sub(p).setLength(r).add(p)
    route.add(new LineCurve3(last,a));route.add(new QuadraticBezierCurve3(a,p,b));last=b
 }
 route.add(new LineCurve3(last,points.at(-1)))
 return {points,route}
}
export function gateRoute(sys,start,gate=sys.gate){
 return corridor(sys,start,gate.centre)
}

