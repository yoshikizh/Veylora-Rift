import {MathUtils} from 'three'
import {islandShore,islandFloor,drop,runup,seaLevel,swashGLSL,swellBands,islandFlight} from './island.js'
const {sin,cos,hypot,abs,exp,PI}=Math,{smoothstep:s}=MathUtils

// Long waves enter an exposed, broad strand. A transverse sandbar makes
// a shallow trough behind it, leaving two breaking lines next to the reef.
function exposedShore(x,z){
 const bay=s(-z-.13*x,3,26)*(1-s(abs(x+6),21,49))
 return hypot(.918*x,1.05*z)+bay*(21+3.4*cos(.12*x-.3)+1.9*sin(.21*x+.06*z))
    +3.1*sin(.106*x+.059*z)+1.8*sin(.19*z-.056*x)
}
function exposedFloor(x,z,r=exposedShore(x,z)){
 const d=hypot(x,z)
 const dune=sin(.217*x-.295*z+1.28*sin(.193*z))+.39*sin(.43*x+.33*z)
 const bluff=s(z+.27*x,-10,24)*(1-s(r,25,47))
 const high=bluff*(2.33+.9*dune+1.1*cos(.18*x+.065*z))
 const sand=(.23+.154*dune+.048*cos(.84*z))*(1-s(r,37,54))
 const scour=.07*sin(.39*x+.14*z+.65*sin(.51*z))+.032*sin(.25*x-.17*z)
 const bar=.206*exp(-(((r-69+.87*sin(.391*x))/3.62)**2))
 const fine=.009*cos(2.74*z+.65*x+sin(x*.61))+.006*sin(4.31*x+1.3*z)
 const depth=.57*s(r,47,65)+(.28+scour)*s(r,58,84)-bar
 return s(d,8,18)*(high+sand+fine+.36*scour)-depth-drop(d)
}
function breaker(x,z,t,r){
 const a=.382*r+1.63*t+.56*sin(.19*x+.067*z+.44*t)
 const front=sin(a-.52*cos(a)),set=.79+.21*cos(.346*t+.043*x)
 const lift=.218*s(front,.39,1)*s(r,58,66)*(1-s(r,68,76))
 return seaLevel+.032*sin(.234*t)+lift+set*(.157*front+.054*sin(.207*r+1.13*t-.173*x)+.018*cos(2.08*a-.3))
}
const breakerGLSL=`
 float coastline(vec2 q){
    float bay=smoothstep(3.,26.,-q.y-.13*q.x)*(1.-smoothstep(21.,49.,abs(q.x+6.)));
    return length(q*vec2(.918,1.05))+bay*(21.+3.4*cos(.12*q.x-.3)+1.9*sin(.21*q.x+.06*q.y))
      +3.1*sin(.106*q.x+.059*q.y)+1.8*sin(.19*q.y-.056*q.x);
 }
 float swash(vec2 q,float t,float r,out float front){
    float a=.382*r+1.63*t+.56*sin(.19*q.x+.067*q.y+.44*t);
    front=sin(a-.52*cos(a));
    float train=.79+.21*cos(.346*t+.043*q.x);
    float lift=.218*smoothstep(.39,1.,front)*smoothstep(58.,66.,r)*(1.-smoothstep(68.,76.,r));
    return ${seaLevel}+.032*sin(.234*t)+lift+train*(.157*front+.054*sin(.207*r+1.13*t-.173*q.x)+.018*cos(2.08*a-.3));
 }`

