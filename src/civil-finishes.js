// One repeatable skin for broad pressure panels. Rivets, recessed doors,
// raised edges and vents have independent height and finish, not painted
// shading. The six small-part finishes borrow the cockpit's packaged maps.
import * as T from 'three'
import {seeded} from './dynamics.js'
import {quality} from './quality.js'
import {deckMaps} from './avionics.js'

function cladding(paint){
 const dim=quality.mobile?512:1024
 let relief
 const albedo=paint(dim,dim,(c,w)=>{
    const rand=seeded(39419)
    const height=document.createElement('canvas');height.width=height.height=w
    const h=height.getContext('2d')
    c.scale(w/1024,w/1024);h.scale(w/1024,w/1024)
    const rect=(x,y,a,b,rgb,level)=>{
       c.fillStyle=rgb;c.fillRect(x,y,a,b)
       if(level!==undefined){h.fillStyle='rgb('+level+','+level+','+level+')';h.fillRect(x,y,a,b)}
    }
    rect(0,0,1024,1024,'#616975',52)
    function draw(x,y,a,b){
       const v=195+Math.floor(rand()*30),z=145+Math.floor(rand()*32)
       const tint='rgb('+v+','+(v+2)+','+(v+4)+')'
       rect(x+1,y+1,a-2,b-2,'#8e99a2',104)
       rect(x+2,y+2,a-4,b-4,tint,z)
       rect(x+3,y+3,a-6,1,'#f5f3ed',z+8)
       for(const dx of [7,a-10])for(const dy of [6,b-9]){
          rect(x+dx,y+dy,3,3,'#6c7279',94)
          rect(x+dx,y+dy+2,2,1,'#dde0e1')
       }
       if(a>112&&b>66){
          const f=rand(),p=x+a-42,q=y+11
          if(f<.28){
             rect(p-3,q-2,35,37,'#7b8185',97)
             for(let k=0;k<7;k++){
                rect(p,q+4.6*k,29,3,'#24292e',45)
                rect(p,q+4.6*k,28,1,'#acb2b1',144)
             }
          }else if(f<.62){
             rect(p-19,q,47,31,'#626d77',82)
             rect(p-17,q+2,43,27,'#c3c7c8',142)
             rect(p-17,q+6,4,18,'#909699',167)
             rect(p+11,q+15,9,3,'#454c50',81)
          }
          // Access doors, diagonal seam guards and hazard chevrons break up
       // the broad rolled sheets. Smaller fasteners sit below the paint.
       if(f>.74){
          const u=x+11,j=y+9
          rect(u,j,a-22,5,'#424c57',73)
          rect(u+3,j+1,a-28,2,'#929da4',131)
          for(let k=0;k<3;k++){
             const t=u+5+k*13
             rect(t,j+7,8,5,k?'#444a4f':'#c47636',104)
             rect(t,j+13,8,1,'#f1ecde')
          }
          if(a>138){
             rect(u+a-63,j+9,32,23,'#485766',87)
             for(let k=0;k<4;k++)rect(u+a-60+k*7,j+10,3,21,'#161e26',49)
          }
       }
       if(f<.14&&b>79){
          rect(x+9,y+8,43,8,'#444947',109)
          for(let a=0;a<7;a++)for(let k=0;k<4;k++)rect(x+11+k*10+a*.55,y+8+a,4,1,'#df9e54')
       }
       if(rand()<.49){
             const u=x+14,j=y+b-26
             rect(u,j,18,3,'#c58443')
             c.font='bold 9px monospace';c.fillStyle='#383f43'
             c.fillText('A'+Math.floor(99*rand())+' / '+Math.floor(a),u,j+12)
             for(let k=0;k<5;k++)rect(u+40+k*2.3,j,1.3,5,'#424c54')
          }
       }
       const wash=c.createLinearGradient(0,y,0,y+b)
       wash.addColorStop(0,'#0f171f48');wash.addColorStop(.09,'#29282114')
       wash.addColorStop(.66,'#41433400');wash.addColorStop(1,'#2d292a22')
       rect(x+2,y+2,a-4,b-4,wash)
       for(let k=0;k<8;k++){
          const u=x+rand()*(a-9)
          const wash=c.createLinearGradient(0,y,0,y+b*.65)
          wash.addColorStop(0,'#51331c39');wash.addColorStop(1,'#4e351d00')
          rect(u,y,2+rand()*7,b*.65,wash)
       }
    }
    for(let y=0;y<1024;){
       const b=Math.min(1024-y,32*(2+Math.floor(rand()*4)))
       for(let x=0;x<1024;){
          const a=Math.min(1024-x,32*(2+Math.floor(rand()*7)))
          draw(x,y,a,b);x+=a
       }
       y+=b
    }
    for(let j=0;j<2300;j++){
       const x=rand()*1024,y=rand()*1024
       rect(x,y,rand()*44,.6,rand()<.6?'#41464c23':'#ffffff67')
    }
    for(let n=0;n<160;n++){
       const x=rand()*1024,y=rand()*1024,r=5+rand()*38
       const stain=c.createRadialGradient(x,y,0,x,y,r)
       stain.addColorStop(0,n%4?'#3b363020':'#743f1d35');stain.addColorStop(1,'#44331d00')
       rect(x-r,y-r,2*r,2*r,stain)
    }
    relief=h.getImageData(0,0,w,w).data
 })
 if(!albedo)return {}
 function bake(normal){
    const image=paint(dim,dim,(ctx,w)=>{
       const out=ctx.createImageData(w,w),a=out.data
       let state=1193
       for(let i=0;i<a.length;i+=4){
          const m=relief[i],edge=Math.min(1,m/158)
          state=(Math.imul(state,1664525)+1013904223)>>>0
          const grain=(state>>>27)-16
          if(normal){
             const x=i%(4*w)===0?m:relief[i-4],X=(i+4)%(4*w)===0?m:relief[i+4]
             const y=relief[i-4*w]??m,Y=relief[i+4*w]??m
             a[i]=128+.72*(x-X);a[i+1]=128+.72*(Y-y)+grain*.16;a[i+2]=244
          }else{
             a[i]=64+191*edge;a[i+1]=197-m*.36+grain;a[i+2]=121+m*.53
          }
          a[i+3]=255
       }
       ctx.putImageData(out,0,0)
    })
    image.colorSpace=T.NoColorSpace
    return image
 }
 const normals=bake(true),arm=bake(false)
 for(const map of [albedo,normals,arm])map.wrapS=map.wrapT=T.RepeatWrapping
 return {map:albedo,normalMap:normals,normalScale:new T.Vector2(.83,.83),roughnessMap:arm,metalnessMap:arm,aoMap:arm}
}

