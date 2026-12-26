import * as T from 'three'
import {scatter,vegetation,path,lattice,noise,islandCover} from './landforms.js'
import {sampleHeight,shoreAt} from './survey.js'
import {quality} from './quality.js'
const {sin,cos,pow,hypot,abs}=Math,tau=Math.PI*2,C=T.Color,V=T.Vector3
const lit=()=>new T.MeshStandardMaterial({vertexColors:true,side:T.DoubleSide,roughness:.72})
// Leaves are curved, folded strips with edge lighting and darker tips on older fronds.
function canopy(){
 const xyz=[],rgb=[],index=[]
 function blade(start,angle,reach,rise,sag,width,curl,color,count=5,fold=.44){
    const dx=cos(angle),dz=sin(angle),root=xyz.length/3
    for(let j=0;j<=count;j++){
       const t=j/count,l=reach*t,h=rise*t-sag*t*t,w=width*(.015+pow(Math.max(0,sin(Math.PI*(.038+.962*t))),.67))
       for(let i=-1;i<=1;i++){
          const b=curl*t*t+w*i,a=abs(i)
          xyz.push(start.x+l*dx-dz*b,start.y+h-w*fold*a,start.z+l*dz+dx*b)
          const m=(.42+.69*t)*(1+.24*cos(2.8*t))*(a===0?1.27:i<0?.74:1)
          rgb.push(color.r*m,color.g*m,color.b*m)
       }
       if(j===0)continue
       const k=root+(j-1)*3
       index.push(k,k+1,k+3,k+1,k+4,k+3,k+1,k+2,k+4,k+2,k+5,k+4)
    }
 }
 function mesh(){
    const g=new T.BufferGeometry()
    g.setAttribute('position',new T.Float32BufferAttribute(xyz,3));g.setAttribute('color',new T.Float32BufferAttribute(rgb,3))
    g.setIndex(index);g.computeVertexNormals()
    return g
 }
 return {blade,mesh}
}
const bend=(v,b)=>new V(b*(1-cos(v*1.85)),v*5.55-.12,b*.3*sin(v*3))
function palm(scene,items,rnd,b){
 const bark=new C(0x78543c),silver=new C(0xb7966b)
 const stem=lattice(11,104,(u,v,i,j)=>{
    const a=u*tau,core=bend(v,b)
    const r=(.117+.062*pow(1.-v,2)+.126*pow(1-v,18)+.067*pow(v,23))*(j%3===1?1.13:1)
    const tone=.18+.23*cos(j*.47)+.42*rnd()
    const c=bark.clone().lerp(silver,tone).multiplyScalar(j%3===0?.5:1)
    return [core.x+r*cos(a),core.y+.025*sin(a*2+v*9),core.z+r*sin(a),c]
 },true)
 scatter(scene,stem,new T.MeshStandardMaterial({vertexColors:true}),items,'Ringed palm trunks')
 const {blade,mesh}=canopy(),tip=bend(.99,b)
 for(let j=0;j<16;j++){
    const a=j*2.4+.31*rnd(),age=j/15
    const reach=.88+1.99*pow(age,.44)+.41*rnd()
    const rise=2.48+1.51*age,sag=.64+4.9*age+.52*rnd(),curl=.43*rnd()-.22
    const green=new C().lerpColors(new C(0xa2bc32),new C(0x146235),.27+.68*age).multiplyScalar(.64+.64*rnd())
    if(j>13)green.lerp(new C(0x97642a),.61)
    blade(tip,a,reach,rise,sag,.051,curl,new C(0x839435),13)
    for(let i=0;i<23;i++)for(const sign of [-1,1]){
       const t=.11+.87*(i+.63*rnd())/23,l=t*reach
       const start=new V(tip.x+l*cos(a)-curl*t*t*sin(a),tip.y+rise*t-sag*t*t,tip.z+l*sin(a)+curl*t*t*cos(a))
       const width=(.32+.36*sin(t*Math.PI))*(1.04-.41*t)*(.67+.49*rnd())
       const tone=green.clone().multiplyScalar(.54+.63*rnd())
       blade(start,a+sign*(1.58-1.02*t+.21*rnd()),width,.15+.25*width,.32+.52*t+.27*rnd(),.049+.03*rnd(),.087*sign,tone,3)
    }
 }
 scatter(scene,mesh(),lit(),items,'Pinnate canopy')
}
function rosette(rnd,dry,flowers){
 const {blade,mesh}=canopy(),base=new V()
 for(let i=0;i<19;i++){
    const a=i*2.4,t=i/18
    const tint=new C().lerpColors(new C(dry?0x907850:0xbfc73e),new C(dry?0x3e6557:0x1f7129),.28+.67*rnd())
    const root=base.clone().set(.078*cos(a),.07,.078*sin(a))
    blade(root,a,.18+.72*t,1.33+.43*t,(dry?.24:.39)+.99*t,.085+rnd()*(dry?.04:.114),.15*rnd(),tint,6,dry?-.57:.77)
 }
 if(flowers)for(let j=0;j<3;j++){
    const u=j*2.3,h=.81+.53*rnd()
    blade(base,u,.39,h,0,.027,0,new C(0x76a041))
    const bud=new V(.39*cos(u),h,.39*sin(u))
    for(let i=0;i<9;i++){
       const t=i/9
       const hue=new C().lerpColors(new C(0xc02b0d),new C(0xffbc1f),t)
       blade(bud,i*2.4,.23*(1.-t),.22+.18*t,.07,.067,.04,hue,4)
    }
 }
 return mesh()
}
function tuft(rnd,dry,blades=14){
 const {blade,mesh}=canopy()
 for(let j=0;j<blades;j++){
    const a=rnd()*tau,t=rnd()*.34
    const root=new V(cos(a)*t,-.068,sin(a)*t)
    const c=new C().lerpColors(new C(dry?0xbb8449:0x417627),new C(dry?0xf7cf88:0xbac243),rnd())
    blade(root,a,.1+rnd()*.62,.63+.66*rnd(),.23+rnd()*.39,.021+.043*rnd(),.23*rnd(),c,2)
 }
 return mesh()
}
// One dense, windward wooded headland and a bare, south-facing spit.
// Tree crowns use folded sprays of leaves, instanced in overlapping tiers.
function coastalWood(scene,w,solids,rnd){
 const ground=(x,z)=>sampleHeight(w,x,z)
 const crowns=[[],[]],wood=[],fringe=[],plants=[],palms=[[],[]]
 const green=new C(0x356631),olive=new C(0x9eae38)
 for(let j=0;j<600;j++){
    const x=rnd()*90-45,z=rnd()*68-26
    const cover=islandCover(x,z,w)
    if(cover<.58||rnd()>.57*cover||hypot(x+14,z-12)<6)continue
    const h=ground(x,z),size=1.51+2.95*rnd()
    const angle=tau*rnd()
    const bark=.092+.033*size
    wood.push([x,h+size*.36-.19,z,bark,size*.92,bark,.11,angle,.12])
    solids.push([x,z,bark+.12])
    for(let b=0;b<5;b++){
       const a=b*2.4+angle,r=b?.42*size:0
       const span=.41*size*(.75+.56*rnd())
       const hue=green.clone().lerp(olive,rnd()*.66).multiplyScalar(.57+.98*rnd())
       crowns[b%2].push([x+r*cos(a),h+size*(b?.8:1.03),z+r*sin(a),span,span*.8,span,.23*rnd(),a,-.23*rnd(),hue])
    }
 }
 const trunk=new T.CylinderGeometry(.66,1,1,8)
 scatter(scene,trunk,new T.MeshStandardMaterial({color:0x684c35,roughness:1}),wood,'Coastal scrub / trunks')
 const leafMat=lit()
 for(const [i,items] of crowns.entries()){
    const {blade,mesh}=canopy()
    for(let k=0;k<57;k++){
       const a=k*2.4,v=(k+.5)/57
       const r=Math.sqrt(1-(2*v-1)**2),dy=(v-.37)*1.31
       const hue=new C().setScalar((.37+.97*v)*(.52+.71*rnd()))
       const base=new V(.27*r*cos(a),dy*.52,.27*r*sin(a))
       blade(base,a,r*(.54+.34*rnd()),dy+.19+.3*rnd(),.32,.135+.12*rnd(),.16*rnd(),hue,2,.61)
    }
    scatter(scene,mesh(),leafMat,items,'Sea almond / foliage '+i)
 }
 for(const [i,[x,z,t]] of [[-18,-12,1.49],[-21,-10,1.05],[-24,-14,1.31],[19,11,1.59],[22,12,1.04],[29,10,1.27],[29,15,.93],[33,11,1.38],[-26,2,1.3],[-19,21,1.73]].entries()){
    palms[i%2].push([x,ground(x,z),z,t,t,t,.05,rnd()*tau,0]);solids.push([x,z,.24*t])
 }
 palms.forEach((items,i)=>palm(scene,items,rnd,i?1.12:-1.67))
 for(let i=0;i<4900;i++){
    const x=90*rnd()-45,z=66*rnd()-26,cover=islandCover(x,z,w)
    if(cover<.045||cover<rnd()*.83||hypot(x+14,z-12)<3)continue
    const size=(.16+.77*rnd())*Math.sqrt(cover),big=i%6===1
    const list=big?plants:fringe
    list.push([x,ground(x,z)-.041,z,size,size*(big?.77:.6),size,0,tau*rnd(),0,new C().setScalar(.49+.73*rnd())])
 }
 scatter(scene,rosette(rnd,false,false),leafMat,plants,'Pandanus')
 scatter(scene,tuft(rnd,false),leafMat,fringe,'Dune grasses',false)
}
export function grow(scene,w,solids,rnd){
 if(w.satellite)return
 if(w.solarIndex===2)return coastalWood(scene,w,solids,rnd)
 const dry=w.type===1
 if(w.type===2||w.reef||w.ember||w.azure||w.solarIndex!=null)return
 const ground=(x,z)=>sampleHeight(w,x,z)
 const trees=[[],[]],plants=[[],[]],grass=[]
 function tree(x,z,t,i){
    if(shoreAt(x,z,w)>40||w.coast&&z<0&&x>-12&&x<16)return
    trees[i%2].push([x,ground(x,z),z,t,t,t,0,rnd()*tau,0])
    solids.push([x,z,.22*t])
 }
 function sprout(x,z,t,list){
    list.push([x,ground(x,z)-.038*t,z,t,t*(.72+.34*rnd()),t,0,rnd()*tau,0,new C().setScalar(.58+.78*rnd())])
 }
 if(!dry){
   for(const [x,z,t,i] of [[-15.2,-22,1.42,1],[-16.9,-20.6,.98,0],[-16.7,-24.8,.8,1],[18.2,-15.9,1.26,0],[19.9,-15,.73,1],[21.6,-28,1.79,1],[-21,14,1.8,1],[-14,16,1.3,0],[16.7,12,1.29,0],[18.2,13,.72,1]])tree(x,z,t,i)
   for(let i=0;i<29;i++){
      const a=rnd()*tau,d=19+31*rnd(),x=cos(a)*d,z=sin(a)*d
      if(abs(x+3)<8.4||vegetation(x,z,d)<.52)continue
      for(let j=0;j<3;j++)tree(x+sin(j*2.38)*2,z+cos(j*2.38)*2,.64+1.02*rnd(),j)
   }
   trees.forEach((items,i)=>palm(scene,items,rnd,i?.87:-.59))
 }
 const count=dry?2150:w.coast?(quality.mobile?5100:9700):17200
 for(let i=0;i<count;i++){
    const a=rnd()*tau,r=7+Math.sqrt(rnd())*46,x=r*cos(a),z=r*sin(a),patch=noise(x*.24,z*.24)*.39+.61*noise(x*.62,z*.62)
    if(!dry&&shoreAt(x,z,w)>42)continue
    const cover=dry?Number(r>11)*path(x,z)*Math.max(0,2*patch-.86):vegetation(x,z,r)
    if(rnd()>cover||abs(x)<6&&z>0&&z<12)continue
    const h=.12+pow(rnd(),2)*.48
    if(i%11===0&&patch>.42){
       sprout(x,z,dry?.23+.56*rnd():.23+.92*rnd(),plants[i%6===0?1:0])
    }else sprout(x,z,(dry?.74:1)*h*(.51+.89*patch),grass)
 }
 for(const [px,pz] of [[-8.45,-10.32],[-1.62,-13.6],[-8.81,-18.24],[-1.78,-26.7],[-11.54,-23]]){
    for(let i=0;i<16;i++){
      const x=px+2.1*rnd()-1,z=pz+3*rnd()-1.55
      if(abs(x+5.3)>2.4)sprout(x,z,.26+rnd()*(dry?.39:.59),i===0?plants[1]:i<4?plants[0]:grass)
    }
 }
 const mat=lit()
 plants.forEach((items,i)=>scatter(scene,rosette(rnd,dry,i),mat,items,dry?'Desert agaves':'Coastal bromeliads'))
 scatter(scene,tuft(rnd,dry,w.coast?(quality.mobile?7:11):14),mat,grass,'Meadow tufts',false)
}
