// https://www.burjkhalifa.ae/experiences/
// https://www.burjkhalifa.ae/experiences/observation-decks/
// https://www.som.com/projects/burj-khalifa/
export const config={indoor:true,openAir:true,radius:39,focus:[0,1,0],fog:.00072,haze:0xead8ba,sky:0x457ea3,
 sun:[-.78,.312,-.57],clouds:.04,bounds:[-14.63,14.63,-15.71,-6.84],
 views:[[.38,1.63,-15.55,25,-263,-393,75],[10.23,1.63,-9.844,287,-446,-463,82],[-8.12,1.63,-9.09,10.62,2.44,-8.5,69]]}

export function build(g){
 const {T,PI,box,cyl,loc,line,cos,sin}=g
 const {exclude}=g.room
 const steel=0xb4bcbf
 g.patch(86,1,(u,v)=>{
    const a=(u-.5)*2.22,r=6+v*10.25
    return [r*sin(a),0,-r*cos(a),0xd6c8b4]
 },'flagstone')
 exclude((x,z)=>Math.hypot(x,z)>15.79||Math.hypot(x,z)<7.01||Math.abs(Math.atan2(x,-z))>1.048)
 cyl(0,-2.82,0,16.32,16.68,5.618,0x3a5769,'glass',48)
 cyl(0,11.48,0,6.32,6.83,23.869,0x3b5865,'glass',50)
 for(let i=0;i<3;i++){
    loc(0,0,0,PI*(i-1)/4,()=>{
       box(0,0,6,14,49,7.88,0x547584,'glass')
       box(0,.361,6,14.06,.184,7.955,steel,'steel')
    })
 }
 // Low reflections over the view with open horizontal viewing slits.
 const pane=new T.MeshStandardMaterial({color:0x84aab4,transparent:true,opacity:.103,
    metalness:.54,roughness:.119,side:T.DoubleSide,depthWrite:false})
 const glass=new T.PlaneGeometry(1.562,1.798)
 for(let i=-10;i<=10;i++){
    const a=i*.1036
    loc(0,0,0,-a,()=>{
       for(const [y,h] of [[.141,.251],[1.118,.082],[1.898,.076],[3.831,.094]])box(0,y,-16.13,1.711,h,.19,steel,'steel')
       box(-.833,1.952,-16.096,.069,3.891,.131,steel,'steel')
       for(const y of [.334,1,2.098,3.568])box(-.793,y,-16.063,.166,.104,.172,0x506573,'steel')
       for(const y of [.641,1.536,2.911]){
          const mesh=new T.Mesh(glass,pane)
          mesh.position.set(16.121*sin(a),y,-16.121*cos(a));mesh.rotation.y=-a
          mesh.scale.y=y>2?1:.403
          g.scene.add(mesh)
       }
    })
 }
 for(const s of [-1,1])line([s*6,.978,-3.513],[s*14.204,.978,-7.744],.091,steel,'steel')
 box(0,-459.59,0,4600,11,4600,0xc4a786,'sand')
 for(let i=-12;i<=12;i++){
    box(i*104,-453.56,0,15,.38,3367,0x6c7376,'paving',.36)
    box(0,-453.21,i*104,3341,.38,14,0x686e72,'paving',.36)
 }
 g.houses(596,269,1637,211,'city',(x,z)=>Math.hypot(x-86,z+406)>279&&Math.abs(x+649)>81,()=>-453)
 // Lake and concentric fountain nozzles below the southeast terrace.
 cyl(86,-453,-406,259,259,2.59,0x229c9f,'glass',52)
 for(const x of [-44,86,216])for(const r of [52,26])g.ring(x,-450,-407,r,1.67,0x51848a,'steel',0,PI/2,48)
 for(let i=-13;i<=13;i++)box(-642,-445,i*103,24,16,103.23,0x555e68,'paving')
 for(const s of [-1,1])for(let i=0;i<21;i++){
    const n=i*146-1329,h=152+g.rnd()*166
    box(760*s,-452+h/2,n,77,h,86,0x76929d,'glass')
    box(760*s,-451+h,n,79,6,89,steel,'steel')
 }
}
