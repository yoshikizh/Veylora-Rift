import {Vector3 as V,MathUtils} from 'three'
import {spawn,radius} from './survey.js'
const {clamp}=MathUtils
// Visibility graph on a raster of the same capsule-expanded obstacles used
// by the ground controller. Line-of-sight smoothing retains every clearance.
export function approachRoute(start,solids){
 const end=spawn.clone(),origin=new V(start.x,0,start.z)
 const canCross=(a,b)=>{
   const x=b.x-a.x,z=b.z-a.z,l=x*x+z*z||1
   for(const [cx,cz,r] of solids){
     const f=clamp(((cx-a.x)*x+(cz-a.z)*z)/l,0,1)
     if((cx-a.x-f*x)**2+(cz-a.z-f*z)**2<(r+.345)**2)return false
   }
   return true
 }
 if(canCross(origin,end))return [origin,end]
 const pitch=.46,N=281,off=(N-1)*.5
 const at=i=>new V((i%N-off)*pitch,0,(Math.floor(i/N)-off)*pitch)
 const index=p=>Math.round(p.x/pitch)+off+(off+Math.round(p.z/pitch))*N
 const blocked=new Uint8Array(N*N)
 for(const [cx,cz,r] of solids){
   const R=r+.369
   for(let j=Math.max(0,Math.floor((cz-R)/pitch+off));j<=Math.min(N-1,(cz+R)/pitch+off);j++){
     for(let i=Math.max(0,Math.floor((cx-R)/pitch+off));i<=Math.min(N-1,(cx+R)/pitch+off);i++){
        if(((i-off)*pitch-cx)**2+((j-off)*pitch-cz)**2<R*R)blocked[j*N+i]=1
     }
   }
 }
 const prev=new Int32Array(N*N).fill(-1),queue=new Int32Array(N*N)
 const root=index(end)
 prev[root]=root;queue[0]=root
 let k=0,n=1,last=-1
 while(k<n){
    const i=queue[k++],p=at(i)
    if(p.distanceToSquared(origin)<4&&canCross(origin,p)){last=i;break}
    for(const j of [i-N,i+N,i-1,i+1]){
       if(blocked[j]||prev[j]!==-1)continue
       if(at(j).lengthSq()>radius*radius)continue
       prev[j]=i;queue[n++]=j
    }
 }
 if(last<0)return null
 const nodes=[origin]
 while(last!==root){nodes.push(at(last));last=prev[last]}
 nodes.push(end)
 const result=[origin]
 for(let a=0;a<nodes.length-1;){
    let b=nodes.length-1
    while(b>a+1&&!canCross(nodes[a],nodes[b]))b--
    if(!canCross(nodes[a],nodes[b]))return null
    result.push(nodes[b]);a=b
 }
 return result
}
