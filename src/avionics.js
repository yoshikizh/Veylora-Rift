import * as T from 'three'
import {surfaceMaps} from './resources.js'
import {RoundedBoxGeometry} from 'three/addons/geometries/RoundedBoxGeometry.js'
import {mergeGeometries} from 'three/addons/utils/BufferGeometryUtils.js'
const tau=2*Math.PI,V=T.Vector3
function panel(width,height){
 const c=document.createElement('canvas');c.width=width;c.height=height
 const map=new T.CanvasTexture(c);map.colorSpace=T.SRGBColorSpace;map.anisotropy=8
 return [c.getContext('2d'),map]
}
// Six finishes share the same set of three baked textures. Remap geometry
// before batching, so neither draw count nor GPU texture memory is multiplied.
let finishes,warmDeck
// Chapter hardware shares these maps. The cockpit owns their lifetime.
export function deckMaps(warm=false){
 if(warm)warmDeck?.()
 return finishes
}
export function loadCabin(images){
 const set=surfaceMaps(images,(tex,i)=>{
   tex.colorSpace=i===0?T.SRGBColorSpace:T.NoColorSpace
   tex.anisotropy=8
   tex.name='Deck / '+['color','normal','occlusion-roughness-metal'][i]
 },1024,'streamDeck')
 finishes=set.maps;warmDeck=set.load
 return set.load
}
export function cockpitMaterials(mats){
 for(let i=0;i<6;i++){
    const m=mats[i]
    m.name='KITE / '+['graphite','slate','brushed alloy','safety enamel','braided gasket','ceramic'][i]
    m.color.set(0xffffff);m.metalness=m.roughness=1
    m.map=finishes[0];m.normalMap=finishes[1];m.roughnessMap=finishes[2]
    m.metalnessMap=m.aoMap=m.roughnessMap
    m.normalScale.setScalar([.83,.88,.68,.77,.71,.78][i])
    m.envMapIntensity=i===2?1.16:.85
 }
}
export function finish(g,i){
 if(i>=6)return g
 const uv=g.attributes.uv
 const u=i%3,v=1-Math.floor(i/3)
 for(let j=0;j<uv.count;j++){
   uv.setXY(j,(u+.009+.982*uv.getX(j))/3,(v+.009+.982*uv.getY(j))/2)
 }
 return g
}
export function hatchRail(obj,mats){
 const g=obj.geometry.clone(),p=g.attributes.position
 const uv=new T.BufferAttribute(new Float32Array(2*p.count),2)
 g.computeBoundingBox()
 const {min,max}=g.boundingBox
 for(let j=0;j<p.count;j++){
    const a=Math.atan2(p.getX(j),Math.max(0,p.getY(j)-.629))
    uv.setXY(j,.5+a/Math.PI,(p.getZ(j)-min.z)/Math.max(.001,max.z-min.z))
 }
 g.setAttribute('uv',uv)
 const i=obj.material.name.includes('Titanium')?1:4
 obj.geometry=finish(g,i);obj.material=mats[i]
}
const ink='#bde9fa',cyan='#3de8ff',amber='#ffad50'
export function avionics(bay,mats,lid){
 const bins=mats.map(()=>[]),screens=[]
 const A=new T.Matrix4()
 function part(i,g,x,y,z,a=0,b=0){
    g.applyMatrix4(A.makeRotationFromEuler(new T.Euler(a,b,0,'YXZ'))).translate(x,y,z)
    bins[i].push(g.index?g.toNonIndexed():g)
 }
 function rod(i,start,end,r){
    const a=new V(...start),b=new V(...end),mid=a.clone().lerp(b,.5)
    const q=new T.Quaternion().setFromUnitVectors(new V(0,1,0),b.clone().sub(a).normalize())
    const g=new T.CylinderGeometry(r,r,a.distanceTo(b),10).applyQuaternion(q).translate(...mid.toArray())
    bins[i].push(g.toNonIndexed())
 }
 function knob(i,x,y,z,r,deep){
    part(i,new T.CylinderGeometry(r,r,deep,16),x,y,z,Math.PI/2)
 }
 function plane(map,w,h,x,y,z,a=0,b=0){
    const o=new T.Mesh(new T.PlaneGeometry(w,h),new T.MeshBasicMaterial({map,toneMapped:false}))
    o.position.set(x,y,z);o.rotation.set(a,b+Math.PI,0,'YXZ')
    bay.add(o);return o
 }
 function lettering(text,w,h,x,y,z,b=0){
    const [g,map]=panel(384,56)
    g.fillStyle='#1b242a';g.fillRect(0,0,384,56)
    g.font='bold 33px monospace';g.textAlign='center';g.fillStyle='#dfddd2';g.fillText(text,192,40,368)
    plane(map,w,h,x,y,z,0,b)
 }
 // Instrument coordinates in a rigid inclined panel. Glass sits just above
 // its seal. Buttons, sockets and fasteners rotate with the housing.
 function hardware(x,y,z,a=0,b=0){
   const q=new T.Quaternion().setFromEuler(new T.Euler(a,b,0,'YXZ'))
   const offset=new V(x,y,z)
   function place(i,g,u,v,d){
     const p=new V(u,v,d).applyQuaternion(q).add(offset)
     part(i,g,...p.toArray(),a,b)
   }
   function plate(i,u,v,d,w,h,t,r=.003){
     place(i,new RoundedBoxGeometry(w,h,t,1,Math.min(w*.43,h*.43,t*.43,r)),u,v,d)
   }
   function dial(i,u,v,d,r,t,n=24){
     place(i,new T.CylinderGeometry(r,r,t,n).rotateX(Math.PI/2),u,v,d)
   }
   function bolt(u,v,d,r=.009){
     dial(4,u,v,d,r*1.33,.003)
     dial(2,u,v,d-.002,r,.005)
     dial(0,u,v,d-.005,r*.54,.0018,6)
   }
   return {place,plate,dial,bolt}
 }
 // Inner canopy gasket, conduit and latches share the canopy's hinge.
 for(const side of [-1,1]){
    const profile=[[0,1.03],[.34,.99],[.65,.82],[.91,.35],[1,0]]
    for(let i=1;i<profile.length;i++){
       const point=([x,y],gap,z)=>[side*(.861-gap)*x,.629+(1.04-gap)*y,z]
       for(const [index,gap,z,r] of [[4,.008,2.276,.023],[2,.034,2.245,.008],[1,.025,2.302,.011]]){
          rod(index,point(profile[i-1],gap,z),point(profile[i],gap,z),r)
       }
       const from=point(profile[i-1],.026,2.248),to=point(profile[i],.026,2.248)
       const tangent=new V(...to).sub(new V(...from))
       const mid=new V(...to).lerp(new V(...from),.5)
       part(1,new RoundedBoxGeometry(tangent.length()+.019,.042,.048,1,.007).rotateZ(Math.atan2(tangent.y,tangent.x)),...mid.toArray())
       for(let j=1;j<5;j++){
          const p=new V(...to).lerp(new V(...from),j/5)
          const rail=hardware(p.x,p.y,p.z-.025)
          rail.bolt(0,0,0,.006)
       }
       const [x,y,z]=point(profile[i],.03,2.228)
       knob(1,x,y,z,.028,.04);knob(2,x,y,z-.023,.017,.013)
       knob(4,x,y,z-.031,.008,.005)
       part(2,new T.BoxGeometry(.011,.002,.003).rotateZ(.78*side),x,y,z-.034)
    }
    part(0,new T.BoxGeometry(.077,.042,.067),side*.167,1.651,2.262)
    part(3,new T.BoxGeometry(.042,.012,.007),side*.167,1.647,2.226)
 }
 for(let i=0;i<bins.length;i++)if(bins[i].length){
    const trim=new T.Mesh(finish(mergeGeometries(bins[i]),i),mats[i])
    trim.name='Canopy trim '+i;lid.add(trim);bins[i].length=0
 }
 const [strip,mark]=panel(640,48)
 strip.fillStyle='#182229';strip.fillRect(0,0,640,48)
 for(let i=0;i<640;i+=32){
   strip.fillStyle='#b47f39';strip.beginPath();strip.moveTo(i,0);strip.lineTo(i-21,48);strip.lineTo(i-8,48);strip.lineTo(i+13,0);strip.fill()
 }
 for(let i=0;i<11;i++){
    const x=(i-5)*.061
    part(0,new T.BoxGeometry(.05,.024,.042),x,.937,2.37)
    part(i===2||i===7?7:2,new T.BoxGeometry(.029,.006,.008),x,.937,2.343)

 }
 // Centre control stack, coaming, vent grille and two guarded rotary dials.
 const deck=hardware(0,.763,2.292,.22)
 for(const sign of [-1,1]){
   for(const h of [-.135,.135])deck.bolt(sign*.342,h,.002,.01)
   for(let i=0;i<5;i++){
      deck.plate(0,sign*.34,.088-i*.044,.002,.023,.032,.016)
      deck.plate(i===3?3:2,sign*.34,.088-i*.044,-.008,.012,.018,.005)
   }
   deck.plate(2,sign*.363,-.037,.028,.011,.18,.042)
 }
 deck.plate(0,0,-.179,.018,.697,.053,.07,.006)
 for(let i=0;i<11;i++){
    const x=(i-5)*.058
    deck.plate(2,x,-.177,-.021,.048,.031,.018)
    deck.plate(0,x,-.177,-.032,.039,.024,.008)
    deck.plate(i===8?7:i===3?6:5,x,-.175,-.037,.017,.003,.003)
 }
 const lower=hardware(0,.472,2.315,.14)
 lower.plate(0,0,0,.116,.788,.286,.234,.021)
 lower.plate(1,0,0,.006,.723,.263,.035,.012)
 lower.plate(4,0,.041,-.016,.335,.13,.019,.008)
 for(let i=0;i<6;i++)lower.plate(1,0,.088-i*.018,-.03,.313,.006,.017)
 for(const s of [-1,1]){
    for(const y of [-.089,.092])lower.bolt(.332*s,y,-.012)
    const x=s*.243
    lower.dial(0,x,.046,-.023,.066,.03)
    lower.dial(2,x,.046,-.046,.044,.019)
    lower.dial(4,x,.046,-.066,.038,.029,28)
    lower.dial(1,x,.046,-.082,.03,.006,20)
    lower.plate(3,x,.066,-.087,.006,.023,.005)
    for(let j=-6;j<=6;j++){
       const a=.39*j
       lower.plate(j===3?7:5,x+.054*Math.sin(a),.046+.054*Math.cos(a),-.04,.003,.005,.004)
    }
    for(let j=0;j<5;j++){
       const u=s*(.036+.064*j)
       lower.plate(0,u,-.066,-.027,.053,.049,.029)
       lower.plate(j===4?3:1,u,-.066,-.047,.043,.04,.025)
       lower.plate(j<3?6:2,u,-.055,-.061,.022,.003,.002)
    }
 }
 lettering('KITE   /   FLIGHT SYSTEMS',.233,.023,0,.978,2.383)
 for(const s of [-1,1]){
    const [g,map]=panel(440,512)
    screens.push({g,map,side:s})
    const angle=.33*s
    const side=hardware(s*.472,.799,2.119,.21,angle)
    side.plate(0,0,-.023,.115,.322,.427,.203,.022)
    side.plate(2,0,-.01,.028,.306,.384,.034,.011)
    side.plate(1,0,-.01,.013,.299,.376,.024,.009)
    side.plate(4,0,0,.002,.255,.294,.015,.006)
    side.plate(0,0,0,-.004,.243,.282,.009,.004)
    plane(map,.238,.277,s*.472,.801,2.108,-.21,angle)
    for(const p of [-1,1]){
       side.bolt(.131*p,.158,-.001)
       side.bolt(.131*p,-.178,-.001)
       for(let j=0;j<6;j++){
          const v=.115-.046*j
          side.plate(0,p*.137,v,-.003,.018,.034,.013)
          side.plate(j===4?3:2,p*.137,v,-.01,.009,.021,.004)
       }
    }
    for(let i=-2;i<=2;i++){
       const x=i*.047
       side.dial(2,x,-.17,-.005,.018,.014)
       side.dial(4,x,-.17,-.021,.014,.027,14)
       side.plate(i===0?7:5,x,-.163,-.036,.004,.011,.005)
    }
    for(const k of [-1,1]){
       for(let j=0;j<4;j++){
          const z=1.684+j*.089
          const xl=s*.516+k*.043
          part(0,new T.BoxGeometry(.064,.012,.067),xl,.703,z)
          part(2,new T.CylinderGeometry(.023,.024,.018,10),xl,.715,z)
          rod(2,[xl,.718,z],[xl,.757,z+k*.021],.008)
          rod(j===3?3:0,[xl,.748,z+k*.017],[xl,.773,z+k*.034],.012)
       }
    }
    // Cable looms, canopy locking rails, vent slots, captive fasteners.
    for(let n=0;n<4;n++){
       const c=new T.CatmullRomCurve3([[.573,.59,1.063],[.586,.76,1.348],[.627,.785,1.796],[.639,.835,1.994],[.62,.887,2.32]].map(([x,y,z])=>new V(s*x,y+n*.015,z)))
       bins[n===2?3:4].push(new T.TubeGeometry(c,28,.009,7,false).toNonIndexed())
    }
    for(let i=0;i<13;i++){
       const z=1.32+i*.082
       part(1,new T.BoxGeometry(.033,.064,.027),s*.657,.9-.072*(z-1.47),z)
       part(i%4===0?3:0,new T.CylinderGeometry(.013,.013,.032,8),s*.646,.947-.072*(z-1.47),z)
    }
    for(let i=0;i<9;i++){
       part(0,new T.BoxGeometry(.012,.011,.204),s*(.276+i*.025),.975,2.6)
    }
    plane(mark,.17,.018,s*.407,.948,2.38)
    lettering(s===1?'ENG  /  THR':'O2  /  PWR',.19,.02,s*.481,.957,2.137,angle)
    for(const x of [.211,.241])rod(2,[s*x,.988,2.533],[s*x,1.029,2.612],.009)
    for(let i=0;i<7;i++)part(4,new T.BoxGeometry(.048,.025,.021),s*.347,.67+i*.102,.988)
 }
 for(let i=0;i<bins.length;i++)if(bins[i].length){
    const obj=new T.Mesh(finish(mergeGeometries(bins[i]),i),mats[i]);obj.name='Avionics '+i
    obj.receiveShadow=true;bay.add(obj)
 }
 return sim=>{
   for(const {g,map,side} of screens){
      if(sim.well.locked){
         g.fillStyle='#020305';g.fillRect(0,0,440,512)
         map.needsUpdate=true;continue
      }
      const left=side===1,frac=left?(sim.boost>.15?1:Math.abs(sim.throttle)):sim.energy/100
      const title=left?'ENGINE  /  01':'POWER  /  02'
      g.fillStyle='#07141d';g.fillRect(0,0,440,512)
      g.fillStyle='#193b4b'
      for(let k=0;k<510;k+=22){g.fillRect(k,0,1,512);g.fillRect(0,k,440,1)}
      g.textAlign='center';g.fillStyle=ink;g.font='bold 26px monospace';g.fillText(title,220,41)
      const ox=220,oy=225
      for(let i=0;i<51;i++){
         const a=2.356+4.712*i/50
         g.beginPath();g.lineWidth=i%5===0?5:2;g.strokeStyle=i>=46?amber:ink
         const l=i%5===0?18:10
         g.moveTo(ox+Math.cos(a)*(149-l),oy+Math.sin(a)*(149-l))
         g.lineTo(ox+Math.cos(a)*149,oy+Math.sin(a)*149);g.stroke()
      }
      for(const v of [1,frac]){
        g.beginPath();g.arc(ox,oy,111,2.356,2.356+v*4.712);g.lineWidth=15;g.strokeStyle=v===1&&frac!==1?'#27404c':left?amber:cyan;g.stroke()
      }
      g.fillStyle='#e3fcff';g.font='bold 61px monospace';g.fillText(Math.round(100*frac)+'%',ox,oy+14)
      g.font='bold 22px monospace';g.fillStyle=cyan;g.fillText(left?(sim.boost>.15?'BOOST':sim.throttle<0?'REVERSE':'THRUST'):'BATTERY',ox,oy+50)
      g.font='24px monospace';g.fillStyle=ink
      g.fillText(left?'L  /  ION     R  /  ION':'CHARGE      SHIELD',ox,395)
      for(let i=0;i<19;i++)for(let j=0;j<2;j++){
        g.fillStyle=i<19*(j&&!left?sim.shield/100:frac)?(i>=16?amber:cyan):'#293c45'
        g.fillRect(37+i*9+j*200,419,6,28)
      }
      const well=sim.well
      g.font='bold 21px monospace';g.fillStyle=sim.hot||well.heat>.2?amber:cyan
      g.fillText(well.near?(left?'GRAV '+well.gravity.toFixed(1)+' M/S²':'TIME ×'+well.rate.toFixed(2)):sim.hot?'THERMAL LIMIT':'●    SYSTEM NOMINAL',220,491)
      map.needsUpdate=true
   }
 }
}
