import {tr,onLanguageChange} from './i18n.js'

// Keep one unobtrusive indicator for work that can finish during play.
// Chapter and Earth travel dialogs have their own blocking progress panels.
const pending=new Set(),failed=new Set()
let frame=0,totalHD=0,loadedHD=0
function refresh(){
 frame=0
 const panel=document.getElementById('stream-status')
 if(!panel)return
 const visible=pending.size+failed.size>0
 panel.hidden=!visible
 if(!visible)return
 const task=[...pending].at(-1)
 const retry=panel.querySelector('button')
 retry.hidden=!failed.size
 retry.onclick=()=>{
    for(const job of [...failed]){failed.delete(job);job()}
    refresh()
 }
 const detail=task?.label==='streamHD'?'  '+loadedHD+'/'+totalHD:''
 const text=task?tr(task.label)+detail:tr('streamError')
 const caption=panel.querySelector('span')
 if(caption.textContent!==text)caption.textContent=text
 panel.classList.toggle('failed',!task)
}
function update(){if(!frame)frame=requestAnimationFrame(refresh)}
onLanguageChange(()=>{if(pending.size||failed.size)update()})

// A resource has one owner even when multiple cameras or scenes request it.
// Failed loads are retried by the player, never once per animation frame.
export function stream(label,work){
 let started
 if(label==='streamHD')totalHD++
 const run=()=>{
   pending.add(run);update()
   started=Promise.resolve().then(work).then(()=>{
      if(label==='streamHD')loadedHD++
   }).catch(error=>{
      console.warn('Resource unavailable',error)
      failed.add(run)
   }).finally(()=>{pending.delete(run);update()})
   return started
 }
 run.label=label
 return ()=>started??run()
}

export function bootProgress(percent){
 const value=Math.round(percent),bar=document.getElementById('boot-bar')
 if(bar.hasAttribute('value')&&bar.value>=value)return
 bar.value=value
 document.getElementById('boot-percent').textContent=value+'%'
 document.dispatchEvent(new CustomEvent('veylora-progress',{detail:value}))
}
