import {MathUtils as M,Color} from 'three'
import {seeded} from './dynamics.js'
import {noise} from './relief.js'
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
 basalt:[0x242328,0x636468,0xb8b7b3],impact:[0x282627,0x7c706a,0xbdb09f],
 frost:[0x42576e,0x9aabba,0xeaf6fc],fault:[0x463332,0xaea69e,0xfff7ea],
 rift:[0x26455b,0x83adc7,0xeaffff],sulfur:[0x31221c,0xb27b2a,0xfde088],
 shore:[0x271d17,0x79502a,0xc49a66],nitrogen:[0x48343c,0xb0a7a2,0xecddd3],
 groove:[0x252633,0x776d6c,0xc3c1bb],rubble:[0x262529,0x5f5755,0x9d948b],
 scarp:[0x322725,0x785849,0xc09570],terrace:[0x252332,0x6e6d82,0xc2bfbd],
 chaos:[0x2d4149,0x778484,0xebe5de],pits:[0x2c2321,0x7d6a58,0xb6a68e]
}
const named={
 Moon:'basalt',Phobos:'groove',Deimos:'rubble',Io:'sulfur',Europa:'fault',
 Ganymede:'groove',Callisto:'impact',Mimas:'frost',Enceladus:'rift',Tethys:'fault',
 Dione:'groove',Rhea:'frost',Titan:'shore',Iapetus:'scarp',Miranda:'terrace',
 Ariel:'fault',Umbriel:'basalt',Titania:'groove',Oberon:'impact',Triton:'nitrogen',
 Proteus:'rubble',Hyperion:'pits'
}
// Hand-composed, compressed field sites inspired by mission imagery. Features
// face the landing camera. The first coordinate pair is the survey instrument.
export const featuredSites={
 Moon:{feature:'hadley',beacon:[-2,-25],view:[.34,.17],light:[-.88,.26,-.42],skyBody:[-.44,.14],accent:'#e0d9c6'},
 Io:{feature:'loki',beacon:[-14,-22],view:[-.34,.225],light:[.67,.31,-.72],skyBody:[.08,.17],accent:'#ffbb54',
     pools:[[13,-49,33],[19,-18,12],[30,-37,16]],islands:[[8,-47,7],[27,-36,4.5],[-6,-59,4.8],[18,-23,2.3]]},
 Europa:{feature:'linea',beacon:[-11,-25],view:[.32,.155],light:[.92,.29,.29],skyBody:[-.54,.155],accent:'#f8cbb5'},
 Enceladus:{feature:'tiger',beacon:[-3,-24],view:[-.19,.12],light:[-.41,.195,-.89],skyBody:[.44,.16],accent:'#9bf6ff'},
 Titan:{feature:'ligeia',beacon:[-12,-21],view:[-.45,.24],light:[.49,.23,-.84],accent:'#ffcc88',
     pools:[[34,-113,92],[26,-37,21],[18,-15,9],[13,-7,6],[15,1,5],[19,8,4]],
     islands:[[-8,-71,9],[50,-62,14],[12,-39,3],[37,-43,5]]}
}
const stony=['basalt','impact','rubble','groove','scarp','terrace','pits']
const frozen=['frost','rift','groove','fault','chaos','terrace','impact']
const {sin,cos,sqrt,abs,exp,PI}=Math,{smoothstep:s,lerp}=M
export const moonWorlds=sol.moons.map(m=>{
 const seed=(m.index*137+31)%457,rand=seeded(Math.imul(seed+1,721943))
 const parent=m.orbit.parent,site=featuredSites[m.name]
 const volatiles=m.chart.file==='mimas'||parent.solarIndex>=6||parent.solarIndex===5&&rand()<.39
 const pool=volatiles?frozen:stony
 const terrain=named[m.name]||pool[Math.floor(rand()*pool.length)]
 const icy=['rift','frost','fault','nitrogen','chaos'].includes(terrain)||(!site&&volatiles)
   ||['Ganymede','Callisto','Dione','Iapetus','Hyperion'].includes(m.name)
 const titan=m.name==='Titan',io=m.name==='Io'
 const angle=2*PI*rand(),scale=.62+rand()*.99
 const beacon=site?.beacon||[-15+rand()*14,-21-8*rand()]
 const yaw=Math.atan2(beacon[0]+5.3,-4.6-beacon[1])
 const view=site?.view||[(rand()-.5)*1.68,.12+.19*rand()]
 const heading=.49+rand()*5.2
 const light=site?.light||[sin(heading),.145+.54*rand(),cos(heading)]
 const skyBody=site?.skyBody||[-view[0]+(rand()-.5)*.81,.14+.095*rand()]
 const soil=terrains[terrain].map((color,i)=>{
    if(site)return color
    const base=new Color(color)
    base.offsetHSL((rand()-.5)*.065,rand()*.098-.028,(rand()-.5)*.098)
    if(icy)base.lerp(new Color([0x263346,0x8098ae,0xe3f3fc][i]),.26+rand()*.26)
    return base.getHex()
 })
 const profile={
    scale,warp:rand()*3.5+.7,rise:.58+rand()*1.38,grain:.58+rand()*1.66,
    bands:1+Math.floor(rand()*6),rim:rand(),fracture:rand(),weather:rand(),
    alignment:rand()*PI,mass:.5+rand()*.98,scatter:.4+rand()*.86,
    summit:rand()*6.28,slope:.03+rand()*.13
 }
 const craters=[]
 const count=terrain==='pits'?39:terrain==='impact'?17:terrain==='frost'?13:6+Math.floor(rand()*9)
 for(let i=0;i<count;i++){
    const a=angle+i*2.39996,r=14+rand()*58
    const size=i===0&&['impact','frost'].includes(terrain)?14+rand()*9:(2.2+rand()**2*9)*(terrain==='pits'?.66:1)
    craters.push([cos(a)*r,sin(a)*r,size])
 }
 if(m.name==='Moon')craters.splice(0,4,[14,-17,7.8],[9,-26,3],[-3,-39,6],[24,7,5.2])
 return {...m,slot:m.index+4,star:sol.star,xyz:m.centre.toArray(),system:sol,parent,
   terrain,seed,craters,c:cos(angle),s:sin(angle),type:1,profile,icy,beacon,yaw,view,light,skyBody,...site,
   gravity:gravities[m.name]??(.00004+.000003*(seed%43)),estimated:!gravities[m.name],
   atmosphere:titan,airless:!titan,site:'site_'+(site?.feature||terrain),sample:'sample_'+terrain,atmos:titan?'titanSky':'exosphere',
   soil,sky:titan?0x7e401b:0x010207,mist:titan?0xe5a85d:0x121622,fog:titan?.0115:.00042,
   sun:titan?0xffc774:io?0xffe1bd:0xfff6ec,accent:site?.accent||(icy?'#a1efff':'#e4d5c7')}
})

