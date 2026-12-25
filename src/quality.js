import {handheld} from './i18n.js'

// Stay on the same tier across rotation. Change only the drawing buffer at runtime.
export function profile(mobile,device={}){
 const modest=mobile&&((device.deviceMemory||8)<=4||(device.hardwareConcurrency||8)<=6||device.connection?.saveData)
 const pick=(small,large,desktop)=>!mobile?desktop:modest?small:large
 return {
   mobile,modest,target:pick(30,60,60),dpr:pick(1.25,1.75,2),pixels:pick(660000,1260000,4500000),
   shadow:pick(512,1024,2048),cube:pick(256,384,768),terrain:pick(768,1024,1536),
   particles:pick(.46,.7,1),segments:pick(64,96,128),anisotropy:pick(2,4,8)
 }
}
export const quality=profile(handheld.matches,globalThis.navigator)

export function resolution(renderer,diagnostics){
 let max,scale=1,elapsed=0,frames=0,slow=0,fast=0,worst=0
 function apply(){
   renderer.setPixelRatio(max*scale)
 }
 function resize(w,h){
   max=Math.min(devicePixelRatio,quality.dpr,Math.sqrt(quality.pixels/(w*h)))
   elapsed=frames=slow=fast=worst=0
   apply()
 }
 function sample(seconds){
   if(!quality.mobile&&!diagnostics)return
   if(seconds<=0||seconds>2)return
   frames++;elapsed+=seconds;worst=Math.max(worst,seconds)
   if(elapsed<1.5)return
   const fps=frames/elapsed
   if(diagnostics){
      const {textures,geometries}=renderer.info.memory
      const heap=performance.memory?.usedJSHeapSize
      diagnostics.textContent=Math.round(fps)+' FPS · '+Math.round(worst*1000)+' ms · '+textures+' tex · '+geometries+' geo'+
        (heap?' · JS '+Math.round(heap/1048576)+' MiB':'')
   }
   frames=elapsed=worst=0
   if(!quality.mobile)return
   slow=fps<quality.target*.81?slow+1:0
   fast=fps>quality.target*.94?fast+1:0
   if(slow<2&&fast<5)return
   const next=Math.max(.62,Math.min(1,scale+(slow?-.12:.06)))
   slow=fast=0
   if(next!==scale){scale=next;apply()}
 }
 return {resize,sample}
}
