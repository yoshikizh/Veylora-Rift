import {Vector3 as V,Quaternion as Q,Matrix4,CurvePath,LineCurve3,QuadraticBezierCurve3,MathUtils as M} from 'three'

import {populateSol,moveSol} from './sol.js'

// Lengths are compressed for play. Use a camera-relative world for the
// ship and leave orbital positions in double precision.
export const spaceFar=14500000
export const speedFactor=5, cruiseSpeed=132*speedFactor, maxSpeed=305*speedFactor
const sunRadius=31520*4
function system(id,name,stellar,at,r,bound,gate,width){
 const star={name:stellar,centre:new V(...at),r,cool:id===1,limit:r*1.48}
 return {id,name,star,bound,gate:{centre:new V(...gate),r:width,system:id,slot:id},planets:[],time:0}
}
export const sol=system(0,'Sol','Sun',[0,0,0],sunRadius,2200000,[3880,-5040,-21400],1940)
populateSol(sol)

export const sirius=system(1,'SiriusSystem','Sirius',[855000,174000,-2710000],sunRadius*6,5600000,[0,0,4400],1600)
const north=new V(-.041,1,.067).normalize()
function add(name,type,xyz,r,color,options={}){
 const centre=new V(...xyz),parent=options.parent||sirius.star
 const P=centre.clone().sub(parent.centre),a=P.length()
 const axis=north.clone().applyAxisAngle(P.clone().normalize(),options.inclination||0)
 const B=new V().crossVectors(axis,P).setLength(a)
 const satellite=parent!==sirius.star
 const orbit={P,B,a,parent,rate:satellite?.0017:.000013*(2800000/a)**1.5}
 const body={name,type,xyz,r,color,centre,orbit,star:sirius.star,satellite,
    index:sirius.planets.length,giant:options.storm!=null,storm:options.storm,tilt:options.tilt||0}
 sirius.planets.push(body)
 return body
}
// The exit faces the Canglan pair, Chixia and the blue-white star. Ember
// Sea is the inner volcanic planet. The two gas giants have separate bands.
const sea=add('沧澜星',0,[-10200,570,-21900],3040,'#60baff')
add('赤霞星',1,[-24100,-19600,-72300],2110,'#ffb383')
add('霜月',2,[-2940,2890,-24700],1590,'#96f5ff',{parent:sea,inclination:.32})
add('远望星',3,[-2810000,278000,-4040000],3890,'#6bdbcd',{inclination:.044})
add('烬海',4,[1782000,-153000,-1249000],3370,'#ff8552',{inclination:-.085})
add('青隙',7,[2870000,412000,262000],4760,'#71f3c9',{inclination:.11})
add('云环',5,[121000,-26900,-154000],8730,'#97d5ff',{storm:4,tilt:.62})
add('绯岚',6,[-4010000,-327000,-3660000],11300,'#f581ff',{storm:5,tilt:-.27})
export const nadir={
 name:'寂渊',centre:new V(640,-1100,-3210),r:52,
 normal:new V(-.075,1,.138).normalize(),color:'#ffbd76'
}
sirius.blackHole=nadir
export const systems=[sol,sirius]
export const mouths=systems.map(sys=>sys.gate)
for(const sys of systems){
 sys.gates=[sys.gate]
 sys.gate.peer=mouths[1-sys.id]
}
export const solarWarning=6800
export const solarGap=sim=>{
 const star=systems[sim.system].star
 return sim.pos.distanceTo(star.centre)-star.limit
}
export const exclusionRadius=body=>body.limit??(body.giant?body.r*1.09:body.r)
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
 if(sys.blackHole){
   if(target!==nadir.centre)guards.push({centre:nadir.centre,r:nadir.r*20})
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
    const r=Math.min(48000,p.distanceTo(prev)*.26,p.distanceTo(next)*.26)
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

