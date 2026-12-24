import assert from 'node:assert/strict'
import {execFileSync} from 'node:child_process'
import {createHash} from 'node:crypto'
import {existsSync,mkdirSync,mkdtempSync,readFileSync,writeFileSync,renameSync,unlinkSync,rmdirSync} from 'node:fs'
import {join,resolve} from 'node:path'
import {tmpdir} from 'node:os'

const digest=data=>createHash('sha256').update(data).digest('hex')

// Batch only original PNGs, including identical images shared by models.
export function packPng(images,exe,cacheRoot){
 const pending=new Map()
 for(const item of images){
    const raw=item.data,hash=digest(raw)
    if(item.image.extras?.veyloraMedium===hash)continue
    if(!pending.has(hash))pending.set(hash,{raw,hash,items:[]})
    pending.get(hash).items.push(item)
 }
 if(!pending.size)return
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
    const hash=digest(j.png)
    for(const item of j.items){
       item.data=j.png
       item.image.extras={...item.image.extras,veyloraMedium:hash}
       saved+=j.raw.length-j.png.length
    }
 }
 console.log('litepng medium ·',jobs.length,'PNGs ·',jobs.length-miss.length,'cached · saved',(saved/1048576).toFixed(2),'MiB before embedding')
}
function validate(raw,png){
 assert(png.length<=raw.length&&png.subarray(0,24).equals(raw.subarray(0,24))&&
    png.subarray(-8).toString('hex')==='49454e44ae426082','Invalid litepng output')
}
