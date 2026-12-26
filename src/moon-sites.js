import {MathUtils as M} from 'three'
import {sol} from './systems.js'

// Approximate mean gravity in g from JPL Planetary Satellite Physical Parameters.
// GM [km^3/s^2] / mean radius [km]^2 * 1000 / 9.81. Other values are game estimates.
const gravities={
 Moon:0.166,Phobos:0.000588,Deimos:0.000255,Io:0.183,Europa:0.134,
 Ganymede:0.146,Callisto:0.126,Amalthea:0.00241,Thebe:0.00126,Adrastea:0.000212,
 Metis:0.000551,Himalia:0.00214,Mimas:0.0065,Enceladus:0.0116,Tethys:0.0149,
 Dione:0.0236,Rhea:0.0269,Titan:0.138,Hyperion:0.00207,Iapetus:0.0228,
 Phoebe:0.00499,Janus:0.00162,Epimetheus:0.00106,Helene:0.000151,Atlas:0.000165,
 Prometheus:0.000588,Pandora:0.000573,Pan:0.000146,Ariel:0.0254,Umbriel:0.0254,
 Titania:0.0372,Oberon:0.0361,Miranda:0.00788,Triton:0.0796,Naiad:0.00103,
 Thalassa:0.0015,Despina:0.00217,Galatea:0.0031,Larissa:0.00282,Proteus:0.00609
}
const terrains={
 basalt:[0x242328,0x65656a,0xb8b7b3],impact:[0x332622,0x7b6254,0xb39c8a],
 frost:[0x42576e,0x9aabba,0xeaf6fc],fault:[0x443132,0xb5b2a5,0xf3f4ef],
 rift:[0x2d4859,0x7eadc4,0xe5faff],sulfur:[0x39271f,0xb47a2e,0xffdf94],
 dunes:[0x2d211c,0x704622,0xc58a42],nitrogen:[0x48343c,0xb0a7a2,0xecddd3],
 groove:[0x252633,0x776d6c,0xc3c1bb],rubble:[0x262529,0x5f5755,0x9d948b]
}
const landscape={
 Moon:'basalt',Phobos:'groove',Deimos:'impact',Io:'sulfur',Europa:'fault',
 Ganymede:'groove',Callisto:'impact',Mimas:'frost',Enceladus:'rift',Tethys:'fault',
 Dione:'groove',Rhea:'frost',Titan:'dunes',Iapetus:'impact',Miranda:'rift',
 Ariel:'fault',Umbriel:'basalt',Titania:'groove',Oberon:'impact',Triton:'nitrogen',
 Proteus:'rubble',Hyperion:'impact'
}
export const moonWorlds=sol.moons.map(m=>{
 const seed=(m.index*137+31)%457
 const parent=m.orbit.parent
 const icy=m.chart.file==='mimas'||parent.solarIndex>=6
 const terrain=landscape[m.name]||(icy?['frost','rift','groove']:['rubble','basalt','impact'])[seed%3]
 const titan=m.name==='Titan',io=m.name==='Io'
 const angle=seed*2.39996
 const craters=Array.from({length:12},(_,i)=>{
   const a=angle+i*2.39,r=16+(i*11+seed)%42
   return [Math.cos(a)*r,Math.sin(a)*r,3+((seed*17+i*13)%9)]
 })
 const soil=terrains[terrain]
 return {...m,slot:m.index+4,star:sol.star,xyz:m.centre.toArray(),system:sol,parent,
   terrain,seed,craters,c:Math.cos(angle),s:Math.sin(angle),type:1,
   gravity:gravities[m.name]??(.00004+.000003*(seed%43)),estimated:!gravities[m.name],
   atmosphere:titan,airless:!titan,site:'site_'+terrain,sample:'sample_'+terrain,atmos:titan?'titanSky':'exosphere',
   soil,sky:titan?0x824516:0x020307,mist:titan?0xd59247:0x171824,fog:titan?.012:.0005,
   sun:titan?0xffca87:io?0xffe1bd:0xfff6ec,accent:titan||io?'#ffbd72':icy?'#a1efff':'#e4d5c7'}
})

// Use the same relief for the mesh, the collision plane and the survey beacon.
// Orient and place features deterministically so a return visit is reproducible.
export function moonHeight(w,x,z,r){
 if(r<8.5)return 0
 const u=x*w.c+z*w.s,v=z*w.c-x*w.s
 const swell=Math.sin(.153*u+.17*w.seed)+Math.cos(.119*v+.39*w.seed)
 const seam=v+3.2*Math.sin(.083*u)+1.6*Math.sin(.14*u+.3*v)
 let h=.26*swell+.125*Math.sin(.34*v-.18*u)+.08*Math.cos(.7*u+.28*v)+.026*Math.sin(2.06*x+1.45*z)
 switch(w.terrain){
 case 'rift':
 case 'fault':{
   const cut=Math.abs(Math.sin(.144*seam))
   const rim=Math.exp(-(((cut-.26)*6)**2))
   h=h*.46+(rim*.78-.92*Math.exp(-105*cut*cut))*(w.terrain==='rift'?1.32:.61)
   break
 }
 case 'sulfur':{
   const caldera=Math.hypot(u+27,v-12)
   h+=4.2*Math.exp(-(((caldera-10)/6)**2))+.37*Math.cos(.48*seam)
   break
 }
 case 'dunes':h=h*.18+2.48*(.5+.5*Math.sin(.41*seam+.5*Math.sin(.062*u)))**3;break
 case 'nitrogen':h=h*.31+.42*Math.sin(.17*seam)+.45*Math.tanh(3*swell);break
 case 'groove':h+=.83*Math.sin(.18*seam)+.24*Math.cos(1.12*seam);break
 default:
   if(w.terrain==='rubble')h*=1.83
   for(const [a,b,size] of w.craters){
      const d=((x-a)**2+(z-b)**2)/(size*size)
      if(d<2.5)h+=size*(.125*Math.exp(-8*(d-1)**2)-.235*(1-M.smoothstep(d,.14,1)))
   }
 }
 const corridor=1-.8*(1-M.smoothstep(Math.abs(x+5.3),1.1,4.5))*M.smoothstep(z,-33,-25)
 return h*M.smoothstep(r,8.5,16)*corridor
}
