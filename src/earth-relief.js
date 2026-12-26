// Decode only the selected recipe's regional survey. The source tiles and
// build-time projection are documented in tools/terrain.mjs.
export async function decodeRelief({nx,nz,radius,z0,z1,warp,scale,base,data}){
 const packed=Uint8Array.from(atob(data),c=>c.charCodeAt(0))
 const stream=new Blob([packed]).stream().pipeThrough(new DecompressionStream('gzip'))
 const bytes=new Uint8Array(await new Response(stream).arrayBuffer())
 const stride=nx+1,n=stride*(nz+1)
 if(bytes.length!==2*n)throw Error('Truncated relief grid')
 const raw=new Int16Array(n),y=new Float32Array(n)
 for(let k=0;k<n;k++){
    const code=bytes[k]+256*bytes[k+n],dx=k%stride>0,dz=k>=stride
    const pred=(dx?raw[k-1]:0)+(dz?raw[k-stride]:0)-(dx&&dz?raw[k-stride-1]:0)
    raw[k]=pred+((code>>>1)^-(code&1))
    y[k]=(raw[k]-base)/scale
 }
 const axis=t=>t*(1-warp+warp*t*t)
 const xs=Float32Array.from({length:nx+1},(_,i)=>radius*axis(2*i/nx-1))
 const zs=Float32Array.from({length:nz+1},(_,j)=>z0+(z1-z0)*(.5+.5*axis(2*j/nz-1)))
 function locate(d,grid,n){
    let lo=0,hi=n
    while(hi-lo>1){
       const m=(lo+hi)>>1
       if(d>=grid[m])lo=m
       else hi=m
    }
    return lo+Math.max(0,Math.min(1,(d-grid[lo])/(grid[hi]-grid[lo])))
 }
 function at(x,z){
    const u=locate(x,xs,nx),v=locate(z,zs,nz),i=Math.min(nx-1,u|0),j=Math.min(nz-1,v|0)
    const a=u-i,b=v-j,k=stride*j+i
    return (1-b)*(y[k]*(1-a)+y[k+1]*a)+b*(y[k+stride]*(1-a)+y[k+stride+1]*a)
 }
 function mesh(g,finish,paint){
    const step=g.mobile||g.low?2:1
    return g.patch(nx/step,nz/step,(_u,_v,I,J)=>{
       const i=I*step,j=J*step,k=stride*j+i
       const l=Math.max(0,i-1),r=Math.min(nx,i+1),t=Math.max(0,j-1),b=Math.min(nz,j+1)
       const L=y[k-i+l],R=y[k-i+r],T=y[stride*t+i],B=y[stride*b+i]
       const dx=(R-L)/(xs[r]-xs[l]),dz=(B-T)/(zs[b]-zs[t])
       const groove=((R+L+T+B)-4*y[k])/(xs[r]-xs[l]+zs[b]-zs[t])
       const [altitude,color]=paint(xs[i],y[k],zs[j],Math.hypot(dx,dz),groove,dx,dz)
       return [xs[i],altitude,zs[j],color]
    },finish)
 }
 return {at,mesh,xs,zs}
}
