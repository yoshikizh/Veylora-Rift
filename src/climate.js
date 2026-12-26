import {tr,onLanguageChange} from './i18n.js'
import {fieldWeather} from './surface-weather.js'
import {remoteView} from './remote-weather.js'

// Observational basis. Event strength, particle sizes and time are compressed.
// Local vs remote is significant: Jezero isn't the winter south pole and
// the sulfuric acid droplets belong in Venus's cloud layer.
// https://www.jpl.nasa.gov/news/nasa-observations-point-to-dry-ice-snowfall-on-mars/
// https://www.jpl.nasa.gov/news/nasa-explores-a-winter-wonderland-on-mars/
// https://science.nasa.gov/resource/mars-report-perseverance-rover-captures-dust-devils-whirling-across-mars/
// https://www.esa.int/articles/about-us/directorates/science/venus-express/new-details-on-venusian-clouds-revealed
// https://ntrs.nasa.gov/api/citations/19760003845/downloads/19760003845.pdf#page=30
// Meteoroid ejecta can occur in vacuum. The scaled-up experiments on
// small, airless moons illustrate ballistic motion, not detected weather.
// https://science.nasa.gov/mercury/facts/
// https://science.nasa.gov/mission/ladee/outcome/
// Water and sulfur plumes, hydrocarbon rain, polar outbursts and UV belts.
// https://science.nasa.gov/photojournal/eruption-of-pele/
// https://science.nasa.gov/photojournal/distribution-of-sulfur-dioxide-frost-on-io/
// https://science.nasa.gov/mission/cassini/science/enceladus/
// https://science.nasa.gov/image-article/apod-2011-april-1-its-raining-on-titan/
// https://science.nasa.gov/saturn/moons/titan/facts/
// https://science.nasa.gov/photojournal/tritons-volcanic-plumes/
// https://science.nasa.gov/asset/hubble/ganymede-aurorae-stis/
// https://science.nasa.gov/missions/webb/nasas-webb-finds-carbon-source-on-surface-of-jupiters-moon-europa/

// https://www.jpl.nasa.gov/images/pia25739-curiosity-views-first-martian-sun-rays/
// https://www.nasa.gov/solar-system/new-research-reveals-fluctuating-atmosphere-of-jupiters-volcanic-moon/
const solar=[
 ['wxSodium','wxImpact'],['wxVeil','wxAcid'],['wxSquall','wxRain','wxBreeze'],['wxDust','wxDryIce','wxThaw','wxSand','wxSunrays']
]
const sirius=[
 ['wxRain','wxSquall','wxBreeze'],['wxSand','wxDust'],['wxAurora','wxSnow'],
 ['wxBreeze','wxSquall'],['wxAsh'],['wxGlow','wxBreeze','wxRain']
]
const moons={
 Titan:['wxMethane','wxBreeze'],Io:['wxIo','wxEclipse','wxImpact'],Enceladus:['wxIceJet','wxImpact'],
 Triton:['wxNitrogen'],Ganymede:['wxAurora','wxImpact'],Europa:['wxPossible','wxImpact']
}
const away={wxSodium:'wxSodiumNote',wxThaw:'wxThawNote',wxDryIce:'wxSnowNote',wxAcid:'wxAcidNote'}
export function climates(site){
 return (site.satellite?(moons[site.name]||['wxImpact']):site.solarIndex==null?sirius[site.slot]:solar[site.solarIndex])
}
export function confidence(site,event){
 if(event in away)return 'wxRemote'
 if(event==='wxPossible')return 'modelHypothesis'
 if(event==='wxImpact')return 'wxVacuum'
 if(event==='wxEclipse')return 'wxUmbra'
 if(event==='wxSunrays')return 'wxTwilight'
 if(site.name==='Ganymede'&&event==='wxAurora')return 'wxFalse'
 return !site.satellite&&site.solarIndex==null?'fictionModel':'wxLocal'
}

