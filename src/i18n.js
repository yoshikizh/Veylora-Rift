import {messages,touchMessages} from './messages.js'
import {chapterText} from './chapter-text.js'

// Keep the touch deck on rotation. Narrow portrait windows also get a preview.
export const handheld=typeof matchMedia==='function'
  ? matchMedia('(pointer:coarse), (max-width:740px) and (orientation:portrait)')
  : {matches:false}

// Column order also applies to place names and touch controls.
const options=[
 ['en','English','EN'],['ja','日本語','日本語'],['zh-CN','简体中文','简中'],['zh-TW','繁體中文','繁中'],
 ['es','Español','ES'],['fr','Français','FR'],['de','Deutsch','DE'],['pt-BR','Português (Brasil)','PT-BR'],
 ['ko','한국어','한국어'],['ru','Русский','RU']
]
export const locales=options.map(([code])=>code)
const storageKey='veylora-rift.language'
const listeners=[]
export let language='en'
let column=0

export function tr(key,...values){
 const row=(handheld.matches&&touchMessages[key])||messages[key]||chapterText[key]
 if(!row)throw new Error('Unknown UI message '+key)
 const text=row[column]
 return values.length?text.replace(/\{(\d+)\}/g,(_,i)=>values[i]):text
}

// Static labels are refreshed only at creation and on language changes.
// Dynamic views keep their current simulation state and repaint their text.
export function onLanguageChange(fn){listeners.push(fn)}
export function bindUI(root=document){
 for(const group of root.querySelectorAll('.languages')){
   let select=group.querySelector('select')
   if(!select){
     const icon=document.createElement('span')
     icon.setAttribute('aria-hidden','true')
     select=document.createElement('select')
     for(const [code,name] of options){
        const option=new Option(name,code)
        option.lang=code;select.add(option)
     }
     // Native lists support touch, type-ahead and assistive technology.
     // Arrow keys and type-ahead must not steer or start the ship.
     let pointer=false
     select.onpointerdown=()=>{pointer=true}
     select.onkeydown=e=>{
       pointer=false;e.stopPropagation()
       if(e.key==='Escape')select.blur()
     }
     select.onchange=()=>{
       setLanguage(select.value)
       if(pointer)select.blur()
     }
     group.replaceChildren(icon,select)
   }
   select.value=language
   select.setAttribute('aria-label',tr('language'))
   group.firstElementChild.textContent=options[column][2]
   group.title=tr('language')+' · '+options[column][1]
 }
 for(const el of root.querySelectorAll('[data-t]'))el.textContent=tr(el.dataset.t)
 for(const el of root.querySelectorAll('[data-label]'))el.setAttribute('aria-label',tr(el.dataset.label))
 for(const el of root.querySelectorAll('[data-tip]')){
    const {tip,shortcut}=el.dataset
    el.title=tr(tip)+(shortcut&&!handheld.matches?' ('+shortcut+')':'')
 }
}
export function setLanguage(code,persist=true){
 const next=locales.indexOf(code)
 if(next===-1)return
 column=next;language=code
 if(persist)try{localStorage.setItem(storageKey,code)}catch{/* file URLs can disallow storage */}
 if(typeof document!=='undefined'){
   document.documentElement.lang=language
   const version=document.querySelector('meta[name="vey-release"]').content
   document.title='Veylora Rift'+(column?' · '+tr('localTitle'):'')+' | DEV v'+version
   bindUI()
 }
 for(const render of listeners)render()
}
export function initLanguage(){
 const layout=()=>document.documentElement.classList.toggle('handheld',handheld.matches)
 layout()
 handheld.addEventListener('change',()=>{layout();setLanguage(language,false)})
 let saved
 try{saved=localStorage.getItem(storageKey)}catch{/* stay in English */}
 setLanguage(locales.includes(saved)?saved:'en',false)
}
