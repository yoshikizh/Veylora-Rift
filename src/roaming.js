// Distances are in local metres. Routes own their walkable footprint and
// camera height. Doors, machinery and changing shorelines can move the limits.
export function roam(g,{stops,zone,inside,floor=()=>0,actions,hint='cvFloor',speed=3.65,arrive,water,eras=false}){
 const {V,look,damp,clamp}=g,eye=new V(),target=new V(),motion=new V()
 const pos=new V()
 let index=0,steps=0,pace=0,paused=false,review=false
 function labels(continuous=true){
    if(paused)return
    const commands=actions(index)
    g.panel(stops[index][0],typeof hint==='function'?()=>hint(index):hint,[
       ...commands,['cvShot',picture,'KeyB']
    ],{stations:stops,station:index,visit,stick:true,continuous,swim:water?.active(index),eras})
 }
 function picture(){
    g.pushPhoto(image=>{
       paused=review=true
       g.cue('hatch')
       const back=()=>{paused=review=false;labels(false)}
       g.panel(image?'cvReview':'cvPhotoFailed',stops[index][0],[
          ['cvBack',back,'KeyB'],image&&['cvSave',()=>g.saveImage(image,stops[index][0].slice(2)),'KeyP']
       ],{photos:image?[[image,stops[index][0]]]:[]})
    })
 }
 function visit(i,silent=false,reset=false){
    const [,x,z,yaw=0,pitch=0]=stops[i]
    if(!silent){g.cue('hatch');g.flash(.82)}
    index=i
    // Era changes preserve the viewpoint for a direct before/after comparison.
    // Relocate only on first arrival, a reset or when a new obstacle intersects.
    if(!eras||reset||silent||!inside(pos.x,pos.z,i)){
       pos.set(x,stops[i][5]??floor(x,z),z)
       look.home();look.yaw=yaw;look.pitch=pitch
    }
    motion.setScalar(0);pace=steps=0
    paused=review=false
    arrive?.(i)
    labels(false)
 }
 function tick(dt){
    if(paused)return
    const f=Math.cos(look.yaw),r=Math.sin(look.yaw)
    const run=look.key('ShiftLeft')||look.key('ShiftRight')
    const swim=water?.active(index)
    const rate=speed*(run?1.77:1)/Math.max(1,Math.hypot(look.x,look.y))
    const forward=look.y*(swim?Math.cos(look.pitch):1)
    motion.x=damp(motion.x,(f*look.x+r*forward)*rate,swim?5:14,dt)
    motion.z=damp(motion.z,(r*look.x-f*forward)*rate,swim?5:14,dt)
    const dx=motion.x*dt,dz=motion.z*dt
    const beforeX=pos.x,beforeZ=pos.z
    // Short axis-separated steps slide along oblique obstacles at low FPS.
    const n=Math.max(1,Math.ceil(Math.max(Math.abs(dx),Math.abs(dz))/.103))
    for(let j=0;j<n;j++){
       if(inside(pos.x+dx/n,pos.z))pos.x+=dx/n
       if(inside(pos.x,pos.z+dz/n))pos.z+=dz/n
    }
    if(swim){
       const climb=+look.key('Space')-look.key('KeyQ')
       motion.y=damp(motion.y,rate*(climb||look.y*Math.sin(look.pitch)),5,dt)
       const [low,high]=water.limits(pos.x,pos.z)
       pos.y=clamp(pos.y+motion.y*dt,low,high)
    }else pos.y=floor(pos.x,pos.z)
    const actual=Math.hypot(pos.x-beforeX,pos.z-beforeZ)
    const last=Math.floor(steps)
    steps+=actual/(run?1.46:1.04)
    pace=damp(pace,Math.min(1,actual/Math.max(dt*speed,.001)),11,dt)
    if(!swim&&Math.floor(steps)!==last)g.cue('step')
    const next=zone(pos.x,pos.z,index)
    if(next!==index){index=next;labels()}
    eye.copy(pos)
    if(!swim)eye.y+=1.664+.024*pace*Math.sin(6.283*steps)
    target.set(r,Math.tan(look.pitch),-f).add(eye)
    const fov=65+9*clamp(1.2-g.camera.aspect,0,1)+pace*(run?4:1.4)
    return g.view(eye,target,clamp(fov/look.zoom,20,94))
 }
 return {pos,tick,visit,labels,get station(){return index},get reviewing(){return review},
    pause(){paused=true;motion.setScalar(0);pace=0},
    resume(){paused=review=false;labels(false)}
 }
}
