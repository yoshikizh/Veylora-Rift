import {messages} from './messages.js'

export const locales=['en','ja','zh-CN']
const options=[['EN','English'],['日本語','日本語'],['中文','简体中文']]
const storageKey='veylora-rift.language'
const listeners=[]
export let language='en'
let column=0

export function tr(key,...values){
 const row=messages[key]
 if(!row)throw new Error('Unknown UI message '+key)
 const text=row[column]
 return values.length?text.replace(/\{(\d+)\}/g,(_,i)=>values[i]):text
}

// Static labels are refreshed only at creation and on language changes.
// Dynamic views keep their current simulation state and repaint their text.
export function onLanguageChange(fn){listeners.push(fn)}
export function bindUI(root=document){
 for(const group of root.querySelectorAll('.languages')){
   group.setAttribute('role','group')
   group.setAttribute('aria-label',tr('language'))
   if(!group.childElementCount){
     options.forEach(([label,name],i)=>{
       const btn=document.createElement('button')
       btn.type='button';btn.lang=locales[i];btn.title=name
       btn.textContent=label;btn.setAttribute('aria-label',name)
       btn.onclick=e=>{
         setLanguage(btn.lang)
         if(e.detail)btn.blur()
       }
       group.append(btn)
     })
     // Space and Enter belong to the focused picker, not the ship.
     group.onkeydown=e=>{if(e.code==='Space'||e.code==='Enter')e.stopPropagation()}
   }
   for(const btn of group.children)btn.setAttribute('aria-pressed',String(btn.lang===language))
 }
 for(const el of root.querySelectorAll('[data-t]'))el.textContent=tr(el.dataset.t)
 for(const el of root.querySelectorAll('[data-label]'))el.setAttribute('aria-label',tr(el.dataset.label))
 for(const el of root.querySelectorAll('[data-tip]')){
    const {tip,shortcut}=el.dataset
    el.title=tr(tip)+(shortcut?' ('+shortcut+')':'')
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
 let saved
 try{saved=localStorage.getItem(storageKey)}catch{/* stay in English */}
 setLanguage(locales.includes(saved)?saved:'en',false)
}
