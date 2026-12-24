import * as T from 'three'
import {mergeGeometries} from 'three/addons/utils/BufferGeometryUtils.js'
import {RoundedBoxGeometry} from 'three/addons/geometries/RoundedBoxGeometry.js'
import {finish} from './avionics.js'
import {jetStream,liftSockets} from './particles.js'
import {pad} from './survey.js'
const {smoothstep,lerp}=T.MathUtils,PI=Math.PI

// One textured mesh per rigid part. Graphite, metal, enamel and the rubber
// sole occupy different tiles of the same cabin PBR atlas.
function hardware(material){
   const pieces=[]
   function plate(tile,x,y,z,w,h,d,r=0){
      const g=r?new RoundedBoxGeometry(w,h,d,1,r):new T.BoxGeometry(w,h,d).toNonIndexed()
      pieces.push(finish(g.translate(x,y,z),tile))
   }
   function axle(tile,x,y,z,r,length,vertical=false){
      const g=new T.CylinderGeometry(r,r,length,vertical?28:12).toNonIndexed()
      if(!vertical)g.rotateZ(PI/2)
      pieces.push(finish(g.translate(x,y,z),tile))
   }
   function part(name){
      const mesh=new T.Mesh(mergeGeometries(pieces.splice(0)),material)
      mesh.name=name;mesh.castShadow=mesh.receiveShadow=true
      return mesh
   }
   return {plate,axle,part}
}

// In local rail space -Z is outboard. The front truck slides towards the
// nose, the main trucks slide laterally clear of the two engine nacelles.
function truck(mount,material,travel){
   const {plate,axle,part}=hardware(material)
   const top=mount.position.y,sole=.15,folded=.135
   const gap=pad+top-sole
   const length=Math.hypot(gap/2,.122)
   const closed=Math.asin(folded/(2*length)),locked=Math.asin(gap/(2*length))
   // Recessed track, cheek plates and wear strips stay on the aircraft.
   plate(0,0,.293,0,.78,.22,1.44,.054)
   plate(1,0,.196,0,.96,.095,1.59,.03)
   plate(4,0,.15,0,.68,.025,1.54)
   for(const side of [-1,1]){
      plate(5,side*.407,.115,0,.128,.178,1.56,.03)
      plate(0,side*.414,.025,0,.115,.04,1.43)
      plate(3,side*.409,.082,-.656,.14,.122,.097,.013)
      for(const z of [-.49,.49])axle(2,side*.41,-.001,z,.031,.023,true)
   }
   const rail=part('Landing rail')
   mount.add(rail)
   // The twin shoes overlap the channel even at full travel.
   plate(1,0,.061,0,.568,.072,1.107,.019)
   for(const side of [-1,1]){
      plate(2,side*.279,.102,.105,.096,.063,1.246,.015)
      plate(3,side*.279,.102,-.504,.11,.07,.052)
      axle(2,0,0,side*.104,.051,.565)
   }
   const sled=part('Sliding carriage')
   rail.add(sled)
   plate(4,0,-.106,0,.71,.062,1.035,.024)
   plate(1,0,-.067,0,.759,.063,1.115,.028)
   for(let j=-4;j<=4;j++)plate(0,0,-.14,j*.11,.68,.02,.076)
   for(const side of [-1,1]){
      axle(2,0,0,side*.104,.05,.626)
      plate(3,0,-.07,side*.524,.684,.059,.08,.012)
      plate(1,side*.273,-.022,0,.088,.087,.33,.022)
      for(const z of [-.26,.26])plate(2,side*.371,-.064,z,.027,.043,.285)
   }
   const foot=part('Landing foot')
   sled.add(foot)
   // Paired folding links. The two leaves occupy different lateral
   // planes so they can fold flat alongside one another without scaling.
   const joints=[]
   for(const side of [-1,1]){
      for(const x of [-.166,.166]){
         plate(1,x,0,length/2,.088,.084,length,.017)
         plate(2,x,0,length*.44,.097,.039,length*.65)
      }
      axle(0,0,0,length,.056,.606)
      for(const x of [-.299,.299])axle(3,x,0,length,.042,.027)
      const upper=part('Upper fork')
      for(const x of [-.251,.251]){
         plate(2,x,0,length/2,.072,.069,length,.012)
         plate(3,x,0,length*.25,.081,.078,length*.17)
      }
      const lower=part('Lower fork')
      upper.position.z=lower.position.z=side*.104
      sled.add(upper);foot.add(lower)
      joints.push({side,upper,lower})
   }
   return k=>{
      sled.position.z=-travel*smoothstep(k,0,.49)
      const angle=lerp(closed,locked,smoothstep(k,.49,1))
      foot.position.y=-2*length*Math.sin(angle)
      for(const {side,upper,lower} of joints){
         upper.rotation.x=side>0?angle:PI-angle
         lower.rotation.x=-upper.rotation.x
      }
   }
}

export function landingGear(frame,ship=frame,material=new T.MeshStandardMaterial()){
   // Keep hardware attached to its own GLB section in the exploded view.
   // Flight faces -Z, while the model faces +Z.
   function socket(name,x,y,z,yaw=0){
      const section=ship.getObjectByName('KITE_'+name)
      const g=new T.Group()
      g.position.set(x,y,z);g.rotation.y=yaw
      if(section){g.position.x*=-1;g.position.z*=-1;g.rotation.y+=PI}
      const parent=section||frame
      parent.add(g)
      return g
   }
   const side=x=>x>0?'L':'R'
   const trucks=[truck(socket('Hull',0,-1.13,-3.99),material,.99)]
   for(const s of [-1,1]){
      trucks.push(truck(socket('Wing_'+side(s),s*4.26,-.53,2.23,-s*PI/2),material,.93))
   }
   const flames=[],jets=new T.Group()
   jets.visible=false;frame.add(jets)
   for(const [x,z] of liftSockets){
      // The aft drive has a deeper collar. Seat each nozzle below its skin.
      const y=z>0?-1.084:-1.018
      const {axle,plate,part}=hardware(material)
      axle(1,0,.05,0,.303,.222,true)
      axle(2,0,-.071,0,.321,.036,true)
      axle(4,0,-.093,0,.263,.024,true)
      axle(0,0,-.104,0,.172,.023,true)
      for(let i=0;i<12;i++){
         const a=i*PI/6
         plate(2,.3*Math.sin(a),.018,.3*Math.cos(a),.049,.123,.049)
      }
      socket('Drive_'+side(x),x,y,z).add(part('Lift nozzle'))
      const exit=y-.116
      const fire=jetStream(jets,[x,exit,z],[0,-1,0],.277,5.05,941,728+flames.length)
      const lamp=new T.PointLight(0x28beff,0,4.6,1.47)
      lamp.position.set(x,exit-.19,z);jets.add(lamp)
      flames.push({fire,lamp,exit})
   }
   function update(k,power,time){
      for(const move of trucks)move(k)
      jets.visible=power>0
      for(const [i,{fire,lamp,exit}] of flames.entries()){
         const strength=power*(1+.052*Math.sin(31*time+i*4.2))
         fire(time,strength,frame.position.y+exit)
         lamp.intensity=7.6*strength
      }
   }
   update(0,0,0)
   return update
}
