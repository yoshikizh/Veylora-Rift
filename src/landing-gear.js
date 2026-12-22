import * as T from 'three'
import {jetStream,liftSockets} from './particles.js'
import {pad} from './survey.js'
export function landingGear(frame){
 const root=new T.Group(),supports=new T.Group(),flames=[]
 frame.add(root);root.add(supports)
 const grey=new T.MeshStandardMaterial({color:0x404d5c,metalness:.67,roughness:.36})
 const piston=new T.MeshStandardMaterial({color:0xc0c2be,metalness:.72,roughness:.27})
 const orange=new T.MeshStandardMaterial({color:0xef5919,metalness:.43})
 const rubber=new T.MeshStandardMaterial({color:0x111721})
 function fit(group,g,m,x,y,z){
   const a=new T.Mesh(g,m);a.position.set(x,y,z);group.add(a)
   a.castShadow=a.receiveShadow=true
   return a
 }
 for(const [x,z] of [[0,-4.44],[-2.57,3.03],[2.57,3.03]]){
   const leg=new T.Group();supports.add(leg);leg.position.set(x,-pad,z)
   for(const sign of [-1,1]){
      fit(leg,new T.CylinderGeometry(.084,.095,1.21,12),piston,0,.689,sign*.25).rotation.x=sign*.36
      fit(leg,new T.CylinderGeometry(.133,.121,.72,12),grey,0,.95,sign*.347).rotation.x=sign*.36
      fit(leg,new T.CylinderGeometry(.134,.133,.086,12),orange,0,.671,sign*.247).rotation.x=sign*.36
   }
   fit(leg,new T.BoxGeometry(.72,.143,1.03),rubber,0,.072,0)
   fit(leg,new T.BoxGeometry(.61,.11,.86),grey,0,.185,0)
   fit(leg,new T.CylinderGeometry(.117,.117,.65,12),orange,0,.221,0).rotation.z=Math.PI/2
 }
 const lamps=[]
 for(const [x,z] of liftSockets){
    const f=new T.Group();root.add(f);f.position.set(x,-.799,z)
    fit(f,new T.CylinderGeometry(.256,.307,.22,28),grey,0,.032,0)
    fit(f,new T.CylinderGeometry(.31,.31,.037,28),piston,0,-.076,0)
    fit(f,new T.CylinderGeometry(.258,.261,.028,24),rubber,0,-.101,0)
    for(let i=0;i<12;i++){
       const a=i*Math.PI/6
       const vane=fit(f,new T.BoxGeometry(.053,.17,.032),grey,.287*Math.sin(a),.043,.287*Math.cos(a))
       vane.rotation.y=a
    }
    flames.push(jetStream(f,[0,-.114,0],[0,-1,0],.277,5.05,941,728+flames.length))
    const scatter=new T.PointLight(0x28beff,0,4.6,1.47)
    scatter.position.set(0,-.396,0);f.add(scatter);lamps.push(scatter)
 }
 root.visible=false
 return (k,power,time)=>{
    root.visible=k>0||power>0;supports.visible=k>.02;supports.scale.y=k
    for(let i=0;i<flames.length;i++){
       const strength=power*(1+.052*Math.sin(31*time+i*4.2))
       flames[i](time,strength,frame.position.y-.88)
       lamps[i].intensity=7.6*strength
    }
 }
}
