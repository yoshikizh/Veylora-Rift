import * as T from 'three'
import {tr,bindUI,onLanguageChange,handheld} from './i18n.js'
import {moonName,gravityLabel} from './moon-directory.js'
import {solSurfaces} from './survey.js'
import {walkStick} from './touch.js'
import {radius,stationXZ,sampleHeight} from './survey.js'
import {planet,texture} from './sector.js'
import {icon} from './icons.js'
const $=id=>document.getElementById(id)
const text=(id,v)=>{if($(id).textContent!==v)$(id).textContent=v}
const code=w=>w.satellite?'M'+String(w.index+1).padStart(3,'0'):String(w.slot+1).padStart(2,'0')
const gravity=w=>w.satellite?gravityLabel(w):w.gravity.toFixed(2)+' G'
const cards=sites=>sites.map(w=>`<button class="dest" data-land="${w.slot}" style="--local:${w.accent}">
 <span class="index">0${w.slot+1}</span><span class="log"></span>
 <canvas aria-hidden="true" width="480" height="304"></canvas>
 <strong data-t="${w.name}"></strong><span class="station-name" data-t="${w.site}"></span>
 <span class="condition"><span data-t="${w.atmos}"></span><b>${gravity(w)}</b></span>
 <span class="transfer"><b data-t="goLand"></b><span>↗</span></span>
</button>`).join('')
// Render the navigation portraits from the same planets that are visible in orbit.
function portraits(renderer,sites){
 const width=480,height=304,rt=new T.WebGLRenderTarget(width,height)
 rt.texture.colorSpace=T.SRGBColorSpace
 const old=renderer.getRenderTarget(),c=renderer.getClearColor(new T.Color()),a=renderer.getClearAlpha()
 const lens=new T.PerspectiveCamera(46,width/height,.04,25000)
 const px=new Uint8Array(width*height*4),view=new T.Scene(),noise=texture()
 renderer.setClearColor(0,0)
 for(const [i,canvas] of [...document.querySelectorAll('.dest canvas')].entries()){
   const w=sites[i],body=planet(w,noise,true);view.add(body);body.position.setScalar(0)
   lens.position.set(...(w.solarIndex!=null?[.1,.09,1]:[[.1,.09,1],[.15,.17,1],[.85,.23,1],[.27,.07,1],[-.25,.18,1],[.15,.21,1]][i])).setLength(w.r*(i===1?3.64:3.03))
   lens.lookAt(0,0,0);renderer.setRenderTarget(rt);renderer.render(view,lens);renderer.setRenderTarget(old)
   renderer.readRenderTargetPixels(rt,0,0,width,height,px)
   const ctx=canvas.getContext('2d'),img=ctx.createImageData(width,height)
   for(let j=0;j<height;j++)img.data.set(px.subarray(j*width*4,(j+1)*width*4),(height-1-j)*width*4)
   ctx.putImageData(img,0,0)
   body.traverse(o=>{if(o.isMesh){o.geometry.dispose();o.material.dispose()}})
   view.remove(body)
 }
 renderer.setRenderTarget(old);renderer.setClearColor(c,a);rt.dispose();noise.dispose()
}
export function landingUI(renderer,choose,close,action,jump,play,stop){
 const panel=$('flight')
 $('f-bottom').insertAdjacentHTML('afterbegin','<button class="glass" id="f-land" data-tip="chooseKey" data-shortcut="L">'+icon('planet')+'<span class="destination" data-t="land"></span> <kbd>L</kbd></button>')
 panel.insertAdjacentHTML('beforeend',`
 <div id="atlas" hidden>
   <div class="routes">
     <div class="route-h"><div><div class="nav-id">KITE-07 &nbsp; / &nbsp; <span data-t="survey"></span></div><h2 data-t="choose"></h2></div>
     <div class="sheet-tools"><div class="languages"></div><button class="glass" id="atlas-back"><span data-t="backFlight"></span> ×</button></div></div>
     <div class="dest-list"></div>
     <div class="route-foot"><button id="exp-play" class="continue">${icon('play')}<span data-t="tour"></span></button><button id="land-moons" class="glass" hidden></button><span id="route-note" data-t="tourNote"></span><span id="logged"></span></div>
   </div>
 </div>
 <div id="surface" hidden>
    <button id="exp-stop" class="glass" hidden></button>
    <button id="day-speed" class="glass" aria-pressed="false" data-tip="lightingTip" data-shortcut="H" hidden>
      <svg width="16" height="16" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.8" stroke-linecap="round" aria-hidden="true">
        <circle cx="12" cy="12" r="4.4"/><path d="M12 2v2M12 20v2M2 12h2M20 12h2M5 5l1.4 1.4m11.2 11.2L19 19M5 19l1.4-1.4M17.6 6.4 19 5"/>
      </svg><span>${tr('lighting')}</span><kbd>H</kbd>
    </button>
    <div id="site-label"><small id="site-name"></small><strong id="land-name"></strong><span id="grav"></span></div>
    <div id="cue-box" hidden><div id="poi"><i></i><span></span></div></div>
    <div id="transition">
      <div><small id="leg"></small><strong id="stage"></strong></div>
      <div class="seq-line"><i id="pass-progress"></i></div>
      <div id="radar"><small data-t="altitude"></small><b id="alt"></b></div>
      <button class="glass" id="pass-skip"><span data-t="skip"></span><span class="key-hint">↵</span></button>
    </div>
    <div id="on-foot" hidden>
      <div id="survey"><small id="survey-label"></small><strong id="survey-target"></strong></div>
      <div id="walk-help"></div>
      <div id="foot-actions"><button class="glass" id="jump"><span data-t="jump"></span><kbd data-t="space"></kbd></button><button class="continue" id="board"></button></div>
      <div id="walk-stick" role="group" data-label="Walk">
        <i aria-hidden="true"></i><b aria-hidden="true"></b>
      </div>
    </div>
    <div id="parked" hidden>
       <small><span data-t="touchdown"></span> &nbsp; / &nbsp; KITE-07</small>
       <div><button class="continue" id="eva"><span data-t="exitShip"></span><kbd>E</kbd></button><button class="glass" id="lift"><span data-t="liftOff"></span><kbd>T</kbd></button></div>
    </div>
 </div>`)
 function bindCards(sites){
    for(const btn of document.querySelectorAll('[data-land]'))btn.onclick=()=>choose(sites[+btn.dataset.land])
 }
 for(const id of ['board','eva','lift','pass-skip','day-speed'])$(id).onclick=()=>{action(id);$(id).blur()}
 $('atlas-back').onclick=close
 $('exp-play').onclick=play
 $('exp-stop').onclick=stop
 let tourIndex=-1,currentSite,logs,fastSun=false,total=0
 function auto(i,count=total){
    total=count
    tourIndex=i
    $('exp-stop').hidden=i<0
    if(i>=0)$('exp-stop').innerHTML=icon('stop')+tr('tourStop',i+1,total)
 }
 $('jump').onpointerdown=e=>{e.preventDefault();jump()}
 $('jump').onclick=e=>{if(!e.detail)jump();$('jump').blur()}
 const stick=walkStick($('walk-stick'),stop)
 let shown=null
 function map(open,visits,records,sites){
   $('atlas').hidden=!open
   panel.classList.toggle('choosing',open)
   if(!open)return
   if(shown!==sites){
     shown=sites
     $('atlas').querySelector('.dest-list').innerHTML=cards(sites)
     bindCards(sites);bindUI($('atlas'));portraits(renderer,sites)
   }
   const plots=[...document.querySelectorAll('.dest .log')]
   logs=[visits,records,sites]
   plots.forEach((item,i)=>{item.textContent=records.has(i)?tr('surveyed'):visits.has(i)?tr('landed'):''})
   const sol=sites[0].solarIndex!=null
   $('land-moons').hidden=!sol;$('route-note').hidden=sol
   text('land-moons',tr('moonsTotal',solSurfaces.length-4)+' ↗')
   text('logged',tr(sol?'moonLog':'logged',visits.size,records.size,sol?solSurfaces.length:sites.length))
 }
 function solar(active){
    const b=$('day-speed')
    b.setAttribute('aria-pressed',String(active))
    fastSun=active
    b.querySelector('span').textContent=tr(active?'lightingFast':'lighting')
 }
 function siteLabels(w){
    text('site-name',w.satellite?tr(w.parent.name)+' / '+tr(w.site)+' · '+tr(w.chart.source):tr('site',code(w),tr(w.site)))
    text('land-name',w.satellite?moonName(w):tr(w.name));text('grav',gravity(w))
 }
 onLanguageChange(()=>{
    if(!$('atlas').hidden&&logs)map(true,...logs)
    if(currentSite)siteLabels(currentSite)
    auto(tourIndex);solar(fastSun)
    delete $('board').dataset.near
 })
 function mode(m,w){
    currentSite=m?w:null
    panel.classList.toggle('exploring',!!m);$('surface').hidden=!m
    $('f-toast').hidden=true
    panel.classList.toggle('walking',m==='walk')
    stick.reset()
    if(!m)return
    $('surface').style.setProperty('--site',w.accent)
    siteLabels(w)
    $('on-foot').hidden=m!=='walk';$('parked').hidden=m!=='park'
    $('transition').hidden=m==='walk'||m==='park'
    $('day-speed').hidden=m!=='walk'&&m!=='park'
    $('cue-box').hidden=m!=='walk'
 }
 function pass(leg,stage,u,h){
    text('leg',leg);text('stage',tr(stage))
    $('pass-progress').style.width=(u*100)+'%'
    $('radar').hidden=h===null
    if(h!==null)text('alt',h>1000?(h/1000).toFixed(2)+' km':Math.max(0,h).toFixed(h<10?1:0)+' m')
 }
 const point=new T.Vector3()
 function walk(w,actor,done,cam,lookingUp){
    const d=done?actor.distance:actor.toBeacon
    const near=actor.nearby
    const rover=w.solarIndex===3
    text('survey-label',done?tr('recorded',tr(w.sample)):tr(rover?'approachRover':'surveyPrompt'))
    text('survey-target',tr(done?'kite':rover?'surveyRover':'surveyTarget')+'   '+Math.round(d)+' m')
    text('walk-help',actor.distance>=radius-.14?tr('surveyLimit'):actor.air>.12?tr('airborne',actor.air.toFixed(1),(9.81*w.gravity).toPrecision(3))+(actor.downforce>9.81*w.gravity?' · '+tr('moonLift'):''):tr('walkHelp'))
    const btn=$('board')
    if(btn.disabled===actor.ground)btn.disabled=$('jump').disabled=!actor.ground
    if(btn.dataset.near!==String(near)){
       btn.innerHTML=tr(near?'board':'backShip')+' <kbd>'+(near?'E':'R')+'</kbd>'
       btn.dataset.near=String(near)
    }
    $('cue-box').hidden=d<5||lookingUp
    if(d<5||lookingUp)return
    cam.updateMatrixWorld()
    if(done)point.set(0,5.2,0)
    else{
       const [x,z]=w.beacon||stationXZ
       point.set(x,sampleHeight(w,x,z)+(w.satellite||w.solarIndex===2?1.65:w.azure?2.36:w.solarIndex===3?2.61:4.87),z)
    }
    point.applyMatrix4(cam.matrixWorldInverse)
    const behind=point.z>=0
    const scale=innerHeight/(2*Math.tan(cam.fov*Math.PI/360)*Math.max(.01,Math.abs(point.z)))
    let x=point.x*scale,y=-point.y*scale
    if(behind){x=(Math.sign(x)||1)*innerWidth;y=0}
    const mx=handheld.matches?Math.max(55,innerWidth*.5-75):.43*innerWidth
    const my=handheld.matches?Math.max(43,Math.min(.28*innerHeight,innerHeight*.5-163)):.28*innerHeight
    const fac=Math.max(1,Math.abs(x)/mx,Math.abs(y)/my)
    $('poi').style.transform='translate('+Math.round(innerWidth*.5+x/fac)+'px,'+Math.round(innerHeight*.5+y/fac)+'px)'
    $('poi').classList.toggle('outside',fac>1)
    $('poi').firstElementChild.style.transform='rotate('+(fac>1?Math.atan2(y,x):Math.PI/4)+'rad)'
    $('poi').lastElementChild.textContent=tr(done?'kite':rover?'surveyRover':'beacon')+' '+Math.round(d)+' m'
 }
 return {map,mode,pass,walk,auto,solar,stick}
}
