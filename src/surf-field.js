import * as T from 'three'
import {grid,noise} from './relief.js'
import {drop} from './island.js'
import {quality} from './quality.js'
const {sqrt,round,min,max,exp}=Math,{smoothstep:s,clamp}=T.MathUtils

// R is a local sea floor, G remembers the receding swash, B follows the
// rocks and reef, A is moisture. Only cells near the tide line are simulated.
export function tideField(scene,coast){
 const n=quality.modest?256:quality.mobile?320:448,scale=192/n
 const pixels=new Uint8Array(n*n*4),cells=[]
 for(let j=0;j<n;j++)for(let i=0;i<n;i++){
    const x=(i+.5)*scale-96,z=(j+.5)*scale-96,k=(i+j*n)*4,r=sqrt(x*x+z*z)
    const shore=coast.shore(x,z),h=coast.floor(x,z,shore)
    pixels[k]=round(255*clamp(.5*(h+1.65+drop(r)),0,1))
    if(h<(coast.breaking?-.716:-.613))pixels[k+3]=255
    else if(h<(coast.luminous?-.091:-.011))cells.push(k,x,z,shore,h)
 }
 // Rasterise the actual boulders into the surf field once, including stones
 // on the outer reef. Let each one generate its own fringe of spindrift.
 const m=new T.Matrix4(),p=new T.Vector3(),q=new T.Quaternion(),size=new T.Vector3()
 function stamp(px,pz,width){
    const x=(px+96)/scale-.5,z=(pz+96)/scale-.5
    const radius=(width+.23)/scale,d=radius+1.72/scale
    for(let b=max(0,Math.floor(z-d));b<=min(n-1,z+d);b++){
       for(let a=max(0,Math.floor(x-d));a<=min(n-1,x+d);a++){
          const idx=4*(b*n+a)+2
          const edge=sqrt((x-a)**2+(z-b)**2)-radius
          const amount=(1-s(edge,-.28/scale,1.58/scale))*min(1,width+.31)
          pixels[idx]=max(pixels[idx],round(255*amount))
       }
    }
 }
 // The arch is a single mesh spanning open water. Only its feet catch surf.
 for(const foot of coast.abutments||[])stamp(...foot)
 scene.traverse(o=>{
    if(!o.isInstancedMesh||!(/^(Talus |Scree |Weathered cliffs |Fringing reef|Glacial crystals )/.test(o.name)))return
    for(let i=0;i<o.count;i++){
       o.getMatrixAt(i,m);m.decompose(p,q,size)
       if(p.y-size.y>.08||p.y+size.y<-.67)continue
       stamp(p.x,p.z,sqrt(size.x*size.z))
    }
 })
 const map=new T.DataTexture(pixels,n,n)
 map.name=coast.name+' / shallows and shore history'
 map.minFilter=map.magFilter=T.LinearFilter
 const tracked=new Float32Array(cells)
 let last=-100
 function tick(clock){
    const dt=clock-last
    if(dt>=0&&dt<(quality.mobile?.113:.073))return
    const reset=dt<0||dt>1.1,decay=exp(-dt*(coast.breaking?.87:coast.luminous?.69:1.19))
    last=clock
    for(let i=0;i<tracked.length;i+=5){
       const k=tracked[i],x=tracked[i+1],z=tracked[i+2],r=tracked[i+3],h=tracked[i+4]
       const depth=coast.surface(x,z,clock,r)-h
       // Fresh wet sand stays specular after the front retreats. Spent
       // bubbles fade more quickly and are carried back by subsequent waves.
       let wet=reset?171*(1-s(h,-.27,-.05)):pixels[k+3]-dt*17
       let foam=reset?0:pixels[k+1]*decay
       if(depth>-.022)wet=max(wet,255*s(depth,-.022,.008))
       if(depth>-.018&&depth<.21){
          const rise=coast.surface(x,z,clock+.14,r)-h-depth
          const white=(1-s(depth,.025,.21))*s(depth,-.018,.025)*(.46+.54*s(rise,-.02,.026))
          foam=max(foam,white*255)
       }
       pixels[k+1]=round(foam)
       pixels[k+3]=max(0,round(wet))
    }
    map.needsUpdate=true
 }
 tick(0)
 return {map,tick}
}

// Seamless wave slopes from the derivatives of one periodic height field.
// Reuse the last channel for honeycombed foam, with no external bitmaps.
let sharedTile,users=0
export function swellTile(){
 if(!sharedTile)sharedTile=createTile()
 users++
 return sharedTile
}
export function releaseTile(){
 if(--users===0){sharedTile.dispose();sharedTile=null}
}
function createTile(){
 const n=quality.mobile?256:512,mask=n-1
 const heights=new Float32Array(n*n),pixels=new Uint8Array(n*n*4)
 for(let i=0;i<n*n;i++){
    const x=(i&mask)/n,z=Math.floor(i/n)/n
    const n1=noise(4*x,4*z,3),n2=noise(8*z,8*x,7)
    const u=x+.085*n2,v=z+.061*n1
    const h=.34*n1+.26*n2+.19*noise(u*16,v*16,15)+.115*noise(v*32,u*32,31)
        +.063*noise(u*64,v*64,63)+.032*noise(v*128,u*128,127)
    heights[i]=h
    const a=u*18+.43*h,b=v*18+.77*h
    let near=9,second=9
    for(let X=Math.floor(a)-1;X<=Math.floor(a)+1;X++)for(let Z=Math.floor(b)-1;Z<=Math.floor(b)+1;Z++){
       const j=((X+18)%18)+18*((Z+18)%18)
       const d=(X+.07+.86*grid[j+37]-a)**2+(Z+.07+.86*grid[877+j]-b)**2
       if(d<near){second=near;near=d}else second=min(second,d)
    }
    pixels[i*4]=round(255*h)
    pixels[i*4+3]=round(255*(1-s(sqrt(second)-sqrt(near),.016,.24)))
 }
 const at=(x,y)=>heights[(x&mask)+n*(y&mask)]
 for(let y=0;y<n;y++)for(let x=0;x<n;x++){
    const k=4*(y*n+x)
    pixels[k+1]=clamp(round(128+n*12*(at(x-1,y)-at(x+1,y))),0,255)
    pixels[k+2]=clamp(round(128+n*12*(at(x,y-1)-at(x,y+1))),0,255)
 }
 const tile=new T.DataTexture(pixels,n,n)
 tile.wrapS=tile.wrapT=T.RepeatWrapping
 tile.magFilter=T.LinearFilter;tile.minFilter=T.LinearMipmapLinearFilter
 tile.generateMipmaps=true;tile.anisotropy=quality.anisotropy;tile.needsUpdate=true
 tile.name='Wind waves and foam'
 return tile
}
