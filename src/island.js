import {MathUtils} from 'three'
const {sin,cos,sqrt,exp}=Math,{smoothstep:s}=MathUtils
export const seaLevel=-.275

export function islandShore(x,z){
 return sqrt(.9604*x*x+1.2996*z*z)+30*s(-z+.37*x,2,25)*exp(-((x-4)**2)/770)
      +2.3*sin(.147*x+.062*z)+1.28*cos(z*.21)
}

// One continuous beach profile for the meshes, tide history and walking.
// Inside the 63 m survey radius the lagoon stays shallow enough to wade.
export function islandFloor(x,z,shore=islandShore(x,z)){
 const r=sqrt(x*x+z*z),inland=s(z-.29*x,-6,30)*(1-s(shore,28,49))
 const ridge=inland*(8.1+1.9*sin(.19*x)+.73*sin(z*.41+x*.23))
 const beach=.18+.087*cos(.25*x+.14*z)+.062*sin(.44*z)
 const bar=sin(.25*x-.17*z+.72*sin(.41*z))+.45*cos(.34*x+.24*z)
 const basin=.31+.098*bar+.046*sin(.43*z-.21*x)
 const bed=.51*s(shore,48,66)+basin*s(shore,62,85)+5.7*s(r,64,100)+5*s(r,90,143)
 const ripples=.009*sin(3.2*x-1.73*z+.5*sin(.84*z))+.007*cos(1.36*x+.58*z)
 return s(r,8,17)*(ridge+beach*(1-s(shore,34,54))+ripples+.031*bar*s(shore,39,55))-bed
}

// The exact same shallow-water phases drive the CPU swash marks, boot contacts
// and the vertex shader. Rounded troughs and peaked crests move toward shore.
export function runup(x,z,t,r=islandShore(x,z)){
 const a=.462*r+1.81*t+.72*sin(.28*x+.15*z+.41*t)
 const b=.254*r+1.027*t-.139*x+.44*cos(.19*z-.27*t)
 const pulse=.77+.23*cos(.236*t+.077*z+.084*x)
 return seaLevel+.035*sin(.34*t)+pulse*(.102*sin(a-.34*cos(a))+.054*sin(b)+.018*sin(.91*r+2.6*t+.21*x))
}

// Direction XZ, wave number, amplitude and angular speed for each swell.
// Keep one source for GPU displacement and CPU spray, camera and wading.
export const swellBands=[
  [-.315,.949,.249,.65,1.56],
  [.202,.979,.458,.263,2.12],
  [.85,.527,.668,.134,2.56],
  [-.739,.674,1.17,.057,3.39]
]
export function surfaceAt(x,z,t){
 const r=islandShore(x,z),wash=runup(x,z,t,r)
 if(r<59)return wash
 const wind=.145*s(r,59,77)+.855*s(r,73,119)
 let height=0
 for(const [a,b,k,amp,w] of swellBands)height+=amp*sin(k*(a*x+b*z)-t*w)
 return wash+(seaLevel-wash)*s(r,61,84)+height*wind*(1-s(Math.hypot(x,z),172,455))
}

export const swashGLSL=`
 float coastline(vec2 q){
    return length(q*vec2(.98,1.14))+30.*smoothstep(2.,25.,-q.y+.37*q.x)*exp(-((q.x-4.)*(q.x-4.))/770.)
      +2.3*sin(.147*q.x+.062*q.y)+1.28*cos(q.y*.21);
 }
 float swash(vec2 q,float t,float r,out float front){
    float a=.462*r+1.81*t+.72*sin(.28*q.x+.15*q.y+.41*t);
    float b=.254*r+1.027*t-.139*q.x+.44*cos(.19*q.y-.27*t);
    float pulse=.77+.23*cos(.236*t+.077*q.y+.084*q.x);
    front=sin(a-.34*cos(a));
    return ${seaLevel}+.035*sin(.34*t)+pulse*(.102*front+.054*sin(b)+.018*sin(.91*r+2.6*t+.21*q.x));
 }`

// Keep the low pass away from the two granite headlands. Bank into the bay,
// brake above the reef, yaw to face the open sea and lower the gear on sand.
export function islandFlight(v,out,edge){
 const climb=s(v,.51,1)
 const distance=66*s(v,.105,.673)+(out?132:152)*climb
 const height=(out?3.18:3.71)*s(v,.005,.195)+1.2*s(v,.23,.47)+(edge-(out?4.38:4.91))*climb
 const yaw=out?0:Math.PI*s(v,.12,.382)
 const x=(out?-1:1)*3*sin(s(v,.08,.76)*Math.PI)
 return {x,z:-distance,height,yaw,bank:(out?-.13:.22)*sin(Math.PI*climb)}
}
