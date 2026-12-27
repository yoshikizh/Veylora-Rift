import * as T from 'three'
import {RoundedBoxGeometry} from 'three/addons/geometries/RoundedBoxGeometry.js'
import {mergeGeometries} from 'three/addons/utils/BufferGeometryUtils.js'
import {sampleHeight,stationXZ} from './survey.js'
import {receiver} from './downlink.js'
import {deckMaps,finish as projectFinish} from './avionics.js'

const C=T.Color,V=T.Vector3,tau=Math.PI*2
const dark=0x162230,grey=0x48586a,aluminium=0xaeb6b1,white=0xe9e9dc,orange=0xd8420d,black=0x0b1119,solar=0x10396c
const up=new V(0,1,0)
export function observatory(scene,w,solids){
 const [x,z]=w.beacon||stationXZ,h=sampleHeight(w,x,z)
 const maps=deckMaps(true)
 const skin=maps?{map:maps[0],normalMap:maps[1],roughnessMap:maps[2],metalnessMap:maps[2],
   aoMap:maps[2],normalScale:new T.Vector2(.66,.66)}:{}
 const base=new T.Group(),radar=new T.Group()
 base.name='Field station • '+w.site;base.position.set(x,h,z);scene.add(base)
 radar.name='Tracking antenna';radar.position.set(0,2.97,0);base.add(radar)
 const body=new T.MeshStandardMaterial({vertexColors:true,side:T.DoubleSide,metalness:maps?.93:.36,roughness:maps?1:.47,...skin})
 const lamp=new T.MeshBasicMaterial({color:0x81ffff,toneMapped:false})
 const gold=new T.MeshBasicMaterial({color:0xff873b,toneMapped:false})
 // Group the parts of the survey instrument into static and tracking subassemblies.
 let bins=new Map()
 function fit(g,c,p,rotation){
    if(rotation instanceof T.Quaternion)g.applyQuaternion(rotation)
    else if(rotation)g.applyQuaternion(new T.Quaternion().setFromEuler(new T.Euler(...rotation)))
    g.translate(...p)
    if(g.index)g=g.toNonIndexed()
    const mat=c.isMaterial?c:body
    if(mat===body){
       const rgb=new Float32Array(g.attributes.position.count*3),col=new C(c)
       if(maps){
          const finish=c===white?5:c===dark||c===grey?1:c===orange?3:c===black?0:2
          projectFinish(g,finish)
          if(finish===2&&c!==aluminium)col.multiplyScalar(1.64)
          else col.set(c===dark?0x939fa9:c===black?0x95a1a8:c===orange?0xecc9b8:0xf4f7f7)
       }
       for(let i=0;i<rgb.length;i+=3)col.toArray(rgb,i)
       g.setAttribute('color',new T.BufferAttribute(rgb,3))
    }
    if(!bins.has(mat))bins.set(mat,[])
    bins.get(mat).push(g)
 }
 function finish(group){
    for(const [mat,items] of bins){
       const o=new T.Mesh(mergeGeometries(items),mat)
       o.castShadow=o.receiveShadow=mat===body;group.add(o)
    }
    bins=new Map()
 }
 function box(c,p,d,rot,r=0){
    fit(r?new RoundedBoxGeometry(...d,2,r):new T.BoxGeometry(...d),c,p,rot)
 }
 function axle(c,p,r,d,s=r,rot){
    fit(new T.CylinderGeometry(s,r,d,24),c,p,rot)
 }
 function rod(c,a,b,r,q=r){
    const v=new V(...b).sub(new V(...a)),length=v.length()
    const mid=new V(...a).lerp(new V(...b),.5)
    axle(c,mid.toArray(),r,length,q,new T.Quaternion().setFromUnitVectors(up,v.normalize()))
 }
 function wire(c,p,r){
    fit(new T.TubeGeometry(new T.CatmullRomCurve3(p.map(a=>new V(...a))),24,r,6,false),c,[0,0,0])
 }
 const local=(a,b)=>sampleHeight(w,x+a,z+b)-h
 if(w.satellite){
    // A folding, three-legged field spectrometer. The optical head sweeps
    // without changing the probe's position or sampling interaction.
    for(let i=0;i<3;i++){
       const a=i*tau/3,u=.283*Math.sin(a),v=.283*Math.cos(a),level=local(u,v)
       axle(black,[u,level+.019,v],.061,.046,.052)
       rod(aluminium,[u,level+.02,v],[0,.397,0],.026,.042)
       rod(grey,[u*.673,level+.15,v*.673],[0,.095,0],.017)
       const x=.119*Math.sin(a),z=.119*Math.cos(a)
       rod(orange,[x,.401,z],[x,.632,z],.015)
    }
    axle(grey,[0,.51,0],.117,.377,.096)
    for(const h of [.364,.647,.823,1.04])axle(h<.73?white:aluminium,[0,h,0],h<.73?.142:.078,.052)
    axle(dark,[0,.966,0],.052,.638)
    wire(black,[[.101,.52,.08],[.141,.63,.085],[.069,.88,.056],[.078,1.173,.06]],.012)
    axle(grey,[0,1.196,0],.099,.17)
    finish(base);radar.position.y=1.27
    box(white,[0,.101,0],[.398,.233,.242],null,.037)
    for(const d of [-1,1]){
       rod(dark,[.093*d,.114,.12],[.093*d,.114,.224],.081,.071)
       rod(lamp,[.093*d,.114,.221],[.093*d,.114,.225],.053)
       box(grey,[.178*d,.238,0],[.037,.044,.258])
    }
    axle(orange,[0,.227,0],.101,.036);finish(radar)
    return (clock,done)=>{
       radar.rotation.y=.96*Math.sin(.57*clock)
       lamp.color.set(done?0x83ff92:0x49dbff).multiplyScalar(.9+.12*Math.sin(clock*4))
    }
 }
 if(w.azure){
    // Paired sample cells and a pivoting spectrometer behind the strand.
    const aqua=0x427b91,brass=0xbd9779
    for(let i=0;i<3;i++){
       const a=tau*i/3+.47,u=Math.sin(a),v=Math.cos(a),y=local(.571*u,.571*v)
       axle(black,[.571*u,.033+y,.571*v],.107,.103,.085)
       rod(aluminium,[.571*u,y,.571*v],[.16*u,.56,.16*v],.031)
       rod(aqua,[.441*u,y+.14,.441*v],[.197*u,.52,.197*v],.046)
    }
    for(const [y,r,d,c] of [[.36,.26,.151,dark],[.483,.36,.103,aluminium],[.586,.343,.086,aqua],[.7,.321,.183,grey],[.821,.36,.077,brass],[.991,.091,.31,dark],[1.142,.164,.069,lamp]]){
       axle(c,[0,y,0],r,d)
    }
    for(const sign of [-1,1]){
       const a=.295*sign
       axle(dark,[a,1.02,.103],.093,.481)
       for(const t of [.901,1.182])axle(white,[a,t,.103],.105,.061)
       axle(lamp,[a,1.041,.103],.097,.21)
       for(let i=0;i<4;i++)axle(grey,[a,.99+i*.051,.103],.102,.012)
       wire(black,[[a,1.193,.103],[a*1.17,1.254,.046],[a*1.12,.85,-.236],[0,.87,-.12]],.014)
    }
    finish(base)
    radar.position.y=1.216
    for(const [r,c] of [[.419,aqua],[.379,aluminium],[.338,lamp]]){
       fit(new T.TorusGeometry(r,c===lamp?.009:.029,7,48),c,[0,.395,0])
    }
    rod(grey,[0,.397,0],[0,.397,.216],.104)
    rod(lamp,[0,.397,.216],[0,.397,.238],.071)
    for(let i=0;i<3;i++){
       const a=tau*i/3
       rod(brass,[0,.397,.074],[.373*Math.sin(a),.397+.373*Math.cos(a),0],.014)
    }
    finish(radar)
    return (clock,done)=>{
       radar.rotation.y=.86*Math.sin(clock*.49)
       lamp.color.set(done?0xb2ff97:0x42eff0).multiplyScalar(.92+.14*Math.sin(3*clock))
    }
 }
 if(w.solarIndex===2){
    // Tripod tide logger, intake hose, solar cells and a spinning cup rotor.
    base.name='Jiajing / tide logger'
    // The photo plane stays outside the metal parts and keeps its own UVs.
    rod(aluminium,[0,1.09,0],[-.35,1.09,0],.023)
    box(grey,[-.353,1.11,0],[.553,.344,.067],null,.018)
    box(black,[-.353,1.11,.037],[.534,.323,.023],null,.012)
    box(lamp,[-.121,.96,.05],[.025,.006,.004])
    box(orange,[-.624,1.11,0],[.019,.279,.079],null,.007)
    receiver(base)
    for(const d of [-1,1]){
       for(let k=0;k<4;k++)box(aluminium,[-.593+k*.162,1.11+d*.161,.051],[.018,.011,.01])
       wire(black,[[d*.036,1.06,-.054],[-.14,1.22,-.083],[-.42,1.25,-.091],[-.513,1.137,-.033]],.007)
    }
    for(let k=0;k<6;k++)box(dark,[.14,.616+k*.022,.046],[.066,.01,.076])
    for(let i=0;i<3;i++){
       const a=2.0944*i+.32,u=Math.sin(a),v=Math.cos(a),y=local(.39*u,.39*v)
       const foot=[.39*u,y+.04,.39*v]
       axle(black,foot,.091,.092,.071)
       rod(aluminium,foot,[.085*u,.644,.085*v],.024,.031)
       rod(orange,[.26*u,.3,.26*v],[.096*u,.63,.096*v],.037)
       rod(grey,[.29*u,.224,.29*v],[0,.355,0],.013)
    }
    axle(dark,[0,.41,0],.038,.81)
    axle(white,[0,.69,0],.166,.256)
    for(const y of [.567,.811])axle(black,[0,y,0],.18,.041)
    axle(orange,[0,.754,0],.169,.056)
    box(grey,[0,.67,.134],[.24,.147,.105],null,.014)
    box(black,[0,.671,.19],[.206,.088,.011])
    for(let j=0;j<4;j++)box(j===0?lamp:aluminium,[-.077+.05*j,.671,.197],[.029,.03,.01])
    wire(black,[[.109,.71,.08],[.189,.38,.14],[.188,.14,.13],[.133,.04,.1]],.016)
    axle(aluminium,[0,1.13,0],.029,.74)
    axle(grey,[0,1.132,0],.087,.127)
    axle(lamp,[0,1.147,0],.091,.089)
    axle(orange,[0,1.227,0],.096,.046,.057)
    rod(dark,[0,.848,0],[.261,.982,0],.018)
    const angle=-.53
    box(aluminium,[.254,1.026,0],[.373,.027,.248],[angle,0,0],.01)
    for(let i=0;i<5;i++)for(let j=-1;j<=1;j++){
       box(solar,[.115+.069*i,1.041+.037*j,.063*j],[.065,.016,.068],[angle,0,0])
    }
    finish(base)
    radar.position.set(0,1.441,0);radar.name='Cup anemometer'
    axle(dark,[0,0,0],.045,.078)
    for(let j=0;j<3;j++){
       const a=tau*j/3,p=[.157*Math.sin(a),0,.157*Math.cos(a)]
       rod(grey,[0,0,0],p,.009)
       fit(new T.SphereGeometry(.053,12,8,0,Math.PI),dark,p,[0,a+Math.PI*.5,0])
    }
    finish(radar)
    return (clock,done)=>{
       radar.rotation.y=clock*3.04+.29*Math.sin(1.21*clock)
       lamp.color.set(done?0x69fb92:0x76edff).multiplyScalar(.84+.16*Math.sin(clock*4))
    }
 }
 if(w.solarIndex===3){
    base.name='Jezero / mobile geology lab'
    const brass=0xc5994e,carbon=0x302a29
    // An articulated six-wheel chassis. Each bogie sits at its own bed height.
    box(carbon,[0,.703,0],[1.39,.32,1.94],null,.057)
    box(white,[0,.96,0],[1.48,.29,2.09],null,.057)
    box(brass,[0,1.13,-.09],[1.45,.077,1.91])
    box(aluminium,[0,1.18,0],[1.55,.059,2.08])
    for(let i=0;i<13;i++)box(i%3?dark:aluminium,[0,.865,-1.08-i*.034],[.92,.57,.018],[.09,0,0])
    for(const sign of [-1,1]){
       const a=sign*.954
       const pivot=[a*.78,.719,-.15]
       for(const b of [-.981,0,1.01]){
          const q=local(a,b)+.304
          const centre=[a,q,b],side=[a+sign*.124,q,b]
          const hinge=[a*.91,q+.204,b-.061]
          rod(dark,pivot,hinge,.059)
          rod(aluminium,hinge,[a*.78,q,b],.043)
          rod(grey,[a*.78,q,b],centre,.096)
          axle(carbon,centre,.29,.247,.29,[0,0,Math.PI*.5])
          axle(aluminium,side,.205,.021,.205,[0,0,Math.PI*.5])
          axle(brass,[a+sign*.15,q,b],.086,.056,.086,[0,0,Math.PI*.5])
          for(let n=0;n<18;n++){
             const t=n*tau/18
             box(0x70645a,[a,q+.292*Math.cos(t),b+.292*Math.sin(t)],[.254,.022,.024],[t,0,.054])
          }
          solids.push([x+a,z+b,.36])
       }
       // Follow the same height profile as the walker along a curved tire track.
       for(let i=0;i<93;i++){
          const d=i*.203,b=-.8-d,offset=a+.025*d*d
          box(0x68432e,[offset,local(offset,b)+.013,b],[.242,.017,.063],[0,-Math.atan(.05*d),0])
       }
       rod(grey,[sign*.54,1.2,-.48],[sign*.54,1.47,-.48],.042)
       axle(white,[sign*.54,1.48,-.48],.132,.122)
       for(let j=0;j<6;j++)box(j%2?dark:brass,[sign*.746,.952,j*.282-.71],[.022,.161,.211])
    }
    // Dust-sealed arm, spectrometer, short-wave antenna and a pan/tilt stereo head.
    rod(white,[-.38,.94,1.01],[-.84,.76,1.72],.092)
    rod(aluminium,[-.84,.76,1.72],[-.34,.41,2.12],.066)
    axle(brass,[-.34,.32,2.12],.178,.263)
    solids.push([x-.34,z+2,.365])
    rod(dark,[.39,1.2,-.74],[.39,1.99,-.74],.016)
    rod(white,[.22,1.15,.56],[.22,2.16,.56],.072)
    wire(carbon,[[.073,1.21,.62],[.098,1.48,.61],[.128,2.12,.57],[.22,2.17,.58]],.019)
    axle(brass,[.22,2.13,.56],.123,.136)
    finish(base)
    radar.position.set(.22,2.23,.56)
    box(white,[0,0,0],[.73,.237,.33],null,.045)
    for(const dx of [-.23,.23]){
       rod(dark,[dx,0,.131],[dx,0,.284],.103)
       rod(0x184066,[dx,0,.284],[dx,0,.29],.071)
       rod(lamp,[dx+.025,.021,.29],[dx+.025,.021,.294],.016)
    }
    box(lamp,[0,.144,0],[.117,.062,.102])
    finish(radar)
    return (clock,done)=>{
       radar.rotation.y=.76*Math.sin(.46*clock)
       lamp.color.set(done?0x76fb95:0x72eeff)
    }
 }
 for(let i=0;i<4;i++){
    const a=.7854+i*Math.PI/2,u=Math.sin(a),v=Math.cos(a),b=local(1.27*u,1.27*v)
    const at=(s,y)=>[s*u,y,s*v]
    axle(black,at(1.27,b+.025),.215,.11,.203)
    axle(aluminium,at(1.27,b+.113),.167,.071,.108)
    rod(grey,at(1.27,b+.131),at(.63,.82),.085)
    rod(orange,at(1.13,.24+b*.84),at(.36,1.18),.118,.098)
    rod(black,at(.82,.63+b*.54),at(.79,.675+b*.49),.126)
    rod(aluminium,at(1.27,b+.13),at(.32,.39),.044)
    rod(dark,at(.49,.48),at(.44,1.48),.058)
    solids.push([x+u*.93,z+v*.93,.37])
 }
 for(const [y,r,d,c,t] of [[.27,.24,.48,black],[.51,.59,.18,dark],[.66,.55,.11,orange],[.98,.44,.84,aluminium],[1.39,.52,.11,dark],[1.53,.44,.16,orange,.32],[1.66,.33,.14,black],[1.78,.32,.083,lamp],[2.31,.16,1.06,grey],[2.49,.18,.051,white],[2.73,.28,.18,dark],[2.88,.23,.155,orange]]){
    axle(c,[0,y,0],r,d,t)
 }
 for(let i=0;i<13;i++){
    const a=tau*i/13
    box(i%4?white:orange,[.46*Math.sin(a),1,.46*Math.cos(a)],[.189,.56,.075],[0,a,0],.015)
 }
 box(dark,[0,1.1,.53],[.77,.51,.23],null,.052)
 box(black,[-.071,1.12,.649],[.489,.323,.018])
 for(let i=0;i<11;i++)box(i>7?gold:lamp,[-.25+.036*i,1.12,.661],[.017,.037+.157*Math.abs(Math.sin(i*.69)),.009])
 for(let i=0;i<3;i++)rod(i===0?gold:grey,[.261,1+i*.099,.636],[.261,1+i*.099,.674],.038)
 for(const sign of [-1,1]){
    rod(grey,[0,2.19,0],[sign*2.45,2.19,0],.052)
    rod(white,[0,1.83,0],[sign*1.32,2.18,0],.039)
    rod(orange,[sign*.43,2.19,0],[sign*.64,2.19,0],.079)
    wire(black,[[0,1.88,.14],[.47*sign,1.83,.18],[.91*sign,2,.11],[1.21*sign,2.15,.11]],.02)
    for(let n=0;n<2;n++){
       const a=sign*(1.14+n*.96)
       const tilt=-.76,r=[tilt,0,0]
       box(grey,[a,2.26,0],[.94,.94,.069],r)
       for(let i=0;i<5;i++)for(let j=0;j<5;j++){
          const t=(j-2)*.177
          box(solar,[a+(i-2)*.176,2.26+t*Math.cos(tilt)-.045*Math.sin(tilt),t*Math.sin(tilt)+.045*Math.cos(tilt)],[.164,.166,.022],r)
       }
    }
    // On the seaward approach keep the sampler's east side clear for walkers.
    const a=sign*(sign===1?(w.coast?.breaking?1.46:2.33):1.96),b=sign*.32,y=local(a,b)
    solids.push([x+a,z+b,.56])
    box(dark,[a,y+.221,b],[1.03,.536,.65],null,.068)
    box(sign===1?orange:white,[a,y+.49,b],[1.05,.14,.66],null,.042)
    for(const f of [-.37,.37]){
       box(black,[a+f,y+.29,b],[.085,.562,.669])
       box(aluminium,[a+f,y+.414,b+.34],[.077,.112,.03])
    }
    box(lamp,[a,y+.36,b+.331],[.22,.027,.014])
    wire(black,[[a,y+.48,b-.28],[a*.88,y+.12,b-.55],[a*.54,local(a*.54,b-.53)+.07,b-.53],[a*.148,.68,-.35]],.031)
 }
 // Each site carries its own sensor. Keep all tall parts outside the approach lane.
 const tower=-1.33
 const plinth=local(tower,-.38)
 axle(grey,[tower,plinth+.057,-.38],.15,.145,.092)
 rod(dark,[tower,plinth+.09,-.38],[tower,3.73,-.38],.034)
 rod(orange,[-.35,1.26,-.38],[tower,1.75,-.38],.037)
 for(const i of [0,1,2])axle(i===1?gold:white,[tower,3.31+i*.114,-.38],.069,.101)
 if(w.type===0){
    rod(white,[tower-.42,3.72,-.38],[tower+.46,3.72,-.38],.024)
    for(const i of [-1,1])axle(orange,[tower+i*.39,3.77,-.38],.098,.134,.064)
 }else if(w.type===1){
    for(let i=0;i<4;i++)box(i%2?orange:white,[tower,3.81+i*.104,-.38],[.42,.074,.086])
 }else{
    axle(white,[tower,3.96,-.38],.146,.48,.109)
    axle(lamp,[tower,4.21,-.38],.142,.043)
 }
 finish(base)
 // Profile of a parabolic receiver looking along the antenna's +Z axis.
 const dish=new T.LatheGeometry(Array.from({length:18},(_,i)=>new T.Vector2(.06+.82*i/17,.252*(i/17)**2)),56)
 fit(dish,white,[0,0,0],[Math.PI/2,0,0])
 fit(new T.TorusGeometry(.88,.031,9,56),orange,[0,0,.252])
 for(let i=0;i<12;i++){
    const a=tau*i/12,u=Math.cos(a),v=Math.sin(a)
    if(i%3===0)rod(grey,[u*.83,v*.83,.23],[.04*u,.04*v,.79],.018)
    wire(grey,[[0,0,-.124],[u*.32,v*.32,-.032],[u*.58,v*.58,.053],[u*.86,v*.86,.226]],.019)
 }
 rod(dark,[0,0,-.41],[0,0,.093],.165,.115)
 rod(orange,[0,0,.695],[0,0,.866],.123)
 rod(lamp,[0,0,.863],[0,0,.901],.088)
 finish(radar)
 return (clock,sampled)=>{
    radar.rotation.set(-.48-.18*Math.cos(clock*.28),.48+.9*Math.sin(clock*.31+w.type),0,'YXZ')
    lamp.color.set(sampled?0x81ff8a:0x7bf8ff)
    gold.color.setRGB(1,.42+.26*Math.sin(clock*5.1),.047)
 }
}
