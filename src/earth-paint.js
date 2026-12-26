import * as T from 'three'
import {quality} from './quality.js'
import {readPaint} from './resources.js'
import {paintSets} from './earth-catalog.js'
import {surfaces} from './earth-surfaces.js'
import {ornament} from './earth-ornament.js'
import {seeded} from './dynamics.js'

const groups={ashlar:'stone',brick:'brick',paving:'paving',slab:'cut',plaster:'cut',
 marble:'marble',timber:'wood',turf:'turf',bough:'spray',forest:'spray'}
for(const [name,value] of Object.entries(surfaces))groups[name]=value.id
const canvas=(w,h=w)=>{
 const el=document.createElement('canvas')
 el.width=w;el.height=h
 return el
}

export async function picture(name){
 const image=new Image()
 const url=URL.createObjectURL(new Blob([await readPaint(name)],{type:'image/jpeg'}))
 try{
    image.src=url
    await image.decode()
    const side=quality.modest?512:name.endsWith('_2k')?1024:640
    if(!quality.mobile||image.width<=side)return image
    const out=canvas(side,side)
    const ctx=out.getContext('2d')
    ctx.imageSmoothingQuality='high'
    ctx.drawImage(image,0,0,side,side)
    return out
 }finally{URL.revokeObjectURL(url)}
}

// Isolate the sprays on the left of the photographic foliage atlas. Keep
// RGB along partially covered edges, clear the unrelated bark UVs on the right.
function cutting([leaves,coverage]){
 const w=Math.floor(leaves.width*.447),h=leaves.height
 const out=canvas(w,h),ctx=out.getContext('2d',{willReadFrequently:true})
 ctx.drawImage(coverage,0,0)
 const alpha=ctx.getImageData(0,0,w,h).data
 ctx.drawImage(leaves,0,0)
 const image=ctx.getImageData(0,0,w,h),p=image.data
 for(let i=0;i<p.length;i+=4){
    const value=99+.38*p[i]+1.08*p[i+1]+.17*p[i+2]
    p[i]=value;p[i+1]=value;p[i+2]=value*.94
    p[i+3]=alpha[i]<34?0:alpha[i]
 }
 ctx.putImageData(image,0,0)
 return out
}

// Bake a branching silhouette once for all instances in this visit. The
// smaller bough is used on trees with solid, modelled trunks and branches.
function foliage(spray,tree){
 const n=quality.modest?384:quality.mobile?512:tree?1024:768
 const out=canvas(n),ctx=out.getContext('2d'),r=seeded(tree?359:317)
 ctx.scale(n,n)
 ctx.lineCap='round'
 const heads=[]
 function fork(x,y,theta,len,k){
    const ex=x+Math.sin(theta)*len,ey=y-Math.cos(theta)*len
    ctx.beginPath()
    ctx.moveTo(x,y)
    ctx.quadraticCurveTo((x+ex)/2+(r()-.5)*len*.25,(y+ey)*.5,ex,ey)
    ctx.strokeStyle=k>2?'#807064':'#b09c76'
    ctx.lineWidth=.0016+.0012*(2**k)
    ctx.stroke()
    if(k<=1)heads.push([ex,ey,theta])
    if(k===0)return
    for(let i=-1;i<=1;i++){
       const a=theta*.69+i*(.61+r()*.5)+(r()-.5)*.43
       fork(ex,ey,a,len*(.53+.23*r()),k-1)
    }
 }
 if(tree){
    fork(.5,1,.05,.298,4)
    fork(.5,.8,-1.15,.167,3)
    fork(.5,.78,1.12,.165,3)
 }else{
    for(let i=0;i<9;i++)fork(.5,.52,i*2.4,.151+r()*.051,2)
 }
 heads.sort((a,b)=>b[1]-a[1])
 for(const [x,y,a] of heads){
    for(let i=0;i<(tree?4:5);i++){
       const b=a+(i-2)*1.3+r()*.58
       const h=(tree?.078:.118)*(.57+r()*.83)
       const xx=x+(r()-.5)*.105,yy=y+(r()-.5)*.112
       const len=Math.min(h,.92*Math.min(xx,yy,1-xx,1-yy))
       if(len<.023)continue
       ctx.save()
       ctx.translate(xx,yy)
       ctx.rotate(b)
       ctx.drawImage(spray,-len*.33,-len*.89,len*.66,len)
       ctx.restore()
    }
 }
 return out
}

export function sitePaint(){
 const sheets=new Map(),owned=new Set()
 let dead=false
 function texture(image,srgb,name){
    const map=new T.Texture(image)
    map.name='Earth / '+name
    map.colorSpace=srgb?T.SRGBColorSpace:T.NoColorSpace
    map.anisotropy=quality.anisotropy
    map.wrapS=map.wrapT=T.RepeatWrapping
    map.minFilter=T.LinearMipmapLinearFilter
    map.needsUpdate=true
    owned.add(map)
    return map
 }
 async function load(finishes){
    const ids=new Set([...finishes].map(k=>groups[k]).filter(Boolean))
    // Only the finishes encountered while building this destination. Keep
    // hosted fetches and decoded images out of launch and the globe picker.
    const loading=Promise.all([...ids].map(async id=>{
       const names=paintSets[id]
       const images=await Promise.all(names.map(picture))
       if(dead)return
       if(id==='spray'){
          const twig=cutting(images)
          for(const k of ['bough','forest']){
             if(finishes.has(k))sheets.set(k,[texture(foliage(twig,k==='forest'),true,k)])
          }
       }else sheets.set(id,images.map((img,i)=>texture(img,names[i].includes('_diff_'),names[i])))
    }))
    for(const k of finishes)if(k.startsWith('art/')||k==='glass'||k==='frontage'||k==='tile'){
       const art=k.startsWith('art/')
       const {color,normal,light}=ornament(art?k.slice(4):k)
       const base=texture(color,true,k)
       // Panels use slot three for emissive strength. Facades go to the
       // physical shader, whose third slot is reserved for an ARM texture.
       const relief=normal?texture(normal,false,k+' / relief'):null
       sheets.set(k,art?[base,relief,light]:[base,relief])
    }
    await loading
 }
 function dispose(){
    dead=true
    for(const map of owned)map.dispose()
    owned.clear();sheets.clear()
 }
 return {load,dispose,get:name=>sheets.get(name)??sheets.get(groups[name])??[]}
}
