import * as T from 'three'
const {clamp,damp}=T.MathUtils
const {cos,sin,PI,hypot,atan2}=Math

export function observation(g,cam,on,stick,refresh,audio){
 const {views,sea,indoor}=g.opt
 const ambience=g.scene.name.slice(8)
 const surf=({niagara:.86,fjord:.23,liberty:.15,fuji:.071,amazon:.11,ghats:.119,antarctica:.219,dubai:.156})[ambience]||0
 const route=g.walk||g.opt.walk
 const focus=new T.Vector3(),eye=new T.Vector3(),offset=new T.Vector3()
 const footing=(x,z)=>g.ground?g.ground(x,z):route[9]??0
 const reduced=globalThis.matchMedia?.('(prefers-reduced-motion: reduce)').matches
 let shot=0,age=0,solar=0,walking=false,fast=false,edge=false,lastStep=0
 let yaw=0,tilt=0,distance=1,zoom=1,fov=50,settle=0,steps=0
 function view(i){
    shot=i%views.length;walking=false;edge=false;zoom=1
    const [x,y,z,X,Y,Z,lens]=views[shot]
    focus.set(X,Y,Z);offset.set(x-X,y-Y,z-Z)
    distance=offset.length();fov=lens
    yaw=atan2(offset.x,offset.z);tilt=atan2(offset.y,hypot(offset.x,offset.z))
    if(indoor){
       // Three floor-level viewpoints. Turning never orbits through walls.
       eye.set(x,footing(x,z)+1.63,z)
       yaw=atan2(X-x,z-Z);tilt=atan2(eye.y-Y,hypot(X-x,Z-z))
       walking=true
    }
    settle=reduced||indoor?0:1;stick.reset();refresh()
 }
 function ground(){
    if(walking)return
    const [x,z,X,Y,Z]=route
    walking=true;edge=false;zoom=1
    if(indoor){refresh();return}
    eye.set(x,footing(x,z)+1.63,z)
    yaw=atan2(X-x,z-Z);tilt=atan2(eye.y-Y,hypot(X-x,Z-z))
    settle=0;refresh()
 }
 function look(dx,dy){
    settle=0
    yaw+=dx*(walking?.0046:-.0057)
    tilt=clamp(tilt+dy*.0047,walking||indoor?-PI*.495:-.65,1.457)
 }
 function wheel(delta){
    settle=0
    zoom=clamp(zoom*Math.exp(.000902*delta),walking?.45:.33,walking?1.33:1.74)
 }
 function toggle(){
    if(indoor){walking=!walking;stick.reset();edge=false;refresh()}
    else if(walking)view(shot)
    else ground()
 }
 function beat(){fast=!fast;refresh()}
 function observe(dt){
    settle=Math.max(0,settle-dt*.39)
    const extra=settle*settle*(3-2*settle)
    let a=yaw+.113*extra
    const el=tilt+.042*extra
    if(g.track?.shot===shot){
       const p=g.track.at(age)
       focus.set(p.x,p.y+views[shot][4],p.z)
       a+=p.yaw
    }
    const lens=Math.min(1.61,Math.max(1,Math.pow(1.35/cam.aspect,.409)))
    // Combine a small dolly with optical zoom to keep stonework and
    // foreground foliage out of the lens on close-up presets.
    const dolly=Math.max(.92,Math.min(1.19,zoom))
    const r=distance*dolly*lens*(1+.158*extra)
    cam.position.set(r*cos(el)*sin(a),r*sin(el),r*cos(el)*cos(a)).add(focus)
    // Keep the camera clear of ground and water. Viewpoints above a ravine
    // may orbit over open air, beyond the bounds of the walking trail.
    const [,,,,,xmin,xmax,zmin,zmax]=route
    if(cam.position.x>=xmin&&cam.position.x<=xmax&&cam.position.z>=zmin&&cam.position.z<=zmax){
       cam.position.y=Math.max(cam.position.y,footing(cam.position.x,cam.position.z)+.71)
    }
    if(g.viewFloor)cam.position.y=Math.max(cam.position.y,g.viewFloor(cam.position.x,cam.position.z)+1.45)
    cam.position.y=Math.max(.62,cam.position.y)
    if(sea)cam.position.y=Math.min(11.96,cam.position.y)
    cam.lookAt(focus)
    cam.fov=clamp((fov+Math.max(0,1-cam.aspect)*11)*zoom/dolly,13,84)
 }
 function step(dt,x,z){
    const [,,,,,xmin,xmax,zmin,zmax]=route
    const speed=(stick.run||on('ShiftLeft','ShiftRight')?5.8:1.97)*(sea?.67:1)
    const delta=dt*speed/Math.max(1,hypot(x,z))
    const px=eye.x+(cos(yaw)*x+sin(yaw)*z)*delta,pz=eye.z+(sin(yaw)*x-cos(yaw)*z)*delta
    let nx=clamp(px,xmin,xmax),nz=clamp(pz,zmin,zmax)
    if(g.constrain)[nx,nz]=g.constrain(nx,nz,eye.x,eye.z)
    const dist=hypot(nx-eye.x,nz-eye.z)
    const block=!!(x||z)&&dist<delta*.19&&dt>0
    if(block!==edge&&dt>0){edge=block;refresh()}
    steps+=dist
    if(!sea&&steps-lastStep>.79){audio.cue('step');lastStep=steps}
    eye.x=nx;eye.z=nz
    eye.y=damp(eye.y,footing(nx,nz)+1.63,19,dt)
    cam.position.copy(eye)
    cam.position.y+=sea?.19*sin(age*1.08):reduced?0:.031*sin(steps*7.52)
    cam.rotation.set(-tilt,-yaw,0,'YXZ')
    cam.fov=clamp((indoor?fov:61)*zoom,25,88)
 }
 function tick(dt){
    age+=dt;solar+=dt*(fast?18:1)
    const x=stick.x+Number(on('KeyD','ArrowRight'))-Number(on('KeyA','ArrowLeft'))
    const z=stick.z+Number(on('KeyW','ArrowUp'))-Number(on('KeyS','ArrowDown'))
    if(dt>0&&(x||z))ground()
    // Keep depth precision on distant facades during orbit and optical
    // zoom, while preserving the close focus needed on the walking trail.
    cam.near=indoor?.036:walking?.094:clamp(distance*.006,.084,1.28)
    cam.far=3400;cam.up.set(0,1,0)
    if(walking)step(dt,x,z)
    else if(indoor)step(0,0,0)
    else observe(dt)
    cam.updateProjectionMatrix();cam.updateMatrixWorld()
    g.update(age,solar,cam,walking,!walking&&g.track?.shot===shot?focus:null)
    return {scene:g.scene,force:0,boost:0,quiet:true,ambience,surf:surf*(.92+.08*sin(age*1.8))}
 }
 // Keep the visitor's location without retaining an inactive GPU scene.
 function snapshot(){
    return {shot,walking,age,solar,fast,yaw,tilt,zoom,xyz:eye.toArray()}
 }
 function restore(state){
    view(state.shot)
    eye.fromArray(state.xyz);walking=state.walking;age=state.age;solar=state.solar
    fast=state.fast;yaw=state.yaw;tilt=state.tilt;zoom=state.zoom;settle=0
 }
 const api={snapshot,restore,tick,look,wheel,beat,toggle,next:()=>view(shot+1),view,
    get shot(){return shot},get walking(){return walking},get edge(){return edge},get fast(){return fast},get sea(){return sea}}
 view(0)
 return api
}
