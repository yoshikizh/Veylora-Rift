// https://www.tajmahal.gov.in/the-taj-interiors.aspx
// https://www.tajmahal.gov.in/taj-garden.aspx
export const config={
 sky:0x3174b5,haze:0xf6ddbf,fog:.00181,soil:0xb9a687,clouds:.21,sun:[.43,.51,.78],radius:119,focus:[0,25,10],
 views:[[.4,9.6,164,0,26,2,39],[-13.9,18.7,57,-.48,20.18,25.45,57],[34,65,48,0,41,0,48]],
 walk:[7.83,111,.1,29,6,5.9,11.8,57,186,.14]
}
export function build(g){
 const {PI,box,loc,arch,cyl,each,cupola,tree,minaret,ring,rail,steps,water,rnd,ball}=g
 const pearl=0xf6ecda,inlay=0xbca586,charcoal=0x443931,red=0xab5433
 box(0,-1,0,720,1.84,721,0x517934,'turf')
 box(0,2.9,0,95,5.94,95,pearl,'marble')
 for(const side of [-1,1]){
    box(side*8.9,.04,117,7.6,.23,139,0xbc886c,'limestone')
    box(side*5.39,.098,117,.55,.41,139,pearl,'marble')
    for(let j=0;j<22;j++){
       const z=53+j*6.12
       tree(14.6*side,0,z,6.98+1.66*Math.cos(j*.49),'cypress')
       if(j%3===1)tree(side*(29+11*rnd()),0,z,7+6*rnd(),'oak')
       cyl(side*.46,.163,z,.158,.211,.39,inlay,'marble')
       if(j%2===0){
          const x=.46*side
          g.plume(()=>[x,.37,z],{size:.062,flow:[0,4.41,0],gravity:8.1,span:1.16,count:68,spread:.57,color:0x9bddec,alpha:.67,soft:false})
       }
       g.shrubs(side*18.91,z,6.47,4.14,()=>0,17,.881,j%2?0xd04543:0xe2c166)
       g.dressed(side*13.48,.212,z,1.16,.587,6.073,0x978174,'limestone')
    }
    for(const j of [-1,1])minaret(43*side,5.86,j*43,43,2.01,pearl)
    steps(side*19,0,55,11,7.73,5.87,24,pearl,'marble',.55)
    for(let j=0;j<13;j++)box(side*31,.44,55+j*10,27,.96,1.38,0x416125,'leaf')
 }
 water(0,.084,117,10.45,138,0x197d83,.183,.026)
 for(let i=1;i<9;i++)g.splash(0,53+12.24*i,1.48,1.14)
 // One piece of wall per bay, with a real opening. The spandrels stop at
 // the arch. The jambs and soffit reach the back wall without a face
 // hidden immediately behind the grille, even on the small upper arches.
 const span=19.53,side=25.36,port=10.19,story=15.31,point=.394
 const warm=0xd7cab2,smoke=0x796c5c
 function niche(x,y,z,w,height,r,h,depth,kind){
    const grand=kind==='gate',inner=kind==='door',n=grand?48:32
    const rim=grand?.512:inner?.277:.243
    const sandstone=kind==='sandstone'
    const face=sandstone?red:pearl,finish=sandstone?'limestone':'marble'
    const key='agra/'+[w,height,r,h,depth,kind].join('/')
    function contour(u){
       const a=u*PI,t=-Math.cos(a)
       return [r*t,h+r*(Math.sin(a)+point*(1-Math.abs(t)))]
    }
    loc(x,y,z,0,()=>{
       const part=(name,cols,rows,fn,c,k='marble',reverse=true)=>{
          const geo=g.shape(key+name,()=>g.grid(cols,rows,fn,reverse))
          g.stamp(geo,0,0,0,1,1,1,c,k)
       }
       const width=w*.5-r
       for(const a of [-1,1]){
          box(a*(r+width*.5),height*.5,-depth*.5,width,height,depth,face,finish)
          box(a*(r+rim*.5),h*.5,.097,rim,h,.268,warm,'marble')
          box(a*(r+rim+.051),h*.5,.081,.078,h,.139,charcoal,'marble')
       }
       part('outer',n,1,(u,v)=>{
          const [X,Y]=contour(u),high=g.lerp(Y,height,v)
          return [X,high,0,0xffffff,X,high]
       },face,finish)
       part('vault',n,9,(u,v)=>{
          const [X,Y]=contour(u)
          return [X,Y,-depth*v,g.tint(0xffffff,.97-.32*v),r*PI*u,depth*v]
       },warm,'marble',false)
       // Top and floor of the recess, bounded by the two vertical cheeks.
       for(const a of [0,height]){
          if(!a&&y===0)continue // The plinth is the floor of the first storey.
          if(a&&kind==='bay')continue // The upper sill and roof close these bays.
          part('sill'+a,1,1,(u,v)=>[(u-.5)*2*r,a,-v*depth,0xffffff,2*r*u,depth*v],warm,'marble',a===0)
       }
       g.archStones(0,h,.124,r,rim,.214,pearl,'marble',grand?33:19,point)
       const trim=Array.from({length:n+1},(_,j)=>{
          const [X,Y]=contour(j/n),k=(r+rim+.048)/r
          return [X*k,h+(Y-h)*k,.127]
       })
       g.pipe(trim,grand?.061:.039,charcoal,'marble',false,1)
       if(grand){
          part('parapet',1,1,(u,v)=>{
             const Y=g.lerp(2*story,height,v)
             return [(u-.5)*r*2,Y,-depth,0xffffff,u*r*2,Y]
          },pearl,'marble',false)
          // A second doorway is framed by the back wall of the great iwan.
          // Only the lune above the spring closes the rest of the larger bay.
          part('lune',n,8,(u,v)=>{
             const [X,Y]=contour(u)
             return [X,h+(Y-h)*v,-depth,0xffffff,X,h+(Y-h)*v]
          },warm)
          niche(0,0,-depth,2*r,h,3.785,7.63,1.624,'door')
          g.dressed(0,h-.051,-depth+.24,2*r+.11,.407,.59,pearl,'marble')
          for(let j=-2;j<=2;j++){
             const high=3.81-.241*j*j
             loc(j*2.006,h+.903,-depth+.42,0,()=>{
                arch(0,0,0,.699,high,.165,.474,pearl,'marble',point,0x262328)
                g.panel('screen',0,high*.514,-.045,1.371,high*.973,0,0,0,1,2)
             })
          }
          for(const sign of [-1,1])for(let j=0;j<3;j++){
             const X=sign*5.918,Y=2.85+4.36*j
             g.panel('inlay',X,Y,-depth+.088,2.42,3.51,0,0,0,1,2)
             g.panel('inlay',sign*(r-.094),Y,depth*-.54,depth*.764,3.51,-sign*PI/2,0,0,2,2)
          }
       }else{
          // Cut the lattice to the same pointed profile as the opening.
          part('jali',n,14,(u,v)=>{
             const [X,Y]=contour(u)
             return [X,Y*v,-depth,0xffffff,(X+r)/(inner?1.491:1.28),Y*v/1.454]
          },inner?0xd2c4a9:0xaa9a85,'art/screen')
          const recess=-depth+.118
          for(let j=-2;j<=2;j++){
             const t=j/3,top=h+r*(Math.sqrt(1-t*t)+point*(1-Math.abs(t)))
             box(t*r,.5*top,recess,inner?.107:.071,top,.162,inner?smoke:pearl,'marble')
          }
          for(const t of [.33,.69,1])box(0,t*h,recess+.092,2*r,.107,.071,warm,'marble')
          if(!inner)rail([-r,.264,-.32],[r,.264,-.32],.94,pearl,'marble',1.11)
       }
       const offset=Math.min(w*.5-.275,r+rim+(grand?.77:.459))
       const bw=grand?.908:Math.min(.464,w-2*offset-.041)
       const high=height-(grand?1.933:.97)
       for(const a of [-1,1]){
          const X=offset*a
          g.panel('inlay',X,high*.5,.089,bw,high,0,0,0,1,Math.ceil(high/(bw*1.46)))
          for(const sign of [-1,1])box(X+sign*(bw*.5+.046),high*.5,.074,.052,high,.121,charcoal,'marble')
          const diameter=r*.394
          g.panel('rosette',a*r*.725,h+r*1.214,.126,diameter,diameter)
       }
       g.panel('inlay',0,high+.5*bw,.129,2*offset+bw,bw,0,0,0,Math.round(2*offset/bw))
       g.dressed(0,height-.286,.103,w,.461,.586,pearl,'marble')
       g.dressed(0,.132,.097,w,.264,.432,pearl,'marble')
    })
 }
 // Red sandstone flanking buildings. Their front bays use the same
 // deep arches as the mausoleum, with three drums and corner chhatris.
 for(const side of [-1,1])loc(side*102,0,-1,-side*PI/2,()=>{
    const base=3.76
    box(0,1.792,0,72,3.936,52,red,'limestone')
    for(const y of [.46,3.315])g.dressed(0,y,0,72.24,.29,52.53,0xe2b992,'marble')
    steps(0,0,31.59,17.4,5.65,base,18,0xc27b54,'limestone',.63)
    loc(0,base,0,0,()=>{
       box(0,7.44,-2.21,53,14.88,25.98,red,'limestone')
       g.dressed(0,14.91,-2.31,53.84,.443,26.64,pearl,'marble')
       for(const x of [-17.81,0,17.81]){
          const r=x?6.266:8.11,h=x?16.284:19.43
          const w=x?16.42:19.2
          niche(x,0,x?14.87:17.27,w,h,x?4.383:5.418,x?7.514:9.294,x?3.925:6.325,'sandstone')
          for(const sign of [-1,1]){
             const X=x+sign*(w*.5-.179),Z=x?14.86:17.27
             cyl(X,h*.5,Z,.309,.384,h+.446,pearl,'marble',10)
             cupola(X,h+.207,Z,.428,1.41,pearl,'marble',true)
          }
          const drumY=x?15.951:16.618
          cyl(x,drumY,0,r*.946,r,2*drumY-14.77*2,0xbf644e,'limestone',24)
          const cap=2*drumY-14.77
          ring(x,cap-.33,0,r*.971,.22,pearl,'marble')
          for(let j=0;j<20;j++)loc(x,cap-1.96,0,j*PI/10,()=>{
             g.panel('inlay',0,.624,r*.984,1.33,1.248)
          })
          cupola(x,cap-.146,0,r,r*1.182,pearl,'marble',true)
          rail([x-.49*w,h,x?14.79:17.19],[x+.49*w,h,x?14.79:17.19],.768,pearl,'marble',1.39)
       }
       for(const a of [-1,1])for(const b of [-1,1]){
          const X=26*a,Z=13.06*b
          cyl(X,8.16,Z,1.478,1.756,16.32,0xb25a43,'limestone',8)
          for(const h of [.49,6.76,13.741,16.27])cyl(X,h,Z,1.89,1.847,.372,pearl,'marble',8)
          each(8,t=>cyl(X+1.27*Math.sin(t),17.57,Z+1.27*Math.cos(t),.122,.167,2.44,pearl,'marble',8))
          cyl(X,18.925,Z,1.948,2.016,.41,red,'limestone',8)
          cupola(X,19.067,Z,1.793,1.92,pearl,'marble',true)
       }
       for(const a of [-1,1])loc(26.5*a,0,-2.21,a*PI/2,()=>{
          for(let k=-2;k<=2;k++)loc(k*4.551,0,0,0,()=>{
             for(const y of [1.615,8.2]){
                arch(0,y,.491,1.394,3.179,.313,.663,pearl,'marble',point,0x381d16)
                g.panel('screen',0,y+1.593,.414,2.748,3.146,0,0,0,2,2)
             }
          })
          for(const h of [.71,7.35,14.11])box(0,h,.117,25.9,.319,.465,pearl,'marble')
       })
    })
 })
 function paired(w){
    for(const h of [0,story])niche(0,h,0,w,story,w*.355,7.28,2.17,'bay')
 }
 // Chamfered corners carry a second pair of recessed windows on the diagonal.
 const corners=[[span,side],[side,span],[side,-span],[span,-side],[-span,-side],[-side,-span],[-side,span],[-span,side]]
 // A raised roof coping keeps the terrace clear of the pier caps.
 const deck=5.87+2*story
 g.patch(8,1,(u,v,i)=>[corners[i][0]*v,deck+.124,corners[i][1]*v,pearl],'marble',false,true)
 g.patch(8,1,(u,v,i)=>[corners[i][0],deck+.124*v,corners[i][1],pearl],'marble',true,true)
 each(4,a=>loc(0,5.87,0,a,()=>{
    niche(0,0,side+5.46,2*port,33.11,7.62,16.39,5.46,'gate')
    for(const n of [-2,-1,0,1,2])g.panel('inlay',n*3.37,-2.39,47.566,3.21,3.19)
    for(const s of [-1,1]){
       const x=s*(span+port)*.5
       loc(x,0,side,0,()=>paired(span-port))
       for(const [X,Z,H,R] of [[s*port,side+5.42,34.11,.423],[s*span,side,31.38,.302]]){
          cyl(X,H*.5,Z,R,R*1.03,H,pearl,'marble',12)
          for(const k of [.057,.47,.91,.976])cyl(X,H*k,Z,R*1.21,R*1.24,.247,warm,'marble',12)
          cupola(X,H,Z,R*1.34,R*2.41,pearl)
       }
       rail([s*port,2*story,side],[s*span,2*story,side],1.187,pearl,'marble',1.43)
    }
    const p=(side+span)*.5
    loc(p,0,p,PI/4,()=>{
       const w=(side-span)*Math.SQRT2
       paired(w)
       rail([-.5*w,2*story,0],[.5*w,2*story,0],1.187,pearl,'marble',1.43)
    })
    rail([-port,33.11,side+5.39],[port,33.11,side+5.39],.987,pearl,'marble',1.32)
 }))
 cyl(0,39.34,0,13.74,14.5,9.66,pearl,'marble',48)
 for(const h of [36.81,38.2,43.26])ring(0,h,0,14.2,.279,inlay,'marble')
 cupola(0,43.11,0,16.11,25.12,pearl,'marble',true)
 // The fluted drum carries an interlaced lotus frieze. The little
 // glazed arches around the corner domes are a separate colonnade.
 each(48,(a,i)=>loc(0,0,0,a,()=>{
    const R=14.251
    g.panel('inlay',0,39.837,R,1.668,2.603)
    if(i%2===0)g.arch(0,40.972,14.042,1.561,.412,.109,.254,pearl,'marble',.39)
    g.line([0,37.1,14.519],[0,43,13.932],.097,warm,'marble',9)
 }))
 g.pipe(Array.from({length:36},(_,j)=>{
    const a=(j/35-.5)*4.49
    return [1.591*Math.sin(a),73.23-1.463*Math.cos(a),0]
 }),.132,0xdfa446,'brass')
 g.lathe(0,70.48,0,[[.28,0],[.28,.927],[.62,1.11],[.65,1.853],[.351,2.028],[.267,3.27],[.011,4.32]],0xd6a547,'brass',24)
 for(const i of [-1,1])for(const j of [-1,1]){
    const x=i*17.35,z=j*17.35
    cyl(x,36.66,z,5.241,5.751,2.06,pearl,'marble',12)
    each(8,a=>cyl(x+4.416*Math.sin(a),40.141,z+4.416*Math.cos(a),.28,.416,5.21,pearl,'marble',10))
    cyl(x,42.721,z,5.444,5.81,.96,pearl,'marble',12)
    cupola(x,43.02,z,4.74,5.694,pearl,'marble',true)
    each(8,a=>loc(x,0,z,a+PI/8,()=>{
       arch(0,40.564,4.137,1.448,0,.282,.413,pearl,'marble',.258)
       g.panel('inlay',0,42.746,5.733,3.893,.516,0,0,0,4)
    }))
 }
 // Repeated lotus petals follow the base of the gilded finial.
 each(23,a=>{
    const rho=4.61
    ball(Math.sin(a)*rho,64.876,Math.cos(a)*rho,.69,3.12,.481,0xd5bc89,'brass',a,-.66)
 })
 for(const side of [-1,1]){
    for(let j=0;j<21;j++)g.dressed(side*5.413,.34,51.43+j*6.56,.674,.141,6.471,pearl,'marble')
 }
 // North end of the divided garden. The cross-axis is behind the
 // camera in the long frontal shot and accessible from the walking path.
 for(const s of [-1,1]){
    box(s*75,.008,183,127,.386,10,0xb77b56,'limestone')
    box(s*75,.233,183,127,.117,2.3,0x208285,'glass')
    for(const z of [180.91,185.13])box(s*76,.319,z,128,.354,.467,pearl,'marble')
    for(let j=0;j<10;j++)tree(s*(21+10*j),0,190,7.21+2*rnd(),'cypress')
    for(let j=0;j<6;j++){
       const x=s*(39+j*16.21)
       g.shrubs(x,62,13,2.34,()=>0,18,1.22,0xb42530)
       g.shrubs(x,174.5,13,3.54,()=>0,18,.851,0xfbd297)
    }
 }
 g.grove(536,242,231,()=>0,{kind:'forest',min:7,max:18,keep:(x,z)=>Math.abs(x)>139||z<-83})
 g.birds(28,53,-26,36,9)
}
