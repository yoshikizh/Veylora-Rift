import * as T from 'three'

// A confirmed frame is the only persistent data. Nothing leaves the browser.
const prefix='veylora-rift.downlink.'
const records=new Map()
let display,latest
const valid=frame=>typeof frame?.image==='string'&&frame.image.length<3000000&&
 /^data:image\/jpeg;base64,[a-z0-9+/]+=*$/i.test(frame.image)
export function readFrame(id='homecoming'){
 if(!records.has(id)){
    let value
    try{value=JSON.parse(localStorage.getItem(prefix+id))}catch{}
    records.set(id,valid(value)?value:null)
 }
 return records.get(id)
}
export function transmit(id,image,view){
 const record={image,view,at:Date.now()}
 if(!valid(record))throw Error('Invalid frame')
 records.set(id,record)
 try{localStorage.setItem(prefix+id,JSON.stringify(record))}catch{record.temporary=true}
 updateScreen()
 return record
}
export function saveImage(image,id){
 const link=document.createElement('a')
 link.href=image;link.download='Veylora-'+id+'.jpg';link.click()
}
export function photograph(canvas){
 const photo=document.createElement('canvas')
 const scale=Math.min(1,1536/Math.max(canvas.width,canvas.height))
 photo.width=Math.max(1,Math.round(canvas.width*scale))
 photo.height=Math.max(1,Math.round(canvas.height*scale))
 photo.getContext('2d',{alpha:false}).drawImage(canvas,0,0,photo.width,photo.height)
 return photo.toDataURL('image/jpeg',.9)
}
function updateScreen(){
 if(!display)return
 const frame=[readFrame(),readFrame('moonbase')].filter(Boolean).sort((a,b)=>b.at-a.at)[0]||null
 if(latest===frame)return
 latest=frame
 const c=display.image.getContext('2d')
 c.fillStyle='#03192a';c.fillRect(0,0,768,432)
 c.strokeStyle='#174461';c.lineWidth=2
 for(let i=0;i<=768;i+=48){
    c.beginPath();c.moveTo(i,0);c.lineTo(i,432);c.moveTo(0,i);c.lineTo(768,i);c.stroke()
 }
 c.beginPath()
 for(const r of [44,98,154]){
    c.moveTo(384+r,216);c.arc(384,216,r,0,2*Math.PI)
 }
 c.strokeStyle='#5ad3da';c.stroke()
 c.fillStyle='#8efafa';c.font='bold 22px monospace';c.fillText('JJ–01  /  RX',25,44)
 display.needsUpdate=true
 if(!frame)return
 const img=new Image()
 img.onload=()=>{
    if(latest!==frame)return
    const s=Math.min(768/img.width,432/img.height),w=img.width*s,h=img.height*s
    c.fillStyle='#02101a';c.fillRect(0,0,768,432)
    c.drawImage(img,(768-w)/2,(432-h)/2,w,h)
    display.needsUpdate=true
 }
 img.src=frame.image
}
export function receiver(base){
 if(typeof document==='undefined')return
 if(!display){
    const canvas=document.createElement('canvas');canvas.width=768;canvas.height=432
    display=new T.CanvasTexture(canvas)
    display.colorSpace=T.SRGBColorSpace;display.anisotropy=4
 }
 updateScreen()
 const screen=new T.Mesh(new T.PlaneGeometry(.486,.2734),
    new T.MeshBasicMaterial({map:display,toneMapped:false,fog:false}))
 screen.name='JJ-01 / downlink'
 screen.position.set(-.353,1.11,.052);base.add(screen)
}
