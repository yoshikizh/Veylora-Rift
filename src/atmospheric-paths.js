import {MathUtils as M} from 'three'

// Time and distance are compressed. The flight corridors, pressure values
// and sensor readings visualise the flow, not data from a probe.
// Jupiter: faster anticyclonic perimeter and a slower, cloudy centre.
// https://science.nasa.gov/asset/hubble/winds-in-jupiters-great-red-spot/
// https://www.jpl.nasa.gov/news/nasas-juno-science-results-offer-first-3d-view-of-jupiter-atmosphere/
// https://science.nasa.gov/photojournal/a-mushball-and-shallow-lightning-factory-illustration/
// Saturn: the polygonal jet is much larger than the actual polar eye.
// https://science.nasa.gov/mission/cassini/science/saturn/hexagon-in-motion/
// https://www.jpl.nasa.gov/news/cassini-sees-saturn-storms-explosive-power/
// https://www.jpl.nasa.gov/images/pia12576-lightning-flashing-on-saturn/
// Uranus: a seasonal polar cap with bright cells on its edge. Neptune:
// a dark high-pressure system with off-centre methane ice companions.
// https://science.nasa.gov/missions/webb/nasas-webb-rings-in-holidays-with-ringed-planet-uranus/
// https://science.nasa.gov/missions/hubble/hubble-confirms-new-dark-spot-on-neptune/
// https://science.nasa.gov/svs/supersonic-wind/

