import * as T from 'three'
import {mapFiles} from './map-catalog.js'
import {paintFiles,siteModels,animalMaps} from './earth-catalog.js'
import {quality} from './quality.js'
import {stream,bootProgress} from './streaming.js'

// Both builds use the same ids. Keep bytes encoded until the route needs them.
function read(id) {
  const element = document.getElementById('vr-' + id)
  if (!element) throw new Error('Missing embedded resource ' + id)
  const url=(quality.mobile&&element.dataset.mobile)||element.dataset.url
  const data = url?null:element.textContent,size=Number(element.dataset.bytes)
  element.remove()
  const load=async progress=>{
     if(url){
        const res=await fetch(url,{priority:String(id).startsWith('hi-')?'low':id==='orbit'?'high':'auto'})
        if(!res.ok)throw Error('Asset '+id+' HTTP '+res.status)
        if(size&&progress&&res.body){
           const input=res.body.getReader(),bytes=new Uint8Array(size)
           let offset=0
           for(;;){
              const {done,value}=await input.read()
              if(done)break
              bytes.set(value,offset);offset+=value.length;progress(offset/size)
           }
           if(offset!==size)throw Error('Incomplete model '+id)
           return bytes.buffer
        }
        return res.arrayBuffer()
     }
     if(Uint8Array.fromBase64)return Uint8Array.fromBase64(data).buffer
     const raw=atob(data),bytes=new Uint8Array(raw.length)
     for(let i=0;i<raw.length;i++)bytes[i]=raw.charCodeAt(i)
     return bytes.buffer
  }
  load.id=id
  return load
}

export async function startModels(models,loader){
 const done=[0,0]
 function mark(id,value){
    done[id]=value
    bootProgress(5+40*(done[0]+done[1]))
 }
 const transfers=models.map((read,id)=>read(f=>mark(id,.84*f)))
 async function open(transfer,id){
    const data=await transfer
    mark(id,.84)
    const stream=new Blob([data]).stream().pipeThrough(new DecompressionStream('gzip'))
    const model=await loader.parseAsync(await new Response(stream).arrayBuffer(),'')
    mark(id,1)
    return model
 }
 bootProgress(5)
 // Keep the network parallel even when memory limits require serial parsing.
 if(!quality.modest)return Promise.all(transfers.map(open))
 const buffers=await Promise.all(transfers)
 return [await open(buffers[0],0),await open(buffers[1],1)]
}

// Swap the source on the texture itself: shared materials, suit animations,
// wireframe and the flight scene all continue to use the same objects.
export function modelDetail(gltf,index){
 const jobs=[]
 for(const [i,image] of gltf.parser.json.images.entries()){
    const id='hi-'+index+'-'+i
    if(!document.getElementById('vr-'+id))continue
    const readImage=read(id)
    const textures=new Set()
    for(const [texture,ref] of gltf.parser.associations){
       if(texture.isTexture&&gltf.parser.json.textures[ref.textures]?.source===i)textures.add(texture)
    }
    if(!textures.size)continue
    const job=stream('streamHD',async()=>{
       const blob=new Blob([await readImage()])
       let source
       if(typeof createImageBitmap==='function'){
          source=await createImageBitmap(blob,{colorSpaceConversion:'none',premultiplyAlpha:'none'})
       }else{
          const url=URL.createObjectURL(blob)
          try{source=new Image();source.src=url;await source.decode()}finally{URL.revokeObjectURL(url)}
       }
       const old=new Set([...textures].map(tex=>tex.image))
       for(const tex of textures){tex.dispose();tex.image=source;tex.needsUpdate=true}
       for(const image of old)image.close?.()
    })
    if(/Skin|Color|Albedo/.test(image.name))jobs.unshift(job)
    else jobs.push(job)
 }
 // Bound peak memory and leave connections for a destination selected mid-load.
 return async()=>{for(const job of jobs)await job()}
}

const previews=new Map()
export async function prepareOrbit(){
 if(!document.getElementById('vr-orbit'))return
 const data=await read('orbit')()
 const mips=JSON.parse(new TextDecoder().decode(data))
 await Promise.all(Object.entries(mips).map(async([id,src])=>{
    const texture=previews.get(Number(id))
    if(!texture)return
    const image=new Image()
    image.src='data:image/jpeg;base64,'+src
    await image.decode()
    if(texture.image.width!==1)return
    texture.dispose();texture.image=image;texture.needsUpdate=true
 }))
 previews.clear()
}

// Do not read, decode or fetch atlas pictures during startup. The small
// reader keeps the original compressed bytes available for a return visit.
const firstSolarMap=13
const atlasNames=[...paintFiles,...siteModels.map(name=>'mesh/'+name),...Object.values(animalMaps)]
const paintReaders=new Map()
export function readPaint(name){
 const index=atlasNames.indexOf(name)
 if(index<0)throw Error('Unknown Earth resource '+name)
 if(!paintReaders.has(name))paintReaders.set(name,read(firstSolarMap+mapFiles.length+index))
 return paintReaders.get(name)()
}
export function readSiteModel(name){
 return readPaint('mesh/'+name)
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
export function surfaceMaps(images,setup,mobileSide=1024,label='streamMaps'){
 const maps=images.map((_,i)=>{
    const c=document.createElement('canvas');c.width=c.height=1
    const ctx=c.getContext('2d')
    ctx.fillStyle=['#888581','#8080ff','#ffb02e'][i];ctx.fillRect(0,0,1,1)
    const tex=new T.CanvasTexture(c)
    if(images[i]&&document.getElementById('vr-orbit'))previews.set(images[i].id,tex)
    setup(tex,i)
    tex.anisotropy=Math.min(tex.anisotropy,quality.anisotropy)
    return tex
 })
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
 return {maps,load:stream(label,update)}
}
