import * as T from 'three'
import {cockpitMaterials,avionics,finish,hatchRail} from './avionics.js'
import {accessLift} from './access.js'
import {systems,solarGap,solarWarning,nadir} from './systems.js'
import {course} from './dynamics.js'
import {RoundedBoxGeometry} from 'three/addons/geometries/RoundedBoxGeometry.js'
import {mergeGeometries} from 'three/addons/utils/BufferGeometryUtils.js'
const V=T.Vector3, Q=T.Quaternion, PI=Math.PI
export const smooth=(t,a,b)=>T.MathUtils.smoothstep(t,a,b)
// All coordinates here use the GLB model frame, nose +Z.
export function cabin(ship,pilot){
 const lid=ship.getObjectByName('KITE_Hatch')
 const hinge=new T.Group(),bay=new T.Group()
 const shell=ship.getObjectByName('KITE_Canopy')
 hinge.position.set(-.9,.8,1.84)
 shell.add(hinge);hinge.add(lid);lid.position.copy(hinge.position).negate()
 ship.getObjectByName('KITE_Hull').add(bay)
 let glass,original
 lid.traverse(o=>{
   if(!o.isMesh)return
   if(o.material.name.includes('sapphire')){
     glass=o;original=o.material
   }else o.material.side=T.DoubleSide
 })
 const tint=original.clone()
 Object.assign(tint,{side:T.DoubleSide,transparent:true,opacity:.34,depthWrite:false,metalness:.31,roughness:.13})
 const mats=[0x101722,0x2d3c4c,0x8895a2,0xff6420,0x182332,0xebf1ef].map((color,i)=>new T.MeshStandardMaterial({color,roughness:i===4?.86:.36,metalness:i===4?.01:.35,side:T.DoubleSide}))
 for(const col of [0x78faff,0xff8036,0xbfffd1])mats.push(new T.MeshBasicMaterial({color:col,toneMapped:false,side:T.DoubleSide}))
 cockpitMaterials(mats)
 lid.traverse(o=>{if(o.isMesh&&o!==glass)hatchRail(o,mats)})
 const parts=mats.map(()=>[])
 function box(i,x,y,z,w,h,d,a=0,b=0,r=0){
   const g=new RoundedBoxGeometry(w,h,d,r?2:1,r||Math.min(w,h,d)*.08)
   parts[i].push(g.rotateX(a).rotateY(b).translate(x,y,z))
 }
 box(0,0,-.29,2,1.36,.18,2.885)
 box(0,0,.275,1.31,.96,.16,.89)
 box(4,0,.355,1.313,.832,.119,.72,0,0,.046)
 box(1,0,.844,.796,.93,1.207,.167,-.092,0,.061)
 box(4,0,.875,.858,.789,1.074,.179,-.092,0,.063)
 box(0,0,1.287,.808,.831,.452,.169,0,0,.072)
 box(3,0,1.356,.91,.433,.05,.04)
 for(let s of [-1,1]){
    box(0,s*.645,.196,2.01,.092,1.051,2.84)
    box(1,s*.542,.313,1.696,.223,.599,1.796)
    box(0,s*.538,.63,1.713,.251,.085,1.802)
    box(4,s*.394,.758,.958,.142,.83,.277,-.112,0,.056)
    box(3,s*.372,.881,1.09,.071,.68,.026,-.112)
    box(1,s*.238,-.046,1.994,.285,.41,.068,-.45)
    for(let j=0;j<3;j++)box(2,s*.238,.04-j*.085,1.918+j*.041,.237,.027,.024,-.45)
    for(let i=0;i<8;i++){
      box(i===2?3:2,s*.551,.691,1.395+i*.09,.071,.036,.046)
      box(i%3===0?7:6,s*.614,.689,1.395+i*.09,.018,.014,.025)
    }
    // Both controls extend into the centre of the curled gloves.
    box(1,s*.277,.492,1.648,.15,.13,.194,.08)
    for(let j=0;j<5;j++)box(4,s*.277,.56+j*.021,1.648,.144-.016*j,.029,.151-.015*j,0,0,.012)
    box(2,s*.277,.688,1.653,.037,.118,.045,.087)
    box(0,s*.27,.808,1.666,.053,.176,.056,.074,0,.016)
    box(3,s*.27,.902,1.667,.048,.021,.048)
    box(0,s*.676,.835,1.9,.108,.093,1.921,.081)
    box(2,s*.626,.81,1.906,.025,.026,1.853,.081)
    box(3,s*.646,.851,2.11,.047,.037,.341,.081)
 }
 // Curved console, side instrument clusters and luminous toggles.
 box(1,0,.51,2.73,1.331,.647,.49)
 box(0,0,.862,2.625,1.091,.19,.336,0,0,.065)
 box(4,0,.93,2.589,1.123,.084,.395,0,0,.041)
 box(2,0,.928,2.39,.944,.009,.023)
 box(0,0,.737,2.417,.745,.386,.164,.22,0,.031)
 box(1,0,.752,2.34,.716,.336,.081,.22,0,.019)
 box(4,0,.761,2.302,.649,.268,.016,.22,0,.009)
 for(const s of [-1,1]){
    box(3,s*.461,.968,2.532,.06,.023,.21)
 }
 for(let i=0;i<mats.length;i++){
    if(!parts[i].length)continue
    const mesh=new T.Mesh(finish(mergeGeometries(parts[i]),i),mats[i]);mesh.name='Cabin '+i
    mesh.castShadow=i<6;mesh.receiveShadow=true;bay.add(mesh)
    parts[i].forEach(g=>g.dispose())
 }
 const secondary=avionics(bay,mats,lid)
 const panel=document.createElement('canvas');panel.width=768;panel.height=308
 const ctx=panel.getContext('2d')
 const tex=new T.CanvasTexture(panel);tex.colorSpace=T.SRGBColorSpace
 const screen=new T.Mesh(new T.PlaneGeometry(.629,.249),new T.MeshBasicMaterial({map:tex,toneMapped:false}))
 screen.position.set(0,.763,2.292);screen.rotation.set(-.22,PI,0,'YXZ');bay.add(screen)
 const bearing=new V(),inverse=new Q()
 let last=''
 function draw(sim,guide=null){
    const speed=Math.round(sim.vel.length()*sim.transfer),energy=Math.round(sim.energy),shield=Math.round(sim.shield)
    const ring=!!guide?.ring
    const observing=!guide?.body&&!ring&&(!!guide||solarGap(sim)<solarWarning)
    const tracking=sim.system&&sim.well.watching
    const goal=guide?.body?guide.body.centre.toArray():ring?guide.planet.centre.toArray():observing?systems[sim.system].star.centre.toArray():tracking?nadir.centre.toArray():sim.system?systems[sim.system].gate.centre.toArray():course[sim.checkpoint]
    let dx=0,dy=0
    if(goal){
      bearing.fromArray(goal).sub(sim.pos).normalize().applyQuaternion(inverse.copy(sim.renderQ).invert())
      const angle=Math.acos(T.MathUtils.clamp(-bearing.z,-1,1))
      const radius=Math.min(87,angle*135)
      const heading=Math.atan2(bearing.y,bearing.x)
      dx=Math.round(radius*Math.cos(heading));dy=Math.round(-radius*Math.sin(heading))
    }
    const readout=sim.well.locked?'LINK LOST':tracking?'NADIR '+sim.well.range.toFixed(1)+' Rs':''
    screen.material.color.setScalar(sim.well.locked?1-.985*smooth(sim.well.t,0,2.6):1)
    const id=[speed,energy,shield,sim.system,sim.checkpoint,observing,guide?.body?.name,guide?.planet?.name,ring,Math.round(sim.throttle*100),sim.boost>.15,sim.hot,dx,dy,readout].join()
    if(id===last)return
    secondary(sim)
    last=id
    ctx.fillStyle='#081922';ctx.fillRect(0,0,768,308)
    ctx.fillStyle='#1a3543'
    for(let j=0;j<27;j++){ctx.fillRect(j*30,0,1,308);ctx.fillRect(0,j*30,768,1)}
    ctx.font='bold 25px monospace';ctx.fillStyle='#92ebff';ctx.fillText('KITE  /  07',27,42);ctx.fillText('PWR    SHD',565,42)
    ctx.fillStyle='#efffff';ctx.font='bold 82px monospace';ctx.fillText(speed>=10000?String(Math.round(speed/1000)):String(speed).padStart(3,'0'),27,154,198)
    ctx.font='bold 27px monospace';ctx.fillText(speed>=10000?'KM/S':'M/S',29,193)
    ctx.fillStyle='#ff8746';ctx.fillText(sim.boost>.15?'BOOST':sim.hot?'COOLING':'THR '+Math.round(100*sim.throttle)+'%',27,268)
    for(let i=0;i<16;i++){
      for(let j=0;j<2;j++){
        ctx.fillStyle=(j?shield:energy)>i*6.25?(j?'#76eaff':'#ff8f43'):'#224357'
        ctx.fillRect(557+j*103,229-i*11,76,7)
      }
    }
    ctx.fillStyle='#cffbff';ctx.fillText(energy+'%',557,277);ctx.fillText(shield+'%',661,277)
    ctx.strokeStyle='#3cc7e5';ctx.lineWidth=3
    for(let r of [33,65,99]){ctx.beginPath();ctx.arc(373,149,r,0,PI*2);ctx.stroke()}
    ctx.fillStyle='#ff8c35';ctx.beginPath();ctx.moveTo(373,120);ctx.lineTo(395,172);ctx.lineTo(373,160);ctx.lineTo(350,172);ctx.fill()
    if(goal){
      ctx.strokeStyle='#081922';ctx.fillStyle='#9cfbff';ctx.beginPath()
      ctx.arc(373+dx,149+dy,9,0,PI*2);ctx.fill();ctx.stroke()
    }
    const body=guide?.body||guide?.planet
    const name=body&&({云环:'HALO',绯岚:'CRIMSON',赤霞星:'CHIXIA'}[body.name]||body.name.toUpperCase())
    const label=body?name:observing?(sim.system?'SIRIUS':'SOL'):tracking?readout:sim.system?'RETURN':!goal?'FREE':sim.checkpoint===course.length-1?'STATION':'NAV 0'+(sim.checkpoint+1)
    ctx.fillStyle='#9fecff';ctx.fillText(label,373-ctx.measureText(label).width/2,285)
    tex.needsUpdate=true
 }
 // Preserve the glTF rest basis. Body angles below are measured in model space.
 const joints=new Map()
 pilot.updateMatrixWorld(true)
 let sk
 pilot.traverse(o=>{if(o.isSkinnedMesh)sk=o.skeleton})
 for(let i=0;i<sk.bones.length;i++){
    const bone=sk.bones[i],basis=sk.boneInverses[i].clone().invert()
    const b=new Q().setFromRotationMatrix(new T.Matrix4().extractRotation(basis))
    joints.set(bone.name,{bone,b,inv:b.clone().invert(),rest:bone.quaternion.clone()})
 }
 const euler=new T.Euler(),q=new Q(),posture=new Q()
 function bend(name,x,y=0,z=0,weight=1){
    const {bone,b,inv,rest}=joints.get(name)
    q.setFromEuler(euler.set(x,y,z))
    posture.copy(rest).multiply(inv).multiply(q).multiply(b)
    bone.quaternion.slerp(posture,weight)
 }
 const seat=new T.Group();seat.name='Pilot seat';ship.add(seat)
 const lift=accessLift(ship,seat,hinge,mats,bend)
 // The eyelid bones use the same local-Z scale as the glTF blink curves.
 // Stopping the mixer restores a closed lid, so keep it live while seated.
 function blink(clock){
    const phase=(clock+.12*Math.sin(clock*1.62))%3.78
    const extent=.001+.999*smooth(phase,1.77,1.839)*(1-smooth(phase,1.863,1.968))
    for(const name of ['EyeL','EyeR'])joints.get(name).bone.scale.z=extent
 }
 function pose(t,clock,first,steering=0,pitch=0){
    blink(clock)
    hinge.rotation.z=0
    seat.position.set(0,.491,1.247)
    seat.rotation.set(0,0,0)
    seat.visible=!first
    bend('Thorax',-.052+.008*Math.sin(clock*1.91))
    bend('Head',.04+pitch*.044,-steering*.21,0)
    bend('Visor',-1.938)
    for(const s of [-1,1]){
       const side=s>0?'L':'R'
       bend('Thigh'+side,-1.52)
       bend('Shin'+side,1.287)
       bend('Boot'+side,.185)
       bend('UpperArm'+side,-.365,0,s*.22)
       bend('Forearm'+side,-1.472+pitch*.12,steering*.093,0)
       bend('Hand'+side,.196,-s*1.26,0)
       for(let i=0;i<4;i++){
          bend('Finger'+i+side,-1.05)
          bend('Tip'+i+side,-1.25)
       }
    }
    if(t<8.1)lift.ride(t/8.1,clock,false)
    else lift.hide()
 }
 function mount(){
    seat.add(pilot);pilot.position.set(0,-3.13,0).multiplyScalar(.303);pilot.scale.setScalar(.303)
    pilot.rotation.set(0,0,0)
    glass.material=tint;glass.castShadow=false
    glass.visible=true;seat.visible=true
 }
 function transfer(u,clock){blink(clock);lift.ride(u,clock,true)}
 function hideSeat(){seat.visible=false;hinge.rotation.z=0;lift.hide()}
 function jumpPose(f,compression){
    // Blend out of the current stride on lift-off. On landing, absorb the
    // drop at the knees and counter-rotate both boots to keep the soles flat.
    const weight=f+compression
    bend('Thorax',.075*f+.21*compression,0,-.055*f,weight)
    for(const sign of [-1,1]){
      const side=sign>0?'L':'R'
      const tuck=compression>0
      bend('Thigh'+side,tuck?-.435:-.44+.24*sign,0,sign*.065,weight)
      bend('Shin'+side,tuck?.885:.82-.18*sign,0,0,weight)
      bend('Boot'+side,tuck?-.45:-.34,0,0,weight)
      bend('UpperArm'+side,tuck?.21:-.17,0,sign*(tuck?.35:.67+.1*sign),weight)
      bend('Forearm'+side,tuck?-.54:-.69,0,0,weight)
    }
 }
 function unmount(){
    lift.hide()
    for(const name of ['EyeL','EyeR'])joints.get(name).bone.scale.z=1
    for(const {bone,rest} of joints.values())bone.quaternion.copy(rest)
    hinge.rotation.z=0;glass.material=original;glass.castShadow=true;glass.visible=true
    pilot.scale.setScalar(1);pilot.position.set(0,-3.13,0)
 }
 return {mount,unmount,pose,draw,glass,seat,transfer,deploy:lift.deploy,hideSeat,jumpPose,alloy:mats[2]}
}
