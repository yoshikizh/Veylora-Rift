import {chapters} from './chapters.js'
import {stormNames,stormRoutes} from './giant-dive.js'
import {bindUI,tr} from './i18n.js'
import {routeLink,shareRoute} from './sharing.js'

export const moonRoutes=[
 ['moon','Moon','site_hadley'],['io','Io','site_loki'],['europa','Europa','site_linea'],
 ['enceladus','Enceladus','site_tiger'],['titan','Titan','site_ligeia']
]
const storms=['Jupiter','Saturn','Uranus','Neptune','云环','绯岚'].map((name,i)=>[stormRoutes[i],name,stormNames[i]])
export const routes=[
 ['star','wonderSun','Sun'],
 ['wormhole','riftJump','SiriusSystem'],
 ['sirius','wonderSun','Sirius'],
 ['blackhole','wonderDive','寂渊'],
 ['earth','Earth','Jiajing'],
 ['saturn-rings','saturnRings','bRing'],
 ['landing','wonderLand','潮汐海岸'],
 ['aurora','wonderIce','霜月'],
 ['rings','ringFly','赤霞星'],
 ['ember','烬海','EmberCaldera'],
 ['azure','青隙','AzureCoves'],
 ['halo-rings','ringFly','云环'],
 ...storms,
 ...moonRoutes,
 ['jupiter-rings','ringFly','Jupiter'],
 ['uranus-rings','ringFly','Uranus'],
 ['neptune-rings','ringFly','Neptune'],
 ['solar','Sol','solRoute'],
 ['sol-tour','tour','Sol'],
 ['tour','tour','SiriusSystem'],
 ...chapters
]

export function destination(search){
 const id=new URLSearchParams(search).get('experience')
 return routes.some(([code])=>code===id)?id:null
}

const $=id=>document.getElementById(id)
export function wonders({play,pause,take}){
 const dialog=document.createElement('dialog')
 dialog.id='wonders'
 dialog.setAttribute('aria-labelledby','wonder-title')
 dialog.innerHTML=`
    <div class="wonder-head"><h2 id="wonder-title" data-t="wonders"></h2>
       <button id="wonder-toggle" class="glass" data-t="wonderShare" aria-pressed="false"></button>
       <button id="wonder-close" class="glass" data-label="wonderClose">×</button></div>
    <p id="wonder-lead" data-t="wonderLead"></p>
    <div id="wonder-link" hidden>
       <span role="status" id="wonder-notice"></span>
       <div><input readonly id="wonder-url" data-label="wonderShare"><button id="wonder-copy" data-t="wonderCopy"></button></div>
    </div>
    <h3 class="cv-divider" data-t="cvTitle"></h3>
    <div class="wonder-grid cv-grid">${chapters.map(([id,title,sub],i)=>`
      <button data-route="${id}" class="w-card w-${id}">
        <i aria-hidden="true"></i><small>${String(i+1).padStart(2,'0')}</small>
        <strong data-t="${title}"></strong><span data-t="${sub}"></span>
      </button>`).join('')}</div>
    <h3 class="cv-divider" data-t="wonders"></h3>
    <div class="wonder-grid">${routes.slice(0,-chapters.length).map(([id,title,sub],i)=>`
      <button data-route="${id}" class="w-card w-${id}">
        <i aria-hidden="true"></i><small>${String(i+1).padStart(2,'0')}</small>
        <strong data-t="${title}"></strong><span data-t="${sub}"></span>
      </button>`).join('')}</div>`
 document.body.append(dialog)
 bindUI(dialog)
 let active='',last='',resume=false,sharing=false
 const link=$('wonder-link'),field=$('wonder-url'),copy=$('wonder-copy'),toggle=$('wonder-toggle')
 function shareMode(value){
    sharing=value;link.hidden=true
    dialog.classList.toggle('sharing',value)
    toggle.setAttribute('aria-pressed',String(value))
    for(const [el,key] of [[toggle,value?'wonderPlay':'wonderShare'],[$('wonder-lead'),value?'wonderShareLead':'wonderLead']]){
       el.dataset.t=key;el.textContent=tr(key)
    }
 }
 async function share(id){
    const route=routes.find(([code])=>code===id)
    if(!route)return
    const {url,notice}=routeLink(location.href,id)
    field.value=url
    copy.textContent=tr('wonderCopy')
    $('wonder-notice').textContent=tr(route[1])+' · '+tr(notice||'wonderSelect')
    link.hidden=false;dialog.scrollTop=0
    if(!notice){
       const result=await shareRoute(url,'Veylora Rift · '+tr(route[1]))
       if(field.value===url&&result==='copied')copy.textContent=tr('wonderCopied')
    }
 }
 toggle.onclick=()=>shareMode(!sharing)
 field.onclick=()=>field.select()
 copy.onclick=async()=>{
    const url=field.value
    field.focus();field.select();field.setSelectionRange(0,url.length)
    if(await shareRoute(url,'',true)==='copied'&&field.value===url)copy.textContent=tr('wonderCopied')
 }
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
    shareMode(false);resume=fromEnd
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
    if(sharing){share(b.dataset.route);return}
    resume=false;dialog.close();play(b.dataset.route)
 }
 $('wonder-more').onclick=()=>open(true)
 $('wonder-replay').onclick=()=>play(last)
 $('wonder-share').onclick=()=>{open(true);shareMode(true);share(last)}
 $('wonder-dismiss').onclick=hide
 takeover.onclick=()=>{hide();take()}
 return {
   hide,finish,
   begin(id){hide();active=id},
   get active(){return active},
   get finished(){return !!last},
   control(allowed){
      const hidden=!active||!allowed
      if(takeover.hidden!==hidden)takeover.hidden=hidden
   }
 }
}
