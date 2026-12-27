import * as T from 'three'
import {quality} from './quality.js'
const V=T.Vector3
// Eastings, initial sunlight and local sidereal rate. Time is compressed and
// latitude is chosen to keep the field expedition on the illuminated side.
const sites=[
 [-.48,.61,-.81,.014], [.89,.38,-.52,-.016],
 [-.93,.33,-.31,.009], [.58,.207,.82,-.011]
]
const up=new V(0,1,0)
export function siteLight(w){
 const [x,y,z,rate]=w.ember?[-.65,.245,-.76,.017]:w.azure?[.395,.17,-.91,-.013]:w.satellite?[...w.light,.009]:w.solarIndex!=null?[[.79,.31,-.46,.002],[-.71,.56,.48,-.001],[.75,.83,-.37,.006],[-.61,.213,-.73,.009]][w.solarIndex]:sites[w.reef?3:w.type]
 const initial=new V(x,y,z).normalize()
 const relative=new V().subVectors(w.star.centre,new V(...w.xyz)).normalize()
 const local=new T.Quaternion().setFromUnitVectors(relative,initial)
 const ray=new V()
 return seconds=>{
   ray.subVectors(w.star.centre,w.centre).normalize().applyQuaternion(local)
   const altitude=w.solarIndex===2?.425+.344*Math.cos(seconds*.0115+.47):
      w.azure?.164+.102*Math.sin(.0182*seconds):
      w.coast?.breaking?.434+.293*Math.cos(.015*seconds+.89):
      T.MathUtils.clamp(initial.y+.18*(ray.y-initial.y)+.087*Math.sin(rate*seconds*1.45),.163,.79)
   ray.y=0
   if(ray.lengthSq()<1e-9)ray.copy(initial).setY(0)
   return ray.setLength(Math.sqrt(1-altitude*altitude)).applyAxisAngle(up,seconds*rate).setY(altitude)
 }
}

