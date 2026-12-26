import {quality} from './quality.js'
import {seeded} from './dynamics.js'

// Hand-drawn repeating panels, in a 512-unit workshop. No texture work is
// performed until a destination actually asks for one of these designs.
const tau=Math.PI*2
const luminous={lantern:1.7,rose:.29,stained:.28,screen:.08,plaque:.12,beacon:2.3}
function sheet(n){
 const el=document.createElement('canvas')
 el.width=el.height=n
 return el
}

// Extract a shallow bevel from the painted contours once. Smoothing at a
// fixed texture scale prevents the apparent relief from growing with zoom.
function bevel(image,n){
 const out=sheet(n),context=out.getContext('2d')
 const px=context.createImageData(n,n),d=px.data,p=image.data
 const h=new Float32Array(n*n)
 for(let i=0;i<h.length;i++)h[i]=(.27*p[4*i]+.62*p[4*i+1]+.11*p[4*i+2])*p[4*i+3]/65025
 for(let y=0;y<n;y++)for(let x=0;x<n;x++){
    const x0=(x+n-1)%n,x1=(x+1)%n,y0=((y+n-1)%n)*n,y1=((y+1)%n)*n,m=y*n
    const a=h[y0+x0]-h[y1+x1],b=h[y1+x0]-h[y0+x1]
    const i=(m+x)*4
    d[i]=128+Math.max(-39,Math.min(39,19*(a+b+2*(h[m+x0]-h[m+x1]))))
    d[i+1]=128+Math.max(-39,Math.min(39,19*(b-a+2*(h[y1+x]-h[y0+x]))))
    d[i+2]=252;d[i+3]=255
 }
 context.putImageData(px,0,0)
 return out
}