export const events=['mushball','largeStorm','capStorm','iceRacer','fluxBridge','cinderBelt']
export const stormNames=['redSpot','hexJet','polarMist','darkSpot','twinVortex','crimsonShear']
// Infrared observations are shown in false colour. The deep-interior
// encounters illustrate high-pressure experiments, with no surface or
// instrument readings implied by the rendered scale.
// https://science.nasa.gov/photojournal/cyclones-encircle-jupiters-north-pole/
// https://lasers.llnl.gov/news/experiments-validate-possibility-helium-rain-jupiter-saturn
// https://www.esa.int/it/articoli/about-us/directorates/science/webb/webb-maps-uranus-s-mysterious-upper-atmosphere
// https://www6.slac.stanford.edu/news/2022-09-02-diamond-rain-giant-icy-planets-could-be-more-common
export const probes=['polarCyclones','heliumRain','auroraUranus','carbonRain']
const {smoothstep:s,lerp,clamp}=M
// Each key is [age, x, altitude, z, pitch, yaw, roll, relative air speed].
// The first key also fixes the orientation during the orbital crossfade.
const paths=[
 [
   [5,0,15.4,5.7,-1.29,0,0,.14],
   [11,-1.7,9.1,5.1,-1.02,.29,-.16,.47],
   [16,-4.4,4.81,5.16,-.49,.87,-.39,1],
   [19,-1.36,3.92,5.49,-.418,.829,-.28,.98],
   [22,1.93,3.15,4.587,-.219,-.36,-.204,.89],
   [26,2.41,1.91,1.37,-.406,-.82,.24,.4],
   [29,.67,2.16,.39,-.462,-.26,.062,.18],
   [32,-.31,1.38,-.68,.28,.26,.042,.14],
   [35,-.72,1.47,-2.36,.026,.93,-.127,.41],
   [39,3.8,.63,-4.16,.022,1.41,-.32,.94],
   [43,7.37,-.63,-3.4,-.15,1.31,.12,.65]
 ],
 [
   [5,.1,17.1,3.7,-1.39,.02,.018,.24],
   [11,-1.18,11.2,5.1,-1.069,.23,.16,.36],
   [16,1.76,3.23,6.18,-.48,-.81,.38,.96],
   [21,-1.12,2.46,5.5,-.24,-.256,.27,.89],
   [26,-.3,3.82,2.471,-.913,.14,.06,.52],
   [31,.87,3.6,.59,-1.13,-.45,-.337,.91],
   [36,.02,1.36,.45,-.46,.33,-.11,.2],
   [39,.14,.54,.02,.33,-.2,.13,.12],
   [43,-.74,.19,-.31,.29,-1.16,.39,.68]
 ],
 [
   [5,-1.11,10.2,9.41,-.866,.29,-.28,.18],
   [15,-1.3,4.7,7.66,-.581,.52,-.32,.47],
   [21,1.764,1.848,4.76,-.26,1.28,-.13,.58],
   [29,6.369,1.68,2.21,-.23,.27,.18,.33],
   [35,7.41,.708,-.86,-.08,-.27,.12,.16],
   [43,6.01,-.46,-7.642,-.028,.79,-.16,.27]
 ],
 [
   [5,0,13.8,5.26,-1.208,0,0,.38],
   [12,-2.683,9.635,6.711,-.883,.437,-.08,.59],
   [17,1.64,3.44,3.76,-.4,.99,-.316,.97],
   [24,5.91,1.866,.91,-.01,-.343,.33,.87],
   [29,5.24,1.41,-2.54,-.31,-1.21,.131,.42],
   [35,-.241,.971,-3.68,-.33,-1.48,-.096,.68],
   [43,-8.6,-.37,-4.21,-.057,-1.22,-.26,.98]
 ],
 [
   [5,0,13,6,-1.106,0,.08,.25],
   [15,.38,5,4.1,-.721,-.77,.21,.78],
   [21,-4.37,2.168,2.34,-.51,.341,-.38,.57],
   [28,-1.32,1.215,.727,-.074,1.275,-.29,.96],
   [35,3.57,.876,.06,.07,.457,.31,.42],
   [43,4.31,-.33,-6.16,-.18,-.51,.16,.89]
 ],
 [
   [5,-4.38,12,7,-1.21,.516,.32,.2],
   [13,-2.6,5.7,5.27,-.61,.49,.442,.59],
   [19,2.91,2.3,3,-.16,1.206,-.372,.97],
   [26,6.68,1.471,-.33,-.19,.01,-.13,.7],
   [33,4.61,.6,-4.71,-.03,-1.547,.49,.98],
   [43,-.79,-.46,-7.626,.4,-.266,-.318,.66]
 ]
]
const encounters=[
 [[5,3,11,8,-.89,-.22,.05,.2],[13,2,4.29,4.13,-.562,-.08,.19,.42],[21,.37,1.41,.88,.19,.19,-.34,.9],[31,1.86,.45,-4,-.15,.33,.25,.74],[43,3.44,-.69,-9.92,-.29,-.75,.17,.6]],
 [[5,-10,12,7,-.727,1.03,.11,.26],[14,-6,5,4.68,-.61,1.18,.15,.63],[20,-1,2.84,2.1,-.21,.56,-.077,.98],[27,3.18,1.19,.76,.21,1.27,-.38,.72],[43,13,-.416,-1,.02,1.699,.219,.64]],
 [[5,0,10,9,-.728,.33,.308,.31],[13,2,3.3,5.51,-.379,.57,.4,.48],[24,4,1.45,2.99,.107,1.33,.17,.91],[32,9,2.7,1.4,-.44,.008,-.287,.59],[43,11,.45,-5,.084,-.783,.079,.33]],
 [[5,4,12,2,-.952,-.83,-.25,.52],[14,2.1,3.87,.87,-.409,-1.19,-.381,.71],[22,-5.41,2.074,.884,-.1,-1.73,-.057,.99],[30,-14,1.263,-1.69,.063,-.91,.277,.84],[43,-26,-.245,-5.16,-.061,-1.669,.131,.93]],
 [[5,0,10,10,-.91,0,0,.21],[13,1.37,4,6.6,-.502,-.38,.13,.62],[23,-1.14,1.23,1.45,.233,.685,-.42,.99],[32,1.78,.72,-4.64,.136,-.26,.07,.83],[43,-2,-.21,-9.1,-.1,.1,.2,.56]],
 [[5,4.08,9,9,-.811,-.25,.21,.36],[15,1.068,3,4.67,-.377,-.61,.33,.71],[27,-1.99,1,0,.05,.33,-.33,.93],[37,.03,.16,-6.44,-.12,.04,.22,.65],[43,1,-.34,-11.12,.115,.33,-.12,.89]]
]
const probePaths=[
 // Infrared view of a ring of eight vortices around the north polar cyclone.
 [[5,0,23,7,-1.213,0,0,.2],[13,-.91,18,3.9,-1.351,.08,-.169,.51],[20,-4.731,7.46,5.48,-.92,.73,.27,.69],[27,.03,4.1,1.69,-1.13,.09,-.37,.72],[35,4.02,3.07,-1.73,-.59,.67,.09,.83],[43,8.1,1.53,-5.69,-.19,1.2,-.13,.56]],
 // A diagrammatic probe descends through separating hydrogen and helium.
 [[5,0,8,13,-.86,0,0,.12],[15,1,4.9,7,.02,.51,.13,.22],[24,3.2,-.19,2,-.42,-.26,.28,.54],[33,.14,-4.3,-4,.38,-.41,-.28,.33],[43,-3,-10,-6,-.69,1,.22,.65]],
 // Two belts travel across the tilted magnetic cap above the haze.
 [[5,-5,8,13,-.62,.387,.16,.37],[14,-1,5.4,8,-.52,.1,.16,.33],[22,1.5,1.28,4.1,.19,.71,-.26,.24],[29,4.17,1.38,0,.361,.61,.21,.27],[36,6,1.08,-2.37,.76,-.38,.11,.42],[43,3,.36,-5,-.226,-1.41,.21,.56]],
 // Microscope-scale crystal growth under compression, then settling.
 [[5,0,8,7,-.52,.27,.18,.24],[14,.89,4,2,-.14,.01,.28,.39],[23,-2.33,.76,-2,-.52,-.68,-.19,.51],[34,2.7,-3.7,-7,.15,.71,-.21,.51],[43,6,-8,-9,-.21,-.51,.34,.6]]
]
const probeStages=[
 ['northOctagon','poleVortex','northOctagon'],['heliumLayer','fallingHe','heliumRain'],
 ['magneticBelt','ionGap','auroraUranus'],['crystalGrowth','sinkingCarbon','carbonRain']
]
const captions=[
 ['windRing','spotCore','windRing'],['hexJet','polarCyclone','clearEye'],
 ['brightCap','hazeWaves','polarMist'],['companionCloud','darkSpot','fastVeil'],
 ['twinVortex','twinSeam','twinVortex'],['counterJet','shearZone','crimsonShear']
]
const skyShows=[
 ['stormFront','shallowFlash','slushFall'],['stormFront','largeStorm','stormWake'],
 ['brightCap','brightCell','hazeWaves'],['companionCloud','iceRacer','fastVeil'],
 ['fluxBridge','twinSeam','fluxBridge'],['counterJet','cinderBelt','shearZone']
]
const flashes=[
 [[],[],[],[],[12.41,18.69,25.46,34.39,38.73],[10.5,16.1,22.9,24.5,29.5,33.1,40.3]],
 [[13.7,19,21.76,24.5,28.15,34.26,38.1],[14.54,17.71,21,27.61,30.17,36.3],[],[],[15,18.2,21,28,32,39],[12.5,15.8,19,24,26.7,33,37.52]]
]
export function atmosphere(d){
 const alt=Number(d.special),probe=d.probe,k=d.kind,a=d.leave||d.age
 const route=(probe?probePaths:alt?encounters:paths)[k]
 let i=1
 while(i<route.length-1&&route[i][0]<a)i++
 const b=route[i-1],c=route[i],l=route[Math.max(0,i-2)],r=route[Math.min(i+1,route.length-1)]
 const span=c[0]-b[0],u=clamp((a-b[0])/span,0,1)
 // Hermite interpolation with derivatives in seconds preserves continuity
 // at the keyframes even when the intervals are of different lengths.
 const at=j=>lerp(b[j],c[j],u*u*(3-2*u))+u*(1-u)*span*
    ((1-u)*(c[j]-l[j])/(c[0]-l[0])-u*(r[j]-b[j])/(r[0]-b[0]))
 const wind=clamp(at(7),.1,1),flow=wind*d.cover,f=d.time
 const wave=.49+.28*Math.sin(f*1.61+k)+.23*Math.cos(f*3.83)
 d.gust=flow*(.46+.54*wave)
 d.wind=flow*(.61+.39*wave)
 d.jet=wind*d.profile.jet*(.91+.09*wave)
 d.pressure=.09*(d.profile.bar/.09)**d.depth
 const power=Math.min(1,d.age*.25)*(1-d.exit),tilt=d.gentle?.24:1
 d.eye.set(at(1)+d.track.x,at(2)+d.track.y+10*d.exit,at(3)+d.track.z)
 d.eye.y+=.257*tilt*Math.sin(f*1.55)*d.gust
 d.course.set(at(4)+d.exit*.9,at(5),at(6)*tilt*power)
 const labels=(probe?probeStages:alt?skyShows:captions)[k]
 d.stage=d.leave?'stormRise':d.sweep>.41?'weatherChange':a<7?'cloudEntry':
    a<14?d.title:a<23?labels[0]:a<35?labels[1]:a<41||probe?labels[2]:'deepDeck'
 if(probe){d.flash=d.sleet=0;return}
 // No stock bolts inside every vortex. The Jovian thunderheads are
 // separate from the Red Spot. Saturn's white storm is another epoch.
 const bursts=flashes[alt][k]
 while(!d.leave&&a>=bursts[d.burst]){
    d.burst++
    d.thunder=true
 }
 const delay=d.age-(bursts[d.burst-1]??-10)
 d.flash=(Math.exp(-delay*7.8)+.52*Math.exp(-Math.abs(delay-.24)*17))*d.cover*(d.gentle?.135:1)
 d.sleet=d.cover*(alt?s(a,10,23)*[1,.58,.79,1,1,1][k]:[.14,.13,.04,.23,.28,.29][k])*s(a,6,16)
}