// Coordinates are shared by rendering, collision, instrument placement and vents.
export function laneDistance(w,x,z){
 const [bx,bz]=w.beacon,t=M.clamp((z+4.6)/(bz+4.6),0,1)
 return abs(x-lerp(-5.3,bx,t))
}
export function shoreDistance(w,x,z){
 let d=1e4
 for(const [a,b,r] of w.pools)d=Math.min(d,sqrt((x-a)**2+(z-b)**2)-r)
 for(const [a,b,r] of w.islands)d=Math.max(d,r-sqrt((x-a)**2+(z-b)**2))
 return d
}
export const tigerLine=x=>-27+.29*x+1.32*sin(x*.161)+.37*cos(.53*x)
export const rille=z=>-18+4.1*sin(z*.106)+2.7*cos(.172*z)+.116*(-z-20)
const bell=x=>exp(-x*x)
const ridges=(d,spacing,width)=>bell((abs(d)-spacing)/width)
function impacts(w,x,z){
 if(x*x+z*z>112*112)return 0
 let delta=0
 for(const [a,b,size] of w.craters){
    const dx=x-a,dz=z-b
    if(abs(dx)>1.65*size||abs(dz)>1.65*size)continue
    const d=sqrt(dx*dx+dz*dz)/size
    if(d<1.65)delta+=size*((.085+.052*w.profile.rim)*bell((d-1)*6.6)
      -.226*(1-s(d,.22,.99))+(size>13?.137*bell(4.4*d):0))
 }
 return delta
}
// Compose a continuous height field in metres. When baking the mesh, also
// return two material masks so the veins follow the fractures at every scale.
export function moonHeight(w,x,z,r,mask){
 const p=w.profile,seed=w.seed,feature=w.feature
 const u=x*w.c+z*w.s,v=z*w.c-x*w.s
 const a=noise(x*.054+seed,z*.054-seed),b=noise(z*.16+seed*.71,x*.16-seed)
 const n=noise(.47*x+.3*b,.47*z+seed)
 const grit=.072*(n-.5)+.047*(b-.5)
 let h=0,tone=.43+.38*(a-.5)+.23*(b-.5)+.12*(n-.5),seam=0
 if(feature==='hadley'){
    const d=abs(x-rille(z)+.97*(b-.5)),width=5.6+.96*sin(.15*z)
    const floor=1-s(d,width*.38,width*1.45)
    h=.64*(a-.5)+grit+.71*impacts(w,x,z)-floor*(4.75+.81*b)+.69*ridges(d,width*1.38,1.95)
    h+=s(x+.13*z,18,66)*(4.7+6*a+1.1*b)
    tone+=.16*s(x,9,38)-.29*floor
    seam=floor
 }else if(feature==='loki'||feature==='ligeia'){
    const lava=feature==='loki'
    // The shore never protrudes beyond the collision outline. Ripples and
    // the radiating rim are resolved by the liquid shader on the same plane.
    const d=shoreDistance(w,x,z)+.04+.87*a+.37*b
    const dry=s(d,0,lava?4.1:7.5)
    const table=lava?.56+.89*a+.36*b+.62*bell((d-3.8)/2.1):
       .53+2.1*noise(.032*x+.33,.053*z)+.28*sin(z*.22+x*.137)
    h=-.86+Math.min(0,d)*.36+dry*table+grit
    if(d<0)h=Math.max(-3.8,h)
    if(lava)h+=dry*2.86*s(x-.52*z,46,58)*s(a+.38*b,.42,.76)
    else h+=dry*s(-x,14,57)*(1.6+4.6*a)
    tone+=lava?.156*sin(.44*d+2.42*a)-.29*(1-s(d,1,4.5)):.13*s(d,0,6)
    seam=1-s(d,-.3,lava?2.9:3.1)
 }else if(feature==='linea'){
    // Paired ridges with a sunken median, cut by younger rusty lineae.
    const q=x-13-.28*(z+14)+1.38*sin(.097*z)+.43*(b-.5)
    const t=z+31+.37*x+.83*sin(.142*x)+.72*(a-.5)
    const d=Math.min(abs(q),abs(t),abs(t+22+.21*x))
    h=.48*(a-.5)+grit+2.3*ridges(q,2.35,1.56)+1.36*ridges(t,1.8,1.18)
      +.96*ridges(t+22+.21*x,1.42,1.35)-1.12*bell(d/.91)
    h+=s(-x,17,27)*(2.1*(a-.5)+.92*Math.round(1.86*b))
    seam=.33*bell(d/4.6)+.65*bell(d/.95)
    tone+=.21-.54*seam
 }else if(feature==='tiger'){
    const offset=z-tigerLine(x),d=abs(offset-23*Math.max(-2,Math.min(0,Math.round(offset/23))))
    h=.89*(a-.5)+grit+(.88+.57*b)*ridges(d,3.2,1.88)-2.22*bell(d/1.46)
    h+=s(abs(x),13,38)*(1.72*a+2.4*ridges(d,6.6,3.3))
    seam=.88*bell(d/2.1)+.12*bell(d/6)
    tone+=.34-.8*seam
 }else{
    const cross=v+p.warp*(sin(.116*u)+.71*cos(.24*u+.06*v))+(a-.5)*2.8
    const phase=.152*cross/p.scale+p.bands
    const d=abs(sin(phase)),swell=2*(noise(.026*x/p.scale+seed,.036*z)-.5)
    h=.94*swell+.6*(a-.5)+grit
    switch(w.terrain){
     case 'impact':h+=impacts(w,x,z)+1.45*swell;break
     case 'frost':h=.42*h+impacts(w,x,z)+1.51*s(swell,.06,.53);tone+=.21;break
     case 'pits':h=1.65*h+1.48*impacts(w,x,z)-1.3*bell(d*4.8);seam=bell(d*5.);break
     case 'basalt':h=.41*h+.68*impacts(w,x,z)+2.23*s(cross,14,25);break
     case 'scarp':h+=4.65*s(cross,9,15)-2.54*s(-cross,11,15)+.48*sin(phase);seam=bell((cross-12)/4);break
     case 'terrace':{
        const bench=(cross+5*swell)*.114
        h+=1.32*Math.tanh(3.7*sin(bench))+.55*Math.tanh(4*sin(2.5*bench))+.051*cross
        seam=1-s(abs(sin(bench)),.03,.34);break
     }
     case 'chaos':h=1.1*h+1.99*Math.tanh(6*(a+.23*b-.64));seam=bell((a+.23*b-.64)*15);break
     case 'fault':
     case 'rift':seam=bell(5*d);h=h*.52+(ridges(d,.39,.22)-1.2*seam)*(w.terrain==='rift'?1.48:.92);break
     case 'nitrogen':h=h*.25+.51*sin(phase)+.82*Math.tanh(4*swell);tone+=.19;break
     case 'groove':h+=1.34*sin(phase)+.25*cos(5.1*phase)+.31*sin(.83*cross);seam=bell(d*4.3);break
     default:h=1.74*h+1.22*(b-.5)+.93*impacts(w,x,z)+.051*u
    }
    h*=p.rise
    tone+=.12*swell+.066*sin(p.bands*phase)-.45*seam
 }
 // Leave the gear footprint flat and clear only a narrow sample trail.
 const pad=s(r,7.55,12.6),lane=z<-3&&z>w.beacon[1]-5?1-s(laneDistance(w,x,z),1.25,4.2):0
 const cleared=lane*s(z,w.beacon[1]-5,w.beacon[1]-1)*s(-z,3,9)
 if(mask){mask[0]=M.clamp(tone,0,1);mask[1]=seam*pad*(1-cleared*.81)}
 const ground=h*pad*(1-cleared*.81)
 return ground+grit*.29*s(r,6,9)
}