export function ornament(name){
 const n=quality.modest?256:quality.mobile?512:['imperial','rose','stained','inlay','tiles','khmer','procession','iznik','plaque'].includes(name)?1024:512
 const color=sheet(n),ctx=color.getContext('2d',{willReadFrequently:true})
 const rng=seeded(6344),gold='#e9b958',indigo='#143651',paper='#f1e2bf'
 const {PI,sin,cos}=Math
 ctx.scale(n/512,n/512);ctx.lineJoin='round';ctx.lineCap='round'
 function path(d,fill,stroke,w=3){
    const p=new Path2D(d)
    if(fill){ctx.fillStyle=fill;ctx.fill(p)}
    if(stroke){ctx.strokeStyle=stroke;ctx.lineWidth=w;ctx.stroke(p)}
 }
 function at(x,y,angle,scale,draw){
    ctx.save();ctx.translate(x,y);ctx.rotate(angle);ctx.scale(scale,scale);draw();ctx.restore()
 }
 function rect(x,y,w,h,c){ctx.fillStyle=c;ctx.fillRect(x,y,w,h)}
 function base(c){rect(0,0,512,512,c)}
 function disk(x,y,r,c,edge,w=3){
    ctx.beginPath();ctx.arc(x,y,r,0,tau)
    if(c){ctx.fillStyle=c;ctx.fill()}
    if(edge){ctx.lineWidth=w;ctx.strokeStyle=edge;ctx.stroke()}
 }
 function bloom(x,y,r,count,fill,line,inside){
    at(x,y,0,r/60,()=>{
       for(let j=0;j<count;j++)at(0,0,tau*j/count,1,()=>{
          path('M0 0 C-12 -13 -24 -39 0 -60 C24 -39 12 -13 0 0',fill,line,2)
          path('M0 0 Q-5 -28 0 -46 Q5 -26 0 0',line)
       })
       disk(0,0,13,inside,line,2)
    })
 }
 function edge(x,w,c){
    for(let i=0;i<4;i++)at(256,256,i*PI/2,1,()=>rect(-256+x,-256+x,512-2*x,w,c))
 }
 function ribbon(top){
    at(256,top,0,1,()=>{
       for(let i=-2;i<2;i++)at(128*i,0,0,1,()=>{
          path('M0 0 C45 -52 77 51 128 0',null,gold,4)
          path('M62 -2 Q33 30 14 16 Q35 2 62 -2 M67 3 Q92 -28 113 -18 Q91 -2 67 3','#56a87c',gold,2)
          bloom(64,0,14,7,'#aa3023',gold,gold)
       })
    })
 }
 if(name==='imperial'){
    base('#124449')
    for(const cy of [0,256,512])for(let i=0;i<6;i++)at(35+i*90,cy+(i%2?17:-27),i*.49,1,()=>{
       path('M-50 16 Q-22 -6 -17 3 C-43 -26 16 -42 14 -11 Q46 -16 35 5 L50 16Z','#206574','#518c75',4)
       path('M-22 4 C-7 -7 25 5 7 -13 Q-12 -16 -4 -3',null,'#84a872',3)
    })
    for(const y of [9,69,436,496])rect(0,y,512,7,gold)
    ribbon(40);ribbon(469)
    for(const t of [0,PI])at(256,256,t,1,()=>{
       path('M-257 -161 L-137 -161 L-47 -81 L-47 81 L-137 161 L-257 161','#142e5b',gold,9)
       for(let j=0;j<4;j++)at(-218+41*j,-142+28*j,.66,.7,()=>{
          path('M0 0 L57 0 L46 25 L16 25 L19 11 L34 11',null,'#56ad86',6)
       })
       path('M-256 80 C-213 -88 -102 140 -106 -23 C-115 -82 -187 -25 -147 21',null,'#7b4f1d',28)
       path('M-256 80 C-213 -88 -102 140 -106 -23 C-115 -82 -187 -25 -147 21',null,gold,20)
       path('M-256 80 C-213 -88 -102 140 -106 -23 C-115 -82 -187 -25 -147 21',null,'#ffe39c',4)
       path('M-145 8 L-177 -2 L-167 12 L-201 32 L-161 29 L-151 52 L-133 32 L-123 3 Z',gold,'#9b642f',3)
       disk(-156,18,6,indigo,paper,2)
    })
    disk(256,256,109,'#1b6d69',gold,8);disk(256,256,93,indigo,'#93c8b6',4)
    bloom(256,256,84,12,'#249974',gold,'#b93821')
    bloom(256,256,43,7,'#a43629',paper,gold)
 }else if(name==='lattice'){
    base('#241712')
    for(let i=0;i<4;i++)for(let j=0;j<4;j++)at(i*128,j*128,0,1,()=>{
       path('M0 0H128V128H0Z M0 64H32V32H96V96H32V64 M96 64H128 M64 0V32 M64 96V128 M32 64L64 32L96 64L64 96Z',null,'#431910',16)
       path('M0 0H128V128H0Z M0 64H32V32H96V96H32V64 M96 64H128 M64 0V32 M64 96V128 M32 64L64 32L96 64L64 96Z',null,'#a24627',9)
       disk(64,64,9,'#952e16',gold,3)
    })
 }else if(name==='plaque'||name==='votive'){
    const gate=name==='votive'
    base(gate?'#732414':'#102d56');edge(8,14,gold);edge(28,4,paper)
    for(let i=0;i<4;i++)at(256,256,i*PI*.5,1,()=>path('M-147 -207H-207V-147H-181V-181H-126',null,gold,7))
    const label=gate?'奉納':'太和殿'
    ctx.fillStyle=gold;ctx.textAlign='center';ctx.textBaseline='middle'
    ctx.font='bold 132px "KaiTi","Yu Mincho","Songti SC","Noto Serif CJK SC",serif'
    for(let i=0;i<label.length;i++)ctx.fillText(label[i],256,256+(i-(label.length-1)*.5)*137)
 }else if(name==='jali'){
    // Openwork marble. Gaps transmit the actual light and the view behind.
    const ink='#eee1c7',shade='#ad9c81'
    for(let i=0;i<5;i++)for(let j=0;j<5;j++)at(i*128,j*128,0,1,()=>{
       for(let k=0;k<4;k++)at(0,0,k*PI/2,1,()=>{
          path('M0 0 L-27 -64 L0 -128 L27 -64 Z',null,shade,13)
          path('M0 0 L-27 -64 L0 -128 L27 -64 Z',null,ink,9)
          path('M-26 -64 L0 -88 L26 -64 L0 -40 Z',null,ink,7)
       })
       disk(0,0,14,ink,shade,2)
    })
 }else if(name==='rug'){
    base('#9c3027')
    edge(4,10,'#dda45b');edge(18,12,'#2d4b61');edge(31,6,paper)
    for(const x of [54,456])for(let i=0;i<7;i++)bloom(x,63+i*64,22,8,indigo,gold,paper)
    path('M94 442V195Q103 151 256 61Q409 151 418 195V442Z','#76292a','#d49c5d',9)
    path('M114 421V211Q127 160 256 88Q385 160 398 211V421Z',null,'#e3bc82',4)
    bloom(256,243,106,12,'#25516b','#e4aa62',paper)
    bloom(256,243,63,9,'#c1472e',paper,gold)
    ribbon(470)
    for(let i=0;i<512;i+=3)rect(0,i,512,1,'#20092328')
 }else if(name==='rosette'){
    // Carved stone medallions with carnelian buds and branching jade leaves.
    // Transparent spaces between the leaves reveal the wall beneath.
    disk(256,256,161,'#dcb580','#614337',8)
    disk(256,256,142,'#f4ead5','#507467',7)
    for(let i=0;i<12;i++)at(256,256,i*PI/6,1,()=>{
       path('M0 -141 Q-19 -188 0 -246 Q24 -194 0 -141','#335649',paper,3)
       path('M0 -152 L0 -221',null,'#c09a54',4)
       path('M8 -167 Q33 -180 41 -209 Q8 -198 8 -167','#a1422e',paper,3)
       disk(18,-149,6,'#915437')
    })
    bloom(256,256,134,12,'#b9643d','#803422',gold)
    bloom(256,256,91,9,'#f7e1c7','#b04f37',gold)
    bloom(256,256,56,7,'#457273','#203d36',gold)
 }else if(name==='tiles'||name==='inlay'||name==='screen'){
    const tile=name==='tiles',grille=name==='screen'
    const leaf=tile?'#118389':'#21554b',flower=tile?'#06558e':'#9d3e33'
    base(grille?'#142735':tile?'#d8e6df':'#eee5d3')
    if(grille){
       for(let i=0;i<5;i++)for(let j=0;j<5;j++)at(i*128,j*128,0,1,()=>{
          for(let a=0;a<4;a++)at(0,0,a*PI/4,1,()=>{
             path('M-26 -64 H26 L64 -26 V26 L26 64 H-26 L-64 26 V-26Z',null,'#a89166',10)
             path('M-26 -64 H26 L64 -26 V26 L26 64 H-26 L-64 26 V-26Z',null,paper,5)
          })
          bloom(0,0,38,8,'#193a40','#c4a45d',gold)
       })
    }else{
       edge(3,7,flower);edge(16,4,leaf)
       for(let i=0;i<4;i++)at(256,256,i*PI/2,1,()=>{
          path('M0 0 C-52 -69 45 -143 0 -183 M0 -51 C54 -116 110 -48 151 -158',null,leaf,5)
          path('M4 -110 Q99 -171 86 -114 Q48 -119 4 -110 M0 -19 Q-104 -205 0 -93 Q-13 -80 0 -19',leaf)
          path('M118 -131 Q121 -165 96 -182 Q136 -185 148 -148 M149 -135 Q170 -153 209 -134 Q181 -104 149 -135',leaf)
          bloom(0,-179,39,7,flower,paper,gold)
          bloom(160,-162,50,9,tile?'#ad3931':'#c56c3a',paper,flower)
       })
       bloom(256,256,91,12,flower,paper,gold)
       bloom(256,256,46,8,'#ce7b33',paper,leaf)
    }
 }else if(name==='rose'||name==='stained'){
    const rose=name==='rose',frame='#302b2b'
    if(rose)disk(256,256,254,'#0d2846',frame,4)
    else base('#092c51')
    for(const [r,num,reach] of rose?[[176,24,65],[91,12,41]]:[[193,16,78],[86,8,44]]){
       for(let k=0;k<num;k++)at(256,256,k*tau/num,1,()=>{
          at(0,-r,0,reach/60,()=>{
             const hue=k%2?'#922f3e':'#1873ac'
             path('M0 -66 Q60 0 0 66 Q-60 0 0 -66',hue,frame,5)
             disk(0,0,25,'#123a79','#cf934d',3)
             bloom(0,0,23,6,gold,'#84254b',paper)
             disk(0,-41,7,paper);disk(0,41,7,paper)
          })
       })
    }
    disk(256,256,53,'#9d2f34','#be9951',5)
    bloom(256,256,47,9,indigo,paper,gold)
    if(!rose){
       edge(7,13,'#955c35');edge(22,6,paper)
       for(let i=1;i<5;i++)rect(102*i,0,5,512,frame)
    }
 }else if(name==='procession'){
    // Cut relief with figures, spears and lotus border in a single stone.
    const ink='#473e31',edge='#8c7d60',sand='#b09b7b'
    base('#695d48')
    for(const y of [17,494])for(let i=0;i<16;i++)bloom(i*32,y,16,5,ink,sand,edge)
    for(let j=0;j<2;j++)for(let i=0;i<3;i++)at(i*170.66+80,146+j*222,-.027,.91,()=>{
       path('M-22 33L-42 77 -88 84 -68 97 -34 93 1 42 34 78 37 112 68 112 50 100 48 67 17 23Z',edge,ink,4)
       path('M-43 -27 Q-18 -56 18 -39L27 18 43 58 -22 46 -39 14 -27 -4Z',sand,ink,4)
       for(let k=0;k<7;k++)path('M'+(-29+k*8)+' 13l14 33',null,ink,2)
       path('M-45 -68L-18 -95 16 -74 23 -62 30 -54 21 -49 17 -33 -5 -29 -27 -46Z',sand,ink,4)
       path('M-39 -70 L-21 -106 -4 -87 14 -78 22 -69Z',edge,ink,3)
       for(let k=0;k<3;k++)path('M-28 '+(-44+k*5)+'q17 18 40 9',null,ink,2)
       disk(11,-59,3,ink);disk(-18,-54,6,edge,ink)
       path('M32 65L62 -68 60 -89 71 -106 74 -85 66 -67 36 71Z',sand,ink,3)
       path('M-26 -21Q4 6 28 2L58 -28 53 -44 44 -41 21 -14 -15 -34Z',sand,ink,3)
       if(i===1)disk(-39,5,30,edge,ink,6)
    })
 }else if(name==='iznik'){
    base('#d7e2e1')
    edge(0,7,'#356685');edge(14,4,'#11998b')
    for(let j=0;j<4;j++)at(256,256,j*PI/2,1,()=>{
       path('M-26 -58Q-111 -125 -193 -99Q-229 -73 -193 -38Q-143 -16 -164 -65',null,'#01878a',8)
       path('M-136 -83Q-102 -127 -133 -175Q-171 -116 -136 -83','#128776',indigo,3)
       path('M0 -65Q-48 -142 -41 -218L-17 -186L0 -228L17 -186L41 -218Q48 -142 0 -65Z','#1a5383',indigo,4)
       path('M0 -90L-19 -170L0 -185L19 -170Z','#b14536',paper,4)
       bloom(-183,-182,51,9,'#306890',paper,'#b84d30')
    })
    bloom(256,256,103,12,'#167576',paper,'#194d77')
    bloom(256,256,67,9,'#1a5281',paper,'#bf5638')
 }else if(name==='khmer'||name==='frieze'){
    base(name==='khmer'?'#64553f':'#938672')
    const rim=name==='khmer'?'#bfac84':'#e3d0ab'
    for(const y of [15,70,432,486])rect(0,y,512,13,rim)
    if(name==='khmer'){
       for(const y of [48,464])for(let i=0;i<12;i++)disk((i+.5)*512/12,y,12,rim,'#342f20',4)
       for(let j=0;j<2;j++)at(256,256,j*PI,1,()=>{
          path('M-256 0 Q-164 -231 -70 -78 C-21 -6 -157 21 -155 -60 Q-166 -125 -96 -68 L-125 -59',null,'#312c24',46)
          path('M-256 0 Q-164 -231 -70 -78 C-21 -6 -157 21 -155 -60 Q-166 -125 -96 -68 L-125 -59',null,rim,28)
          for(let k=0;k<6;k++)at(-236+k*39,-44-72*sin(.63*k),k*.32-1,.65,()=>{
             path('M0 0 Q-56 -61 0 -89 Q42 -39 0 0','#958461',rim,8)
          })
       })
       bloom(256,256,108,11,'#847451',rim,rim)
       bloom(256,256,64,7,'#594e39',rim,paper)
    }else{
       for(let i=0;i<2;i++)at(i*256,0,0,1,()=>{
          path('M0 374 H221 V143 H45 V306 H148 V216 H105',null,'#685848',51)
          path('M0 374 H221 V143 H45 V306 H148 V216 H105',null,rim,37)
       })
    }
 }else if(name==='maya'){
    base('#887356')
    for(let j=0;j<2;j++)at(256,256,j*PI,1,()=>{
       path('M-256 -240 H-15 V-187 H-82 V-128 H-143 V-53 H-256 M12 -240 H175 V-85 H11 V-171 H99',null,'#453828',50)
       path('M-256 -240 H-15 V-187 H-82 V-128 H-143 V-53 H-256 M12 -240 H175 V-85 H11 V-171 H99',null,'#d0b78a',33)
       disk(216,-156,30,'#9d835b','#4f422d',9)
    })
 }else if(name==='lantern'||name==='beacon'){
    const amber=ctx.createRadialGradient(256,252,13,256,256,343)
    amber.addColorStop(0,'#fff1be');amber.addColorStop(.7,'#fc9f38');amber.addColorStop(1,'#db5324')
    base(amber)
    if(name==='lantern'){
       edge(0,28,'#4e3526')
       for(let i=0;i<4;i++)at(256,256,i*PI/2,1,()=>{
          path('M-231 -165 H231 M-231 -69 H231 M-165 -227 V-165 M-165 -69 V69',null,'#6a3625',14)
       })
    }
 }else if(name==='frontage'||name==='glass'){
    const high=name==='glass'
    base(high?'#667c89':'#ebdfc4')
    for(let i=0;i<4;i++)for(let j=0;j<4;j++)at(i*128,j*128,0,1,()=>{
       const lit=rng()>.64,tint=lit?'#b4a891':'#4a6171'
       if(high){
          rect(3,3,122,121,tint)
          const shade=ctx.createLinearGradient(0,5,0,127)
          shade.addColorStop(0,'#16354a');shade.addColorStop(.29,'#60809b')
          shade.addColorStop(1,lit?'#b8c6c5':'#8a9fab')
          rect(7,6,114,106,shade)
          rect(9,6,111,25*rng()+9,'#405365')
          rect(2,114,124,9,'#203848')
          for(const x of [0,63,125])rect(x,1,3,126,'#aac1c2')
          rect(0,0,128,3,'#b8c9c9')
       }else{
          rect(20,9,91,98,'#937968');rect(17,8,94,6,'#fbf1db')
          rect(25,14,78,89,'#d2c5b1')
          rect(34,17,59,78,'#1b252c')
          rect(38,22,51,68,tint)
          rect(38,22,51,rng()*36,'#343e43')
          rect(61,18,5,78,'#ad9d82')
          for(const y of [42,66])rect(36,y,54,3,'#b7a685')
          for(const x of [12,96]){
             rect(x,16,20,79,'#54574b')
             for(let z=0;z<10;z++)rect(x+1,20+z*7,18,3,'#776b54')
          }
          rect(17,99,93,7,'#fff4da')
          rect(0,119,128,7,'#bcaa8d')
       }
    })
 }else if(name==='tile'){
    // Six overlapping courses of glazed barrel tile. The ridge highlight
    // is lighting, the map carries clay edges, glaze runs and the rolled lip.
    base('#756352')
    const pitch=64,height=512/6
    for(let j=0;j<6;j++)for(let i=0;i<8;i++)at(i*pitch,j*height,0,1,()=>{
       const shade=ctx.createLinearGradient(0,0,pitch,0)
       for(const [t,c] of [[0,'#5c5550'],[.115,'#958c81'],[.32,'#d6cabb'],[.52,'#e7e1cd'],[.81,'#baaea1'],[1,'#5c5550']])shade.addColorStop(t,c)
       rect(0,0,pitch,height,shade)
       rect(5,0,54,height,'rgba(95,62,28,'+(.036+.153*rng())+')')
       path('M0 69 Q32 84 64 69 L64 84 L0 84Z','#695744')
       path('M0 68 Q32 82 64 68',null,'#e0c9a4',4)
       path('M3 0 Q31 12 61 0',null,'#9d8d7d',3)
       for(let v=0;v<12;v++)disk(7+50*rng(),8+61*rng(),.43+1.3*rng(),'#796a5972')
    })
 }else if(name==='plates'){
    base('#8d8e8b')
    edge(0,9,'#44443f');edge(10,5,'#bfc5bd')
    for(let j=0;j<4;j++)at(256,256,j*PI/2,1,()=>{
       for(let i=0;i<7;i++){
          const x=-218+i*63
          disk(x,-222,13,'#514e45')
          disk(x-2,-225,10,'#a5b2a4','#676960',2)
          disk(x-5,-229,4,'#e2dfcc')
       }
    })
 }else throw Error('Unknown architectural ornament '+name)
 const image=ctx.getImageData(0,0,n,n),d=image.data
 // A quiet, slightly mottled pigment keeps gilding and paint out of flat primaries.
 for(let y=0;y<n;y++)for(let x=0;x<n;x++){
    const i=(y*n+x)*4
    const v=.972+.026*sin(31*x/n+7*sin(y*18/n))+.013*cos(75*y/n+x*.142)+.052*(rng()-.5)
    for(let k=0;k<3;k++)d[i+k]*=v
 }
 const light=luminous[name]||0
 ctx.putImageData(image,0,0)
 return {color,normal:light>1||name==='glass'||name==='frontage'?null:bevel(image,n),light}
}
