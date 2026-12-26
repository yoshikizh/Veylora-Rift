import {Vector3 as V,MathUtils as M} from 'three'
import {imageFor} from './map-catalog.js'
import {moonsByPlanet} from './satellites.js'

// Real axes in AU, sidereal years, eccentricity, inclination, axial tilt,
// equatorial radius (km). Last three values are display orbit, radius and phase.
// Staged phases put Earth beside the launch corridor and the Sun above the gates.
const planets=[
 ['Mercury','#bcb2a9',.3871,.24085,.20563,7.005,.034,2440,276000,1450,134],
 ['Venus','#ffd485',.7233,.6152,.00677,3.395,177.36,6052,396000,2670,308],
 ['Earth','#57bfff',1,1,.01671,0,23.44,6378,568000,2800,240],
 ['Mars','#ff935f',1.5237,1.8808,.0934,1.85,25.19,3396,716000,1820,178],
 ['Jupiter','#efb582',5.2029,11.862,.04839,1.304,3.13,71492,958000,12100,193],
 ['Saturn','#f9d497',9.5367,29.457,.05386,2.49,26.73,60268,1210000,10300,121],
 ['Uranus','#9de9ed',19.189,84.017,.04726,.773,97.77,25559,1460000,6670,291],
 ['Neptune','#629afa',30.0699,164.79,.00859,1.77,28.32,24764,1760000,6350,106]
]
const featured={
 Moon:[708,0xc3c1bb],Phobos:[149,0x97867a],Deimos:[97,0xb6a694],
 Io:[470,0xeac14a],Europa:[410,0xf3e1c0],Ganymede:[670,0xafa08f],Callisto:[610,0x948980],
 Mimas:[164,0xdcd7cb],Enceladus:[207,0xeaf7ff],Tethys:[232,0xdad6cb],Dione:[238,0xcac9c6],
 Rhea:[288,0xd1d2d3],Titan:[644,0xe5a147],Iapetus:[244,0x948476],
 Miranda:[144,0xb5b6ad],Ariel:[223,0xc0c6cb],Umbriel:[221,0x92867f],
 Titania:[295,0xb1aca3],Oberon:[273,0xc0b4ad],Triton:[434,0xe1c3b3],Proteus:[168,0x9f9290]
}
const deg=M.degToRad,up=new V(0,1,0),xAxis=new V(1,0,0)
function basis(angle,node,inc,tilt){
 const vector=a=>new V(Math.cos(a),0,-Math.sin(a)).applyAxisAngle(xAxis,inc)
     .applyAxisAngle(up,node).applyAxisAngle(xAxis,tilt)
 return [vector(angle),vector(angle+Math.PI*.5)]
}
export function populateSol(sys){
 sys.moons=[]
 for(const [i,[name,color,au,years,e,inc,tilt,km,a,r,phase]] of planets.entries()){
   const [P,B]=basis(0,0,deg(inc),.092)
   // Compress eccentricities with the orbit spacing to keep flyby corridors clear.
   const orbit={P:P.multiplyScalar(a),B:B.multiplyScalar(a),parent:sys.star,a,
     rate:2*Math.PI/(53000*years),phase:deg(phase),e:e*.28}
   const body={name,color,au,years,km,tilt:deg(tilt),r,centre:new V(),solarIndex:i,
     star:sys.star,orbit,moons:[],index:i,giant:i>=4,storm:i>=4?i-4:undefined,type:i===2?0:1}
   sys.planets.push(body)
   for(const [id,axis,period,incl,ecc,node,anomaly,plane] of moonsByPlanet[i]){
     const major=featured[id]
     const scale=axis?axis/km:1.94
     // Preserve the order of inner ring moons. Outer irregulars use a
     // logarithmic scale, keeping even distant retrograde groups in reach.
     const distance=i===2?7750:r*(scale<=2.4?Math.max(1.12,scale):2.4+Math.log(scale/2.4)*(i===3?.91:.376))
     const [p,b]=basis(deg(id==='Moon'?10:anomaly??190),deg(id==='Moon'?0:node??0),
       deg(incl||0),plane==='ecliptic'?0:body.tilt)
     const moon={name:id,axis,period,major:!!major,satellite:true,centre:new V(),
       r:major?.[0]??(12+((sys.moons.length*41)%24)),color:major?.[1]??0xa39b92,
       orbit:{parent:body,a:distance,P:p.multiplyScalar(distance),B:b.multiplyScalar(distance),
         rate:2*Math.PI/(540*Math.pow((period||.47)/.32,.44)),e:(ecc||0)*.036,phase:0}}
     moon.index=sys.moons.length
     moon.chart=imageFor(id)
     if(!moon.chart.file)moon.chart.file=i>=5&&scale<4?'mimas':'phobos'
     body.moons.push(moon);sys.moons.push(moon)
   }
 }
 sys.major=sys.moons.filter(m=>m.major)
 sys.orbiters=sys.planets.concat(sys.moons)
 moveSol(sys,0)
 sys.star.centre.set(-8600,-950,-18300).sub(sys.planets[2].centre)
 moveSol(sys,0)
 for(const body of sys.planets)body.xyz=body.centre.toArray()
}
export function moveSol(sys,t){
 sys.star.clock=t
 for(const body of sys.orbiters){
   const {P,B,parent,rate,phase,e}=body.orbit
   const m=phase+t*rate
   let E=m
   for(let j=0;j<3;j++)E=m+e*Math.sin(E)
   body.centre.copy(parent.centre).addScaledVector(P,Math.cos(E)-e)
      .addScaledVector(B,Math.sin(E)*Math.sqrt(1-e*e))
 }
}
