import {tr,onLanguageChange,handheld} from './i18n.js'
const $=id=>document.getElementById(id)
const svg=path=>'<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-linejoin="round" stroke-linecap="round" stroke-width="1.8">'+path+'</svg>'
const soundOn=svg('<path d="M3 9h4l5-5v16l-5-5H3zM16 8a6 6 0 010 8m3-11a10 10 0 010 14"/>')
const soundOff=svg('<path d="M3 9h4l5-5v16l-5-5H3zm13 0 6 6m0-6-6 6"/>')
export function instruments(){
 const panel=document.createElement('section')
 panel.id='flight';panel.hidden=true
 panel.innerHTML=`
 <div id="damage"></div>
 <div class="fly-top">
   <div id="f-status">
    <div id="f-mode">KITE-07 / <span data-t="flight"></span></div>
    <strong id="f-target"></strong><span id="f-distance"></span>
    <div id="f-steps">${'<i></i>'.repeat(6)}</div>
    <button id="wonder-take" class="glass" data-t="takeOver" hidden></button>
    <button id="f-arrive" class="glass" data-t="skipApproach" hidden></button>
   </div>
   <div id="compass"><div id="bearing"></div><b id="degree"></b></div>
   <div class="f-buttons glass">
     <div class="languages"></div>
     <button id="f-camera" data-tip="camera" data-shortcut="C"><span id="cam-label"></span> <kbd>C</kbd></button>
     <button id="f-sound" data-tip="audio" data-shortcut="M" data-label="audio"></button>
     <button id="f-pause" data-tip="pause" data-shortcut="Esc" data-label="pause">${svg('<path d="M8 5v14M16 5v14" stroke-width="3.5"/>')}</button>
   </div>
 </div>
 <div id="fly-readings">
   <div id="f-ring"><span></span></div>
   <div id="f-guide"></div>
   <div id="f-stick"><i></i></div>
   <div id="f-speed"><div class="f-unit"><span data-t="speed"></span> / <span id="f-unit-speed">M·S⁻¹</span></div>
     <div id="f-velocity">000</div><div class="f-meter"><i id="f-engine"></i></div>
     <div class="f-label"><span id="f-power"></span><b id="f-pct"></b></div>
   </div>
   <div id="f-levels">
     <div class="f-label"><span data-t="shield"></span><b id="f-shield-num"></b></div>
     <div class="f-meter"><i id="f-shield"></i></div>
     <div class="f-label"><span data-t="energy"></span><b id="f-energy-num"></b></div>
     <div class="f-meter"><i id="f-energy"></i></div>
   </div>
   <div id="f-bottom"><button id="f-assist" class="glass" data-tip="assist" data-shortcut="G"><span></span></button>
   <button id="f-dive" class="glass" hidden><span data-t="stormEnter"></span><kbd>K</kbd></button>
   <button id="f-weather" class="glass" hidden><span></span><kbd>Y</kbd></button>
   <button id="f-climb" class="glass" hidden><span data-t="stormRise"></span><kbd>R</kbd></button>
   <button id="f-hint" class="glass" data-t="controls"></button></div>
   <div class="touch-keys glass">
    <button data-hold="KeyW"><span data-t="accelerate"></span><kbd>W</kbd></button>
    <button data-hold="KeyS"><span data-t="slow"></span><kbd>S</kbd></button>
    <button data-hold="ShiftLeft" data-tip="holdBoost"><span data-t="boost"></span><kbd>Shift</kbd></button>
    <button data-hold="KeyX"><span data-t="brake"></span><kbd>X</kbd></button>
    <button class="roll" data-hold="KeyQ" data-tip="rollLeft" data-shortcut="Q" data-label="rollLeft"><span data-t="rollLeft"></span><kbd>Q</kbd></button>
    <button class="roll" data-hold="KeyE" data-tip="rollRight" data-shortcut="E" data-label="rollRight"><span data-t="rollRight"></span><kbd>E</kbd></button>
   </div>
 </div>
 <div id="wonder-end" class="glass" hidden>
   <button id="wonder-replay" data-t="wonderReplay"></button>
   <button id="wonder-more" data-t="wonderNext"></button>
   <button id="wonder-share" data-t="wonderShare"></button>
   <button id="wonder-dismiss" data-label="wonderClose">×</button>
 </div>
 <div id="f-toast" role="status"></div>
 <div id="f-boarding">
   <div><div class="f-unit" id="f-seq"></div><strong id="f-phase"></strong></div>
   <div class="seq-line"><i id="f-progress"></i></div>
   <button id="f-queue" class="glass" data-tip="queueTip" data-shortcut="G"></button>
   <button id="f-skip" class="glass"><span data-t="skipBoard"></span><span class="key-hint">↵</span></button>
 </div>
 <div id="f-menu" hidden><div class="f-card">
   <div class="pause-head"><div class="f-unit" id="p-mode">KITE-07 / <span data-t="controlPanel"></span></div><div class="languages"></div></div>
   <h2 id="p-title"></h2>
   <p id="p-desc"></p>
   <div id="manual"></div>
   <div class="f-choices">
    <button class="continue" id="f-resume"></button>
    <button class="glass" id="f-earth" data-t="earthAtlas" hidden></button>
    <button class="glass" id="f-wonders" data-t="wonders"></button>
    <button class="glass" id="f-retry"></button>
    <button class="glass" id="f-exit" data-t="exit"></button>
   </div>
 </div></div>`
 document.body.append(panel)
 const surfaceKeys=[['WASD','Walk'],['Shift','run'],['drag','look'],['wheel','distance'],['space','jump'],['E','evaKey'],['R','returnKey'],['T','liftKey'],['H','lightingKey'],['Y','eventsMenu'],['Enter','skipKey'],['Esc / P','pauseKey']]
 const rows=[['J','jumpKey'],['U','sunKey'],['I','ringFly'],['K','stormEnter'],['V','map'],['L','chooseKey'],['1 – 8','numberKey'],['W / S','throttleKey'],['drag','steerKey'],['A / D','yawKey'],['↑ / ↓','pitchKey'],['Q / E','rollKey'],['spaceZ','liftAxis'],['Shift','holdBoost'],['X','brakeKey'],['C','camera'],['altDrag','freeLook'],['G','assist'],['F','full'],['M','soundKey'],['Esc / P','pauseKey']]
 function manual(list){
   const keys={space:tr('space'),drag:tr('drag'),wheel:tr('wheel'),spaceZ:tr('space')+' / Z',altDrag:'Alt + '+tr('drag')}
   $('manual').innerHTML=list.map(([key,txt])=>'<div><kbd>'+(keys[key]||key)+'</kbd>'+tr(txt)+'</div>').join('')
 }
 $('bearing').innerHTML=Array.from({length:13},()=>'<i></i>').join('')
 const tape=[...$('bearing').children],steps=[...$('f-steps').children]
 const assistLabel=$('f-assist').querySelector('span'),stick=$('f-stick')
 const shortcut=()=>handheld.matches?'':'  G'
 let toastTime=0,renderToast,menuArgs,queueActive=false
 function toast(key,t=2,...values){
   renderToast=()=>$('f-toast').textContent=key?tr(key,...values.map(v=>typeof v==='function'?v():v)):''
   renderToast();toastTime=t;$('f-toast').hidden=!key
 }
 onLanguageChange(()=>{
   if(toastTime>0)renderToast()
   if(menuArgs)pause(...menuArgs)
   queued(queueActive)
 })
 function elapse(dt){
    if(toastTime>0)toastTime-=dt
    $('f-toast').hidden=toastTime<=0
 }
 function read(sim,dt,aim,first,steering,boost,auto){
    panel.classList.toggle('cockpit',first)
    $('f-assist').hidden=!!sim.finish
    $('f-assist').classList.toggle('active',auto)
    $('f-assist').setAttribute('aria-pressed',String(auto))
    const assistText=tr(auto?'manual':'assist')+shortcut()
    if(assistLabel.textContent!==assistText)assistLabel.textContent=assistText
    elapse(dt)
    const heading=(Math.atan2(sim.forward.x,-sim.forward.z)*180/Math.PI+360)%360
    $('degree').textContent=String(Math.round(heading)%360).padStart(3,'0')+'°'
    const mid=Math.floor(heading/10)
    tape.forEach((tick,j)=>{const val=((mid+j-6+36)%36)*10;tick.textContent=val%20===0?String(val).padStart(3,'0'):''})
    $('bearing').style.transform='translateX('+((mid-heading/10)*32)+'px)'
    $('damage').style.opacity=sim.kick
    $('f-mode').textContent=tr(auto?'assistMode':first?'cockpitMode':'chaseMode')+'  /  KITE-07'
    const complete=sim.checkpoint===6
    $('f-target').textContent=tr(sim.system?'returnRift':complete?'free':sim.checkpoint===5?'dawn':'gate','0'+(sim.checkpoint+1))
    $('f-distance').textContent=complete?sim.finish.toFixed(1)+' s':aim.distance
    steps.forEach((step,i)=>step.className=i<sim.checkpoint?'past':i===sim.checkpoint?'active':'')
    const speed=Math.round(sim.vel.length()*sim.transfer)
    $('f-unit-speed').textContent=speed>=10000?'KM·S⁻¹':'M·S⁻¹'
    $('f-velocity').textContent=speed>=10000?String(Math.round(speed/1000)):String(speed).padStart(3,'0')
    $('f-engine').style.width=(sim.boost>.1?100:Math.abs(100*sim.throttle))+'%'
    $('f-power').textContent=tr(sim.boost>.15?'boosting':sim.throttle<0?'reverse':'mainThrust')
    $('f-pct').textContent=sim.boost>.15?tr('boostFlag'):Math.round(sim.throttle*100)+'%'
    for(const name of ['shield','energy']){
       $('f-'+name).style.width=sim[name]+'%'
       $('f-'+name+'-num').textContent=Math.round(sim[name])+'%'
    }
    $('f-guide').hidden=(!sim.system&&complete)||aim.hide
    $('f-guide').classList.toggle('edge',!!aim.edge)
    $('f-guide').style.transform='translate('+aim.x+'px,'+aim.y+'px) rotate('+aim.angle+'rad)'
    $('f-ring').style.transform='translate('+aim.rx+'px,'+aim.ry+'px)'
    stick.hidden=!steering
    if(steering){
       const {x,y,x0,y0,radius}=steering
       stick.classList.toggle('thumb',!!radius)
       stick.style.transform='translate('+x+'px,'+y+'px)'
       if(radius){
          stick.style.setProperty('--radius',radius+'px')
          stick.firstElementChild.style.transform='translate('+(x0-x)+'px,'+(y0-y)+'px)'
       }
    }
    $('f-camera').classList.toggle('active',first)
    $('f-camera').setAttribute('aria-pressed',String(first))
    const view=tr(first?'chase':'cockpit')
    if($('cam-label').textContent!==view)$('cam-label').textContent=view
    const name=view+(handheld.matches?'':' C')
    if($('f-camera').getAttribute('aria-label')!==name)$('f-camera').setAttribute('aria-label',name)
    document.querySelector('#fly-readings [data-hold="ShiftLeft"]').classList.toggle('hot',boost)
    $('f-energy').classList.toggle('hot',boost)
 }
 function queued(enabled){
   const button=$('f-queue')
   button.classList.toggle('active',enabled)
   button.setAttribute('aria-pressed',String(enabled))
   queueActive=enabled;button.textContent=tr(enabled?'queued':'assist')+shortcut()
 }
 function sequence(t){
   $('f-mode').textContent='PIP-07  /  '+tr('preflight')
   $('f-target').textContent=tr('boarding')
   $('f-distance').textContent=''
   $('f-steps').style.visibility='hidden'
   const index=[1.48,3.4,6.2,7.86,10].findIndex(v=>t<v)
   $('f-phase').textContent=tr(['openHatch','liftReady','takeSeat','lockHatch','enginesReady'][index])
   $('f-seq').textContent=tr('launch')+'   /   0'+(index+1)
   $('f-progress').style.width=t*10+'%'
 }
 function show(state){
   document.body.classList.toggle('flying',!!state)
   panel.hidden=!state;panel.classList.toggle('boarding',state==='boarding')
   $('f-steps').style.visibility=''
   $('damage').style.opacity=0
   $('f-toast').hidden=true;toastTime=0
   panel.classList.remove('cockpit')
 }
 function pause(p,wrecked,boarding,surface=false,remote=false,trip=null,diving=false){
   $('f-menu').hidden=!p
   menuArgs=p?[p,wrecked,boarding,surface,remote,trip,diving]:null
   if(!p)return
   const atlas=surface==='atlas',earth=surface==='earth'||atlas
   $('f-earth').hidden=!earth
   const transit=[['J','cancelApproach'],['Enter','skipJump'],['P','resume']]
   const remoteKeys=[['B','bhKey'],['K','bhDive'],['R','bhEscape'],...rows.filter(([code])=>code!=='G')]
   if(handheld.matches){
      const gestures=[['drag','steerKey'],['accelerate','touchCruise'],['touchSteer','touchSteerHint'],['slow','touchSlow'],['touchPinch','touchRange']]
      manual(trip||surface||boarding||wrecked?[]:gestures.map(([key,label])=>[tr(key),label]))
   }else if(diving)manual([['A / D / ↑ / ↓','steerKey'],['W / S','accelerate'],['C','cockpit'],['Y','eventsMenu'],['R','stormRise'],['Enter','skipApproach']])
   else if(atlas)manual([['V','earthAtlas'],['I','placeInside'],['C','placeSwitch'],['1 – 3 / N','placeNext'],['B','placeCamera'],['WASD','Walk'],['H','lightingKey'],['R','placeHome'],['Esc / P','pauseKey']])
   else manual(earth?[['V','earthAtlas'],...surfaceKeys]:surface?surfaceKeys:trip?transit:remote?remoteKeys:rows)
   $('p-desc').textContent=atlas?tr('placeHelp'):diving?tr('stormHelp'):trip?tr('helpJump',tr(trip.target.name)):tr(surface?'helpSurface':remote?'helpRemote':'helpFlight')
   $('p-title').textContent=tr(wrecked?'wreck':boarding?'boardPaused':surface?'surfacePaused':'paused')
   $('f-resume').hidden=wrecked
   $('f-resume').textContent=tr(boarding?'resumeBoard':surface?'resumeSurface':'resumeFlight')
   $('f-retry').textContent=tr(boarding?'launchNow':'retry')
 }
 return {elapse,read,toast,sequence,pause,show,queued,sound:on=>{$('f-sound').innerHTML=on?soundOn:soundOff;$('f-sound').setAttribute('aria-pressed',String(on))}}
}
