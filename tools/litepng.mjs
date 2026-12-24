import assert from 'node:assert/strict'
import {execFileSync} from 'node:child_process'
import {createHash} from 'node:crypto'
import {existsSync,mkdirSync,mkdtempSync,readFileSync,writeFileSync,renameSync,unlinkSync,rmdirSync} from 'node:fs'
import {join,resolve} from 'node:path'
import {tmpdir} from 'node:os'

const digest=data=>createHash('sha256').update(data).digest('hex')
const align=n=>Math.ceil(n/4)*4
const bytes=(bin,v)=>bin.subarray(v.byteOffset||0,(v.byteOffset||0)+v.byteLength)

// Replace only image bufferViews. Retain the order, offsets within views,
// alignment and all non-image bytes (including animation and skin data).
function rebuild({source,doc,bin,images}){
 const pieces=[]
 let from=0,delta=0
 for(const [id,v] of [...doc.bufferViews.entries()].sort((a,b)=>(a[1].byteOffset||0)-(b[1].byteOffset||0))){
   const start=v.byteOffset||0
   assert(v.buffer===0&&start>=from,'Overlapping image bufferViews')
   v.byteOffset=start+delta
   const img=images.get(id)
   if(!img)continue
   const data=img.file.png
   pieces.push(bin.subarray(from,start),data,Buffer.alloc(align(data.length)-data.length))
   from=start+align(v.byteLength)
   delta+=align(data.length)-align(v.byteLength)
   v.byteLength=data.length
   img.ref.extras={...img.ref.extras,veyloraMedium:digest(data)}
 }
 pieces.push(bin.subarray(from))
 const binary=Buffer.concat(pieces)
 doc.buffers[0].byteLength+=delta
 assert.equal(align(doc.buffers[0].byteLength),binary.length)
 const json=Buffer.from(JSON.stringify(doc)),end=20+align(json.length)
 const head=Buffer.alloc(end+8,32)
 source.copy(head,0,0,20)
 head.writeUInt32LE(head.length+binary.length,8)
 head.writeUInt32LE(end-20,12)
 json.copy(head,20)
 head.writeUInt32LE(binary.length,end)
 head.writeUInt32LE(0x004e4942,end+4)
 const prior=JSON.parse(source.subarray(20,20+source.readUInt32LE(12)))
 doc.bufferViews.forEach((v,i)=>{
    const want=images.get(i)?.file.png??bytes(bin,prior.bufferViews[i])
    assert(bytes(binary,v).equals(want),'GLB view mismatch at '+i)
 })
 return Buffer.concat([head,binary])
}

// Local builds can opt in with LITEPNG_BIN. Extracted release assets already
// carry the digest of each optimized image, even on a machine without the CLI.
export function packPng(models,exe,cacheRoot){
 const pending=new Map()
 const work=models.map(source=>{
    const end=20+source.readUInt32LE(12)
    assert(source.toString('ascii',0,4)==='glTF'&&source.readUInt32LE(end+4)===0x004e4942)
    const doc=JSON.parse(source.subarray(20,end)),bin=source.subarray(end+8),images=new Map()
    for(const ref of doc.images??[]){
       if(ref.mimeType!=='image/png'||ref.bufferView===undefined)continue
       const raw=bytes(bin,doc.bufferViews[ref.bufferView]),hash=digest(raw)
       if(ref.extras?.veyloraMedium===hash)continue
       if(!pending.has(hash))pending.set(hash,{raw,hash})
       images.set(ref.bufferView,{ref,file:pending.get(hash)})
    }
    return {source,doc,bin,images}
 })
 if(!pending.size)return models
 const tool=resolve(exe),cache=join(cacheRoot,'medium-'+digest(readFileSync(tool)))
 mkdirSync(cache,{recursive:true})
 const jobs=[...pending.values()]
 const miss=jobs.filter(item=>{
   item.path=join(cache,item.hash+'.png')
   return !existsSync(item.path)
 })
 if(miss.length){
    const dir=mkdtempSync(join(tmpdir(),'veylora-png-'))
    const paths=miss.map(j=>join(dir,j.hash+'.png'))
    try{
       miss.forEach((j,i)=>writeFileSync(paths[i],j.raw,{flag:'wx'}))
       execFileSync(tool,['-q','medium','-j','5','--overwrite',...paths],{windowsHide:true,stdio:['ignore','pipe','inherit']})
       for(const [i,j] of miss.entries()){
          const result=readFileSync(paths[i])
          validate(j.raw,result)
          const part=j.path+'.'+process.pid+'.tmp'
          writeFileSync(part,result,{flag:'wx'})
          renameSync(part,j.path)
       }
    }finally{
       for(const file of paths)if(existsSync(file))unlinkSync(file)
       rmdirSync(dir)
    }
 }
 let saved=0
 for(const j of jobs){
    j.png=readFileSync(j.path)
    validate(j.raw,j.png)
    saved+=j.raw.length-j.png.length
 }
 console.log('litepng medium ·',jobs.length,'PNGs ·',jobs.length-miss.length,'cached · saved',(saved/1048576).toFixed(2),'MiB before embedding')
 return work.map(item=>item.images.size?rebuild(item):item.source)
}
function validate(raw,png){
 assert(png.length<=raw.length&&png.subarray(0,24).equals(raw.subarray(0,24))&&
    png.subarray(-8).toString('hex')==='49454e44ae426082','Invalid litepng output')
}
