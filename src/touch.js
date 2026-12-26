import {handheld} from './i18n.js'

const by=id=>document.getElementById(id)
const glyph=d=>'<svg class="touch-glyph" aria-hidden="true" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.8" stroke-linecap="round" stroke-linejoin="round"><path d="'+d+'"/></svg>'

// Move the actual controls, keeping their current click handlers and ARIA states.
// The desktop layout gets them back if a narrow window grows wider.
export function arrangeDeck(){
 const deck=by('f-bottom'),map=by('system-map'),camera=by('f-camera')
 const actions={
   'f-camera':'M3 18v-5a9 9 0 0 1 18 0v5H3Zm0-5 6 1 2 4m10-5-6 1-2 4M12 4v4',
   'f-assist':'M12 2 3 21l9-5 9 5L12 2Z',
   'f-dive':'M4 6l8 7 8-7M4 12l8 7 8-7',
   'f-weather':'M2 9h14a3 3 0 1 0-3-3M2 13h18a2 2 0 1 1-2 2M3 17h7a2 2 0 1 1-2 2',
   'f-climb':'M4 18l8-7 8 7M4 12l8-7 8 7',
   'bh-dive':'M4 6l8 7 8-7M4 12l8 7 8-7',
   'bh-escape':'M4 18l8-7 8 7M4 12l8-7 8 7'
 }
 const thrust={
   KeyW:'M5 16l7-8 7 8',KeyS:'M5 8l7 8 7-8',
   ShiftLeft:'M5 13l7-8 7 8M5 19l7-8 7 8',
   KeyX:'M7 3h10l4 4v10l-4 4H7l-4-4V7l4-4ZM8 12h8',
   KeyQ:'M4 4v6h6M4 10a8 8 0 1 1 1 7',
   KeyE:'M20 4v6h-6m6 0a8 8 0 1 0-1 7'
 }
 for(const [id,path] of Object.entries(actions))by(id).insertAdjacentHTML('afterbegin',glyph(path))
 for(const b of by('fly-readings').querySelectorAll('[data-hold]')){
    b.insertAdjacentHTML('afterbegin',glyph(thrust[b.dataset.hold]))
    b.firstElementChild.setAttribute('focusable','false')
 }
 function arrange(){
    if(handheld.matches){deck.prepend(map);deck.append(camera)}
    else if(camera.parentNode===deck){
       by('f-sound').before(camera)
       by('f-sun').before(map)
    }
 }
 arrange()
 handheld.addEventListener('change',arrange)
}

// A floating stick is relative to the thumb's starting point. Clamp the vector
// as a circle so diagonal manoeuvres don't turn faster than straight ones.
export function steerTouch(drag,x,y,width,height){
 const radius=Math.max(42,Math.min(68,Math.min(width,height)*.14))
 const dx=x-drag.x0,dy=y-drag.y0,length=Math.hypot(dx,dy)
 const dead=drag.hold?10:5
 const scale=Math.min(1,Math.max(0,(length-dead)/(radius-dead)))/(length||1)
 drag.dx=dx*scale;drag.dy=dy*scale
 drag.x=drag.x0+drag.dx*radius;drag.y=drag.y0+drag.dy*radius
 drag.radius=radius
}

// Map the inner part of the stick to walking and blend into the existing
// run speed at the rim. Normalise diagonals before applying either speed.
export function walkingAxes(dx,dy,radius){
 const length=Math.hypot(dx,dy)
 const r=Math.min(1,length/radius)
 const run=r>.67
 const speed=run?(1.48+(4.6-1.48)*(r-.67)/.33)/4.6:Math.max(0,(r-.1)/.57)
 const k=speed/(length||1)
 return {x:dx*k,z:-dy*k,run}
}

export function walkStick(el,take){
 const knob=el.querySelector('b')
 let pointer=null,rect
 const axes={x:0,z:0,run:false,reset}
 function reset(){
    pointer=null;axes.x=axes.z=0;axes.run=false
    knob.style.transform='';el.classList.remove('engaged','running')
 }
 function move(e){
    if(e.pointerId!==pointer)return
    const x=e.clientX-rect.left-rect.width/2,y=e.clientY-rect.top-rect.height/2
    const r=rect.width*.365
    const k=Math.min(1,r/(Math.hypot(x,y)||1))
    Object.assign(axes,walkingAxes(x,y,r))
    knob.style.transform='translate('+x*k+'px,'+y*k+'px)'
    el.classList.toggle('running',axes.run)
 }
 el.onpointerdown=e=>{
    if(pointer!==null)return
    e.preventDefault();take()
    rect=el.getBoundingClientRect()
    pointer=e.pointerId
    el.setPointerCapture(pointer);el.classList.add('engaged')
    move(e)
 }
 el.onpointermove=move
 el.onpointerup=el.onpointercancel=el.onlostpointercapture=e=>{
    if(e.pointerId===pointer)reset()
 }
 return axes
}
