import {studio} from './earth-studio.js'
import {decodeRelief} from './earth-relief.js'
import {destinations} from './earth-catalog.js'
import {bindUI,tr,language,locales,handheld,onLanguageChange} from './i18n.js'
import {fieldGlobe} from './earth-globe.js'
import {observation} from './earth-eye.js'
import {walkStick} from './touch.js'

const $=id=>document.getElementById(id)
const nameOf=labels=>labels[locales.indexOf(language)]
const number=site=>String(site.index+1).padStart(2,'0')
const coordinates=({lat,lon})=>Math.abs(lat).toFixed(2)+'°'+(lat<0?'S':'N')+'   '+Math.abs(lon).toFixed(2)+'°'+(lon<0?'W':'E')
const logKey='veylora-rift.earth-visits'
const recipes=new Map()

// The hosted build fetches the selected module, the offline file holds inert
// text. Keep only the small recipe after leaving, never its meshes or maps.
export async function recipeLoader(site,indoor=false){
 const id=(indoor?'inside':'')+site.id
 if(recipes.has(id))return recipes.get(id)
 const tag=$('vr-site-'+id),external=tag.dataset.url
 const url=external?new URL(external,document.baseURI).href:
     URL.createObjectURL(new Blob([tag.textContent],{type:'text/javascript'}))
 try{
    const module=await import(url)
    if(module.elevation)module.config.relief=await decodeRelief(module.elevation)
    recipes.set(id,module)
    return module
 }finally{if(!external)URL.revokeObjectURL(url)}
}

const icon=d=>`<svg aria-hidden="true" viewBox="0 0 24 24" stroke="currentColor" stroke-width="1.65" fill="none" stroke-linecap="round" stroke-linejoin="round">${d}</svg>`
const world=icon('<circle cx="12" cy="12" r="9.5"/><ellipse cx="12" cy="12" rx="4.6" ry="9.5"/><path d="M3 12h18M5 6.3Q12 9 19 6.3M5 17.7Q12 15 19 17.7"/>')
const sun=icon('<circle cx="12" cy="12" r="4.4"/><path d="M12 2v2m0 16v2M2 12h2m16 0h2M5 5l1.5 1.5m11 11L19 19M5 19l1.5-1.5m11-11L19 5"/>')
const camera=icon('<path d="M2 8q0-2 2-2h4l1.5-2h5L16 6h4q2 0 2 2v10q0 2-2 2H4q-2 0-2-2Z"/><circle cx="12" cy="13" r="4"/>')
const arrow=icon('<path d="M3 12h17m-6-6 6 6-6 6"/>')
const home=icon('<path d="M8 5 2 11l6 6M3 11h11q7 0 7 7"/>')
const info=icon('<circle cx="12" cy="12" r="9.5"/><path d="M12 16v-5M12 7.6v.2"/>')
const door=icon('<path d="M3 21h18M6 21V9a6 6 0 0112 0v12M9 21V10h6v11M12.7 16h.1"/>')
const frame=()=>new Promise(resolve=>requestAnimationFrame(resolve))
const labels=['placeFiles','placeBuild','placeDetails','placeLight','placeReady']