// Two narrow tidal cuts wind around a spine of rock. The sheltered water
// has a slow tide with low, intersecting wave trains from opposite walls.
function inletShore(x,z){
 const west=x+5-2.5*sin(.10*z),east=x-29-.11*z
 const inlets=31.8*exp(-west*west/208)+27*exp(-east*east/153)
 return hypot(.827*x,1.084*z)+2.1*sin(.212*x-.126*z)+s(-z+.145*x,3,28)*inlets
}
function inletFloor(x,z,r=inletShore(x,z)){
 const d=hypot(x,z)
 const rib=.63*sin(.34*x-.14*z)+.34*cos(.61*x+.37*z)
 const spur=exp(-((x-10)**2)/52)*s(-z,13,27)
 const ridges=(1-s(r,29,49))*(s(z-.15*x,-5,22)*(3.63+rib+.92*sin(.25*z))+spur*(2.19+.47*rib))
 const shelf=(.126+.077*rib+.026*sin(.73*z))*(1-s(r,36,51))
 // A small, patchy ripple field keeps low-angle light off the broad ridges.
 const fan=(.67+.32*sin(.39*x-.31*z+rib))*(.006*sin(.38*x+3.51*z+3.8*rib)+.004*cos(3.46*x+.88*z-2.61*rib))
 const basin=(.295+.097*sin(.23*z+.28*x)+.065*cos(.55*x-.28*z))*s(r,62,85)
 return s(d,8,17)*(shelf+ridges+fan)-.508*s(r,48,66)-basin-drop(d)
}
function inletTide(x,z,t,r){
 const a=.538*r+1.18*t+.61*cos(.23*x+.5*t)
 return seaLevel+.057*sin(.303*t)+.063*sin(a)+.028*cos(.82*r+1.59*t-.41*x)+.012*sin(.39*z+.34*x-.7*t)
}
const inletGLSL=`
 float coastline(vec2 q){
    float west=q.x+5.-2.5*sin(.10*q.y),east=q.x-29.-.11*q.y;
    float inlets=31.8*exp(-west*west/208.)+27.*exp(-east*east/153.);
    return length(q*vec2(.827,1.084))+2.1*sin(.212*q.x-.126*q.y)+smoothstep(3.,28.,-q.y+.145*q.x)*inlets;
 }
 float swash(vec2 q,float t,float r,out float front){
    float a=.538*r+1.18*t+.61*cos(.23*q.x+.5*t);
    front=sin(a);
    return ${seaLevel}+.057*sin(.303*t)+.063*front+.028*cos(.82*r+1.59*t-.41*q.x)+.012*sin(.39*q.y+.34*q.x-.7*t);
 }`

function profile(settings){
 const {shore,run,bands,breaking}=settings
 function surface(x,z,t,r=shore(x,z)){
    const wash=run(x,z,t,r)
    if(r<59)return wash
    const d=hypot(x,z),shelter=breaking?.54+.46*s(d,63,83):1
    const wind=(.145*s(r,59,77)+.855*s(r,73,119))*shelter
    let height=0
    for(const [a,b,k,amp,w] of bands)height+=amp*sin(k*(a*x+b*z)-t*w)
    return wash+(seaLevel-wash)*s(r,61,84)+height*wind*(1-s(d,172,455))
 }
 return {...settings,surface}
}

export const jiajing=profile({
 name:'Jiajing',shore:islandShore,floor:islandFloor,run:runup,shader:swashGLSL,bands:swellBands,
 flight:islandFlight,park:[-.83,.315],approach:-2.78,passTilt:.231,breakTime:1.81
})
export const canglan=profile({
 name:'Canglan',breaking:true,shore:exposedShore,floor:exposedFloor,run:breaker,shader:breakerGLSL,
 bands:[[-.149,.989,.182,1.26,1.34],[.262,.965,.313,.492,1.76],[-.581,.814,.62,.213,2.46],[.881,.473,1.21,.085,3.45]],
 park:[.57,.244],approach:2.81,passTilt:.38,breakTime:1.63,
 // Both abutments are solid for the walker. The space below the span stays open.
 abutments:[[-34.9,-56.84,5.61],[-14.61,-51.75,4.94]],
 flight(v,out,edge){
    const p=islandFlight(v,out,edge),arc=s(v,.19,.86)
    p.x=4.8*sin(arc*PI)+42*arc*arc*arc
    p.yaw-=.31*s(v,.38,.82)
    p.bank-=.21*sin(arc*PI)
    p.height+=.62*sin(PI*s(v,.25,.77))
    return p
 }
})
export const azureRift=profile({
 name:'Azure Rift',luminous:true,shore:inletShore,floor:inletFloor,run:inletTide,shader:inletGLSL,
 bands:[[-.64,.768,.211,.22,1.21],[.52,.854,.425,.097,1.72],[.78,.626,.77,.041,2.31],[-.37,.929,1.27,.018,2.98]],
 park:[-.43,.31],approach:-2.95,passTilt:.425,breakTime:1.18,
 flight(v,out,edge){
    const p=islandFlight(v,out,edge),arc=s(v,.2,.94)
    p.x=-2.3*sin(arc*PI)-31*arc**3
    p.yaw+=.27*s(v,.4,.79)
    p.bank*=.54
    p.height-=.41*sin(PI*s(v,.28,.67))
    return p
 }
})
