import {tr,onLanguageChange,handheld} from './i18n.js'
import {Vector3 as V} from 'three'
import {clearance,warningRange} from './barrier.js'
import {systems,observationRadius,solarGap,solarWarning,solarLimit,nadir} from './systems.js'
import {wellDisplay} from './nadir-ui.js'
const by=id=>document.getElementById(id)
const put=(el,v)=>{if(el.textContent!==v)el.textContent=v}
const dist=d=>d>1000?(d/1000).toFixed(2)+' km':Math.ceil(d)+' m'
const svg=d=>'<svg viewBox="0 0 24 24" width="18" height="18" fill="none" stroke="currentColor" stroke-width="1.5">'+d+'</svg>'
const logo=svg('<ellipse cx="12" cy="12" rx="10" ry="5" transform="rotate(-27 12 12)"/><circle cx="12" cy="12" r="3"/><circle cx="19" cy="6" r="1.75" fill="currentColor"/>')
const vortex=svg('<path d="M1 12C6-1 22 3 19 12S5 22 5 13 17 7 15 13 8 13 11 12M23 12c-4 12-20 11-21 2"/>')
const sunIcon=svg('<circle cx="12" cy="12" r="5"/><path d="M12 1v4m0 14v4M1 12h4m14 0h4M4 4l3 3m10 10 3 3M4 20l3-3M17 7l3-3"/>')
export function navigation(sim,cam,{jump,toSol,flyby,beginDive,land,chart,skip,sun,belt,nadir:guide}){
 const panel=by('flight')
 by('f-status').insertAdjacentHTML('beforeend','<button class="glass" id="system-map" data-tip="map" data-shortcut="V">'+logo+'<span></span><kbd>V</kbd></button>')
 by('f-status').insertAdjacentHTML('beforeend','<button class="glass" id="f-sun">'+sunIcon+'<span></span><kbd>U</kbd></button>')
 by('f-status').insertAdjacentHTML('beforeend','<button class="glass" id="f-belt">'+logo+'<span></span><kbd>I</kbd></button>')
 by('f-belt').onclick=belt
 by('f-sun').onclick=sun
 by('f-land').insertAdjacentHTML('afterend','<button class="glass" id="f-jump">'+vortex+'<span></span><kbd>J</kbd></button>')
 panel.insertAdjacentHTML('beforeend',`
   <div id="sky-tags"></div>
   <div id="field-warning" hidden><i></i><span></span><b></b></div>
   <div id="passage">
     <div><small id="jump-path"></small><strong id="jump-phase"></strong></div>
     <div class="jump-line"><i></i></div><span id="jump-distance"></span>
     <button id="jump-skip" class="glass"></button>
   </div>
   <div id="system-sheet" hidden>
     <div class="orrery">
       <div class="route-h"><div><div class="nav-id">KITE  /  <span data-t="chart"></span></div><h2></h2></div><div class="sheet-tools"><div class="languages"></div><button class="glass" id="close-map"><span data-t="backFlight"></span> ×</button></div></div>
       <div id="sky-layout"><canvas id="planetarium" width="1200" height="980" data-label="diagram"></canvas>
         <div id="catalog"><small></small><div id="world-items"></div><button id="sol-jump">${vortex}<span></span><kbd>O</kbd></button><button id="chart-jump">${vortex}<span></span><kbd>J</kbd></button></div>
       </div>
       <details id="moon-atlas" hidden><summary></summary><div></div></details>
       <div class="map-key"><span>▲ <b data-t="ship"></b></span><span>◎ <b data-t="rift"></b></span><span></span></div>
     </div>
   </div>`)
 const button=by('f-jump'),system=by('system-map'),sheet=by('system-sheet')
 const root=by('sky-tags'),path=by('jump-path'),leg=by('jump-phase'),left=by('jump-distance')
 button.onclick=jump;system.onclick=chart;by('close-map').onclick=chart;by('chart-jump').onclick=jump;by('sol-jump').onclick=toSol
 by('jump-skip').onclick=skip
 const monitor=wellDisplay(panel,sim,guide)
 const blackHole=()=>guide('approach')
 let last=-1
 const objects=systems.map((sys,i)=>[...sys.planets,sys.star,...sys.gates,...(i===1?[nadir]:sys.major||[])].map((body,j)=>{
    const star=body===sys.star,gate=sys.gates.includes(body),moon=body.satellite
    const node=document.createElement('button')
    node.className='celestial'+(moon?' lunar':gate||body===nadir?' vortex':'')
    node.style.setProperty('--body',body.color||(gate?'#ceb2ff':i?'#a6eaff':'#ffcd81'))
    node.innerHTML='<i></i><span></span>'+(i!==1&&j<sys.planets.length?'<kbd>'+(j+1)+'</kbd>':'')
    const title=()=>node.title=gate?tr('jumpTo',tr(systems[body.peer.system].name)):body===nadir?tr('bhKey'):
      i===1||sys.major&&moon?tr('openMap'):star?tr('observe')+' (U)':body.giant?tr('cloudPass'):tr('landOn',tr(body.name))
    title();onLanguageChange(title)
    node.onclick=gate?(body.peer.system===2?toSol:jump):body===nadir?blackHole:i===1||sys.major&&moon?chart:star?sun:body.giant?()=>flyby(j):()=>land(j)
    node.hidden=true;root.append(node)
    return {body,node,label:node.querySelector('span'),moon,star,gate}
 }))
 const screen=new V(),dir=new V(),eye=new V(),portal=new V()
 function tags(index){
   cam.updateMatrixWorld()
   const w=innerWidth,h=innerHeight
   const placed=[]
   const list=objects[index]
   const throat=systems[index].gates.reduce((a,b)=>a.centre.distanceToSquared(sim.pos)<b.centre.distanceToSquared(sim.pos)?a:b)
   portal.copy(throat.centre).sub(sim.pos).applyMatrix4(cam.matrixWorldInverse)
   const depth=-portal.z
   const focal=h/(2*Math.tan(cam.fov*Math.PI/360))
   const gx=w*.5+focal*portal.x/Math.max(.1,depth)
   const gy=h*.5-focal*portal.y/Math.max(.1,depth)
   const rad=depth<=0?0:throat.r*focal/Math.sqrt(Math.max(.01,depth*depth-throat.r**2))
   const inspecting=rad>h*.155&&Math.hypot(gx-w*.5,gy-h*.5)<rad+h*.27
   panel.classList.toggle('at-lens',inspecting)
   const priority=index===2?list.keys():index===1?[6,5,4,0,1,2,3]:[2,5,6,4,0,1,3]
   for(const j of priority){
     const {body,node,label,moon,star,gate}=list[j]
     const delta=dir.copy(body.centre).sub(sim.pos)
     const range=delta.length()
     eye.copy(delta).sub(cam.position).normalize()
     screen.copy(delta).applyMatrix4(cam.matrixWorldInverse)
     const radius=body.r*(body===nadir?5.75:1)*focal/-screen.z
     node.hidden=true
     if(screen.z>-.1||range<body.r*1.26||radius<5||(w<650&&!moon&&!gate&&!star&&body!==nadir))continue
     if(index===1&&sim.well.watching&&!gate)continue
     const obscured=list.some(({body:b,gate:isGate})=>{
        if(body===b||isGate)return false
        const axis=screenTemp.copy(b.centre).sub(sim.pos).sub(cam.position)
        const d=axis.dot(eye)
        return d>0&&d<range&&axis.lengthSq()-d*d<b.r*b.r
     })
     if(obscured)continue
     screen.copy(delta).project(cam)
     const x=(screen.x+1)*w*.5,y=(1-screen.y)*h*.5
     if(x<4||x>w-4||y<0||y>h)continue
     const width=gate||body===nadir?152:star?102:moon?119:98
     const anchorX=Math.max(12+width*.5,Math.min(w-12-width*.5,x))
     const limit=handheld.matches?Math.min(h*.71,h-(w<h?193:100)):panel.classList.contains('cockpit')?h*.585:h*.765
     const high=y-radius-15,low=y+radius+15
     const options=star&&!index||gate&&cam.aspect<1.3?[high,low]:[low,high]
     for(const yy of options){
        // Labelling the undistorted sky inside the throat would misidentify
       // the transmitted planets. Keep the nearby optical field clear.
       if(!gate&&rad>0&&Math.hypot(Math.max(0,Math.abs(anchorX-gx)-width/2),Math.max(0,Math.abs(yy-gy)-13))<rad*(inspecting?1.9:1.085))continue
       if(gate&&inspecting&&Math.abs(yy-gy)<rad+13)continue
       if(Math.abs(anchorX-w*.5)<w*.225&&yy>h*.55&&yy<h*.738)continue
        if(yy<52||yy>limit||Math.abs(yy-h*.39)<25&&Math.abs(x-w*.5)<54)continue
        if(yy<192&&anchorX<205||yy<95&&anchorX>w-212||yy<95&&Math.abs(anchorX-w*.5)<90)continue
        if(panel.classList.contains('cockpit')&&yy<184&&anchorX>w-377)continue
        if(!warning.hidden&&Math.abs(anchorX-w*.5)<190&&yy<143)continue
        if(placed.some(a=>Math.abs(anchorX-a[0])<(a[2]+width)*.5+6&&Math.abs(yy-a[1])<28))continue
        placed.push([anchorX,yy,width]);node.hidden=false
        node.style.transform='translate('+Math.round(anchorX)+'px,'+Math.round(yy)+'px) translate(-50%,-50%)'
        put(label,gate?(index===0?tr(systems[body.peer.system].name):tr('rift'))+' '+dist(range):body===nadir?tr('bhName')+(handheld.matches?'':'  B'):star?tr('star',tr(body.name)):tr(body.name))
        break
     }
   }
 }
 const warning=by('field-warning'),remaining=warning.querySelector('b')
 const screenTemp=new V()
 onLanguageChange(()=>{
    last=-1
    if(!sheet.hidden)map(true)
 })
 function read(trip,guide){
   const index=sim.system,sys=systems[index]
   if(last!==index){
      last=index;for(const obj of objects.flat())obj.node.hidden=true
      panel.classList.toggle('abroad',index===1)
      panel.classList.toggle('sol-space',index===2)
      put(button.querySelector('span'),tr(index?'riftBack':'riftJump'))
      put(system.querySelector('span'),tr('mapLabel',tr(sys.star.name)))
   }
   panel.classList.toggle('jumping',!!trip)
   monitor(index===1&&!trip)
   const remote=index===1
   const margin=remote?clearance(sim):Math.max(0,solarGap(sim))
   warning.hidden=!!trip||margin>=(remote?warningRange:solarWarning)
   put(by('f-sun').querySelector('span'),tr(guide&&!guide.ring?'takeOver':'observe'))
   put(by('f-belt').querySelector('span'),tr(guide?.ring?'takeOver':'ringFly'))
   const watching=!remote&&!trip&&(!!guide||margin<solarWarning)
   panel.classList.toggle('observing',watching)
   if(guide?.body){
      const body=guide.body
      put(by('f-mode'),tr(body.name)+'  /  '+tr('cloudPass'))
      put(by('f-target'),tr(guide.t<guide.duration?'compressed':'cloudAltitude'))
      put(by('f-distance'),dist(sim.pos.distanceTo(body.centre)-body.r))
   }else if(guide?.ring){
      const planet=sys.planets[1],approach=guide.t<guide.duration
      put(by('f-mode'),tr(planet.name)+'  /  '+tr('ringFly'))
      put(by('f-target'),tr(approach?'compressed':'ringAltitude'))
      put(by('f-distance'),dist(approach?sim.pos.distanceTo(guide.entry):sim.pos.distanceTo(planet.centre)-planet.r))
   }else if(watching){
      put(by('f-mode'),guide?tr('compressed'):tr(sys.star.name)+'  /  KITE-07')
      put(by('f-target'),tr(guide?'observe':'starSurface'))
      put(by('f-distance'),dist(guide?margin:margin+solarLimit-sys.star.r))
   }
   const low=index===2&&!trip&&sys.planets.find(p=>p.giant&&p.centre.distanceTo(sim.pos)<p.r*1.27)
   if(low){
      warning.hidden=false
      warning.classList.toggle('contact',low.centre.distanceTo(sim.pos)<low.r*1.1)
      put(warning.querySelector('span'),tr(low.name))
      put(remaining,tr('pressureLimit'))
   }else if(!warning.hidden){
      warning.classList.toggle('contact',margin<110)
      put(warning.querySelector('span'),tr(remote?'energyField':'thermal'))
      const key=remote?(margin<5?'edgeReturn':'restricted'):margin<5?'heatStop':margin<1700?'heatBrake':'heatWarning'
      put(remaining,tr(key,dist(margin)))
   }
   if(trip){
      const guided=trip.mode==='approach'
      put(path,tr(systems[trip.origin].name)+'  →  '+tr(trip.target.name))
      const fast=trip.mode==='lightspeed'
      by('passage').classList.toggle('light-speed',fast)
      put(leg,tr(trip.phase,tr(trip.target.name)))
      put(left,guided?dist(sim.pos.distanceTo(trip.mouth.centre)):fast?trip.light.speed.toFixed(3)+' c':Math.round(trip.progress*100)+'%')
      put(by('jump-skip'),tr(guided?'takeOver':'skipJump')+(handheld.matches?'':guided?'  J':'  ↵'))
      by('passage').querySelector('i').style.width=(guided?trip.u*.43:.43+trip.progress*.57)*100+'%'
   }else if(sheet.hidden){
      if(index&&!sim.well.watching&&!watching)put(by('f-distance'),dist(sim.pos.distanceTo(sys.gate.centre)))
      tags(index)
   }
 }
 function map(open){
    panel.classList.toggle('charting',open);sheet.hidden=!open
    if(!open)return
    const id=sim.system,sys=systems[id]
    put(sheet.querySelector('h2'),tr(sys.name))
    put(by('catalog').querySelector('small'),tr(id===2?'solChart':id?'remoteChart':'homeChart'))
    put(sheet.querySelector('.map-key span:last-child'),tr(id===1?'mapScale':'heatRing'))
    put(by('chart-jump').querySelector('span'),tr('jumpTo',tr(systems[sys.gate.peer.system].name)))
    by('sol-jump').hidden=id!==0
    put(by('sol-jump').querySelector('span'),tr('jumpTo',tr('Sol')))
    const atlas=by('moon-atlas')
    atlas.hidden=id!==2
    if(id===2)moonAtlas(atlas,sys)
    const items=by('world-items');items.replaceChildren()
    if(id===1){
       const row=document.createElement('button')
       row.className='map-row';row.style.setProperty('--ink',nadir.color)
       row.innerHTML='<i></i><b>'+tr('寂渊')+'</b><small>'+tr(sim.well.mode?'takeOver':'bhObserve')+'</small><em>B ↗</em>'
       row.onclick=blackHole;items.append(row)
    }else{
       const row=document.createElement('button')
       row.className='map-row';row.style.setProperty('--ink','#ffbf72')
       row.innerHTML='<i></i><b>'+tr(sys.star.name)+'</b><small>'+tr('observe')+'</small><em>U ↗</em>'
       row.onclick=sun;items.append(row)
    }
    for(const [j,b] of sys.planets.entries()){
       const row=document.createElement(id===1?'div':'button')
       row.className='map-row';row.style.setProperty('--ink',b.color)
       const sub=id===2?tr(b.giant?'cloudPass':'land')+' · '+b.au.toFixed(2)+' AU':tr('orbits',tr(b.orbit.parent.name))
       row.innerHTML='<i></i><b>'+tr(b.name)+'</b><small>'+sub+'</small><em>'+(id===1?dist(b.centre.distanceTo(sim.pos)):(j+1)+' ↗')+'</em>'
       if(id!==1)row.onclick=b.giant?()=>flyby(j):()=>land(j)
       if(b.giant){
          const group=document.createElement('div'),enter=document.createElement('button')
          group.className='giant-row';enter.className='storm-launch'
          enter.textContent=tr('stormEnter')
          enter.setAttribute('aria-label',tr(b.name)+' · '+tr('stormEnter'))
          enter.onclick=()=>beginDive(j)
          group.append(row,enter);items.append(group)
       }else items.append(row)
       if(!id&&j===1){
          const orbit=row.cloneNode(true)
          put(orbit.querySelector('small'),tr('ringFly'));put(orbit.querySelector('em'),'I ↗')
          orbit.onclick=belt;items.append(orbit)
       }
    }
    if(handheld.matches)for(const label of items.querySelectorAll('button em'))put(label,'↗')
    diagram(by('planetarium'),sys,sim)
 }
 function reset(){
   map(false);last=-1
   monitor(false)
   panel.classList.remove('jumping','abroad','sol-space','at-lens','observing')
   for(const obj of objects.flat())obj.node.hidden=true
 }
 return {map,read,reset,get open(){return !sheet.hidden}}
}
function moonAtlas(atlas,sys){
 put(atlas.querySelector('summary'),tr('moonsTotal',sys.moons.length))
 const content=atlas.querySelector('div')
 content.replaceChildren()
 for(const p of sys.planets){
   if(!p.moons.length)continue
   const group=document.createElement('details'),title=document.createElement('summary')
   title.textContent=tr(p.name)+'  ·  '+p.moons.length
   group.append(title)
   const entries=document.createElement('div')
   for(const m of [...p.moons].sort((a,b)=>(a.axis??117000)-(b.axis??117000))){
     const cell=document.createElement('span')
     cell.textContent=(m.major?tr(m.name):m.name)+'  ·  '+(m.axis?m.axis.toLocaleString('en-US')+' km':tr('bRing'))
     entries.append(cell)
   }
   group.append(entries);content.append(group)
 }
}
function diagram(canvas,sys,sim){
 const c=canvas.getContext('2d'),origin=sys.star.centre
 const range=Math.max(...sys.planets.map(b=>b.orbit.a),origin.distanceTo(sim.pos),origin.distanceTo(sys.gate.centre))
 const scale=(sim.system===1?333:395)/range
 const project=p=>[600+(p.x-origin.x)*scale,477+(p.z-origin.z)*scale]
 c.clearRect(0,0,1200,980)
 c.lineWidth=1.8
 for(let r=90;r<550;r+=90){
   c.strokeStyle='#a0c7ef1a';c.beginPath();c.arc(600,477,r,0,Math.PI*2);c.stroke()
 }
 for(const body of sys.planets){
    const {P,B,parent}=body.orbit
    const p=new V()
    c.strokeStyle=body.color+'8a';c.lineWidth=2.4
    if(body.satellite)c.setLineDash([6,7])
    c.beginPath()
    for(let i=0;i<=240;i++){
       const t=Math.PI*i/120
       const e=body.orbit.e||0
       p.copy(parent.centre).addScaledVector(P,Math.cos(t)-e).addScaledVector(B,Math.sin(t)*Math.sqrt(1-e*e))
       const [x,y]=project(p)
       if(!i)c.moveTo(x,y);else c.lineTo(x,y)
    }
    c.stroke();c.setLineDash([])
 }
 const text=(name,x,y,col,align)=>{
   c.textAlign=align;c.font='600 27px "Microsoft Yahei", sans-serif'
   c.strokeStyle='#081929';c.lineWidth=7;c.strokeText(name,x,y)
   c.fillStyle=col;c.fillText(name,x,y)
 }
 if(sim.system===1){
    const [x,y]=project(new V())
    c.fillStyle='#97d4ff1b';c.strokeStyle='#97d4ffb7';c.lineWidth=2
    c.beginPath();c.arc(x,y,observationRadius*scale,0,2*Math.PI);c.fill();c.stroke()
    text(tr('vista'),x,y-observationRadius*scale-13,'#a3dfff','center')
    const [bx,by]=project(nadir.centre)
    c.fillStyle='#01040b';c.strokeStyle=nadir.color;c.lineWidth=3
    c.beginPath();c.arc(bx,by,10,0,2*Math.PI);c.fill();c.stroke()
    c.beginPath();c.ellipse(bx,by,23,5,-.35,0,2*Math.PI);c.stroke()
    text(tr('bhName'),bx+34,by-12,nadir.color,'left')
 }else{
    c.strokeStyle='#ffb564ac';c.setLineDash([9,6]);c.lineWidth=2.5
    c.beginPath();c.arc(600,477,solarLimit*scale,0,2*Math.PI);c.stroke();c.setLineDash([])
 }
 const [x,y]=project(sys.gate.centre),[a,b]=project(sim.pos)
 let nearBody=false
 for(const [i,body] of [sys.star,...sys.planets].entries()){
   const [x,y]=project(body.centre),color=body.color||(sys.star.cool?'#95e4ff':'#ffbe66')
   const rad=i===0?(sim.system===1?46:sys.star.r*scale):sim.system===2?Math.max(10,body.r*scale):body.satellite?12:21
   const light=c.createRadialGradient(x,y,.2*rad,x,y,rad*3.2)
   light.addColorStop(0,color+'ba');light.addColorStop(1,color+'00')
   c.fillStyle=light;c.fillRect(x-rad*3.2,y-rad*3.2,rad*6.4,rad*6.4)
   const ball=c.createRadialGradient(x-rad*.31,y-rad*.43,0,x,y,rad*1.1)
   ball.addColorStop(0,'#fff');ball.addColorStop(.45,color);ball.addColorStop(1,i===0?color:'#14304f')
   c.beginPath();c.arc(x,y,rad,0,Math.PI*2);c.fillStyle=ball;c.fill()
   const near=Math.hypot(a-x,b-y)<rad+46
   nearBody ||= near
   const side=body.satellite?1:near?(a<x?1:-1):x>=600?1:-1
   // The inner planets can sit just to the right of their star in this projection.
   if(i===0)text(tr(body.name),x,y+(near&&b<y?rad+36:-rad-15),color,'center')
   else text(tr(body.name),x+side*(rad+11),y+(near?-20:9),color,side===1?'left':'right')
 }
 c.strokeStyle='#d9b4ff';c.lineWidth=4
 for(const r of [10,17]){c.beginPath();c.arc(x,y,r,0,Math.PI*2);c.stroke()}
 c.beginPath();c.moveTo(x,y);c.lineTo(a,b);c.setLineDash([6,8]);c.stroke();c.setLineDash([])
 if(sys.gates.length===2){
    const [gx,gy]=project(sys.gates[1].centre)
    c.strokeStyle='#70f1ec';c.beginPath();c.arc(gx,gy,13,0,Math.PI*2);c.stroke()
    text(tr('Sol'),gx-22,gy+50,'#70f1ec','right')
 }
 text(tr(sim.system===0?'霁蓝星系':'rift'),x+(sim.system===1?-25:25),y-22,'#dabdff',sim.system===1?'right':'left')
 c.save();c.translate(a,b);c.rotate(Math.atan2(sim.forward.x,-sim.forward.z))
 c.beginPath();c.moveTo(0,-20);c.lineTo(13,14);c.lineTo(0,8);c.lineTo(-13,14);c.closePath()
 c.fillStyle='#fff';c.fill();c.restore()
 if(!nearBody)text(tr('kite'),a+26,b+27,'#f0faff','left')
}
