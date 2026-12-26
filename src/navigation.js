import {tr,onLanguageChange,handheld} from './i18n.js'
import {Vector3 as V} from 'three'
import {systems,solarGap,solarWarning,nadir} from './systems.js'
import {ringsOf,nearestRing} from './rings.js'
import {events,stormNames,probes} from './atmospheric-paths.js'
import {wellDisplay} from './nadir-ui.js'
const by=id=>document.getElementById(id)
const put=(el,v)=>{if(el.textContent!==v)el.textContent=v}
const dist=d=>d>1000?(d/1000).toFixed(2)+' km':Math.ceil(d)+' m'
const svg=d=>'<svg viewBox="0 0 24 24" width="18" height="18" fill="none" stroke="currentColor" stroke-width="1.5">'+d+'</svg>'
const logo=svg('<ellipse cx="12" cy="12" rx="10" ry="5" transform="rotate(-27 12 12)"/><circle cx="12" cy="12" r="3"/><circle cx="19" cy="6" r="1.75" fill="currentColor"/>')
const vortex=svg('<path d="M1 12C6-1 22 3 19 12S5 22 5 13 17 7 15 13 8 13 11 12M23 12c-4 12-20 11-21 2"/>')
const sunIcon=svg('<circle cx="12" cy="12" r="5"/><path d="M12 1v4m0 14v4M1 12h4m14 0h4M4 4l3 3m10 10 3 3M4 20l3-3M17 7l3-3"/>')
export function navigation(sim,cam,{jump,flyby,beginDive,openMoons,landMoon,land,chart,skip,sun,belt,nadir:guide}){
 const panel=by('flight')
 by('f-status').insertAdjacentHTML('beforeend','<button class="glass" id="system-map" data-tip="map" data-shortcut="V">'+logo+'<span></span><kbd>V</kbd></button>')
 by('f-status').insertAdjacentHTML('beforeend','<button class="glass" id="f-sun">'+sunIcon+'<span></span><kbd>U</kbd></button>')
 by('f-status').insertAdjacentHTML('beforeend','<button class="glass" id="f-belt">'+logo+'<span></span><kbd>I</kbd></button>')
 by('f-belt').onclick=()=>belt()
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
         <div id="catalog"><small></small><button id="moon-atlas" hidden></button><div id="world-items"></div><button id="chart-jump">${vortex}<span></span><kbd>J</kbd></button></div>
       </div>
       <div class="map-key"><span>▲ <b data-t="ship"></b></span><span>◎ <b data-t="rift"></b></span><span></span></div>
     </div>
   </div>`)
 const button=by('f-jump'),system=by('system-map'),sheet=by('system-sheet')
 const root=by('sky-tags'),path=by('jump-path'),leg=by('jump-phase'),left=by('jump-distance')
 button.onclick=jump;system.onclick=chart;by('close-map').onclick=chart;by('chart-jump').onclick=jump
 by('jump-skip').onclick=skip
 const monitor=wellDisplay(panel,sim,guide)
 const blackHole=()=>guide('approach')
 let last=-1
 const objects=systems.map((sys,i)=>[...sys.planets,sys.star,...sys.gates,...(i===1?[nadir]:sys.major||[])].map((body,j)=>{
    const star=body===sys.star,gate=sys.gates.includes(body),moon=body.satellite
    const node=document.createElement('button')
    node.className='celestial'+(moon?' lunar':gate||body===nadir?' vortex':'')
    node.style.setProperty('--body',body.color||(gate?'#ceb2ff':i?'#a6eaff':'#ffcd81'))
    node.innerHTML='<i></i><span></span>'+(j<sys.planets.length?'<kbd>'+(j+1)+'</kbd>':'')
    const title=()=>node.title=gate?tr('jumpTo',tr(systems[body.peer.system].name)):body===nadir?tr('bhKey'):
      star?tr('observe')+' (U)':body.giant?tr('cloudPass'):tr('landOn',tr(body.name))
    title();onLanguageChange(title)
    node.onclick=gate?jump:body===nadir?blackHole:i===0&&moon?()=>landMoon(body):star?sun:body.giant?()=>flyby(j):()=>land(j)
    node.hidden=true;root.append(node)
    return {body,node,label:node.querySelector('span'),moon,star,gate}
 }))
 const screen=new V(),dir=new V(),eye=new V(),portal=new V()
 function tags(index){
   cam.updateMatrixWorld()
   const w=innerWidth,h=innerHeight
   const placed=[]
   const list=objects[index]
   const throat=systems[index].gate
   portal.copy(throat.centre).sub(sim.pos).applyMatrix4(cam.matrixWorldInverse)
   const depth=-portal.z
   const focal=h/(2*Math.tan(cam.fov*Math.PI/360))
   const gx=w*.5+focal*portal.x/Math.max(.1,depth)
   const gy=h*.5-focal*portal.y/Math.max(.1,depth)
   const rad=depth<=0?0:throat.r*focal/Math.sqrt(Math.max(.01,depth*depth-throat.r**2))
   const inspecting=rad>h*.155&&Math.hypot(gx-w*.5,gy-h*.5)<rad+h*.27
   panel.classList.toggle('at-lens',inspecting)
   const priority=list.keys()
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
        put(label,gate?tr(systems[body.peer.system].name)+' '+dist(range):body===nadir?tr('bhName')+(handheld.matches?'':'  B'):star?tr('star',tr(body.name)):tr(body.name))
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
      panel.classList.toggle('sol-space',index===0)
      put(button.querySelector('span'),tr(index?'riftBack':'riftJump'))
      put(system.querySelector('span'),tr('mapLabel',tr(sys.star.name)))
   }
   panel.classList.toggle('jumping',!!trip)
   monitor(index===1&&!trip)
   const margin=Math.max(0,solarGap(sim))
   warning.hidden=!!trip||margin>=solarWarning
   put(by('f-sun').querySelector('span'),tr(guide&&!guide.ring&&!guide.body?'takeOver':'observe'))
   const ring=guide?.layout||nearestRing(sim)
   put(by('f-belt').querySelector('span'),tr(guide?.ring?'takeOver':ring.id==='saturn-rings'?'saturnRings':'ringFly'))
   by('f-belt').title=tr('ringFly')+' · '+tr(ring.body.name)
   const watching=!trip&&(!!guide||margin<solarWarning)
   panel.classList.toggle('observing',watching)
   if(guide?.body){
      const body=guide.body
      put(by('f-mode'),tr(body.name)+'  /  '+tr('cloudPass'))
      put(by('f-target'),tr(guide.t<guide.duration?'compressed':'cloudAltitude'))
      put(by('f-distance'),dist(sim.pos.distanceTo(body.centre)-body.r))
   }else if(guide?.ring){
      const planet=guide.planet,approach=guide.t<guide.duration
      put(by('f-mode'),tr(planet.name)+'  /  '+tr('ringFly'))
      put(by('f-target'),tr(approach?'compressed':'ringAltitude'))
      put(by('f-distance'),dist(approach?sim.pos.distanceTo(guide.entry):sim.pos.distanceTo(planet.centre)-planet.r))
   }else if(watching){
      put(by('f-mode'),guide?tr('compressed'):tr(sys.star.name)+'  /  KITE-07')
      put(by('f-target'),tr(guide?'observe':'starSurface'))
      put(by('f-distance'),dist(guide?margin:margin+sys.star.limit-sys.star.r))
   }
   const low=!trip&&sys.planets.find(p=>p.giant&&p.centre.distanceTo(sim.pos)<p.r*1.27)
   if(low){
      warning.hidden=false
      warning.classList.toggle('contact',low.centre.distanceTo(sim.pos)<low.r*1.1)
      put(warning.querySelector('span'),tr(low.name))
      put(remaining,tr('pressureLimit'))
   }else if(!warning.hidden){
      warning.classList.toggle('contact',margin<110)
      put(warning.querySelector('span'),tr('thermal'))
      const key=margin<5?'heatStop':margin<1700?'heatBrake':'heatWarning'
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
    put(by('catalog').querySelector('small'),tr(id?'remoteChart':'solChart'))
    put(sheet.querySelector('.map-key span:last-child'),tr('heatRing'))
    put(by('chart-jump').querySelector('span'),tr('jumpTo',tr(systems[sys.gate.peer.system].name)))
    const atlas=by('moon-atlas')
    atlas.hidden=!sys.moons
    if(sys.moons){
       put(atlas,tr('moonsTotal',sys.moons.length)+' ↗')
       atlas.onclick=openMoons
    }
    const items=by('world-items');items.replaceChildren()
    const addRow=(body,sub,shortcut,action)=>{
       const row=document.createElement('button')
       row.className='map-row'
       row.style.setProperty('--ink',body.color||(sys.star.cool?'#95e4ff':'#ffbf72'))
       row.innerHTML='<i></i><b>'+tr(body.name)+'</b><small>'+tr(sub)+'</small><em>'+shortcut+' ↗</em>'
       row.title=tr(body.name)+' · '+dist(body.centre.distanceTo(sim.pos))
       row.onclick=action
       return row
    }
    items.append(addRow(sys.star,'observe','U',sun))
    if(sys.blackHole)items.append(addRow(nadir,sim.well.mode?'takeOver':'bhObserve','B',blackHole))
    for(const [j,b] of sys.planets.entries()){
       const row=addRow(b,b.giant?'cloudPass':'land',j+1,b.giant?()=>flyby(j):()=>land(j))
       const layout=ringsOf(b)
       if(!layout&&!b.giant){items.append(row);continue}
       const group=document.createElement('div')
       group.className='giant-row';group.append(row)
       const addAction=(key,action,weather=false)=>{
          const btn=document.createElement('button')
          btn.className='storm-launch'+(key==='ringsShort'?' ring-launch':'')
          btn.textContent=tr(key)
          if(weather)btn.classList.add('climate-launch')
          btn.title=tr(b.name)+' · '+tr(key==='ringsShort'?'ringFly':'stormEnter')+' · '+tr(key)
          btn.setAttribute('aria-label',btn.title)
          btn.onclick=action;group.append(btn)
       }
       if(layout)addAction('ringsShort',()=>belt(layout))
       if(b.giant){
          group.classList.add('weather-row')
          addAction(stormNames[b.storm],()=>beginDive(j))
          addAction(events[b.storm],()=>beginDive(j,true),true)
          if(probes[b.storm]){
             group.classList.add('has-probe')
             addAction(probes[b.storm],()=>beginDive(j,2),true)
             const probe=group.lastElementChild
             probe.classList.add('probe-launch')
             probe.title+=' · '+tr(b.storm%2?'modelHypothesis':'irModel')
             probe.setAttribute('aria-label',probe.title)
          }
       }
       items.append(group)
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
function diagram(canvas,sys,sim){
 const c=canvas.getContext('2d'),origin=sys.star.centre
 const range=Math.max(...sys.planets.map(b=>b.orbit.a),origin.distanceTo(sim.pos),origin.distanceTo(sys.gate.centre))
 const scale=395/range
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
 const {star,gate,blackHole}=sys
 c.strokeStyle=star.cool?'#91dbffb8':'#ffb564ac';c.setLineDash([9,6]);c.lineWidth=2.5
 c.beginPath();c.arc(600,477,star.limit*scale,0,2*Math.PI);c.stroke();c.setLineDash([])
 const [x,y]=project(gate.centre),[a,b]=project(sim.pos)
 // Keep orbit positions exact and fan out labels when a moon, gate and planet
 // project to the same pixels on an interplanetary chart.
 const labels=[],boxes=[]
 function mark(name,x,y,color,r){
    labels.push({name,x,y,color,r})
    boxes.push([x,y,r+3,r+3])
 }
 if(blackHole){
    const [bx,by]=project(blackHole.centre)
    c.fillStyle='#01040b';c.strokeStyle=blackHole.color;c.lineWidth=3
    c.beginPath();c.arc(bx,by,10,0,2*Math.PI);c.fill();c.stroke()
    c.beginPath();c.ellipse(bx,by,23,5,-.35,0,2*Math.PI);c.stroke()
    mark(tr('bhName'),bx,by,blackHole.color,21)
 }
 for(const [i,body] of [sys.star,...sys.planets].entries()){
   const [x,y]=project(body.centre),color=body.color||(sys.star.cool?'#95e4ff':'#ffbe66')
   const rad=i===0?sys.star.r*scale:body.satellite?7:Math.max(10,body.r*scale)
   const light=c.createRadialGradient(x,y,.2*rad,x,y,rad*3.2)
   light.addColorStop(0,color+'ba');light.addColorStop(1,color+'00')
   c.fillStyle=light;c.fillRect(x-rad*3.2,y-rad*3.2,rad*6.4,rad*6.4)
   const ball=c.createRadialGradient(x-rad*.31,y-rad*.43,0,x,y,rad*1.1)
   ball.addColorStop(0,'#fff');ball.addColorStop(.45,color);ball.addColorStop(1,i===0?color:'#14304f')
   c.beginPath();c.arc(x,y,rad,0,Math.PI*2);c.fillStyle=ball;c.fill()
   if(ringsOf(body)){
      c.beginPath();c.ellipse(x,y,rad*1.9,rad*.55,-.36,0,2*Math.PI)
      c.strokeStyle=color;c.lineWidth=2;c.stroke()
   }
   mark(tr(body.name),x,y,color,rad)
 }
 c.strokeStyle='#d9b4ff';c.lineWidth=4
 for(const r of [10,17]){c.beginPath();c.arc(x,y,r,0,Math.PI*2);c.stroke()}
 c.beginPath();c.moveTo(x,y);c.lineTo(a,b);c.setLineDash([6,8]);c.stroke();c.setLineDash([])
 mark(tr(systems[gate.peer.system].name),x,y,'#dabdff',18)
 c.save();c.translate(a,b);c.rotate(Math.atan2(sim.forward.x,-sim.forward.z))
 c.beginPath();c.moveTo(0,-20);c.lineTo(13,14);c.lineTo(0,8);c.lineTo(-13,14);c.closePath()
 c.fillStyle='#fff';c.fill();c.restore()
 mark(tr('kite'),a,b,'#f0faff',19)
 c.font='600 27px "Microsoft Yahei", sans-serif'
 for(const {name,x,y,color,r} of labels){
    const hw=c.measureText(name).width*.5+11
    let best=null
    for(const dir of [x<600?-1:1,x<600?1:-1]){
       for(let i=0;i<=22;i++){
          const px=Math.max(hw+4,Math.min(1196-hw,x+dir*(hw+r+8)))
          const py=y+(i%2?-1:1)*Math.ceil(i*.5)*42
          if(py<25||py>950||boxes.some(([u,v,w,h])=>Math.abs(px-u)<hw+w&&Math.abs(py-v)<19+h))continue
          if(!best||best.i>i)best={px,py,i}
          break
       }
    }
    if(!best)continue
    const {px,py}=best
    boxes.push([px,py,hw,19])
    c.strokeStyle=color+'99';c.lineWidth=1.7;c.beginPath();c.moveTo(x,y)
    c.lineTo(px-Math.sign(px-x)*(hw-5),py);c.stroke()
    text(name,px,py+9,color,'center')
 }
}
