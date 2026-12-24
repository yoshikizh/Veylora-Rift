import assert from 'node:assert/strict'
import {MeshoptEncoder as encoder,MeshoptDecoder as decoder} from 'meshoptimizer'

const ext='EXT_meshopt_compression'
const align=n=>Math.ceil(n/4)*4
const physical=view=>view.extensions?.[ext]??view
const precision={POSITION:20,NORMAL:14,TEXCOORD_0:18}

export function readModel(source){
 const end=20+source.readUInt32LE(12)
 assert(source.toString('ascii',0,4)==='glTF'&&source.readUInt32LE(end+4)===0x004e4942)
 const doc=JSON.parse(source.subarray(20,end)),bin=source.subarray(end+8)
 const views=doc.bufferViews.map(view=>{
    const {buffer,byteOffset=0,byteLength}=physical(view)
    assert(buffer===0&&byteOffset+byteLength<=bin.length,'Expected an embedded GLB buffer')
    const raw=bin.subarray(byteOffset,byteOffset+byteLength)
    return {view,raw,data:raw}
 })
 const technical=new Set()
 for(const m of doc.materials??[]){
    for(const map of [m.normalTexture,m.occlusionTexture,m.pbrMetallicRoughness?.metallicRoughnessTexture]){
       if(map)technical.add(doc.textures[map.index].source)
    }
 }
 for(const [i,image] of (doc.images??[]).entries()){
    if(image.bufferView!==undefined)Object.assign(views[image.bufferView],{image,technical:technical.has(i)})
 }
 return {source,doc,views}
}

// The index codec may cyclically rotate a triangle. It must never change
// its vertices, winding or order in the draw.
function checkTriangles(raw,decoded,stride){
 const ArrayType=stride===2?Uint16Array:Uint32Array
 const src=new ArrayType(raw.buffer,raw.byteOffset,raw.length/stride)
 const dst=new ArrayType(decoded.buffer)
 for(let i=0;i<src.length;i+=3){
    const a=src[i],b=src[i+1],c=src[i+2],x=dst[i],y=dst[i+1],z=dst[i+2]
    assert((a===x&&b===y&&c===z)||(a===y&&b===z&&c===x)||(a===z&&b===x&&c===y),'Triangle mismatch')
 }
}

function compress(item,accessor,key){
 const {raw,view}=item,{count,componentType}=accessor
 const stride=raw.length/count,indices=key==='indices'
 // Only work on dense, tightly packed views with one accessor. Bind matrices,
 // joint indices, skin weights and motion tracks are copied byte for byte.
 if(accessor.sparse||accessor.byteOffset||view.byteStride||!count)return
 if(indices){
    if(count%3||!((componentType===5123&&stride===2)||(componentType===5125&&stride===4)))return
 }else if(!precision[key]||componentType!==5126||stride!==(key==='TEXCOORD_0'?8:12))return
 const mode=indices?'TRIANGLES':'ATTRIBUTES',filter=indices?'NONE':'EXPONENTIAL'
 const floats=indices?null:new Float32Array(raw.buffer,raw.byteOffset,raw.length/4)
 const values=indices?raw:encoder.encodeFilterExp(floats,count,stride,precision[key],'SharedComponent')
 const packed=encoder.encodeGltfBuffer(values,count,stride,mode)
 if(packed.length+64>=raw.length)return
 const decoded=new Uint8Array(raw.length)
 decoder.decodeGltfBuffer(decoded,count,stride,packed,mode,filter)
 if(indices)checkTriangles(raw,decoded,stride)
 else{
    const out=new Float32Array(decoded.buffer),width=stride/4
    const lo=Array(width).fill(Infinity),hi=Array(width).fill(-Infinity)
    let error=0
    for(let i=0;i<out.length;i++){
       const j=i%width
       error=Math.max(error,Math.abs(floats[i]-out[i]))
       lo[j]=Math.min(lo[j],out[i]);hi[j]=Math.max(hi[j],out[i])
    }
    // Keep raw data if a future model exceeds these tolerances.
    const tolerance=key==='NORMAL' ? .00015 : .00002
    if(!Number.isFinite(error)||error>tolerance)return
    if(accessor.min)accessor.min=lo
    if(accessor.max)accessor.max=hi
 }
 item.data=packed
 view.extensions={...view.extensions,[ext]:{buffer:0,byteLength:packed.length,byteStride:stride,count,mode,filter}}
}

export async function packModel({source,doc,views}){
 if(!doc.extensionsUsed?.includes(ext)){
    await Promise.all([encoder.ready,decoder.ready])
    const uses=new Uint32Array(views.length)
    for(const a of doc.accessors)if(a.bufferView!==undefined)uses[a.bufferView]++
    const pending=new Map()
    for(const mesh of doc.meshes)for(const p of mesh.primitives){
       if((p.mode??4)!==4)continue
       if(p.indices!==undefined)pending.set(p.indices,'indices')
       for(const [key,id] of Object.entries(p.attributes))if(precision[key])pending.set(id,key)
    }
    for(const [id,key] of pending){
       const a=doc.accessors[id]
       if(uses[a.bufferView]===1)compress(views[a.bufferView],a,key)
    }
    // The second buffer reserves address space for decoded views. The GLB
    // contains only the compressed bytes and requires a local decoder.
    let offset=0
    for(const {view} of views)if(view.extensions?.[ext]){
       view.buffer=doc.buffers.length;view.byteOffset=offset
       offset+=align(view.byteLength)
    }
    if(offset){
       doc.buffers.push({byteLength:offset,extensions:{[ext]:{fallback:true}}})
       doc.extensionsUsed??=[]
       doc.extensionsRequired??=[]
       doc.extensionsUsed.push(ext)
       doc.extensionsRequired.push(ext)
    }
 }
 if(views.every(v=>v.data===v.raw))return source
 const parts=[]
 let total=0
 for(const {view,data} of views){
    const record=physical(view)
    record.byteOffset=total;record.byteLength=data.length
    parts.push(data,Buffer.alloc(align(data.length)-data.length))
    total+=align(data.length)
 }
 doc.buffers[0].byteLength=total
 const json=Buffer.from(JSON.stringify(doc)),end=20+align(json.length)
 const header=Buffer.alloc(end+8,32)
 source.copy(header,0,0,20)
 header.writeUInt32LE(header.length+total,8)
 header.writeUInt32LE(end-20,12);json.copy(header,20)
 header.writeUInt32LE(total,end)
 header.writeUInt32LE(0x004e4942,end+4)
 const result=Buffer.concat([header,...parts])
 for(const {view,data} of views){
    const v=physical(view),start=header.length+v.byteOffset
    assert(result.subarray(start,start+v.byteLength).equals(data),'GLB view mismatch')
 }
 return result
}
