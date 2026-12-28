import {earthDayImage,requestMap} from './solar-bodies.js'
import {destinations} from './earth-catalog.js'
import {quality} from './quality.js'
const {PI,cos,sin,sqrt,asin,atan2,floor,hypot}=Math
const rad=PI/180,tau=2*PI
const size=568,half=size/2,radius=239
const wrap=a=>atan2(sin(a),cos(a))
const vector=p=>[sin(p.lon*rad)*cos(p.lat*rad),sin(p.lat*rad),cos(p.lon*rad)*cos(p.lat*rad)]
const home={lat:18.67,lon:110.49}

// Orthographic projection of the same Blue Marble day map as the orbital
// Earth. Paint on demand inside the dialog, without a second WebGL context.
export function fieldGlobe(canvas,select){
 canvas.width=canvas.height=size
 const ctx=canvas.getContext('2d')
 const layer=document.createElement('canvas'),pen=layer.getContext('2d')
 const surface=document.createElement('canvas'),paint=surface.getContext('2d')
 const w=quality.mobile?1024:1536,h=w*.5
 let data,source,place,from,marks,lat=home.lat*rad,lon=home.lon*rad,frame=0,drag,visible=[],arc=[]
 function chart(){
    const image=earthDayImage()
    if(!image||image.width<4||source===image)return
    source=image
    layer.width=w;layer.height=h
    pen.drawImage(image,0,0,w,h)
    data=pen.getImageData(0,0,w,h).data
    layer.width=layer.height=1
 }
 function draw(fast=false){
    chart()
    const cy=cos(lat),sy=sin(lat),cx=cos(lon),sx=sin(lon)
    const n=fast?(quality.mobile?122:198):(quality.mobile?354:478)
    if(surface.width!==n)surface.width=surface.height=n
    const map=paint.createImageData(n,n),out=map.data
    for(let j=0;j<n;j++){
       const y=1-(2*j+1)/n
       for(let i=0;i<n;i++){
          const x=(2*i+1)/n-1,d=1-x*x-y*y
          if(d<0)continue
          const z=sqrt(d),phi=asin(Math.min(1,Math.max(-1,y*cy+z*sy)))
          const lambda=atan2(x,z*cy-y*sy)+lon
          const p=4*(Math.min(h-1,floor(h*(.5-phi/PI)))*w+floor(w*(2.5+lambda/tau))%w)
          const k=4*(j*n+i)
          const noon=Math.max(.0,Math.min(1,.57*z-.59*x+.43*y+.27)),gain=.195+.986*noon
          const air=(1-z)**3
          out[k]=(data?data[p]:10)*gain+35*air
          out[k+1]=(data?data[p+1]:53)*gain+127*air
          out[k+2]=(data?data[p+2]:87)*gain+21+149*air
          out[k+3]=255
       }
    }
    paint.putImageData(map,0,0)
    ctx.clearRect(0,0,size,size)
    ctx.save()
    ctx.shadowColor='#348efa';ctx.shadowBlur=27
    ctx.drawImage(surface,half-radius,half-radius,2*radius,2*radius)
    ctx.restore()
    function project([x,y,z]){
       const dz=sx*x+cx*z
       return [half+radius*(cx*x-sx*z),half-radius*(cy*y-sy*dz),cy*dz+sy*y]
    }
    function curve(points){
       let pen=false
       ctx.beginPath()
       for(const p of points){
          const [x,y,z]=project(p)
          if(z<0){pen=false;continue}
          if(pen)ctx.lineTo(x,y)
          else ctx.moveTo(x,y)
          pen=true
       }
       ctx.stroke()
    }
    const ring=(x,y,r,c,width=1)=>{
       ctx.strokeStyle=c;ctx.lineWidth=width
       ctx.beginPath();ctx.arc(x,y,r,0,tau);ctx.stroke()
    }
    ring(half,half,radius,'#93ddffbc',1.36)
    ring(half,half,radius+14,'#87cfff59')
    for(let i=0;i<96;i++){
       const a=i*tau/96
       ctx.strokeStyle=i%8?'#83c2e650':'#d7eeffbd'
       ctx.beginPath()
       for(const r of [radius+14,radius+(i%8?18:24)])ctx.lineTo(half+r*sin(a),half+r*cos(a))
       ctx.stroke()
    }
    ctx.lineWidth=.76;ctx.strokeStyle='#c3edff32'
    for(const l of guides)curve(l)
    ctx.strokeStyle='#ffb179';ctx.lineWidth=2.05;ctx.setLineDash([5,4]);curve(arc);ctx.setLineDash([])
    visible=[]
    for(const p of [home,...destinations.filter(v=>v!==place),place]){
       const [x,y,z]=project(vector(p))
       if(z<.025)continue
       const hot=p===place
       const color=hot?'#ff893e':p===home?'#fff9cd':marks.has(p.id)?'#96ffc4':'#bfe7ff'
       ctx.fillStyle=color
       ctx.beginPath();ctx.arc(x,y,hot?7:4,0,tau);ctx.fill()
       ring(x,y,hot?7:4,'#091b32',1.55)
       if(hot){ring(x,y,12.5,'#ffe7c7',1.98);ring(x,y,19,'#ffad739a',2.1)}
       if(p!==home)visible.push([p,x,y])
    }
 }
 const guides=[]
 for(let i=0;i<12;i++)guides.push(Array.from({length:65},(_,k)=>vector({lon:i*30,lat:-90+k*180/64})))
 for(let i=-2;i<=2;i++)guides.push(Array.from({length:129},(_,k)=>vector({lat:i*30,lon:k*360/128})))
 function orient(target,origin,visited,now=false){
    cancelAnimationFrame(frame);marks=visited;place=target;from=origin||home
    if(!source)requestMap('earth')?.then(()=>{if(place===target&&canvas.isConnected)draw()})
    const a=vector(from),b=vector(place)
    arc=Array.from({length:107},(_,i)=>a.map((v,j)=>v+(b[j]-v)*i/106))
      .map(v=>v.map(c=>c/hypot(...v)))
    const start=performance.now(),x=lon,y=lat,dx=wrap(place.lon*rad-x),dy=place.lat*rad-y
    function step(){
       const u=now||matchMedia('(prefers-reduced-motion: reduce)').matches?1:Math.min(1,(performance.now()-start)/496)
       const f=u*u*(3-2*u)
       lon=wrap(x+dx*f);lat=y+dy*f
       draw(u<1)
       if(u<1)frame=requestAnimationFrame(step)
    }
    step()
 }
 canvas.onpointerdown=e=>{
    if(drag)return
    cancelAnimationFrame(frame);canvas.setPointerCapture(e.pointerId)
    drag=[e.pointerId,e.clientX,e.clientY,lat,lon]
 }
 canvas.onpointermove=e=>{
    if(!drag||e.pointerId!==drag[0])return
    const scale=3/canvas.clientWidth
    lon=wrap(drag[4]-(e.clientX-drag[1])*scale)
    lat=Math.min(1.53,Math.max(-1.53,drag[3]+(e.clientY-drag[2])*scale))
    cancelAnimationFrame(frame);frame=requestAnimationFrame(()=>draw(true))
 }
 canvas.onlostpointercapture=canvas.onpointercancel=canvas.onpointerup=e=>{
    if(!drag||e.pointerId!==drag[0])return
    const click=hypot(e.clientX-drag[1],e.clientY-drag[2])<6
    drag=null;cancelAnimationFrame(frame)
    draw()
    if(!click||e.type!=='pointerup')return
    const rect=canvas.getBoundingClientRect(),x=size*(e.clientX-rect.left)/rect.width,y=size*(e.clientY-rect.top)/rect.height
    let best=17,pick
    for(const [site,X,Y] of visible){
       const d=hypot(x-X,y-Y)
       if(d<best){best=d;pick=site}
    }
    if(pick)select(pick)
 }
 return {orient,stop(){
    cancelAnimationFrame(frame);drag=null;data=source=place=null
    surface.width=surface.height=1
 }}
}