export function climateControl({renderer,cam,audio,clear,prepare,blocked}){
 const $=id=>document.getElementById(id)
 const surface=$('surface')
 surface.insertAdjacentHTML('beforeend',`
  <div id="wx-hud" hidden>
    <button class="glass" id="wx-open" aria-expanded="false" aria-controls="wx-panel">
      <svg viewBox="0 0 24 24" width="18" height="18" stroke="currentColor" stroke-width="1.7" fill="none" stroke-linecap="round" aria-hidden="true">
        <path d="M2 8h13a3 3 0 1 0-3-3M3 12h17a2 2 0 1 1-2 2M5 16h6a3 3 0 1 1-3 3"/>
      </svg><span></span><kbd>Y</kbd>
    </button>
    <div id="wx-panel" role="group" hidden>
      <header><strong></strong><button type="button">×</button></header>
      <div id="wx-list"></div>
    </div>
    <div id="wx-caption" aria-live="polite" hidden>
      <small></small><strong></strong><span></span>
    </div>
    <button id="wx-back" class="glass" hidden><span></span><kbd>R</kbd></button>
  </div>`)
 const hud=$('wx-hud'),btn=$('wx-open'),panel=$('wx-panel'),caption=$('wx-caption')
 const list=$('wx-list'),back=$('wx-back')
 let w,level,current='',fx=null,remote=null,info=0,lift=0
 function close(){
    panel.hidden=true;btn.setAttribute('aria-expanded','false')
    if(current&&(remote||info>0))caption.hidden=false
 }
 function labels(){
    btn.title=tr('eventsMenu')
    btn.querySelector('span').textContent=tr(current||'weatherKey')
    btn.classList.toggle('active',!!current)
    panel.setAttribute('aria-label',tr('eventsMenu'))
    panel.querySelector('strong').textContent=tr('eventsMenu')
    panel.querySelector('header button').setAttribute('aria-label',tr('wonderClose'))
    back.querySelector('span').textContent=tr('wxBack')
    if(!w)return
    list.replaceChildren()
    for(const key of [...climates(w),...(current?['wxNormal']:[])]){
       const item=document.createElement('button')
       item.type='button'
       const name=document.createElement('b'),category=document.createElement('small')
       name.textContent=tr(key);item.append(name)
       if(key!=='wxNormal'){
          category.textContent=tr(confidence(w,key))
          item.append(category);item.setAttribute('aria-pressed',String(key===current))
       }
       item.onclick=()=>choose(key===current||key==='wxNormal'?'':key)
       list.append(item)
    }
    if(current){
       caption.querySelector('small').textContent=tr(confidence(w,current))
       caption.querySelector('strong').textContent=tr(current)
       caption.querySelector('span').textContent=away[current]?tr(away[current]):''
    }
 }
 function stop(){
    fx?.dispose();remote?.dispose();fx=remote=null;current='';info=0
    surface.classList.remove('wx-away')
    back.hidden=caption.hidden=true
    close()
 }
 function choose(id){
    if(blocked())return
    stop();prepare();clear()
    current=id
    if(id in away){
       remote=remoteView(id,renderer)
       surface.classList.add('wx-away');back.hidden=false
    }else if(id)fx=fieldWeather(w,id,level)
    info=id?5.9:0
    caption.hidden=!id
    labels();audio.cue('click')
 }
 function toggle(){
    if(hud.hidden||blocked())return
    if(!panel.hidden){close();return}
    prepare();clear();labels()
    btn.setAttribute('aria-expanded','true')
    panel.hidden=false;caption.hidden=true
    audio.cue('click')
 }
 function phase(site,terrain,m){
    const available=m==='park'||m==='walk'
    const transferring=m==='exit'||m==='enter'
    if(!available&&!transferring||site!==w||remote)stop()
    hud.hidden=!available
    w=available?site:transferring?w:null
    level=available?terrain:transferring?level:null
    if(m!=='park')lift=0
    close();if(available)labels()
 }
 function key(code){
    if(code==='KeyY'){toggle();return true}
    if(!panel.hidden){close();if(code==='Escape')return true}
    if(!remote)return false
    if(code==='KeyR')choose('')
    return true
 }
 function tick(dt){
    if(!remote&&info>0&&(info-=dt)<=0)caption.hidden=true
    if(remote)return remote.tick(cam,dt)
    lift+=((fx?.lift||0)-lift)*(1-Math.exp(-dt*3.6))
    if(fx?.update(cam,dt)&&dt>0)audio.cue('thunder')
 }
 btn.onclick=()=>{toggle();btn.blur()}
 panel.querySelector('header button').onclick=close
 back.onclick=()=>choose('')
 onLanguageChange(labels)
 labels()
 return {phase,key,close,stop(){stop();labels()},tick,look:(x,y)=>remote?.look(x,y),wheel:d=>remote?.wheel(d),
    get open(){return !panel.hidden},get remote(){return !!remote},
    get lift(){return lift},get wind(){return fx?.wind||0},get surf(){return fx?.surf||0}}
}
