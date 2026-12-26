// https://www.nps.gov/articles/000/grcatime-grand-canyon-s-three-sets-of-rocks.htm
// https://www.nps.gov/articles/000/grcatime-vishnu-basement-rocks.htm
// https://irma.nps.gov/DataStore/FileSource/Get/2279886?filename=GRCA_GRI_Report_2020.pdf#page=30
export const config={
 sky:0x286cbc,haze:0xd5b49c,fog:.001178,soil:0xa45230,clouds:.294,sun:[-.93,.312,.27],
 radius:447,focus:[0,64,-120],views:[[7,160,141,-13,77,-181,53],[-121,99,-71,42,37,-314,49],[36,358,-65,4,32,-304,66]],
 walk:[5,124,-42,43,-173,-24,23,101,139]
}
export function build(g){
 const {TAU,sin,cos,abs,s,noise,fractal,rnd,blend,tint,rock,patch,surface,water,blades}=g
 // Compressed stratigraphic section, indexed bottom to top. Follow
 // the basement contact and beds across the valley, including the rims.
 const units=[
    [-40,0x38313b],[9,0x473941],[13,0x8e6757],[24,0xaa8765],
    [31,0x7b7455],[41,0xa78a6a],[56,0xa85b45],[70,0x884539],
    [76,0xb45837],[101,0x984333],[113,0xefcd9e],[121,0xcfaa85],
    [132,0xb2845c],[144,0xe3c9a5],[270,0xe8d5ad]
 ]
 // The river cuts through the actual DEM. Local strata redistribute
 // height within each bed, without moving a bend or adding extra mesas.
 function mineral(x,y,z){
    const a=y+.004*x+.002*z+2.6*fractal(x*.031,z*.019)
    let hue=units[0][1]
    for(const [h,c] of units)if(a>=h)hue=c
    const dusty=blend(hue,0xab9380,.135+.169*fractal(.019*x,.027*z))
    const joints=a<11?.14*sin(.8*x+.41*z-.21*y):.045*sin(2.27*a)
    return tint(dusty,.739+.39*noise(.038*x,.052*z)+joints+.051*cos(3.97*a))
 }
 const survey=g.opt.relief
 g.viewFloor=(x,z)=>ledges(x,survey.at(x,z),z)
 function ledges(x,h,z){
    const a=h+.004*x+.002*z
    const bench=Math.sin(a*.845)*.51+Math.sin(a*1.8)*.125
    const join=s(Math.hypot(x*.82,z-124),27,60)
    return (h-bench*s(h,4,21))*join+135*(1-join)
 }
 survey.mesh(g,'strata',(x,h,z,slope,cut)=>{
    const level=ledges(x,h,z)
    const c=mineral(x,level,z)
    c.multiplyScalar(1-.27*s(cut,-.01,.15)+.12*s(slope,.49,1.07))
    return [level,c]
 })
 water(0,0,-420,1759,1597,0x245348,.43,.93)
 // Separate tilted fragments rest against the larger sediment beds.
 for(let i=0;i<786;i++){
    const x=rnd()*722-361,z=-439+540*rnd(),h=survey.at(x,z)
    if(h<1.5||h>128)continue
    const y=ledges(x,h,z),r=.47+2.35*rnd()**2
    rock(x,y-.21*r,z,r*1.38,r*.59,r,mineral(x,y,z),'strata',rnd()*TAU,2)
 }
 const floor=(x,z)=>137.4+2.61*fractal(.082*x,.077*z)-s(Math.hypot(x*.88,z-142)+4*noise(.177*x,.118*z),47,59)*138
 surface(112,148,(x,z)=>[floor(x,z),blend(0xb99676,0xe9cf9d,noise(.21*x,.16*z))],'sandstone',0,138,138)
 g.ground=floor
 for(let i=0;i<177;i++){
    const x=78*rnd()-39,z=99+42*rnd(),a=.12+1.63*rnd()**3
    rock(x,floor(x,z),z,a,a*.35,a*.73,tint(0xb7613a,.67+.41*rnd()),'strata')
    if(i%6===0)blades(x,floor(x,z),z,1.16,0x666035)
 }
 g.rubble(0,117,47,36,floor,435,[0xa35a37,0xebb77e],'sandstone',.43)
 for(const a of [-1,1]){
    g.shrubs(a*18,118,10,33,floor,22,1.14)
    for(let i=0;i<7;i++){
       const x=a*(17+18*rnd()),z=111+29*rnd()
       g.tree(x,floor(x,z)-.18,z,2.25+3*rnd(),'pine',0x536336)
    }
 }
 // Overlook fence follows the ledge along the path.
 let last
 for(let j=-13;j<=13;j++){
    const x=j*1.67,z=102+.014*x*x,y=floor(x,z)
    g.cyl(x,y+.38,z,.068,.091,1.45,0x413b31,'steel',10)
    g.dressed(x,y,z,.32,.24,.32,0xab704c,'sandstone')
    if(last)for(const d of [.37,.72,1.07])g.line([last.x,last.y+d,last.z],[x,y+d,z],d>1?.07:.029,0x51372b,d>1?'timber':'steel',9)
    last={x,y,z}
 }
 g.birds(67,122,-50,106,7)
}
