import * as T from 'three'
import {mergeGeometries} from 'three/addons/utils/BufferGeometryUtils.js'
import {pad,spawn} from './survey.js'
import {finish} from './avionics.js'
const {smoothstep:s,lerp:L}=T.MathUtils,V=T.Vector3,up=new V(0,1,0)
// Coordinates in the aircraft frame (+Z forward). The carrier deck has an
// open threshold facing forward so the pilot can walk directly off the lift.
export function accessLift(ship,seat,hinge,mats,bend){
 const assembly=new T.Group(),car=new T.Group(),guard=new T.Group()
 const hull=ship.getObjectByName('KITE_Hull')||ship
 const dock=new V(1.43,-.95,3.65)
 assembly.name='Port service lift';car.name='Lift deck'
 hull.add(assembly);assembly.add(car);car.add(guard)
 guard.position.set(0,.065,-.416)
 const batch=mats.map(()=>[])
 function box(k,x,y,z,w,h,d,a=0){
   batch[k].push(finish(new T.BoxGeometry(w,h,d).rotateY(a).translate(x,y,z),k))
 }
 function build(parent){
    for(let j=0;j<batch.length;j++)if(batch[j].length){
       const o=new T.Mesh(mergeGeometries(batch[j].splice(0)),mats[j])
       o.castShadow=o.receiveShadow=true;parent.add(o)
    }
 }
 // The folded handrail clears the underside of the two fixed slideways.
 box(0,1.29,-.534,dock.z,.84,.292,1.206)
 box(1,1.436,-.664,dock.z,1.16,.095,1.36)
 for(const j of [-1,1]){
    box(2,1.45,-.744,dock.z+j*.613,1.16,.104,.094)
    box(3,1.95,-.753,dock.z+j*.613,.094,.112,.105)
 }
 build(assembly)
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
 for(const x of [-.413,.413])box(1,x,.032,-.416,.104,.114,.092)
 build(car)
 for(const x of [-.413,.413]){
    box(2,x,.466,0,.048,.942,.048)
    box(0,x,.119,0,.082,.243,.082)
    box(3,x,.829,0,.065,.168,.065)
 }
 box(3,0,.94,0,.871,.059,.056)
 box(1,0,.403,0,.867,.039,.024)
 build(guard)
 function strut(i,r){
    const m=new T.Mesh(finish(new T.CylinderGeometry(r,r,1,14),i),mats[i])
    const d=new V()
    m.castShadow=true;assembly.add(m)
    return (a,b)=>{
       d.subVectors(b,a)
       m.position.copy(a).lerp(b,.5);m.scale.y=d.length()
       m.quaternion.setFromUnitVectors(up,d.normalize())
    }
 }
 const arms=[]
 for(let j of [-1,1]){
    const slide=strut(1,.054),sleeve=strut(1,.071),piston=strut(2,.046)
    const boom=strut(2,.044),boot=strut(3,.06)
    const start=new V(1.81,-.746,dock.z+j*.613),base=new V(),elbow=new V(),end=new V(),joint=new V()
    arms.push(extension=>{
       // Lift outside the nacelle. Only the upper arm swings over the wing.
       base.copy(start);base.x=2.02+.36*extension
       elbow.copy(base);elbow.y=Math.max(-.974,car.position.y-.133)
       end.copy(car.position);end.y-=.026;end.z+=j*.523
       joint.copy(base).lerp(elbow,.54)
       slide(start,base);sleeve(base,joint);piston(joint,elbow)
       boom(elbow,end);boot(elbow,joint.copy(elbow).lerp(end,.18))
    })
 }
 let stowed=false
 function position(x,y,z,extension,rail){
    car.position.set(x,y,z)
    guard.rotation.x=(1-rail)*Math.PI/2
    for(const update of arms)update(extension)
    stowed=extension===0
 }
 // u=0 at the open platform. u=1 in the locked cockpit. The same track is
 // run backwards on exit and forward on return, so the mechanisms stay aligned.
 function ride(u,now,ground){
    const raised=s(u,.014,.248),across=s(u,.168,.421),sill=s(u,.38,.492)
    const open=s(u,.014,.271)*(1-s(u,.747,.947))
    const height=L(ground?-pad+.026:1.363,1.368,raised)-sill*.142
    // Once the boots clear the deck, move it out past the intake, lower,
    // then draw the rigid platform sideways under the forward fuselage.
    const clear=s(u,.64,.773),lower=s(u,.773,.889),slide=1-s(u,.889,.997)
    const x=L(L(-spawn.x,1.524,across),2.995,clear)
    const z=L(L(-spawn.z,1.67,across),dock.z,clear)
    const y=L(L(height,1.368,s(u,.64,.687)),dock.y,lower)
    position(L(dock.x,x,slide),y,z,slide,1-s(u,.644,.747))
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
    if(stowed&&f===0)return
    const slide=s(f,0,.53)
    position(L(dock.x,-spawn.x,f),L(dock.y,-pad+.026,s(f,.44,1)),
       L(dock.z,-spawn.z,s(f,.43,1)),slide,s(f,.42,.94))
 }
 deploy(0)
 return {ride,deploy,hide:()=>deploy(0)}
}
