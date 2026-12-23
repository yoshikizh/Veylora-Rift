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
    <div id="f-mode">KITE-07 &nbsp;/&nbsp; ORBITAL FLIGHT</div>
    <strong id="f-target">准备出舱</strong><span id="f-distance"></span>
    <div id="f-steps">${'<i></i>'.repeat(6)}</div>
   </div>
   <div id="compass"><div id="bearing"></div><b id="degree"></b></div>
   <div class="f-buttons glass">
     <button id="f-camera" title="驾驶舱 / 第三人称 (C)" aria-label="驾驶舱 C"><span id="cam-label">驾驶舱</span> <kbd>C</kbd></button>
     <button id="f-sound" title="音效 (M)" aria-label="音效"></button>
     <button id="f-pause" title="暂停和操控说明 (Esc)" aria-label="暂停和操控说明">${svg('<path d="M8 5v14M16 5v14" stroke-width="3.5"/>')}</button>
   </div>
 </div>
 <div id="fly-readings">
   <div id="f-ring"><span></span></div>
   <div id="f-guide"></div>
   <div id="f-stick"></div>
   <div id="f-speed"><div class="f-unit">航速 / M·S⁻¹</div>
     <div id="f-velocity">000</div><div class="f-meter"><i id="f-engine"></i></div>
     <div class="f-label"><span id="f-power">推力</span><b id="f-pct"></b></div>
   </div>
   <div id="f-levels">
     <div class="f-label"><span>护盾 &nbsp; SHD</span><b id="f-shield-num"></b></div>
     <div class="f-meter"><i id="f-shield"></i></div>
     <div class="f-label"><span>能量 &nbsp; PWR</span><b id="f-energy-num"></b></div>
     <div class="f-meter"><i id="f-energy"></i></div>
   </div>
   <div id="f-bottom"><button id="f-assist" class="glass" title="航线辅助 (G)"></button>
   <button id="f-hint" class="glass" aria-label="查看操作说明">全部按键</button></div>
   <div class="touch-keys glass">
    <button data-hold="KeyW">加速 <kbd>W</kbd></button><button data-hold="KeyS">减速 <kbd>S</kbd></button><button data-hold="ShiftLeft" title="按住持续加力">加力 <kbd>Shift</kbd></button><button data-hold="KeyX">刹停 <kbd>X</kbd></button>
   </div>
 </div>
 <div id="f-toast" role="status"></div>
 <div id="f-boarding">
   <div><div class="f-unit" id="f-seq">LAUNCH &nbsp; / &nbsp; 01</div><strong id="f-phase"></strong></div>
   <div class="seq-line"><i id="f-progress"></i></div>
   <button id="f-queue" class="glass" title="起飞时自动跟随航线 (G)"></button>
   <button id="f-skip" class="glass">跳过登机 &nbsp; ↵</button>
 </div>
 <div id="f-menu" hidden><div class="f-card">
   <div class="f-unit" id="p-mode">KITE-07 &nbsp; / &nbsp; FLIGHT CONTROL</div>
   <h2 id="p-title">飞行暂停</h2>
   <p id="p-desc">穿过五个蓝色航标，再飞越曙光站中央环。按 G 辅助转向和调速，手动操纵即可接管。辅助不会自动避障，脱离碰撞 5 秒后护盾会恢复。</p>
   <div id="manual"></div>
   <div class="f-choices">
    <button class="continue" id="f-resume">继续飞行</button>
    <button class="glass" id="f-retry">重置航线</button>
    <button class="glass" id="f-exit">返回展示</button>
   </div>
 </div></div>`
 document.body.append(panel)
 const description=$('p-desc').textContent
 const surfaceKeys=[['WASD','行走'],['Shift','奔跑'],['拖动鼠标','环视'],['滚轮','调整距离'],['空格','跳跃'],['E','下船 / 就近登船'],['R','自动返船'],['T','登船后起飞'],['Enter','跳过当前动画'],['Esc / P','暂停 / 继续']]
 const rows=[['J','引导穿越虫洞 / 取消接近'],['U','恒星观测 / 手动接管'],['V','星系图'],['L','选择着陆星球'],['1 / 2 / 3 / 4','飞往指定星球'],['W / S','加速 / 减速至倒车'],['拖动鼠标','按方向持续转向'],['A / D','向左 / 向右转'],['↑ / ↓','抬头 / 低头'],['Q / E','向左 / 向右翻滚'],['空格 / Z','上升 / 下降（或 Ctrl）'],['Shift','加力推进'],['X','制动至悬停'],['C','驾驶舱 / 第三人称'],['Alt + 拖动','自由观察'],['G','航线辅助'],['F','全屏切换'],['M','音效开关'],['Esc / P','暂停 / 继续']]
 const manual=list=>$('manual').innerHTML=list.map(([key,txt])=>'<div><kbd>'+key+'</kbd>'+txt+'</div>').join('')
 $('bearing').innerHTML=Array.from({length:13},(_,i)=>'<i></i>').join('')
 const tape=[...$('bearing').children],steps=[...$('f-steps').children]
 let toastTime=0
 function toast(msg,t=2){
   $('f-toast').textContent=msg;toastTime=t;$('f-toast').hidden=false
 }
 function elapse(dt){
    if(toastTime>0)toastTime-=dt
    $('f-toast').hidden=toastTime<=0
 }
 function read(sim,dt,aim,first,steering,boost,auto){
    panel.classList.toggle('cockpit',first)
    $('f-assist').hidden=!!sim.finish
    $('f-assist').classList.toggle('active',auto)
    $('f-assist').setAttribute('aria-pressed',String(auto))
    $('f-assist').textContent=auto?'切回手动  G':'航线辅助  G'
    elapse(dt)
    const heading=(Math.atan2(sim.forward.x,-sim.forward.z)*180/Math.PI+360)%360
    $('degree').textContent=String(Math.round(heading)%360).padStart(3,'0')+'°'
    const mid=Math.floor(heading/10)
    tape.forEach((tick,j)=>{const val=((mid+j-6+36)%36)*10;tick.textContent=val%20===0?String(val).padStart(3,'0'):''})
    $('bearing').style.transform='translateX('+((mid-heading/10)*32)+'px)'
    $('damage').style.opacity=sim.kick
    $('f-mode').textContent=(auto?'辅助':first?'座舱':'跟随')+'  /  KITE-07'
    const complete=sim.checkpoint===6
    $('f-target').textContent=sim.system?'返航虫洞':complete?'自由飞行':sim.checkpoint===5?'曙光空间站':'航标 0'+(sim.checkpoint+1)+' / 05'
    $('f-distance').textContent=complete?sim.finish.toFixed(1)+' s':aim.distance
    steps.forEach((step,i)=>step.className=i<sim.checkpoint?'past':i===sim.checkpoint?'active':'')
    $('f-velocity').textContent=String(Math.round(sim.vel.length())).padStart(3,'0')
    $('f-engine').style.width=(sim.boost>.1?100:Math.abs(100*sim.throttle))+'%'
    $('f-power').textContent=sim.boost>.15?'加力推进':sim.throttle<0?'反向推力':'引擎推力'
    $('f-pct').textContent=sim.boost>.15?'BOOST':Math.round(sim.throttle*100)+'%'
    for(const name of ['shield','energy']){
       $('f-'+name).style.width=sim[name]+'%'
       $('f-'+name+'-num').textContent=Math.round(sim[name])+'%'
    }
    $('f-guide').hidden=(!sim.system&&complete)||aim.hide
    $('f-guide').classList.toggle('edge',!!aim.edge)
    $('f-guide').style.transform='translate('+aim.x+'px,'+aim.y+'px) rotate('+aim.angle+'rad)'
    $('f-ring').style.transform='translate('+aim.rx+'px,'+aim.ry+'px)'
    $('f-stick').hidden=!steering
    if(steering)$('f-stick').style.transform='translate('+steering.x+'px,'+steering.y+'px)'
    $('f-camera').classList.toggle('active',first)
    $('f-camera').setAttribute('aria-pressed',String(first))
    const view=first?'第三人称':'驾驶舱'
    if($('cam-label').textContent!==view){
       $('cam-label').textContent=view
       $('f-camera').setAttribute('aria-label',view+' C')
    }
    document.querySelector('#fly-readings [data-hold="ShiftLeft"]').classList.toggle('hot',boost)
    $('f-energy').classList.toggle('hot',boost)
 }
 function queued(enabled){
   const button=$('f-queue')
   button.classList.toggle('active',enabled)
   button.setAttribute('aria-pressed',String(enabled))
   button.textContent=enabled?'已选航线辅助  G':'航线辅助  G'
 }
 function sequence(t){
   $('f-mode').textContent='PIP-07  /  PRE-FLIGHT'
   $('f-target').textContent='登机程序'
   $('f-distance').textContent=''
   $('f-steps').style.visibility='hidden'
   const index=[1.48,3.4,6.2,7.86,10].findIndex(v=>t<v)
   $('f-phase').textContent=['开启舱盖','升降台对接','跨入驾驶席','锁定舱盖','推进系统就绪'][index]
   $('f-seq').textContent='LAUNCH   /   0'+(index+1)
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
 function pause(p,wrecked,boarding,surface=false,remote=false,trip=null){
   if(p)manual(surface?surfaceKeys:trip?[['J','接近中取消'],['Enter','跳过穿梭'],['P','继续']]:remote?rows.filter(([code])=>!['G','L','U','1 / 2 / 3 / 4'].includes(code)):rows)
   $('p-desc').textContent=surface?'按 H 加快或恢复光照变化。下船后靠近信标完成勘测。离开飞船较远时可以按 R 自动返船。登船后按 T 返回轨道，再按 L 选择下一颗星球。':description+' 按 L 选择着陆星球，也可以手动靠近星球自动进场。'
   if(remote)$('p-desc').textContent='霁蓝星系仅供远观，接近能量屏障会自动减速，可以沿屏障侧向飞行。按 V 查看轨道与虫洞位置，按 J 返回羲和星系。'
   if(trip)$('p-desc').textContent='正在前往'+trip.target.name+'。接近洞口时可按 J 取消。'
   $('f-menu').hidden=!p
   $('p-title').textContent=wrecked?'护盾耗尽':boarding?'登机暂停':surface?'探索暂停':'飞行暂停'
   $('f-resume').hidden=wrecked
   $('f-resume').textContent=boarding?'继续登机':surface?'继续探索':'继续飞行'
   $('f-retry').textContent=boarding?'直接起飞':'重置航线'
 }
 return {elapse,read,toast,sequence,pause,show,queued,sound:on=>{$('f-sound').innerHTML=on?soundOn:soundOff;$('f-sound').setAttribute('aria-pressed',String(on))}}
}
