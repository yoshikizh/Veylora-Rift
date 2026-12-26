// https://whc.unesco.org/en/tentativelists/6526
export const config={indoor:true,openAir:true,radius:35,focus:[0,2,0],fog:.0046,haze:0xf2c8a1,sun:[-.39,.24,-.91],
 bounds:[-5,5,-3.41,3.44],
 views:[[.43,1.63,2,0,.626,-10,73],[-3.92,1.63,-1.3,-16,.54,-4.7,72],[2.51,1.63,-2,6.77,3.07,7.73,76]]}

export function build(g){
 const {PI,box,cyl,ball,loc,ring,line,panel}=g
 const {floor,round,pendant}=g.room
 const stone=0xd99a61,gold=0xda9949,red=0xb74f29
 floor(11.31,8.29,stone,'sandstone')
 for(const x of [-5.12,-1.71,1.71,5.12])for(const z of [-3.55,3.55]){
    round(x,z,.443)
    g.column(x,0,z,3.186,.307,stone,'sandstone',true)
    for(const s of [-1,1])line([x,2.63,z],[x+.827*s,3.406,z],.112,red,'sandstone',8)
    box(x,3.479,z,1.19,.51,1.052,red,'sandstone')
    panel('rosette',x,3.496,z-Math.sign(z)*.544,.438,.438,z>0?PI:0)
 }
 for(const z of [-3.55,3.55]){
    for(const x of [-3.412,0,3.412]){
       g.arch(x,2.318,z,1.503,0,.212,.391,stone,'sandstone',-.273)
       for(let i=-4;i<=4;i++){
          const y=3.611-.29*Math.cos(i*.773),X=x+i*.322
          line([X,3.81,z],[X,y,z],.013,0xcaa67e,'linen')
          cyl(X,y,z,.066,.128,.184,gold,'brass')
          ball(X,y-.13,z,.046,.046,.046,gold,'brass')
       }
    }
    box(0,3.863,z,11.9,.63,.82,red,'sandstone')
 }
 box(0,4.393,0,13,.492,9.328,stone,'slab')
 for(let i=-2;i<=2;i++)for(let j=-1;j<=1;j++)panel('rosette',2.39*i,4.131,j*2.61,2.238,2.238,0,PI*.5)
 for(const s of [-1,1])pendant(3.41*s,4.16,.47,1.232,.399)
 for(let i=0;i<22;i++)box(0,-2.75-i*.102,-4.186-i*.615,121,5.258-i*.201,1.02,stone,'sandstone')
 box(0,-2.233,9,177,4.39,25,stone,'sandstone')
 g.water(0,-4.16,-208,740,410,0x426361,.389,.317)
 g.houses(202,22,115,27,'town',(x,z)=>z>3)
 for(let i=0;i<15;i++){
    const x=i*5.82-38
    if(Math.abs(x)>8)loc(x,-2.45,-.637,0,()=>{
       cyl(0,4,0,2.39,2.89,8,stone,'plasterRed',8)
       g.lathe(0,7.61,0,[[2.47,0],[2.61,.38],[1.854,2.87],[.943,4.382],[.46,5.106],[.828,5.276],[.19,5.555]],i%3?red:stone,'plasterRed',48,12)
       ring(0,13.061,0,.622,.139,gold,'brass')
    })
    const z=-22-g.rnd()*30
    g.hull(x,-4.138,z,.47+g.rnd()*1.12,6.76,1.59,i%2?0x326786:red,0xf3b34f)
 }
 g.skyline(259,-42,55,0x909452,'turf')
}