export function surfaces(paint,own){
 const panel=cladding(paint)
 const plates=panel.map??null
 const rng=seeded(2189)
 const cells=paint(768,512,c=>{
    c.fillStyle='#7d8c9e';c.fillRect(0,0,768,512)
    for(let i=0;i<12;i++)for(let j=0;j<8;j++){
       const x=i*64,y=j*64
       c.fillStyle='hsl('+(211+rng()*21)+' 62% '+(15+rng()*14)+'%)'
       c.beginPath();c.roundRect(x+1,y+1,62,62,6);c.fill()
       c.fillStyle='#87ccff3b';for(let a=4;a<63;a+=4)c.fillRect(x+a,y+3,1,58)
       c.fillStyle='#a9bdd3aa';for(const a of [17,47])c.fillRect(x+1,y+a,62,1)
       if(i%3===0){c.fillStyle='#d8be94';c.fillRect(x,y,2,64)}
    }
 })
 const foil=paint(384,384,c=>{
    c.fillStyle='#b4ac98';c.fillRect(0,0,384,384)
    for(let n=0;n<1000;n++){
       const x=rng()*384,y=rng()*384,r=rng()*59
       const g=c.createLinearGradient(x,y,x+8,y+13)
       g.addColorStop(0,'#66574160');g.addColorStop(.51,'#fffff880');g.addColorStop(1,'#9d928540')
       c.fillStyle=g;c.beginPath();c.moveTo(x,y);c.lineTo(x+r,y-27*rng());c.lineTo(x-r,y+38*rng());c.fill()
    }
 })
 const alloy=(color,metalness=.63,roughness=.39,props={})=>own(new T.MeshStandardMaterial({color,metalness,roughness,...props}))
 const flat=(color,opt={})=>own(new T.MeshBasicMaterial({color,toneMapped:false,...opt}))
 const maps=deckMaps()
 const plate=(color,metal,rough,opt={})=>alloy(color,metal,rough,{...panel,...opt})
 function trim(i,color,metal,rough){
    if(!maps)return plate(color,metal,rough)
    const [map,normalMap,arm]=maps
    const mat=alloy(color,metal,rough,{map,normalMap,roughnessMap:arm,metalnessMap:arm,aoMap:arm,
       normalScale:new T.Vector2(.87,.87),envMapIntensity:1.13})
    mat.userData.deck=i
    return mat
 }
 const lens=alloy(0x162f42,.62,.127,{envMapIntensity:1.58,emissive:0x041221})
 // An antireflective coating still catches a strip of sky and a narrow
 // highlight when the instrument is in shadow. Both follow the eye.
 const optic=own(new T.ShaderMaterial({
    vertexShader:`varying vec3 n,e;
    void main(){
       vec4 p=modelViewMatrix*vec4(position,1.);
       e=-p.xyz;n=normalMatrix*normal;
       gl_Position=projectionMatrix*p;
    }`,
    fragmentShader:`varying vec3 n,e;
    void main(){
       vec3 v=normalize(e),N=normalize(n),r=reflect(-v,N);
       float edge=1.-max(dot(v,N),0.);
       float sky=smoothstep(-.14,.3,r.y+.18*r.x);
       float band=exp(-12.*abs(r.y+.36*r.x-.13));
       vec3 coating=mix(vec3(.004,.019,.051),vec3(.024,.132,.225),sky);
       coating+=vec3(.05,.22,.25)*band+vec3(.083,.062,.133)*edge;
       coating+=vec3(1.,.94,.81)*pow(max(0.,dot(r,normalize(vec3(.43,.29,.87)))),182.);
       gl_FragColor=vec4(coating,1.);
       #include <tonemapping_fragment>
       #include <colorspace_fragment>
    }`
 }))
 const windows=paint(1024,128,(c,w,h)=>{
    c.fillStyle='#02060b';c.fillRect(0,0,w,h)
    for(let i=0;i<64;i++)for(let j=0;j<4;j++){
       const v=rng()
       c.fillStyle=v<.21?'#1d292f':v<.38?'#f1b66c':v<.87?'#8db0bd':'#e1f6ff'
       c.fillRect(16*i+2,32*j+8,v<.72?10:6,15)
       c.fillStyle='#161e26';c.fillRect(16*i+7,32*j+8,1,15)
    }
 })
 return {alloy,flat,plates,cells,foil,plate,lens,optic,
   white:trim(5,0xe7e9eb,.91,.89),steel:trim(2,0xe0e6eb,1,.96),
   dark:trim(1,0xc5d0d8,.93,.95),orange:trim(3,0xeab481,.88,.93),
   black:trim(0,0xb7c4cb,.92,1),
   armor:plate(0xe0e1de,.71,.94),gunmetal:plate(0x455361,1,.95),
   titanium:plate(0x929eab,.95,.84),ceramic:plate(0xc8c7bf,.41,1.04),
   safety:plate(0xdc6b35,.64,1.02),heat:plate(0x624537,.98,.95),copper:plate(0xcb8d54,1,.89),
   blue:alloy(0xb5c9e0,.5,.27,{map:cells,side:T.DoubleSide}),
   gold:alloy(0xf3b457,.73,.39,{map:foil,bumpMap:foil,bumpScale:.025}),
   windows:flat(0xd7ebff,{map:windows}),mint:flat(0x7de4f7),warm:flat(0xffbd67),ice:flat(0xeefbff)}
}
