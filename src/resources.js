import * as T from 'three'
import {mapFiles} from './map-catalog.js'
import {paintFiles,siteModels} from './earth-catalog.js'
import {quality} from './quality.js'

// Both builds use the same ids. Keep bytes encoded until the route needs them.
function read(id) {
  const element = document.getElementById('vr-' + id)
  if (!element) throw new Error('Missing embedded resource ' + id)
  const url=(quality.mobile&&element.dataset.mobile)||element.dataset.url
  const data = url?null:element.textContent
  element.remove()
  return async ()=>{
     if(url){
        const res=await fetch(url)
        if(!res.ok)throw Error('Asset '+id+' HTTP '+res.status)
        return res.arrayBuffer()
     }
     if(Uint8Array.fromBase64)return Uint8Array.fromBase64(data).buffer
     const raw=atob(data),bytes=new Uint8Array(raw.length)
     for(let i=0;i<raw.length;i++)bytes[i]=raw.charCodeAt(i)
     return bytes.buffer
  }
}

// Do not read, decode or fetch atlas pictures during startup. The small
// reader keeps the original compressed bytes available for a return visit.
const firstSolarMap=13
const paintReaders=new Map()
export function readPaint(name){
 const index=paintFiles.indexOf(name)
 if(index<0)throw Error('Unknown Earth texture '+name)
 if(!paintReaders.has(name))paintReaders.set(name,read(firstSolarMap+mapFiles.length+index))
 return paintReaders.get(name)()
}

export function readSiteModel(name){
 const index=siteModels.indexOf(name)
 if(index<0)throw Error('Unknown Earth model '+name)
 const key='mesh/'+name
 if(!paintReaders.has(key))paintReaders.set(key,read(firstSolarMap+mapFiles.length+paintFiles.length+index))
 return paintReaders.get(key)()
}

export function readResources() {
  return {
    models: [0, 1].map(read),
    rocks: [2, 3, 4].map(read),
    cabin: [5, 6, 7].map(read),
    infallSound: read(8), earth: [9,10,11,12].map(read),
    solarMaps: mapFiles.map((_,i)=>read(i+firstSolarMap))
  }
}

// Preserve the same texture objects in uniforms and cloned materials while
// streaming. A flat normal and neutral ARM keep the lighting valid meanwhile.
export function surfaceMaps(images,setup,mobileSide=1024){
 const maps=images.map((_,i)=>{
    const c=document.createElement('canvas');c.width=c.height=1
    const ctx=c.getContext('2d')
    ctx.fillStyle=['#888581','#8080ff','#ffb02e'][i];ctx.fillRect(0,0,1,1)
    const tex=new T.CanvasTexture(c)
    setup(tex,i)
    tex.anisotropy=Math.min(tex.anisotropy,quality.anisotropy)
    return tex
 })
 let pending
 async function update(){
    for(const [i,read] of images.entries()){
       if(!read)continue
       const url=URL.createObjectURL(new Blob([await read()],{type:'image/jpeg'}))
       try{
          const image=new Image();image.src=url;await image.decode()
          let source=image
          if(quality.mobile&&Math.max(image.width,image.height)>mobileSide){
             const k=mobileSide/Math.max(image.width,image.height)
             source=document.createElement('canvas')
             source.width=Math.round(image.width*k);source.height=Math.round(image.height*k)
             source.getContext('2d').drawImage(image,0,0,source.width,source.height)
          }
          maps[i].dispose() // The placeholder may already have immutable 1x1 GPU storage.
          maps[i].image=source;maps[i].needsUpdate=true;images[i]=null
       }finally{URL.revokeObjectURL(url)}
    }
 }
 return {maps,load:()=>pending??=update().catch(e=>{pending=null;console.warn('Texture load deferred',e)})}
}