export function earthTravel({renderer,cam,on,clear,audio,prepare,suspend,blocked,notify,openEras}){
 const flight=$('flight'),dialog=document.createElement('dialog')
 dialog.id='earth-directory';dialog.setAttribute('aria-labelledby','earth-title')
 dialog.innerHTML=`
 <div class="ea-head"><h2 id="earth-title">${world}<span data-t="earthAtlas"></span></h2>
   <span id="ea-count"></span><div class="languages"></div>
   <button id="ea-close" data-label="wonderClose">${icon('<path d="M6 6l12 12m0-12L6 18"/>')}</button>
 </div>
 <div id="ea-map">
  <section class="ea-sphere">
    <div id="ea-from"><i></i><span></span></div>
    <canvas id="ea-globe" data-label="placeGuide"></canvas>
    <small data-t="placeGuide"></small>
  </section>
  <section class="ea-picker">
   <div id="ea-tabs"><button data-list="heritage"></button><button data-list="nature"></button></div>
   <div id="ea-list"></div>
   <button id="ea-eras" hidden data-tip="cvEras"><span data-t="cvErasSub"></span><kbd>T</kbd></button>
  </section>
  <div class="ea-detail">
    <div class="ea-caption"><small id="ea-coords"></small><h3 id="ea-name"></h3><span id="ea-region"></span></div>
    <p id="ea-note"></p>
    <div class="ea-actions">
     <button id="ea-home">${home}<span data-t="placeHome"></span></button>
     <button id="ea-direct" data-tip="placeInside">${door}<span></span></button>
     <button id="ea-visit" class="continue"><span></span>${arrow}</button>
    </div>
  </div>
 </div>
 <div id="ea-loading" hidden>
   <div class="ea-pulse">${world}</div>
   <div role="status"><h3 id="ea-target"></h3><p id="ea-step"></p></div>
   <progress id="ea-progress" max="5"></progress>
   <div class="ea-actions"><button id="ea-cancel" class="glass" data-t="placeCancel"></button>
     <button id="ea-retry" class="continue" data-t="placeAgain"></button></div>
 </div>`
 document.body.append(dialog)
 $('surface').insertAdjacentHTML('beforeend',`<button id="earth-open" class="glass" hidden>${world}<span data-t="earthAtlas"></span><kbd>V</kbd></button>`)
 flight.insertAdjacentHTML('beforeend',`
 <div id="earth-hud" hidden>
  <div id="ea-place">
   <small id="ea-tag"></small><strong id="ea-site"></strong>
   <div class="ea-row">
    <button id="ea-change">${world}<span data-t="earthAtlas"></span><kbd>V</kbd></button>
    <button id="ea-info" data-label="placeOpen" data-tip="placeOpen" aria-expanded="false">${info}</button>
   </div>
   <button id="ea-door" hidden>${door}<span></span><kbd>I</kbd></button>
   <p id="ea-notes" hidden></p>
  </div>
  <div class="ea-tools">
   <button id="ea-epoch" hidden><span></span><kbd>T</kbd></button>
   <button id="ea-light" data-tip="lightingKey">${sun}<span></span><kbd>H</kbd></button>
   <button id="ea-photo" data-label="placeCamera" data-tip="placeCamera">${camera}<span data-t="placeCamera"></span><kbd>B</kbd></button>
  </div>
  <div id="ea-move" role="group" data-label="Walk" hidden><i></i><b></b></div>
  <div id="ea-deck" role="group" data-label="placeGroup">
    <span id="ea-tip"></span>
    <div class="ea-row">
     <button id="ea-next" data-tip="placeNext"><span></span>${arrow}<kbd>N</kbd></button>
     <button id="ea-switch" data-tip="placeSwitch"><span></span><kbd>C</kbd></button>
     <button id="ea-back">${home}<span data-t="placeHome"></span><kbd>R</kbd></button>
    </div>
  </div>
 </div>`)
 const stick=walkStick($('ea-move'),()=>{})
 const visited=new Set()
 try{
    const prior=JSON.parse(localStorage.getItem(logKey))
    for(const {id} of destinations)if(prior?.includes(id))visited.add(id)
 }catch{/* No persistent storage in some file and private browsing contexts. */}
 const hud=$('earth-hud'),list=$('ea-list'),notes=$('ea-notes')
 const pick=type=>destinations.filter(p=>p.category===type)
 let enabled=false,active=null,globe,selected=destinations[0],generation=0,loading=false,stage=0
 let interior=false,previous=null
 function refresh(){
    if(!active)return
    const {eye,site,indoor,g}=active
    const location=indoor?tr('room_'+site.id):nameOf(site.region)
    const door=$('ea-door')
    door.hidden=site.category!=='heritage'
    door.querySelector('span').textContent=tr(indoor?'placeOut':'placeEnter')
    door.title=indoor?nameOf(site.title):site.category==='heritage'?tr('room_'+site.id):''
    $('ea-tag').textContent=number(site)+'   /   '+location
    $('ea-site').textContent=nameOf(site.title)
    notes.textContent=indoor?location+' · '+tr(g.opt.rebuilt?'placeRebuilt':'placeSim')+' — '+tr(handheld.matches?'placeNavigate':eye.walking?'placeFoot':'placeTripodTip'):nameOf(site.note)
    const time=$('ea-epoch')
    time.hidden=indoor||!g.hasEras
    if(!time.hidden){
       time.querySelector('span').textContent='↻  '+tr(['cvTodayCompare','cvPastCompare','cvFutureCompare'][g.epoch])
       time.title=tr('cvEras')
    }
    $('ea-light').hidden=!!eye.sea||!!g.opt.closed
    $('ea-light').setAttribute('aria-pressed',String(eye.fast))
    $('ea-light').querySelector('span').textContent=tr(eye.fast?'placeTimelapse':'placeTime')
    $('ea-next').querySelector('span').textContent=tr(eye.walking&&!indoor?'placeNext':'placeView',eye.shot+1)
    $('ea-switch').querySelector('span').textContent=tr(eye.walking?(indoor?'placeTripod':'placeLook'):eye.sea?'placeSwim':'placeWalk')
    $('ea-tip').textContent=tr(eye.edge?'placeBoundary':handheld.matches?'placeNavigate':eye.walking?'placeFoot':eye.sea?'placeDiveTip':indoor?'placeTripodTip':'placeTip')
    $('ea-tip').classList.toggle('limit',eye.edge)
    $('ea-move').hidden=!eye.walking
    hud.classList.toggle('on-foot',eye.walking)
 }
 function details(immediate=false){
    $('ea-coords').textContent=coordinates(selected)+'  ·  '+tr('placeSim')
    $('ea-name').textContent=nameOf(selected.title)
    $('ea-region').textContent=nameOf(selected.region)
    $('ea-note').textContent=nameOf(selected.note)
    $('ea-home').hidden=!active
    $('ea-eras').hidden=!!active||!openEras
    const here=active?.site===selected
    $('ea-direct').hidden=selected.category!=='heritage'
    $('ea-direct').querySelector('span').textContent=tr(here&&active.indoor?'placeOut':'placeEnter')
    $('ea-visit').querySelector('span').textContent=tr(here?'placeHere':'placeVisit')
    for(const btn of list.children)btn.setAttribute('aria-pressed',String(btn.dataset.id===selected.id))
    globe.orient(selected,active?.site,visited,immediate)
 }
 function rows(immediate=false){
    $('ea-from').querySelector('span').textContent=tr('placeHere')+'  ·  '+(active?nameOf(active.site.title):tr('placeOrigin'))
    $('ea-count').textContent=tr('placeLog',visited.size,destinations.length)
    for(const tab of $('ea-tabs').children){
       const type=tab.dataset.list
       tab.setAttribute('aria-pressed',String(type===selected.category))
       tab.innerHTML=tr(type==='heritage'?'placesBuilt':'placesWild')+' <small>'+pick(type).length+'</small>'
    }
    list.replaceChildren()
    for(const site of pick(selected.category)){
       const btn=document.createElement('button')
       btn.dataset.id=site.id
       btn.innerHTML=`<small>${number(site)}</small><span>${nameOf(site.title)}<em>${nameOf(site.region)}</em></span><i>${visited.has(site.id)?'✓':''}</i>`
       btn.onclick=()=>choose(site,true)
       list.append(btn)
    }
    details(immediate)
    list.querySelector('[aria-pressed=true]').scrollIntoView({block:'nearest'})
 }
 function choose(site,inList=false){
    const rebuild=selected.category!==site.category
    selected=site
    if(rebuild)rows()
    else{
       details()
       if(!inList)list.querySelector('[aria-pressed=true]').scrollIntoView({block:'nearest'})
    }
 }
 function show(){
    if(!enabled||dialog.open||blocked())return
    prepare();clear();audio.cue('click');audio.level(false)
    globe??=fieldGlobe($('ea-globe'),p=>choose(p))
    if(active)selected=active.site
    $('ea-map').hidden=false;$('ea-loading').hidden=true
    dialog.showModal();rows(true)
 }
 function close(){
    previous=null
    generation++;loading=false
    globe?.stop()
    if(dialog.open)dialog.close()
    document.activeElement?.blur()
 }
 function drop(){
    if(active)active.g.dispose()
    active=null;stick.reset();hud.hidden=true
    flight.classList.remove('on-site')
 }
 function returnHome(){
    close();drop();clear()
 }
 function progress(index){
    stage=index
    const failed=index<0
    const target=interior?tr('room_'+selected.id):nameOf(selected.title)
    $('ea-target').textContent=failed?target:tr('placeArrival',target)
    $('ea-step').textContent=tr(failed?'placeFailed':labels[index])
    $('ea-progress').hidden=failed
    $('ea-progress').value=index+1
    $('ea-retry').hidden=!failed
    $('ea-loading').classList.toggle('failed',failed)
 }
 function enter(){
    if(loading||dialog.open||!active||active.site.category!=='heritage')return
    prepare();clear();audio.cue('click');audio.level(false)
    selected=active.site
    dialog.showModal()
    travel(!active.indoor)
 }
 async function travel(inside=false,retry=false){
    if(loading||!dialog.open||!enabled||blocked())return
    interior=inside&&selected.category==='heritage'
    if(active?.site===selected&&active.indoor===interior){close();return}
    if(!retry)previous=active?.site===selected?(active.indoor?active.previous:{...active.eye.snapshot(),epoch:active.g.epoch}):null
    const ticket=++generation,site=selected
    loading=true;globe?.stop()
    $('ea-map').hidden=true;$('ea-loading').hidden=false
    progress(0);$('ea-cancel').focus()
    let g
    try{
       await frame();await frame()
       if(ticket!==generation)return
       const recipe=await recipeLoader(site,interior)
       if(ticket!==generation)return
       // Keep the expedition parked. Reclaim the old scene and its reflection
       // buffer before constructing the new one, even on a multi-stop tour.
       drop();suspend();progress(1);await frame()
       if(ticket!==generation)return
       g=studio(site,interior?{...recipe.config,indoor:true}:recipe.config)
       recipe.build(g)
       progress(2);await frame()
       if(ticket!==generation)return
       await g.prepare()
       if(ticket!==generation)return
       g.flush()
       if(!interior&&g.hasEras&&previous)g.setEra(previous.epoch??0)
       const eye=observation(g,cam,on,stick,refresh,audio)
       if(!interior&&previous)eye.restore(previous)
       cam.aspect=innerWidth/innerHeight;eye.tick(0)
       progress(3);await frame()
       if(ticket!==generation)return
       g.capture(renderer)
       await renderer.compileAsync(g.scene,cam)
       if(ticket!==generation)return
       renderer.render(g.scene,cam)
       progress(4);await frame()
       if(ticket!==generation)return
       active={site,eye,g,indoor:interior,previous:interior?previous:null};g=null
       visited.add(site.id)
       try{localStorage.setItem(logKey,JSON.stringify([...visited]))}catch{/* session only */}
       notes.hidden=true;$('ea-info').setAttribute('aria-expanded','false')
       flight.classList.add('on-site');hud.hidden=false
       refresh();close();clear();audio.cue('arrival')
    }catch(error){
       if(ticket===generation){
          console.error('Earth destination',site.id,error)
          loading=false;progress(-1)
       }
    }finally{g?.dispose()}
 }
 function photograph(){
    if(!active||dialog.open)return
    const id=active.site.id+(active.indoor?'-inside':'')
    try{
       renderer.render(active.g.scene,cam)
       renderer.domElement.toBlob(blob=>{
          if(!blob){notify('placeSaveFailed');return}
          const a=document.createElement('a')
          a.href=URL.createObjectURL(blob)
          a.download='Veylora-Rift-'+id+'-'+Date.now()+'.png'
          a.click();setTimeout(()=>URL.revokeObjectURL(a.href),5000)
       })
    }catch{notify('placeSaveFailed')}
 }
 function key(code){
    if(blocked()||dialog.open)return
    if(code==='KeyV'){show();return}
    if(!active)return
    const {eye}=active
    if(code==='KeyI')return enter()
    if(code==='KeyT'&&!active.indoor&&active.g.hasEras){
       const {g}=active
       g.setEra((g.epoch+1)%3)
       audio.cue('align');refresh()
    }
    if(code==='KeyR')returnHome()
    if(code==='KeyC'){clear();eye.toggle()}
    if(code==='KeyN'){clear();eye.next()}
    if(/^Digit[1-3]$/.test(code)){clear();eye.view(+code.at(-1)-1)}
    if(code==='KeyH'&&!eye.sea&&!active.g.opt.closed)eye.beat()
    if(code==='KeyB')photograph()
 }
 for(const tab of $('ea-tabs').children)tab.onclick=()=>{
    if(tab.dataset.list!==selected.category)choose(pick(tab.dataset.list)[0])
 }
 for(const [id,button] of Object.entries({'earth-open':'V','ea-change':'V','ea-epoch':'T','ea-photo':'B','ea-light':'H','ea-back':'R','ea-switch':'C','ea-next':'N'})){
    $(id).onclick=()=>key('Key'+button)
 }
 $('ea-info').onclick=()=>{
    notes.hidden=!notes.hidden
    $('ea-info').setAttribute('aria-expanded',String(!notes.hidden))
 }
 $('ea-visit').onclick=()=>travel(active?.site===selected&&active.indoor)
 $('ea-retry').onclick=()=>travel(interior,true)
 $('ea-direct').onclick=()=>travel(!(active?.site===selected&&active.indoor))
 $('ea-door').onclick=enter
 $('ea-home').onclick=returnHome
 // The shortcut is local to the open atlas. On the actual ground T
 // remains the take-off key and closing the chapter restores the landing.
 $('ea-eras').onclick=()=>{
    if(loading||active||!enabled||blocked()||!openEras)return
    close();clear();openEras()
 }
 $('ea-close').onclick=$('ea-cancel').onclick=close
 dialog.oncancel=e=>{e.preventDefault();close()}
 dialog.onkeydown=e=>{
    if(e.code==='KeyT'&&!e.repeat&&!e.ctrlKey&&!e.metaKey&&!e.altKey&&e.target.tagName!=='SELECT'&&!$('ea-eras').hidden){
       e.preventDefault();e.stopPropagation();$('ea-eras').click();return
    }
    if(e.code==='KeyV'&&!e.repeat){e.preventDefault();e.stopPropagation();close()}
 }
 bindUI(dialog);bindUI(hud);bindUI($('earth-open'))
 onLanguageChange(()=>{
    if(dialog.open){if($('ea-map').hidden)progress(stage);else rows(true)}
    refresh()
 })
 return {key,reset(){close();drop();enabled=false;$('earth-open').hidden=true},
   available(value){enabled=value;$('earth-open').hidden=!value},
   get enabled(){return enabled},get active(){return !!active},get open(){return dialog.open},
   releaseTouch:stick.reset,look:(x,y)=>active.eye.look(x,y),wheel:d=>active.eye.wheel(d),tick:dt=>active.eye.tick(dt)}
}
