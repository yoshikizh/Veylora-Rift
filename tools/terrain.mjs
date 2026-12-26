// Optional rebuild of the four relief grids. No network access at runtime or build time.
// node tools/terrain.mjs <local raw data directory>
// Download from https://s3.amazonaws.com/elevation-tiles-prod/ into that directory.
// skadi/N27/N27E086.hgt.gz => N27E086.gz (also N28E086, N35E138 and N36W113)
// terrarium/12/X/Y.png => z12-X-Y.png for X=2127..2129, Y=1139..1140
// https://github.com/tilezen/joerd/blob/master/docs/attribution.md
import * as fs from 'node:fs'
import * as gz from 'node:zlib'
import {resolve,sep} from 'node:path'

if(!process.argv[2])throw Error('Pass the folder containing the raw elevation tiles')
const folder=resolve(process.argv[2])+sep
const db={},rad=Math.PI/180
function block(id){
 if(!db[id]){
    const data=gz.gunzipSync(fs.readFileSync(folder+id+'.gz'))
    db[id]={data,n:Math.sqrt(data.length/2)}
 }
 return db[id]
}
function elev(lat,lon){
 const i=Math.floor(lat),j=Math.floor(lon)
 const key=(i>=0?'N':'S')+String(Math.abs(i)).padStart(2,'0')+(j>=0?'E':'W')+String(Math.abs(j)).padStart(3,'0')
 const {data,n}=block(key)
 const p=(lat-i)*(n-1),q=(lon-j)*(n-1),px=Math.floor(q),py=Math.floor(p)
 const sel=(x,y)=>data.readInt16BE((Math.max(0,n-1-y)*n+Math.min(x,n-1))*2)
 return ((1-q+px)*sel(px,py)+(q-px)*sel(px+1,py))*(1-p+py)+((1-q+px)*sel(px,py+1)+(q-px)*sel(px+1,py+1))*(p-py)
}
function draw(lat,lon,dim,heading,readHeight){
 const m=lat*rad,a=rad*heading,xper=111320*Math.cos(m),yper=111132;
 return (x,z)=>readHeight(lat+(-z*Math.cos(a)-x*Math.sin(a))*dim/yper,lon+(-z*Math.sin(a)+x*Math.cos(a))*dim/xper)
}

// Decode the three packed elevation bytes per sample (Terrarium RGB, 8-bit, non-interlaced).
function norwegian(tileX,tileY){
 const name='z12-'+tileX+'-'+tileY+'.png'
 if(!db[name]){
 const raw=fs.readFileSync(folder+name),idat=[],buf=Buffer.alloc(768*256)
 if(raw.readUInt32BE(16)!==256||raw.readUInt32BE(20)!==256||raw[24]!==8||raw[25]!==2||raw[28])throw Error(name)
 for(let i=8;i<raw.length;i+=raw.readUInt32BE(i)+12)if(raw.toString('ascii',i+4,i+8)==='IDAT')idat.push(raw.subarray(i+8,i+8+raw.readUInt32BE(i)))
 const data=gz.inflateSync(Buffer.concat(idat));let j=0,k=0
 for(let y=0;y<256;y++){
   const f=data[j++]
   for(let x=0;x<768;x++){
    const left=x<3?0:buf[k-3],up=y?buf[k-768]:0,prev=y&&x>=3?buf[k-771]:0,
    p=left+up-prev,aa=Math.abs(p-left),bb=Math.abs(p-up),cc=Math.abs(p-prev)
    buf[k++]=data[j++]+[0,left,up,(left+up)>>1,aa<=bb&&aa<=cc?left:bb<=cc?up:prev][f]
   }
 }
 db[name]=buf
 }
 return db[name]
}
function fjord(lat,lon){
 const px=(lon+180)/360*1048576-.5,py=.5*(1-Math.asinh(Math.tan(lat*rad))/Math.PI)*1048576-.5
 const sel=(x,y)=>{const b=norwegian(x>>8,y>>8);return b?b.readUIntBE(((y&255)*256+(x&255))*3,3)/256-32768:NaN}
 const x=Math.floor(px),y=Math.floor(py),u=px-x,v=py-y
 return (sel(x,y)*(1-u)+sel(x+1,y)*u)*(1-v)+(sel(x,y+1)*(1-u)+sel(x+1,y+1)*u)*v
}

// Each local projection looks down -Z. Uniform horizontal and vertical scale.
// Cubic spacing near Fuji lets the summit crater retain the original sample spacing.
const regions={
 // Lat, lon, metres/unit, bearing, base height, half-width, front, back, cols, rows, axis warp
 fuji:[35.3628,138.7307,22.7,181,833,820,-1176,-96,328,260,.722],
 everest:[27.98812,86.925,10,81,5410,860,-1113,217,398,314,0],
 canyon:[36.10,-112.11,10,0,752,880,-1220,380,416,378,0],
 fjord:[62.1035,7.10,4,35,0,830,-962,420,350,292,0]
}
const origins={fuji:-636,everest:-633,canyon:-300,fjord:-180}
const series={}
for(const [id,[lat,lon,scale,heading,base,radius,z0,z1,nx,nz,warp]] of Object.entries(regions)){
 const fn=draw(lat,lon,scale,heading,id==='fjord'?fjord:elev)
 const bytes=Buffer.alloc(2*(nx+1)*(nz+1)),heights=new Int16Array(bytes.length/2)
 const axis=t=>t*(1-warp+warp*t*t)
 let lo=Infinity,hi=-Infinity
 for(let j=0,k=0;j<=nz;j++)for(let i=0;i<=nx;i++,k++){
    const x=radius*axis(i*2/nx-1),z=z0+(z1-z0)*(.5+.5*axis(2*j/nz-1))
    const h=Math.round(fn(x,z-origins[id]))
    if(!Number.isFinite(h)||h<-100||h>9000)throw Error(id+' missing data '+[x,z,h])
    heights[k]=h;lo=Math.min(lo,h);hi=Math.max(hi,h)
    const pred=(i?heights[k-1]:0)+(j?heights[k-nx-1]:0)-(i&&j?heights[k-nx-2]:0)
    const d=h-pred
    // Split low and high bytes to improve deflate compression.
    const code=d>=0?d*2:-2*d-1
    bytes[k]=code&255;bytes[k+heights.length]=code>>8
 }
 const data=gz.gzipSync(bytes,{level:9}).toString('base64')
 series[id]={nx,nz,radius,z0,z1,warp,scale,base,data}
 console.log(id,lo,hi,Math.round(data.length/1024)+' KiB')
}
const header=`// Derived by tools/terrain.mjs from AWS Terrain Tiles (Mapzen), cropped, rotated and resampled.
// SRTM and 3DEP, US Geological Survey. Norway © Kartverket, CC BY 4.0.
// https://creativecommons.org/licenses/by/4.0/  https://registry.opendata.aws/terrain-tiles/
// https://github.com/tilezen/joerd/blob/master/docs/attribution.md
export const elevations=`
fs.writeFileSync(new URL('../src/earth-elevations.js',import.meta.url),header+JSON.stringify(series,null,1)+'\n')
