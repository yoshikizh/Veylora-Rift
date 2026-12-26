// https://www.nps.gov/thingstodo/visit-liberty-crown.htm
// https://www.nps.gov/stli/learn/historyculture/statue-statistics.htm
export const config={indoor:true,radius:15,focus:[0,1,0],sun:[-.62,.37,-.54],fog:.00082,haze:0xc7d7e4,
 bounds:[-2.67,2.67,-2.72,1.73],
 views:[[.04,1.63,-2.5,-2,-62,-195,70],[1.876,1.63,-.977,-.34,-.2,.36,78],[-1.61,1.63,-1.941,-8.2,-34,-72,78]]}

export function build(g){
 const {PI,TAU,cos,sin,box,cyl,line,loc,ring}=g
 const {exclude,round}=g.room
 const metal=0x537666,arm=0x716551
 exclude((x,z)=>x*x+z*z>7.72)
 round(0,.431,1.167)
 g.patch(76,1,(u,v)=>{
    const a=u*TAU,r=1.133+1.917*v
    return [sin(a)*r,0,cos(a)*r+.431*(1-v),0x574637]
 },'timberDeck',false,true)
 // The 25 windows face the harbour. The rear copper shell continues
 // behind the paired stair flights and their wrought-iron armature.
 for(let j=0;j<40;j++){
    const a=(j-12)*TAU/40
    loc(-2.99*sin(a),0,-2.99*cos(a),a,()=>{
       box(0,-.858,0,.488,3.773,.148,metal,'copper')
       box(0,2.439,0,.483,.698,.161,metal,'copper')
       if(j<25){
          for(const h of [1.041,2.077])box(0,h,.016,.49,.098,.27,arm,'copper')
          box(.232,1.586,.013,.049,1.253,.144,arm,'steel')
          line([-.212,2.016,.14],[-.123,2.101,.14],.021,arm,'steel')
          line([.209,2.016,.14],[.12,2.101,.14],.021,arm,'steel')
       }else box(0,1.559,0,.488,1.169,.153,metal,'copper')
       if(j%4===0){
          box(-.216,.15,.191,.083,5.21,.121,arm,'steel')
          line([-.192,2.41,.244],[0,3.855,2.97],.079,arm,'steel')
       }
    })
 }
 for(let j=-3;j<=3;j++)loc(0,0,0,j*.64,()=>{
    line([0,2.376,-2.747],[0,3.153,-6.84],.362,metal,'copper',6,.015)
 })
 for(const h of [.861,2.241,-2.525])ring(0,h,0,2.878,.09,arm,'steel',0,PI/2,56)
 g.lathe(0,0,0,[[0,4.317],[1.76,3.948],[2.479,3.49],[3.06,2.705]],metal,'copper',48)
 cyl(0,-5.361,.431,.143,.132,10.973,arm,'steel',20)
 for(const s of [0,PI]){
    for(let j=0;j<19;j++){
       const a=s-j*.235,y=-.184*j-.168
       box(.64*sin(a),y,.431+.64*cos(a),.264,.064,.931,arm,'steel',a)
       const p=[1.052*sin(a),y,.431+1.052*cos(a)]
       line(p,[p[0],y+.973,p[2]],.026,arm,'steel')
    }
    g.pipe(Array.from({length:37},(_,j)=>{
       const a=s-j*.1175
       return [1.052*sin(a),.824-j*.092,.431+1.052*cos(a)]
    }),.043,arm,'steel')
 }
 ring(0,1.053,.431,1.166,.041,arm,'steel')
 g.water(0,-80,0,5100,5100,0x2a627b,.76)
 g.houses(345,1057,1832,269,'city',(x,z)=>x>440&&z<246,()=>-81)
 box(1352,-124,-791,1011,94,1810,0x616466,'paving')
 for(let j=0;j<7;j++){
    const x=125*j-466,z=-217-336*g.rnd()
    g.hull(x,-79.43,z,1.13,58,12,0xe6e2d4,0xffae3c)
    box(x,-74.27,z,21,6.31,8,0x85afb8,'glass',-.46)
 }
}
