import * as T from 'three'
import {worlds,radius,stationXZ,sampleHeight} from './survey.js'
import {planet,texture} from './sector.js'
import {icon} from './icons.js'
const $=id=>document.getElementById(id)
const text=(id,v)=>{if($(id).textContent!==v)$(id).textContent=v}
const code=w=>'0'+(w.type+1)
const gravity=w=>w.gravity.toFixed(2)+' G'
const cards=worlds.map(w=>`<button class="dest" data-land="${w.type}" style="--local:${w.accent}">
 <span class="index">0${w.type+1}</span><span class="log"></span>
 <canvas aria-hidden="true" width="480" height="304"></canvas>
 <strong>${w.name}</strong><span class="station-name">${w.site}</span>
 <span class="condition">${w.atmos}<b>${gravity(w)}</b></span>
 <span class="transfer">前往着陆 <span>↗</span></span>
</button>`).join('')
// Render the navigation portraits from the same planets that are visible in orbit.
function portraits(renderer){
 const width=480,height=304,rt=new T.WebGLRenderTarget(width,height)
 rt.texture.colorSpace=T.SRGBColorSpace
 const old=renderer.getRenderTarget(),c=renderer.getClearColor(new T.Color()),a=renderer.getClearAlpha()
 const lens=new T.PerspectiveCamera(46,width/height,.04,25000)
 const px=new Uint8Array(width*height*4),view=new T.Scene(),noise=texture()
 renderer.setClearColor(0,0)
 for(const [i,canvas] of [...document.querySelectorAll('.dest canvas')].entries()){
   const w=worlds[i],body=planet(w,noise);view.add(body);body.position.setScalar(0)
   lens.position.set(...[[.1,.09,1],[.15,.17,1],[.85,.23,1],[.27,.07,1]][i]).setLength(w.r*(i===1?3.64:3.03))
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
 $('f-bottom').insertAdjacentHTML('afterbegin','<button class="glass" id="f-land" title="选择着陆星球 (L)">'+icon('planet')+'<span class="destination">星球着陆</span> <kbd>L</kbd></button>')
 panel.insertAdjacentHTML('beforeend',`
 <div id="atlas" hidden>
   <div class="routes">
     <div class="route-h"><div><div class="nav-id">KITE-07 &nbsp; / &nbsp; PLANETARY SURVEY</div><h2>选择着陆星球</h2></div>
     <button class="glass" id="atlas-back">返回飞行 &nbsp; ×</button></div>
     <div class="dest-list">${cards}</div>
     <div class="route-foot"><button id="exp-play" class="continue">${icon('play')}四站连播</button><span id="route-note">选星自动着陆 · 连播可随时接管</span><span id="logged"></span></div>
   </div>
 </div>
 <div id="surface" hidden>
    <button id="exp-stop" class="glass" hidden></button>
    <button id="day-speed" class="glass" aria-pressed="false" title="只改变恒星光照的移动速度 (H)" hidden>
      <svg width="16" height="16" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.8" stroke-linecap="round" aria-hidden="true">
        <circle cx="12" cy="12" r="4.4"/><path d="M12 2v2M12 20v2M2 12h2M20 12h2M5 5l1.4 1.4m11.2 11.2L19 19M5 19l1.4-1.4M17.6 6.4 19 5"/>
      </svg><span>光照延时</span><kbd>H</kbd>
    </button>
    <div id="site-label"><small id="site-name"></small><strong id="land-name"></strong><span id="grav"></span></div>
    <div id="cue-box" hidden><div id="poi"><i></i><span></span></div></div>
    <div id="transition">
      <div><small id="leg"></small><strong id="stage"></strong></div>
      <div class="seq-line"><i id="pass-progress"></i></div>
      <div id="radar"><small>相对高度</small><b id="alt"></b></div>
      <button class="glass" id="pass-skip">跳过动画 ↵</button>
    </div>
    <div id="on-foot" hidden>
      <div id="survey"><small id="survey-label"></small><strong id="survey-target"></strong></div>
      <div id="walk-help"></div>
      <div id="foot-actions"><button class="glass" id="jump">跳跃 <kbd>空格</kbd></button><button class="continue" id="board"></button></div>
      <div id="pad-controls"><button data-hold="KeyA">←</button><button data-hold="KeyW">↑</button><button data-hold="KeyS">↓</button><button data-hold="KeyD">→</button></div>
    </div>
    <div id="parked" hidden>
       <small>接地确认 &nbsp; / &nbsp; KITE-07</small>
       <div><button class="continue" id="eva">下船探索 <kbd>E</kbd></button><button class="glass" id="lift">起飞返航 <kbd>T</kbd></button></div>
    </div>
 </div>`)
 for(const btn of document.querySelectorAll('[data-land]'))btn.onclick=()=>choose(worlds[+btn.dataset.land])
 for(const id of ['board','eva','lift','pass-skip','day-speed'])$(id).onclick=()=>{action(id);$(id).blur()}
 $('atlas-back').onclick=close
 $('exp-play').onclick=play
 $('exp-stop').onclick=stop
 function auto(i){
    $('exp-stop').hidden=i<0
    if(i>=0)$('exp-stop').innerHTML=icon('stop')+'连播 '+(i+1)+' / 4 &nbsp;·&nbsp; 手动接管'
 }
 $('jump').onpointerdown=e=>{e.preventDefault();jump()}
 $('jump').onclick=e=>{if(!e.detail)jump();$('jump').blur()}
 let thumb=false
 const plots=[...document.querySelectorAll('.dest .log')]
 function map(open,visits,records){
   $('atlas').hidden=!open
   panel.classList.toggle('choosing',open)
   if(!open)return
   if(!thumb){portraits(renderer);thumb=true}
   plots.forEach((item,i)=>{item.textContent=records.has(i)?'✓ 已勘测':visits.has(i)?'已着陆':''})
   text('logged','着陆 '+visits.size+' / 4    ·    勘测 '+records.size+' / 4')
 }
 function solar(active){
    const b=$('day-speed')
    b.setAttribute('aria-pressed',String(active))
    b.querySelector('span').textContent=active?'光照 ×18':'光照延时'
 }
 function mode(m,w){
    panel.classList.toggle('exploring',!!m);$('surface').hidden=!m
    $('f-toast').hidden=true
    if(!m)return
    $('surface').style.setProperty('--site',w.accent)
    text('site-name','SITE  '+code(w)+'   /   '+w.site)
    text('land-name',w.name);text('grav',gravity(w))
    $('on-foot').hidden=m!=='walk';$('parked').hidden=m!=='park'
    $('transition').hidden=m==='walk'||m==='park'
    $('day-speed').hidden=m!=='walk'&&m!=='park'
    $('cue-box').hidden=m!=='walk'
    panel.classList.toggle('walking',m==='walk')
 }
 function pass(leg,stage,u,h){
    text('leg',leg);text('stage',stage)
    $('pass-progress').style.width=(u*100)+'%'
    $('radar').hidden=h===null
    if(h!==null)text('alt',h>1000?(h/1000).toFixed(2)+' km':Math.max(0,h).toFixed(h<10?1:0)+' m')
 }
 const point=new T.Vector3()
 function walk(w,actor,done,cam){
    const d=done?actor.distance:actor.toBeacon
    const near=actor.nearby
    text('survey-label',done?'✓   '+w.sample+'已记录':'地表勘测   /   靠近信标')
    text('survey-target',(done?'星鸢号':'勘测信标')+'   '+Math.round(d)+' m')
    text('walk-help',actor.distance>=radius-.14?'已到勘测区边界，请转向':actor.air>.12?'离地  '+actor.air.toFixed(1)+' m      ·      '+(9.81*w.gravity).toFixed(2)+' m/s²':'WASD  移动    ·    Shift  奔跑    ·    拖动  环视')
    const btn=$('board')
    if(btn.dataset.near!==String(near)){
       btn.innerHTML=near?'重新登船 <kbd>E</kbd>':'自动返船 <kbd>R</kbd>'
       btn.dataset.near=String(near)
    }
    $('cue-box').hidden=d<5
    if(d<5)return
    cam.updateMatrixWorld()
    if(done)point.set(0,5.2,0)
    else point.set(stationXZ[0],sampleHeight(w.type,...stationXZ)+4.87,stationXZ[1])
    point.applyMatrix4(cam.matrixWorldInverse)
    const behind=point.z>=0
    const scale=innerHeight/(2*Math.tan(cam.fov*Math.PI/360)*Math.max(.01,Math.abs(point.z)))
    let x=point.x*scale,y=-point.y*scale
    if(behind){x=(Math.sign(x)||1)*innerWidth;y=0}
    const fac=Math.max(1,Math.abs(x)/(.43*innerWidth),Math.abs(y)/(.28*innerHeight))
    $('poi').style.transform='translate('+Math.round(innerWidth*.5+x/fac)+'px,'+Math.round(innerHeight*.5+y/fac)+'px)'
    $('poi').classList.toggle('outside',fac>1)
    $('poi').firstElementChild.style.transform='rotate('+(fac>1?Math.atan2(y,x):Math.PI/4)+'rad)'
    $('poi').lastElementChild.textContent=(done?'星鸢号':'信标')+' '+Math.round(d)+' m'
 }
 return {map,mode,pass,walk,auto,solar}
}
