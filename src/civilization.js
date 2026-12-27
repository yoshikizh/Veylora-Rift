import {PerspectiveCamera,MathUtils} from 'three'
import {bindUI,tr,onLanguageChange} from './i18n.js'
import {recipeLoader} from './earth-travel.js'
import {chapters,chapterIndex} from './chapters.js'
import {civilKit} from './civil-kit.js'
import {roam} from './roaming.js'
import {chronicle} from './chronicle.js'
import {sitePaint} from './earth-paint.js'
import {readFrame,transmit,photograph,saveImage} from './downlink.js'

const {clamp}=MathUtils
const $=id=>document.getElementById('cv-'+id)
function controller(dialog){
 const held=new Set(),touches=new Map(),knob=$('stick'),thumb=knob.firstElementChild
 let stick=null,x=0,y=0
 function release(){
    stick=null;x=y=0;thumb.style.transform=''
 }
 function flush(){
    held.clear();touches.clear();release()
 }
 const look={yaw:0,pitch:0,zoom:1,
    home(){look.yaw=look.pitch=0;look.zoom=1},
    key:code=>held.has(code),
    get x(){return clamp(x+held.has('KeyD')-held.has('KeyA'),-1,1)},
    get y(){return clamp(y+held.has('KeyW')-held.has('KeyS'),-1,1)}
 }
 function adjust(dx,dy){
    look.yaw+=dx;look.pitch=clamp(look.pitch+dy,-1.49,1.49)
 }
 function zoom(amount){look.zoom=clamp(look.zoom*amount,.38,4)}
 function tick(dt){
    adjust((held.has('ArrowRight')-held.has('ArrowLeft'))*dt,
      (held.has('ArrowUp')-held.has('ArrowDown'))*dt)
    zoom(Math.exp((held.has('Equal')-held.has('Minus'))*dt))
 }
 function moveStick(e){
    const r=knob.getBoundingClientRect(),dx=(e.clientX-r.left-r.width/2)*3/r.width,dy=(e.clientY-r.top-r.height/2)*3/r.height
    const l=Math.max(1,Math.hypot(dx,dy))
    x=dx/l;y=-dy/l;thumb.style.transform='translate('+x*31+'%,'+(-y*31)+'%)'
 }
 dialog.addEventListener('pointerdown',e=>{
    if(e.target.closest('button,input,select,.languages,#cv-controls,#cv-stops')||e.button!==0)return
    if(knob.contains(e.target)){
       if(stick!=null)return
       stick=e.pointerId;moveStick(e)
    }else touches.set(e.pointerId,[e.clientX,e.clientY])
    dialog.setPointerCapture(e.pointerId)
    e.preventDefault()
 })
 dialog.addEventListener('pointermove',e=>{
    if(e.pointerId===stick)return moveStick(e)
    const p=touches.get(e.pointerId)
    if(!p)return
    if(touches.size===2){
       const other=[...touches.values()].find(v=>v!==p)
       const length=(a,b)=>Math.max(10,Math.hypot(a-other[0],b-other[1]))
       zoom(length(e.clientX,e.clientY)/length(...p))
    }else{
       const k=2.25/Math.max(340,Math.min(innerWidth,innerHeight))
       adjust((e.clientX-p[0])*k,(p[1]-e.clientY)*k)
    }
    touches.set(e.pointerId,[e.clientX,e.clientY])
 })
 for(const event of ['pointerup','pointercancel','lostpointercapture'])dialog.addEventListener(event,e=>{
    touches.delete(e.pointerId)
    if(stick===e.pointerId)release()
 })
 dialog.addEventListener('wheel',e=>{
    if(!e.target.closest('#cv-controls,#cv-stops,select')){zoom(Math.exp(-e.deltaY*.0012));e.preventDefault()}
 },{passive:false})
 window.addEventListener('blur',flush)
 window.addEventListener('resize',flush)
 dialog.addEventListener('keyup',e=>held.delete(e.code))
 return {look,held,tick,flush}
}

