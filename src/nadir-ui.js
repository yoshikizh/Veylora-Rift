import {Vector3 as V} from 'three'
import {nadir} from './systems.js'
import {pull,horizonAt} from './nadir.js'
import {tr} from './i18n.js'

const stamp=t=>String(Math.floor(t/60)).padStart(2,'0')+':'+(Math.floor(t*10)%600/10).toFixed(1).padStart(4,'0')
const set=(el,value)=>{if(el.textContent!==value)el.textContent=value}

// Show the next six seconds of unpowered flight in the current orbital plane.
// Project along the radial and transverse axes to keep even edge-on passes legible.
function prediction(canvas,sim){
 const c=canvas.getContext('2d'),rs=nadir.r
 const out=new V().subVectors(sim.pos,nadir.centre).normalize()
 let x=sim.well.range,y=0,vx=out.dot(sim.vel)/rs
 let vy=Math.sqrt(Math.max(0,sim.vel.lengthSq()/rs**2-vx*vx))
 const scale=Math.min(15,95/Math.max(x,1)),cx=42,cy=50
 c.clearRect(0,0,320,100);c.save();c.translate(cx,cy)
 c.strokeStyle='#aacded50';c.lineWidth=1.5
 for(const r of [3,6,9,12,15,18]){
    c.beginPath();c.arc(0,0,r*scale,0,Math.PI*2);c.stroke()
 }
 c.lineWidth=3;c.strokeStyle='#ffb463';c.fillStyle='#03040b'
 c.beginPath();c.arc(0,0,scale,0,Math.PI*2);c.fill();c.stroke()
 c.fillStyle='#fff'
 c.beginPath();c.arc(x*scale,0,4,0,Math.PI*2);c.fill()
 c.beginPath();c.moveTo(x*scale,0)
 let hit=false
 for(let j=0;j<90;j++){
    const r=Math.hypot(x,y)
    if(r<=1){hit=true;break}
    const dv=pull(r)/(rs*r*15)
    vx-=dv*x;vy-=dv*y;x+=vx/15;y+=vy/15
    c.lineTo(x*scale,-y*scale)
 }
 c.strokeStyle=hit?'#ff623d':'#7eeaff';c.stroke()
 c.font='bold 20px "Segoe UI",sans-serif';c.textAlign='right'
 c.fillStyle=c.strokeStyle;c.fillText(tr(hit?'bhImpact':'bhCoast'),270,-14)
 c.fillStyle='#d1e4f8';c.font='bold 22px monospace';c.fillText('+6 s',270,22)
 c.restore()
}

export function wellDisplay(panel,sim,guide){
 const by=id=>document.getElementById(id),well=sim.well
 by('f-status').insertAdjacentHTML('beforeend',`
   <button id="bh-start" class="glass" data-tip="bhKey" data-shortcut="B">
     <svg width="18" height="18" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.6"><circle cx="12" cy="12" r="6.5"/><ellipse cx="12" cy="12" rx="11" ry="3" transform="rotate(-21 12 12)"/></svg>
     <span></span><kbd>B</kbd>
   </button>
   <div id="bh-data" hidden>
     <p id="bh-timer" hidden><span data-t="bhHorizon"></span><b></b></p>
     <div><span data-t="bhShip"></span><b id="bh-ship"></b></div>
     <div><span data-t="bhBase"></span><b id="bh-base"></b></div>
     <div><span data-t="bhRate"></span><b id="bh-rate"></b></div>
     <div><span data-t="bhPull"></span><b id="bh-pull"></b></div>
     <div><span data-t="bhSpeed"></span><b id="bh-speed"></b></div>
     <canvas id="bh-vector" width="320" height="100" data-label="bhPath"></canvas>
   </div>`)
 by('f-jump').insertAdjacentHTML('beforebegin',`
   <button id="bh-dive" class="glass" data-tip="bhPlunge"><span data-t="bhDive"></span><kbd>K</kbd></button>
   <button id="bh-escape" class="glass" data-tip="bhBurn"><span data-t="bhEscape"></span><kbd>R</kbd></button>`)
 panel.insertAdjacentHTML('beforeend',`
   <div id="bh-loss" hidden role="status">
     <div><b data-t="bhLost"></b><span data-t="bhRestore"></span></div>
   </div>`)
 const start=by('bh-start'),title=start.querySelector('span'),data=by('bh-data')
 const fall=by('bh-dive'),burn=by('bh-escape'),loss=by('bh-loss'),path=by('bh-vector')
 const timer=by('bh-timer'),count=timer.querySelector('b')
 start.onclick=()=>guide('approach')
 fall.onclick=()=>guide('dive')
 burn.onclick=()=>guide('escape')
 const phases={approach:'bhApproach',orbit:'bhOrbit',escape:'bhEscape',dive:'bhDive',lost:'bhHorizon'}
 let last=-1
 return enabled=>{
    const watching=enabled&&well.watching,locked=enabled&&well.locked
    panel.classList.toggle('bh-tracking',!!watching)
    panel.classList.toggle('bh-lost',!!locked)
    const diving=enabled&&well.mode==='dive'
    panel.classList.toggle('bh-diving',!!diving)
    timer.hidden=!diving
    start.hidden=!enabled
    burn.hidden=fall.hidden=!enabled||!well.near||locked
    data.hidden=!watching||locked
    loss.hidden=!locked||well.fade<=0
    if(!enabled)return
    set(title,tr(well.mode?'takeOver':'bhObserve'))
    if(!watching)return
    const danger=well.range<4.3
    data.classList.toggle('danger',danger)
    burn.classList.toggle('urgent',danger)
    burn.disabled=well.mode==='escape';fall.disabled=well.mode==='dive'
    const phase=diving?(well.t<7?'bhSpiral':well.t<13?'bhGas':well.t<21?'bhLight':'bhBlackout'):phases[well.mode]
    set(by('f-mode'),tr(phase||(danger?'bhAlert':'bhManual')))
    if(diving)set(count,'T−'+(horizonAt-well.t).toFixed(1)+' s')
    set(by('f-target'),tr('bhName'))
    set(by('f-distance'),well.range.toFixed(2)+' Rs')
    if(locked){
       loss.style.opacity=well.fade
       return
    }
    set(by('bh-ship'),stamp(well.shipTime))
    set(by('bh-base'),stamp(well.baseTime))
    set(by('bh-rate'),'×'+well.rate.toFixed(2))
    set(by('bh-pull'),well.gravity.toFixed(1)+' m/s²')
    set(by('bh-speed'),Math.round(well.escapeSpeed)+' m/s')
    path.hidden=!!well.mode
    if(!path.hidden&&(Math.abs(last-well.shipTime)>.08||last<0)){
       prediction(path,sim);last=well.shipTime
    }
 }
}
