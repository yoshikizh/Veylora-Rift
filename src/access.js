import * as T from 'three'
import {mergeGeometries} from 'three/addons/utils/BufferGeometryUtils.js'
import {pad,spawn} from './survey.js'
const {smoothstep:s,lerp:L}=T.MathUtils,V=T.Vector3,up=new V(0,1,0)
// Coordinates in the aircraft frame (+Z forward). The carrier deck has an
// open threshold facing forward so the pilot can walk directly off the lift.
export function accessLift(ship,seat,hinge,mats,bend){
 const assembly=new T.Group(),car=new T.Group(),tray=new T.Group()
 assembly.name='Port service lift';assembly.visible=false
 ship.add(assembly);assembly.add(car);car.add(tray)
 const batch=mats.map(()=>[])
 function box(k,x,y,z,w,h,d,a=0){
   batch[k].push(new T.BoxGeometry(w,h,d).rotateY(a).translate(x,y,z))
 }
 box(0,0,-.073,0,1.08,.123,1.07)
 box(2,0,-.021,0,1.115,.033,1.102)
 for(let i=0;i<14;i++)box(4,0,-.004,-.481+i*.073,.94,.014,.051)
 for(const a of [-1,1]){
    box(1,.533*a,-.061,0,.067,.174,1.165)
    for(let i=0;i<8;i++)box(i%2?3:0,.567*a,-.057,(i-3.5)*.135,.009,.094,.123)
    for(let i=0;i<4;i++){
       box(3,a*(.061+i*.12),-.052,.546,.092,.072,.029)
       box(i===2?6:2,a*(.061+i*.12),-.053,-.548,.08,.036,.025)
    }
 }
 for(const x of [-.413,.413]){
    box(2,x,.499,-.416,.048,1.01,.048)
    box(0,x,.142,-.416,.082,.316,.082)
    box(3,x,.894,-.416,.065,.168,.065)
 }
 box(3,0,1.005,-.416,.871,.059,.056)
 box(1,0,.468,-.416,.867,.039,.024)
 for(let j=0;j<batch.length;j++)if(batch[j].length){
    const o=new T.Mesh(mergeGeometries(batch[j]),mats[j])
    o.castShadow=o.receiveShadow=true;tray.add(o)
 }
 function strut(i,r){
    const m=new T.Mesh(new T.CylinderGeometry(r,r,1,14),mats[i])
    m.castShadow=true;assembly.add(m)
    return (a,b)=>{
       const d=b.clone().sub(a)
       m.position.copy(a).lerp(b,.5);m.scale.y=d.length()
       m.quaternion.setFromUnitVectors(up,d.normalize())
    }
 }
 const arms=[]
 for(let j of [-1,1]){
    const sleeve=strut(1,.086),piston=strut(2,.06),boot=strut(3,.094),lower=strut(0,.035)
    arms.push((deploy)=>{
       const a=new V(1.09,.28,3.39+j*.35),b=car.position.clone().add(new V(-.32,-.083,j*.361))
       const bend=a.clone().lerp(b,.46)
       sleeve(a,bend);piston(bend,b);boot(bend,a.clone().lerp(b,.403))
       lower(a.addScaledVector(up,-.28*deploy),b)
    })
 }
 // u=0 at the open platform. u=1 in the locked cockpit. The same track is
 // run backwards on exit and forward on return, so the mechanisms stay aligned.
 function ride(u,now,ground){
    const raised=s(u,.014,.248),across=s(u,.168,.421),sill=s(u,.38,.492)
    const fold=s(u,.636,.862),open=s(u,.014,.271)*(1-s(u,.747,.947))
    const deploy=1-fold
    assembly.visible=deploy>.001;tray.scale.set(1,.26+.74*deploy,1)
    const height=L(ground?-pad+.026:1.363,1.368,raised)-sill*.36
    car.position.set(L(L(-spawn.x,1.135,across),1.072,fold),L(height,.216,fold),L(L(-spawn.z,1.67,across),2.578,fold))
    car.scale.set(.02+.98*deploy,deploy,.1+.9*deploy)
    for(const update of arms)update(deploy)
    hinge.rotation.z=1.69*open
    const step=s(u,.426,.639),sit=s(u,.561,.746)
    const first=Math.sin(Math.PI*s(u,.401,.553)),second=Math.sin(Math.PI*s(u,.514,.661))
    const balance=Math.sin(Math.PI*s(u,.416,.747)),lean=Math.sin(Math.PI*s(u,.481,.789))
    const reach=s(u,.47,.624)*(1-s(u,.658,.765))
    const hipY=L(height+.947-.054*balance,.491,sit)
    seat.position.set(L(car.position.x,0,step),hipY,L(car.position.z,1.247,step))
    seat.rotation.set(0,-Math.PI*.5*s(u,.159,.398)*(1-s(u,.513,.675)),0)
    seat.visible=true
    bend('Thorax',-.052*sit-.28*lean,.07*balance,.065*balance)
    bend('Head',.066+.171*balance+.025*Math.sin(now*2.8),-.34*Math.sin(Math.PI*across),-.056*balance)
    bend('Visor',-1.938)
    for(const sign of [-1,1]){
       const side=sign===1?'L':'R',lead=sign===-1,lift=lead?first:second
       const leg=s(u,lead?.482:.563,lead?.664:.739)
       const tuck=.5+.5*Math.sin(now*1.9+sign)
       bend('Thigh'+side,-.055-1.465*leg-1.03*lift,0,sign*(.046*(1-sit)+.16*lift))
       bend('Shin'+side,.106+1.181*leg+1.15*lift)
       bend('Boot'+side,-.052+.237*leg-.25*lift)
       const settle=s(u,lead?.56:.613,lead?.764:.792)
       bend('UpperArm'+side,L(-.123-.039*tuck,-.365,settle)-.38*reach,0,sign*(.172+.048*settle+.19*balance))
       bend('Forearm'+side,L(-.31-.07*tuck,-1.472,settle)-.32*reach)
       bend('Hand'+side,.196,-sign*1.26,0)
       for(let i=0;i<4;i++){
          bend('Finger'+i+side,-.27-.78*settle+.12*balance)
          bend('Tip'+i+side,-.33-.92*settle)
       }
    }
 }
 function deploy(f){
    assembly.visible=f>.001
    if(!assembly.visible)return
    car.position.set(L(1.07,-spawn.x,f),L(-.4,-pad+.026,f),L(3.11,-spawn.z,f))
    tray.scale.y=.16+.84*f
    car.scale.set(.03+.97*f,f,.1+.9*f)
    for(const update of arms)update(f)
 }
 return {ride,deploy,hide:()=>{assembly.visible=false}}
}
