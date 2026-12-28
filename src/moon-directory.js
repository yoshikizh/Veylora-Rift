import {tr} from './i18n.js'
import {sol} from './systems.js'
import {moonWorlds} from './moon-sites.js'
import {surfaceImage,requestMap} from './solar-bodies.js'

export const moonName=m=>m.satellite&&!m.major?m.name:tr(m.name)
export const gravityLabel=w=>(w.estimated?'≈ ':'')+(w.gravity<.01?w.gravity.toPrecision(2):w.gravity.toFixed(3))+' G'

// A short, searchable first page keeps the chart light even on phones.
// Draw atlas thumbnails from the shared textures, with no extra WebGL contexts.
async function portrait(w,canvas){
 const analogue=w.chart.source==='analogue'
 const name=analogue&&w.icy?'mimas':w.chart.file
 await requestMap(name)
 if(!canvas.isConnected)return
 const img=surfaceImage(name)?.image
 if(!img||img.width<2)return
 const ctx=canvas.getContext('2d'),[x,y,rx,ry]=w.chart.crop||[.5,.5,.25,.5]
 const tx=analogue?.28+(w.index*13%43)/100:x
 ctx.drawImage(img,(tx-rx)*img.width,(y-ry)*img.height,2*rx*img.width,2*ry*img.height,0,0,88,88)
 if(analogue){
    ctx.globalCompositeOperation='soft-light'
    const swatch=ctx.createLinearGradient(0,w.seed%88,88,88-w.seed%88)
    w.soil.forEach((value,i)=>swatch.addColorStop(i*.5,'#'+value.toString(16).padStart(6,'0')))
    ctx.fillStyle=swatch;ctx.fillRect(0,0,88,88)
 }
}
export function moonDirectory(records,choose){
 const modal=document.createElement('dialog')
 modal.id='moon-browser'
 modal.setAttribute('aria-labelledby','moon-title')
 modal.innerHTML=`<header><div><small></small><h2 id="moon-title"></h2></div><button type="button">×</button></header>
   <input type="search" autocomplete="off" spellcheck="false">
   <nav></nav><output aria-live="polite"></output><div class="moon-scroll"><div class="moon-grid"></div>
   <button class="moon-more"></button></div><footer></footer>`
 document.body.append(modal)
 const el=s=>modal.querySelector(s),query=el('input'),grid=el('.moon-grid'),more=el('.moon-more')
 let parent=null,selected=[],limit=0
 const entries=moonWorlds.slice().sort((a,b)=>rank(a)-rank(b)||a.index-b.index)
 function rank(w){return w.feature?-1:w.major?0:w.chart.source!=='analogue'?1:2}
 function populate(){
   const {visited,surveyed}=records()
   const batch=document.createDocumentFragment()
   for(const w of selected.slice(limit,limit+36)){
     const cell=document.createElement('button')
     cell.className='moon-option'
     cell.style.setProperty('--ice',w.accent)
     cell.innerHTML=`<i><canvas width="88" height="88" aria-hidden="true"></canvas></i>
       <span><b></b><small></small><em></em></span><strong>↘</strong>`
     const status=surveyed.has(w.slot)?'surveyed':visited.has(w.slot)?'landed':null
     cell.querySelector('b').textContent=moonName(w)
     cell.querySelector('small').textContent=tr(w.parent.name)+' · '+gravityLabel(w)
     cell.querySelector('em').textContent=tr(w.site)+(status?' · '+tr(status):'')
     const range=w.axis?w.axis.toLocaleString('en-US')+' km':tr('bRing')
     cell.title=tr('landOn',moonName(w))+' · '+tr(w.site)+' · '+range+' · '+tr(w.chart.source)
     cell.setAttribute('aria-label',cell.title)
     cell.onclick=()=>{modal.close();choose(w)}
     portrait(w,cell.querySelector('canvas'))
     batch.append(cell)
   }
   grid.append(batch);limit=grid.childElementCount
   more.hidden=limit>=selected.length
 }
 function filter(){
   const needle=query.value.trim().toLowerCase().replace(/\s+/g,'')
   for(const btn of el('nav').children)btn.setAttribute('aria-pressed',String(btn.value===(parent?.name||'')))
   selected=entries.filter(w=>(!parent||w.parent===parent)&&
     [w.name,moonName(w),w.parent.name,tr(w.parent.name),tr(w.site)].some(s=>s.toLowerCase().replace(/\s+/g,'').includes(needle)))
   el('output').textContent=tr('moonCount',selected.length)
   grid.replaceChildren();el('.moon-scroll').scrollTop=0;limit=0;populate()
 }
 query.oninput=filter;more.onclick=populate
 el('header button').onclick=()=>modal.close()
 modal.onkeydown=e=>e.stopPropagation()
 return ()=>{
    parent=null;query.value=''
    el('header small').textContent=tr('Sol')+'   /   '+tr('moonsTotal',entries.length)
    el('h2').textContent=tr('moonDirectory');el('header button').setAttribute('aria-label',tr('backFlight'))
    query.placeholder=tr('moonSearch');query.setAttribute('aria-label',query.placeholder)
    more.textContent=tr('moonMore');el('footer').textContent=tr('moonGuide')
    el('nav').replaceChildren()
    for(const p of [null,...sol.planets.filter(p=>p.moons.length)]){
       const btn=document.createElement('button')
       btn.value=p?.name||'';btn.textContent=p?tr(p.name)+' '+p.moons.length:tr('moonAny')
       btn.onclick=()=>{parent=p;filter()}
       el('nav').append(btn)
    }
    filter();modal.showModal()
 }
}