// Panorama for indirect diffuse and specular light. The panorama contains
// sky and local albedo only. Three prefilters it once per landing site.
export function bounce(w){
 const W=128,H=64,data=new Uint16Array(W*H*4)
 const sky=new T.Color(w.sky),haze=new T.Color(w.mist),ground=new T.Color(w.soil[1]),col=new T.Color()
 for(let j=0;j<H;j++)for(let i=0;i<W;i++){
    const h=Math.sin(Math.PI*((j+.5)/H-.5)),a=(i+.5)/W*Math.PI*2
    if(h>0){
       const veil=(.07+.055*Math.cos(a*5+h*16)+.057*Math.sin(3*a-h*7))*(1-h)
       col.lerpColors(haze,sky,(1-Math.exp(-3.9*h))*(1-veil)).multiplyScalar(1.68)
    }else col.lerpColors(ground,haze,.48*Math.exp(12*h)).multiplyScalar(.67)
    const o=4*(j*W+i)
    col.toArray().concat(1).forEach((component,k)=>{data[o+k]=T.DataUtils.toHalfFloat(component)})
 }
 const t=new T.DataTexture(data,W,H,T.RGBAFormat,T.HalfFloatType)
 t.mapping=T.EquirectangularReflectionMapping;t.minFilter=t.magFilter=T.LinearFilter
 t.needsUpdate=true
 return t
}
export function daylight(scene,w){
 const k=w.reef?3:w.type,rayAt=siteLight(w),direction=rayAt(0)
 scene.environment=bounce(w);scene.environmentIntensity=[.49,.37,.56,.39][k]
 const sky=new T.HemisphereLight([0xb5e3ff,0xffdccc,0x9cc9ff,0xb0caff][k],w.soil[1],[.53,.49,.57,.43][k])
 const sun=new T.DirectionalLight(w.sun)
 if(w.star.cool)sun.color.lerp(new T.Color(0xc5e5ff),w.ember||w.reef?.25:.65)
 if(w.ember){sky.color.set(0xb598ab);sky.groundColor.set(0xd64110);sky.intensity=.66}
 sun.name=w.star.name+' / '+w.site
 const s=sun.shadow
 sun.castShadow=true;s.mapSize.setScalar(quality.shadow)
 const radius=19
 Object.assign(s.camera,{left:-radius,right:radius,top:radius,bottom:-radius,near:1,far:163})
 s.camera.updateProjectionMatrix();s.normalBias=.011;s.bias=-.000047;s.radius=1.65
 if(w.satellite){
     sky.color.set(w.icy?0xb6dcff:w.airless?0xd5dfff:0xffb871)
     sky.intensity=w.airless?(w.icy?.26:.17):.84
     scene.environmentIntensity=w.airless?.19:.45
     if(!w.airless)s.radius=4
  }
 if(w.azure){
    sky.color.set(0x9dacf9);sky.groundColor.set(0x3c87ad);sky.intensity=.84
    scene.environmentIntensity=.47;s.radius=2.35
 }
 if(w.coast?.breaking){sky.color.set(0x9bcad7);sky.intensity=.77;s.radius=2.06}
 if(w.solarIndex===0){sky.intensity=.045;scene.environmentIntensity=.09}
 if(w.solarIndex===3){sky.color.set(0xe7c9b5);sky.intensity=.69;scene.environmentIntensity=.46}
 if(w.solarIndex===1){sky.color.set(0xffba64);sky.intensity=1.02;s.radius=4}
 scene.add(sun,sky,sun.target)
 const r=new V(),v=new V(),pitch=radius*2/s.mapSize.x
 const path=new V(),tint=sun.color.clone()
 const disk=w.feature==='loki'?new V(Math.sin(w.skyBody[0]),Math.tan(w.skyBody[1]),-Math.cos(w.skyBody[0])).normalize():null
 const cooling=new T.Color(0xffa680)
 const dusk=w.solarIndex===2&&[w.sun,0xffa05c,0xb5e3ff,0xffd1bb,w.mist,0xf4b697].map(c=>new T.Color(c))
 let time=0
 function update(dt,focus,clock=0){
   time+=dt;rayAt(time)
   if(k===2){
      const glow=.5+.32*Math.sin(clock*.24)+.18*Math.sin(clock*.51)
      sky.color.setRGB(.29,.53+.34*glow,1.-.16*glow)
      sky.intensity=.57+.18*glow
   }
   sun.intensity=([6.2,2.1,4.55,3.45][w.solarIndex]??[4.23,4.85,3.81,4.52][k])*(.81+.43*direction.y)
   if(w.satellite)sun.intensity*=w.airless?.87:.43
   if(w.azure){
      sun.intensity=1.56+4.76*direction.y
      scene.fog?.color.setRGB(.105+.25*direction.y,.061+.21*direction.y,.199+.41*direction.y)
   }
   if(dusk){
      const gold=1-T.MathUtils.smoothstep(direction.y,.096,.47)
      sun.color.lerpColors(dusk[0],dusk[1],gold)
      sun.intensity*=1-.34*gold
      sky.color.lerpColors(dusk[2],dusk[3],gold)
      sky.intensity=.61-.26*gold
      scene.environmentIntensity=.52-.23*gold
      scene.fog?.color.lerpColors(dusk[4],dusk[5],gold)
   }
   const skyEvent=w.celestial?.value
   if(dusk&&skyEvent?.x){
      // The orbital receiver borrows twilight without advancing site time.
      const evening=skyEvent.x
      direction.lerp(path.set(-.57,.026,-.86).normalize(),evening).normalize()
      sun.color.lerp(dusk[1],evening);sun.intensity*=1-.82*evening
      sky.color.lerp(dusk[3],evening);sky.intensity*=1-.58*evening
      scene.environmentIntensity*=1-.63*evening
      scene.fog?.color.lerp(dusk[5],evening)
   }
   if(w.solarIndex===3){
      const evening=skyEvent?.x||0
      direction.lerp(path.set(-.611,.046,-.79).normalize(),evening).normalize()
      sun.intensity*=1-.49*evening
      sun.color.copy(tint).lerp(cooling,evening)
      sky.intensity=.69-.38*evening
   }else if(disk){
      // Move the Sun behind the same Jupiter disc as the sky renderer.
      const occult=skyEvent?.y||0
      direction.lerp(path.copy(disk).setX(disk.x+.329*(1.-occult)).normalize(),Math.min(1,occult*5.)).normalize()
      const dark=T.MathUtils.smoothstep(occult,.53,.693)
      sun.intensity*=1-.986*dark
      sky.intensity=.17-.078*dark
      scene.environmentIntensity=.19-.112*dark
   }
   // Stabilize the shadow projection on a light-space texel when walking.
   r.crossVectors(up,direction).normalize();v.crossVectors(direction,r)
   const origin=sun.target.position.copy(focus)
   for(const axis of [r,v]){
     const c=axis.dot(focus)
     origin.addScaledVector(axis,Math.round(c/pitch)*pitch-c)
   }
   sun.position.copy(origin).addScaledVector(direction,81)
 }
 update(0,new V())
 return {direction,update}
}
