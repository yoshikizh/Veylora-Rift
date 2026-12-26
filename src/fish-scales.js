import {seeded} from './dynamics.js'

// A staggered, overlapping scale pattern for the lagoon and the reef.
// Both scenes tint the same neutral highlights with their local species' colours.
export function fishScales(n){
 const sheet=document.createElement('canvas'),random=seeded(174)
 sheet.width=sheet.height=n
 const c=sheet.getContext('2d')
 c.scale(n/512,n/512)
 c.fillStyle='#c0c6bf'
 c.fillRect(0,0,512,512)
 for(let row=-1;row<=24;row++)for(let k=-1;k<16;k++){
    const x=32*k+(row%2?16:0),y=row*512/24
    c.beginPath();c.ellipse(x,y,18.5,15,0,0,Math.PI*2)
    c.fillStyle=random()<.51?'#eaebde':'#d8e8e9';c.fill()
    c.lineWidth=2;c.strokeStyle='#909baa';c.stroke()
    c.beginPath();c.ellipse(x+1,y,16,12,0,3.3,5.78)
    c.strokeStyle='#fbf9ee';c.stroke()
 }
 return sheet
}
