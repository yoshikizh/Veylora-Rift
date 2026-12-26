import * as T from 'three'
import {quality} from './quality.js'
import {seeded} from './dynamics.js'
import {animalMaps} from './earth-catalog.js'
import {picture} from './earth-paint.js'
import {fishScales} from './fish-scales.js'

// One colour map and one tangent-space normal per pelt. Work on a smoothed
// luminance field at loading time. Fine hairs disappear into the mip chain
// instead of turning into screen-space speckles as the camera moves.
function textileNormals(source,strength){
 const canvas=document.createElement('canvas'),n=quality.modest?256:quality.mobile?384:768
 canvas.width=canvas.height=n
 const ctx=canvas.getContext('2d',{willReadFrequently:true})
 ctx.drawImage(source,0,0,n,n)
 const pixels=ctx.getImageData(0,0,n,n).data
 const gray=new Float32Array(n*n)
 for(let i=0;i<gray.length;i++)gray[i]=(.267*pixels[4*i]+.612*pixels[4*i+1]+.121*pixels[4*i+2])/255
 const data=new Uint8Array(n*n*4)
 for(let y=0;y<n;y++)for(let x=0;x<n;x++){
    const l=x?x-1:n-1,r=x<n-1?x+1:0,b=(y<n-1?y+1:0)*n,a=(y?y-1:n-1)*n
    const m=y*n,i=4*(m+x)
    const dx=gray[a+l]-gray[b+r],dy=gray[b+l]-gray[a+r]
    const sx=strength*(dx+dy+2*(gray[m+l]-gray[m+r]))
    const sy=strength*(dy-dx+2*(gray[b+x]-gray[a+x]))
    const norm=127/Math.sqrt(1+sx*sx+sy*sy)
    data[i]=128+norm*sx;data[i+1]=128+norm*sy;data[i+2]=128+norm;data[i+3]=255
 }
 const normal=new T.DataTexture(data,n,n)
 normal.flipY=true
 return normal
}

function drawn(name){
 if(name==='scales')return fishScales(quality.modest?256:512)
 const sheet=document.createElement('canvas'),n=quality.modest?256:512
 sheet.width=sheet.height=n
 const c=sheet.getContext('2d'),random=seeded(174)
 c.scale(n/512,n/512)
 const rect=(x,y,w,h,col)=>{c.fillStyle=col;c.fillRect(x,y,w,h)}
 if(name==='weave'){
    // Alternating kilim bands, small stepped diamonds and individual threads.
    rect(0,0,512,512,'#811f1e')
    const diamond=(x,y,d,col)=>{
       for(let j=-d;j<d;j+=4){
          const r=d-Math.abs(j+2)
          rect(x-r,y+j,2*r,4,col)
       }
    }
    for(let j=0;j<2;j++){
       const y=j*256
       for(const b of [0,1]){
          const band=b?y+196:y
          rect(0,band,512,60,'#192f3e')
          for(const t of [3,50])rect(0,band+t,512,6,'#dca459')
          for(let i=0;i<16;i++)diamond(i*32+16,band+30,16,i%2?'#c5a177':'#bc4c29')
       }
       for(let i=0;i<=4;i++){
          const x=i*128
          diamond(x,y+128,64,'#e4b779')
          diamond(x,y+128,56,'#1b4242')
          diamond(x,y+128,40,'#c27432')
          diamond(x,y+128,29,'#6b2021')
          diamond(x,y+128,14,'#f0ca8c')
          for(const t of [-1,1])diamond(x+64,y+128+t*42,18,'#e8b66b')
       }
    }
    for(let i=0;i<512;i+=3){
       rect(i,0,1,512,'rgba(22,10,5,.21)')
       rect(0,i,512,1,'rgba(255,240,196,.136)')
    }
    for(let i=0;i<2118;i++)rect(random()*512,random()*512,1.1,2+random()*5,'rgba(255,211,181,.25)')
 }else{
    // Long flight feathers or transparent-looking fin rays.
    const wings=name==='primaries'
    rect(0,0,512,512,wings?'#d0d5db':'#d7d8df')
    for(let i=0;i<16;i++){
       const y=i*32
       rect(0,y,512,2,'#585c60')
       rect(0,y+15,512,1.8,'#fffbdf')
       for(let j=0;j<87;j++)for(const t of [-1,1]){
          c.strokeStyle='rgba(41,57,64,'+(.08+.267*random())+')'
          c.beginPath();c.moveTo(j*6,y+16);c.lineTo(j*6+11,y+16+t*14);c.stroke()
       }
    }
 }
 return sheet
}

function fabric(image,name,colour=true){
 const tex=image.isTexture?image:new T.Texture(image)
 tex.name='Wildlife / '+name
 tex.colorSpace=colour?T.SRGBColorSpace:T.NoColorSpace
 tex.wrapS=tex.wrapT=T.RepeatWrapping
 tex.anisotropy=Math.min(quality.anisotropy,4)
 tex.generateMipmaps=true;tex.minFilter=T.LinearMipmapLinearFilter;tex.magFilter=T.LinearFilter
 tex.needsUpdate=true
 return tex
}

// Materials are owned by a single visit. A herd shares the same maps even
// where individual animals have different colour multipliers.
export function coats(g,defer){
 const library=new Map(),maps=new Map(),owned=new Set()
 let dead=false
 g.cleanup(()=>{dead=true;for(const t of owned)t.dispose();owned.clear();maps.clear();library.clear()})
 async function create(name){
    const hair=name==='coat'||name==='feather'
    const source=hair?await picture(animalMaps[name]):drawn(name)
    if(dead)return
    const map=fabric(source,name)
    owned.add(map)
    let normalMap=null
    if(hair||name==='weave'||name==='scales'){
       normalMap=fabric(textileNormals(source,hair?.32:.181),name+' relief',false)
       owned.add(normalMap)
    }
    return {map,normalMap}
 }
 return function material(name='hide',tint=0xffffff){
    const key=name+'/'+tint
    if(library.has(key))return library.get(key)
    const hair=name==='coat'||name==='feather',scales=name==='scales',eye=name==='iris'
    const mat=new T.MeshStandardMaterial({side:T.DoubleSide,vertexColors:true,color:tint,
       roughness:eye?.155:scales?.33:hair?.816:.654,metalness:scales?.19:0})
    mat.name='Wildlife / '+name
    library.set(key,mat)
    if(hair||['weave','scales','primaries','fin'].includes(name))defer(async()=>{
       if(!maps.has(name))maps.set(name,create(name))
       const textures=await maps.get(name)
       if(dead)return
       mat.map=textures.map;mat.normalMap=textures.normalMap;mat.needsUpdate=true
    })
    return mat
 }
}
