import * as T from 'three'
import {seeded} from './dynamics.js'
import {quality} from './quality.js'

// https://www.jpl.nasa.gov/images/pia22587-jamming-with-the-spiders-from-mars/
// https://www.jpl.nasa.gov/images/pia22896-the-enduring-charm-of-martian-spiders/
// Intensity map of araneiform troughs (red) beneath translucent ice and
// wind-sorted fan deposits (green) on top. World metres in both directions.
export function springVents(){
 const rnd=seeded(22587),size=quality.mobile?768:1536
 const canvas=document.createElement('canvas')
 canvas.width=canvas.height=size
 const pen=canvas.getContext('2d')
 pen.fillStyle='black';pen.fillRect(0,0,size,size)
 pen.translate(size*.5,size*.5);pen.scale(size/64,size/64)
 pen.lineCap=pen.lineJoin='round'
 const vents=[[-6.13,-7.42],[.31,-1.74],[6.71,-12.46]]
 function branch(x,z,angle,length,width,depth){
    const bend=(rnd()-.5)*1.41
    pen.beginPath();pen.moveTo(x,z)
    for(let i=0;i<5;i++){
       angle+=bend*.19+(rnd()-.5)*.54
       x+=length*.2*Math.cos(angle);z+=length*.2*Math.sin(angle)
       pen.lineTo(x,z)
    }
    pen.lineWidth=width*2.43;pen.strokeStyle='rgba(255,0,0,.19)';pen.stroke()
    pen.lineWidth=width;pen.strokeStyle='rgba(255,0,0,.81)';pen.stroke()
    if(depth>0){
       branch(x,z,angle+.1+.69*rnd(),length*(.46+.58*rnd()),width*.634,depth-1)
       branch(x,z,angle-.16-.64*rnd(),length*(.71+.29*rnd()),width*.716,depth-1)
    }
 }
 function imprint(x,z,r,active){
    for(let i=0;i<9;i++)branch(x,z,(i+rnd()*.59)*Math.PI*2/9,r*(.24+.28*rnd()),r*.042,3)
    pen.save();pen.translate(x,z);pen.rotate(.289+.21*rnd())
    const reach=r*(1.58+.82*rnd()),spread=.112+.42*rnd()
    // Multiple dust lobes accumulate after successive changes of wind.
    for(let i=0;i<(active?3440:1260);i++){
       const v=rnd(),offset=(rnd()+rnd()+rnd()-1.44)*spread
       const d=reach*v*(.52+.31*rnd()+.12*Math.cos(offset*21))
       const w=r*(.007+.038*rnd())*(1.1-.57*v)
       pen.fillStyle='rgba(0,255,0,'+(.06+.42*rnd())+')'
       pen.beginPath();pen.ellipse(d,d*offset,w*1.91,w,.26,0,Math.PI*2);pen.fill()
    }
    pen.restore()
 }
 for(let i=0;i<52;i++){
    const x=56*rnd()-28,z=56*rnd()-28
    if(Math.hypot(x,z+5)>14.43)imprint(x,z,1.08+2.17*rnd(),false)
 }
 for(const [x,z] of vents)imprint(x,z,3.54+1.12*rnd(),true)
 const map=new T.CanvasTexture(canvas)
 map.flipY=false;map.anisotropy=4
 return {map,vents:vents.map(([x,z])=>new T.Vector3(x,.16,z))}
}
