import {bindUI} from './i18n.js'

export const routes=[
 ['star','wonderSun','羲和'],
 ['rings','ringFly','赤霞星'],
 ['landing','wonderLand','潮汐海岸'],
 ['wormhole','riftJump','霁蓝星系'],
 ['blackhole','wonderDive','寂渊'],
 ['aurora','wonderIce','霜月'],
 ['tour','tour','wonderSurvey']
]

const $=id=>document.getElementById(id)
export function wonders({play,pause,take}){
 const dialog=document.createElement('dialog')
 dialog.id='wonders'
 dialog.setAttribute('aria-labelledby','wonder-title')
 dialog.innerHTML=`
    <div class="wonder-head"><h2 id="wonder-title" data-t="wonders"></h2>
       <button id="wonder-close" class="glass" data-label="wonderClose">×</button></div>
    <p data-t="wonderLead"></p>
    <div class="wonder-grid">${routes.map(([id,title,sub],i)=>`
      <button data-route="${id}" class="w-card w-${id}">
        <i aria-hidden="true"></i><small>0${i+1}</small>
        <strong data-t="${title}"></strong><span data-t="${sub}"></span>
      </button>`).join('')}</div>`
 document.body.append(dialog)
 bindUI(dialog)
 let active='',last='',resume=false
 const end=$('wonder-end'),takeover=$('wonder-take')
 function hide(){
    active=last=''
    end.hidden=takeover.hidden=true
 }
 function finish(id){
    if(!active||active!==id)return false
    last=active;active='';end.hidden=false;takeover.hidden=true
    return true
 }
 function open(fromEnd=false){
    resume=fromEnd
    if(resume)pause(true)
    dialog.showModal()
    dialog.scrollTop=0
 }
 function close(){
    dialog.close()
    if(resume)pause(false)
    resume=false
 }
 $('wonder-open').onclick=$('f-wonders').onclick=()=>open()
 $('wonder-close').onclick=close
 dialog.oncancel=e=>{e.preventDefault();close()}
 dialog.onkeydown=e=>e.stopPropagation()
 for(const b of dialog.querySelectorAll('[data-route]'))b.onclick=()=>{
    resume=false;dialog.close();play(b.dataset.route)
 }
 $('wonder-more').onclick=()=>open(true)
 $('wonder-replay').onclick=()=>play(last)
 $('wonder-dismiss').onclick=hide
 takeover.onclick=()=>{hide();take()}
 return {
   hide,finish,
   begin(id){hide();active=id},
   get active(){return active},
   get finished(){return !!last},
   control(allowed){takeover.hidden=!active||!allowed}
 }
}
