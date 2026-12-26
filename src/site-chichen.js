// https://arqueologia.inah.gob.mx/imagenes/publicaciones/publicaciones%2815245%29-2524.pdf#page=5
// https://www.inah.gob.mx/boletines/alistan-muografia-para-detectar-estructuras-interiores-en-el-castillo-de-chichen-itza?highlight=WyJ0ZW90aWh1YWNhbiJd
export const config={
 sky:0x2584c6,haze:0xdfecd5,clouds:.59,fog:.0028,radius:74,focus:[0,7,0],sun:[-.87,.57,.47],
 views:[[-47,17,67,0,11.6,0,46],[14,4,37,0,15,2,58],[63,49,40,3,8,1,55]],
 walk:[0,53,0,11,10,-53,53,34.78,72,0]
}
export function build(g){
 const {PI,rnd,fractal,blend,tint,box,steps,column,patch,surface,loc,grove,ball}=g
 const limestone=0xc4ab7c,grey=0x948468
 surface(129,480,(x,z)=>[-.058,blend(0x787432,0xa4ae53,fractal(x*.097,z*.121))],'turf')
 for(let i=0;i<9;i++){
    const b=27.97-2.24*i
    for(let j=0;j<4;j++)loc(0,2.66*i,0,PI*.5*j,()=>{
       patch(48,7,(u,v,m,k)=>{
          const r=b-[0,.42,.47,.82,.83,.96,.82,2.28][k]
          return [r*(u*2-1),[0,1.21,1.67,2.11,2.41,2.48,2.66,2.66][k],r,tint(limestone,.74+.32*rnd())]
       },'limestone',true)
       box(0,2.39,b-.94,2*b-1.5,.23,.34,grey)
       const n=Math.max(3,13-i)
       for(let k=0;k<n;k++){
          const x=(k+.5-n/2)*(b-.97)*2/n
          if(Math.abs(x)>5.1)box(x,1.16,b-.32,2*b/n-.51,1.09,.108,grey,'oldstone',0,-.31)
       }
    })
 }
 for(let i=0;i<4;i++)loc(0,0,0,i*PI/2,()=>{
    steps(0,0,32.1,6.73,24.12,23.94,91,limestone,'limestone',.914)
    if(i!==0){
       // Plain balustrades on the other approaches.
       for(const s of [-1,1])g.dressed(4.015*s,.381,32.11,1.407,.791,1.97,grey,'sandstone')
       return
    }
    for(const a of [-1,1]){
       const x=4.09*a
       // Feathered serpent heads flank the lower stair.
       g.dressed(x,.265,32.78,1.831,.53,3.28,grey,'sandstone')
       g.dressed(x,.713,32.811,1.69,.391,2.96,limestone,'sandstone')
       g.dressed(x,1.36,32.49,1.846,.647,2.44,limestone,'mosswall',0,-.12)
       for(const t of [-1,1]){
          ball(x+.62*t,1.35,33.58,.293,.269,.347,grey,'sandstone')
          ball(x+.61*t,1.37,33.87,.101,.082,.16,0x604832,'sandstone')
          ball(x+.84*t,1.47,32.17,.152,.31,.46,0x644e39,'sandstone')
          box(x+.78*t,1.786,32.16,.347,.151,1.323,limestone,'sandstone',0,.14)
          for(let k=0;k<4;k++)g.cyl(x+t*.657,.943,32.4+.32*k,.118,.046,.42,0xd7bc8a,'sandstone',7)
       }
       for(let k=0;k<8;k++)box(x,1.13+.12*k,32.03-.173*k,1.74-k*.102,.142,.371,tint(grey,.67+.39*rnd()),'oldstone',0,.26)
    }
 })
 box(0,23.78,0,18.17,.49,18.17,grey)
 box(0,26.27,-1,13.96,5.41,10.87,limestone,'limestone')
 for(let i=-1;i<=1;i++)box(3.14*i,25.847,4.468,2.18,3.8,.34,0x211e16)
 for(const x of [-6.16,6.16])column(x,23.97,5.56,4.29,.48,grey,'ashlar')
 for(const x of [-1.676,1.676]){
    for(let j=0;j<9;j++)g.cyl(x,24.58+j*.377,5.61,.461,.497,.365,tint(limestone,.76+.25*rnd()),'sandstone',15)
    g.dressed(x,24.317,5.884,1.076,.68,1.712,grey,'mosswall')
    for(const s of [-1,1]){
       ball(x+s*.429,24.466,6.327,.148,.18,.214,limestone,'limestone')
       g.cyl(x+s*.266,24.341,6.74,.096,.021,.277,limestone,'sandstone',8)
    }
    g.dressed(x,27.968,5.61,1.204,.462,1.359,grey,'limestone')
    g.panel('maya',x,27.961,6.302,1.081,.351,0,0,0,3)
 }
 for(const a of [-1,1])for(let i=0;i<3;i++)box(6.981*a,26.26,-3.41+i*3.46,.34,2.65,1.66,grey)
 for(let j=0;j<5;j++)box(0,28.46+.427*j,0,15.76-.92*(j%2),.44,13.34-.8*(j%2),j%2?grey:limestone)
 for(let i=0;i<4;i++)loc(0,0,0,PI*.5*i,()=>{
    g.panel('maya',0,29.12,i%2?7.47:6.294,i%2?12.29:14.73,.412,0,0,0,i%2?11:15)
    for(const sign of [-1,1]){
       for(let j=0;j<9;j++)g.dressed(sign*6.63,24.21+.491*j,4.652,.76,.474,.752,tint(limestone,.81+.26*rnd()),'sandstone')
    }
 })
 g.rubble(0,41,108,19,()=>-.02,362,[0x87694b,0xd4b585],'sandstone',.21)
 for(const a of [-1,1])g.shrubs(58*a,19,9,66,()=>0,89,1.21)
 for(let i=0;i<115;i++)column(59+(i%14)*3.31,0,-41+Math.floor(i/14)*3,2.48+2*rnd(),.46,grey,'ashlar')
 grove(971,174,164,()=>-.26,{min:7,max:19,kind:'forest',keep:(x,z)=>Math.hypot(x,z)>81})
 grove(69,113,109,()=>-.2,{min:6,max:14,keep:(x,z)=>Math.hypot(x,z)>69})
 g.birds(8,37,-34,31,9)
}
