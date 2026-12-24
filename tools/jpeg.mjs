import assert from 'node:assert/strict'
import {execFileSync} from 'node:child_process'
import {createHash} from 'node:crypto'
import {existsSync,mkdirSync,readFileSync,renameSync,writeFileSync} from 'node:fs'
import {join} from 'node:path'

const digest=data=>createHash('sha256').update(data).digest('hex')
const stamp='Veylora Rift balanced JPEG v1'
const marked=data=>data.subarray(0,1024).includes(stamp)

// A build from an extracted release needs neither ImageMagick nor a second
// lossy pass. Original files only ever travel to the encoder through stdin.
export function packJpeg(images,exe,cacheRoot){
 const pending=images.filter(item=>!marked(item.data))
 if(!pending.length)return
 const run=(args,input)=>execFileSync(exe,args,{input,maxBuffer:64*1024**2,windowsHide:true})
 const version=run(['-version'])
 const cache=join(cacheRoot,'jpeg-'+digest(version))
 mkdirSync(cache,{recursive:true})
 const size=data=>run(['identify','-ping','-format','%wx%h','jpeg:-'],data).toString()
 let saved=0,hits=0
 for(const item of pending){
    const raw=item.data
    const quality=item.technical?90:86
    const file=join(cache,quality+'-'+digest(raw)+'.jpg')
    let jpg
    if(existsSync(file)){
       jpg=readFileSync(file);hits++
    }else{
       jpg=run(['jpeg:-','-sampling-factor','4:2:0','-quality',String(quality),
          '-define','jpeg:optimize-coding=true','-set','comment',stamp,'jpeg:-'],raw)
       assert.equal(size(jpg),size(raw),'JPEG dimensions changed')
       assert(marked(jpg),'Missing compression marker')
       const tmp=file+'.'+process.pid+'.tmp'
       writeFileSync(tmp,jpg,{flag:'wx'})
       renameSync(tmp,file)
    }
    assert(jpg.readUInt16BE(0)===0xffd8&&jpg.readUInt16BE(jpg.length-2)===0xffd9&&marked(jpg),
       'Invalid cached JPEG: '+file)
    if(jpg.length<raw.length){
       item.data=jpg
       saved+=raw.length-jpg.length
    }
 }
 console.log('Balanced JPEG ·',pending.length,'images ·',hits,'cached · saved',(saved/1048576).toFixed(2),'MiB before embedding')
}