// The flight loop lends its renderer. A chapter has its own camera, clock
// and controls, with no changes to the main course or planetary ephemeris.
export function civilization({renderer,deck,environment,ship,pilot,glass,audio,toggleSound,resume,travel,renderSpace}){
 const dialog=document.createElement('dialog')
 dialog.id='civilization'
 dialog.setAttribute('aria-labelledby','cv-title')
 dialog.innerHTML=`
    <div id="cv-header">
      <div id="cv-heading" tabindex="-1"><small id="cv-n"></small><strong id="cv-title"></strong></div>
      <div id="cv-tools">
        <div class="languages"></div>
        <button id="cv-mute" data-label="cvAudio" data-tip="cvAudio" data-shortcut="M">
          <svg width="20" height="20" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.8"><path d="M3 9h4l5-5v16l-5-5H3z"/><path id="cv-waves" d="M15 8q4 4 0 8m3-11q7 7 0 14"/></svg>
        </button>
        <button id="cv-clear" hidden data-tip="cvClear" data-label="cvClear" data-shortcut="H">
           <svg viewBox="0 0 24 24" width="21" height="21" fill="none" stroke="currentColor" stroke-width="1.7"><path d="M9 4H4v5m11-5h5v5M4 15v5h5m11-5v5h-5M8 12h8"/></svg>
        </button>
        <button id="cv-out" data-label="cvClose" data-tip="cvClose" data-shortcut="Esc">×</button>
      </div>
    </div>
    <nav id="cv-stops" hidden></nav>
    <div id="cv-lens" hidden><i></i></div>
    <div id="cv-film" hidden></div>
    <div id="cv-stick" data-label="cvStick" role="img" hidden><i></i></div>
    <div id="cv-depth" hidden>
       <button data-label="cvUp" data-key="Space">↑</button>
       <button data-label="cvDown" data-key="KeyQ">↓</button>
    </div>
    <div id="cv-footer">
       <output id="cv-readout"></output>
       <div id="cv-caption" role="status"><strong id="cv-topic"></strong><span id="cv-note"></span></div>
       <div id="cv-controls"><label id="cv-track" hidden><span></span><input type="range"></label><div id="cv-row"></div></div>
    </div>
    <div id="cv-veil"></div>`
 document.body.append(dialog)
 const quick=document.createElement('button')
 quick.id='cv-quick';quick.className='glass';quick.hidden=true
 quick.innerHTML='<span></span><kbd>O</kbd>'
 document.getElementById('flight').append(quick)
 const input=controller(dialog)
 // A clean moving shot uses the actual canvas. A tap restores controls on
 // touchscreens, while dragging continues to steer the view.
 let tap=null
 const clean=value=>{
    const wasClean=dialog.classList.contains('clean')
    dialog.classList.toggle('clean',!!value)
    if(dialog.open&&(value||wasClean))(value?dialog:$('heading')).focus()
    tap=null
 }
 $('clear').onclick=()=>clean(true)
 dialog.addEventListener('pointerdown',e=>{
    if(dialog.classList.contains('clean'))tap=e.isPrimary?[e.clientX,e.clientY]:null
 })
 dialog.addEventListener('pointerup',e=>{
    if(tap&&e.isPrimary&&Math.hypot(e.clientX-tap[0],e.clientY-tap[1])<6)clean(false)
    tap=null
 })
 for(const b of $('depth').children){
    const key=b.dataset.key
    b.onpointerdown=e=>{
       e.preventDefault();b.setPointerCapture(e.pointerId);input.held.add(key)
    }
    b.onlostpointercapture=b.onpointercancel=b.onpointerup=()=>input.held.delete(key)
 }
 const camera=new PerspectiveCamera(48,1,.036,24000)
 const row=$('row'),film=$('film'),track=$('track'),slider=track.lastElementChild,stops=$('stops')
 let lastFrame=null
 document.addEventListener('visibilitychange',()=>{lastFrame=null})
 let current=null,kit,show,clock=0,pending,actions=[],context='',session,caption,fade=0
 let gain=.6,shore=0,engine=.14,quiet=false
 const label=v=>!v?'':typeof v==='function'?v():tr(v)
 const mute=()=>{
    $('mute').setAttribute('aria-pressed',String(audio.enabled))
    $('waves').setAttribute('opacity',audio.enabled?'1':'.16')
 }
 const toggle=()=>{toggleSound();mute()}
 $('mute').onclick=toggle
 function recolor(){
    if(context)quick.firstElementChild.textContent=tr(context)
    if(!current)return
    const index=chapterIndex(current.id)
    $('n').textContent=tr('cvTitle')+'  /  '+String(1+index).padStart(2,'0')
    $('title').textContent=tr(chapters[index][1])
    $('topic').textContent=label(caption.title)
    $('note').textContent=label(caption.hint)
    if(caption.range)track.firstElementChild.textContent=label(caption.range[0])
    for(const [i,button] of [...stops.children].entries()){
       const text=label(caption.stations[i][0])
       button.lastElementChild.textContent=text
       if(caption.sequence||caption.eras)button.title=text
    }
    for(const [i,button] of [...row.children].entries()){
       button.firstElementChild.textContent=label(actions[i][0])
    }
    for(const [i,figure] of [...film.children].entries()){
       const description=label(caption.photos[i][1])
       figure.firstChild.alt=description;figure.lastChild.textContent=description
    }
 }
 onLanguageChange(recolor)
 function act(index){
    const cb=actions[index]?.[1]
    if(cb&&!pending){audio.cue('click');cb()}
 }
 function panel(title,hint,commands=[],options={}){
    actions=commands.filter(Boolean)
    caption={title,hint,...options}
    row.replaceChildren()
    for(const [i,[,,key]] of actions.entries()){
       const btn=document.createElement('button')
       btn.append(document.createElement('span'))
       if(key){
          const tag=document.createElement('kbd');tag.textContent=key.replace(/^Key|^Digit/,'')
          btn.append(tag)
       }
       btn.onclick=()=>{$('heading').focus();act(i)}
       row.append(btn)
    }
    const {photos=[],stick,range,lens,stations=[],station,visit}=options
    $('depth').hidden=!options.swim
    stops.hidden=!stations.length
    stops.replaceChildren()
    const rail=!!(options.sequence||options.eras)
    if(!rail)clean(false)
    $('clear').hidden=!rail
    dialog.classList.toggle('chapters-rail',rail)
    dialog.classList.toggle('sequence',!!options.sequence)
    dialog.classList.toggle('roaming',!!stations.length&&!options.sequence)
    for(let i=0;i<stations.length;i++){
       const btn=document.createElement('button'),key=document.createElement('kbd')
       key.textContent=i+1
       btn.append(key,document.createElement('span'))
       if(i===station)btn.setAttribute('aria-current','location')
       btn.onclick=()=>{if(!pending){$('heading').focus();visit(i)}}
       stops.append(btn)
    }
    $('lens').hidden=!lens;$('stick').hidden=!stick
    $('readout').textContent=''
    film.replaceChildren();film.hidden=!photos.length
    dialog.classList.toggle('in-film',!!photos.length)
    for(const [data] of photos){
       const img=document.createElement('img'),figure=document.createElement('figure')
       img.src=data;figure.append(img,document.createElement('figcaption'));film.append(figure)
    }
    track.hidden=!range
    if(range){
       const [,min,max,step,value,change]=range
       Object.assign(slider,{min,max,step,value});slider.oninput=()=>change(+slider.value)
    }else slider.oninput=null
    // Walking through a doorway can change the action without releasing W or the stick.
    if(!options.continuous)input.flush()
    recolor()
    if(rail){
       const active=stops.children[station]
       if(active)stops.scrollLeft=active.offsetLeft-(stops.clientWidth-active.clientWidth)/2
    }
 }
 function stop(){
    clean(false)
    current=null;session=null;show=null;pending=null;caption=null;actions=[]
    input.flush();film.replaceChildren();stops.replaceChildren();row.replaceChildren();slider.oninput=null
    kit?.dispose();kit=null
    audio.level(false)
 }
 function close(){
    if(!current)return
    stop();dialog.close();document.body.classList.remove('cv-live')
    document.activeElement?.blur();resume()
 }
 function go(id){close();travel(id)}
 function fail(err){
    console.error(err);show=null;pending=null;fade=0
    $('veil').style.opacity=0
    panel('cvError','',[['cvRetry',()=>start(current.id,current.entry)],['cvClose',close]])
 }
 function pushPhoto(fn){pending=fn}
 function ambience(power=.6,water=0,thrust=.14,low=false){gain=power;shore=water;engine=thrust;quiet=low}
 async function start(id,entry=''){
    const next=chapters[1+chapterIndex(id)]
    stop()
    session=Symbol(id);const token=session
    current={id,entry}
    if(!dialog.open)dialog.showModal()
    document.body.classList.add('cv-live')
    camera.near=.036;camera.far=24000
    lastFrame=null;clock=0;fade=1;ambience();input.look.home()
    $('veil').style.background='';$('veil').style.opacity=.8
    panel('cvWait','')
    bindUI(dialog);mute();$('heading').focus()
    try{
       const chapter=code=>recipeLoader({id:'civ'+code})
       const [file]=await Promise.all([chapter(id),deck?.()])
       if(token!==session)return
       // Share model builders, not meshes. Fetch dependencies only for
       // chapters that use them, including a direct link to the finale.
       const library={}
       for(const key of file.requires||[]){
          if(chapterIndex(key)<0)throw Error('Unknown chapter '+key)
          library[key]=await chapter(key)
          if(token!==session)return
       }
       kit=civilKit({renderer,environment,ship,pilot,glass,camera})
       // The atlas owns its maps until this visit ends, even if the player
       // exits while the hosted images are still being decoded.
       let atlas
       if(file.finishes?.length){
          atlas=sitePaint()
          kit.release(atlas.dispose)
          await atlas.load(new Set(file.finishes))
          if(token!==session)return
       }
       show=file.build({...kit,library,entry,roam,chronicle,atlas,look:input.look,readFrame,transmit,saveImage,panel,tr,
          cue:name=>audio.cue(name),flash:(v=.72,tint='')=>{fade=v;$('veil').style.background=tint},ambience,close,start,go,pushPhoto,
          next:next?['cvContinue',()=>start(next[0])]:null,
          replay:['cvAgain',()=>start(id)],exit:['cvClose',close],
          meter(text){const out=$('readout');if(out.textContent!==text)out.textContent=text},
          slider(value){slider.value=value}})
    }catch(err){if(session===token)fail(err)}
 }
 function tick(dt){
    if(!show)return
    if(document.hidden){audio.level(false);return}
    // Flight integration caps its step. A film, unlike a walker, must
    // track elapsed presentation time even on a slow GPU. Ignore background
    // gaps and long compilation stalls on first entry into a new scene.
    const now=performance.now()
    const wall=lastFrame==null?0:(now-lastFrame)*.001
    lastFrame=now
    const paced=caption?.sequence||caption?.eras
    const elapsed=paced&&wall>0&&wall<=2.25?wall:dt
    input.tick(dt);clock+=dt;camera.aspect=innerWidth/innerHeight
    fade=Math.max(0,fade-elapsed*1.85);$('veil').style.opacity=fade
    try{
       const scene=show.tick(dt,clock,elapsed)
       if(!current||!show)return
       audio.level(true,engine,0,false,quiet,0,gain,shore)
       const space=show.space
       if(space)renderSpace(space,kit.scene,camera,dt)
       else renderer.render(scene||kit.scene,camera)
       if(pending){
          const callback=pending;pending=null
          // Read immediately after rendering and before presentation. The
          // canvas contains no overlays and need not preserve its backbuffer.
          let data
          try{data=photograph(renderer.domElement)}catch{}
          callback(data)
       }
    }catch(err){fail(err)}
 }
 dialog.addEventListener('focusout',()=>queueMicrotask(()=>{
    if(dialog.open&&!dialog.contains(document.activeElement))$('heading').focus()
 }))
 dialog.onkeydown=e=>{
    e.stopPropagation()
    if(e.metaKey||e.ctrlKey||e.altKey||e.target.tagName==='SELECT')return
    const locked=dialog.classList.contains('clean')
    if(!e.repeat&&(e.code==='KeyH'&&!$('clear').hidden||locked&&e.code==='Escape')){
       e.preventDefault();clean(!locked);return
    }
    if(e.code==='Escape'){e.preventDefault();close();return}
    if(e.target===slider&&e.code.startsWith('Arrow'))return
    if(e.code==='Tab'||e.target.tagName==='BUTTON'&&['Space','Enter'].includes(e.code))return
    e.preventDefault()
    input.held.add(e.code)
    if(e.repeat)return
    if(e.code==='KeyM')toggle()
    else if(e.code==='Enter')act(0)
    else if(caption.visit&&/^Digit[1-9]$/.test(e.code)&&stops.children[Number(e.code[5])-1]){
       if(!pending)caption.visit(Number(e.code[5])-1)
    }
    else{
       const idx=actions.findIndex(a=>a[2]===e.code)
       if(idx!==-1)act(idx)
       else show?.key?.(e.code)
    }
 }
 dialog.oncancel=e=>{e.preventDefault();close()}
 $('out').onclick=close
 const locations={cvMoon:'moonbase',cvDyson:'dyson'}
 quick.onclick=()=>{if(context)start(locations[context]||'homecoming',context==='cvScreen'?'screen':'dock')}
 function nearby(key){
    if(context===key)return
    context=key;quick.hidden=!key;recolor()
 }
 return {start,tick,close,nearby,get active(){return !!current},
   shortcut(){if(quick.hidden)return false;quick.click();return true}}
}
