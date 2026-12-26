import {MathUtils} from 'three'
import {seeded} from './dynamics.js'
const {lerp}=MathUtils
export const grid=Float32Array.from({length:65536},seeded(7763))
// Periodic smooth noise shared by terrain, rock weathering and plant distribution.
export function noise(x,y,mask=255){
 const i=Math.floor(x),j=Math.floor(y)
 const a=(i&mask),b=(i+1)&mask,u=(j&mask)<<8,v=((j+1)&mask)<<8
 x-=i;y-=j;x=x*x*(3-2*x);y=y*y*(3-2*y)
 return lerp(lerp(grid[a+u],grid[b+u],x),lerp(grid[a+v],grid[b+v],x),y)
}
export const fractal=(x,z)=>.53*noise(x,z)+.27*noise(z*2.14,x*2.14+8)+.14*noise(x*4.42-6,z*4.42)+.06*noise(z*9.06,x*9.06)
