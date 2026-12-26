// https://inari.jp/en/map/spot_08/
export const config={indoor:true,radius:24,focus:[0,2,0],sun:[-.75,.55,.27],fog:.013,haze:0xd4dab8,
 bounds:[-5.44,5.44,-1.13,3.28],
 views:[[0,1.63,3.16,.1,2,-2,69],[4.17,1.63,1.01,1.52,1.56,-1.82,68],[-4.16,1.63,.23,-6.78,1.86,8,71]]}

export function build(g){
 const {PI,box,cyl,ball,dressed,panel,loc,line,ring}=g
 const {floor,round,block,pendant}=g.room
 const red=0xdd4522,dark=0x2d2424,gold=0xe4b770,cedar=0xb0744a
 floor(12,8,0x9c5e3d,'timberDeck')
 box(0,4.813,0,14,.245,10,0x793622,'timberDeck')
 box(0,2.34,-3.9,12,4.68,.25,red,'lacquer')
 for(let i=-5;i<=5;i++){
    panel('lattice',i,1.68,-3.752,.975,3.14)
    box(i,2.07,-3.681,.082,4.17,.147,red,'lacquer')
    box(i,4.44,0,.117,.42,9.86,red,'lacquer')
 }
 for(const x of [-5.57,-2.38,2.38,5.57])for(const z of [-3,2.83]){
    round(x,z,.237)
    cyl(x,2.22,z,.174,.204,4.44,red,'lacquer',20)
    for(const y of [.124,3.616])cyl(x,y,z,.229,.229,.253,dark,'lacquer',20)
    for(let j=0;j<3;j++)box(x,3.86+.241*j,z,.77+j*.425,.221,.531,red,'lacquer',j%2*PI/2)
 }
 for(const z of [-3,-1.74,2.83])box(0,3.906,z,13,.358,.403,red,'lacquer')
 box(0,2.21,-2.89,3.64,1.021,.092,0xeee7d8,'linen')
 for(let i=-2;i<=2;i++)panel('rosette',i*.694,2.34,-2.83,.39,.39)
 for(let i=-1;i<=1;i++){
    // Braided bell ropes with brass clappers and folded paper streamers.
    const x=1.063*i
    ball(x,3.216,-1.77,.232,.262,.232,0xb88952,'brass')
    ring(x,3.194,-1.77,.214,.042,gold,'brass')
    for(let j=0;j<3;j++)g.pipe(Array.from({length:49},(_,k)=>{
       const a=j*2.094+k*.758
       return [x+.034*Math.cos(a),3.076-1.88*k/48,-1.72+.029*Math.sin(a)]
    }),.029,j===0?red:0xffeed2,'linen',false,1)
    cyl(x,1.029,-1.72,.062,.14,.34,0xb98651,'linen')
 }
 dressed(0,.548,-1.94,3.75,.93,1.076,cedar,'timber')
 for(let j=0;j<9;j++)box(0,1.039,-2.42+.12*j,3.72,.049,.067,dark,'timber')
 block(0,-1.94,3.8,1.1)
 for(const s of [-1,1]){
    pendant(s*3.62,4.47,-1.64,1.39,.436)
    g.railings(5.79*s,0,0,7.74,.91,s*PI/2,red)
    loc(3.48*s,.109,-2.78,-s*.35,()=>{
       box(0,.68,0,1.92,1.43,.17,dark,'timber')
       for(let i=-2;i<=2;i++)for(let j=0;j<3;j++){
          const X=i*.36,Y=.27+j*.403
          dressed(X,Y,.173,.315,.214,.039,0xf2c487,'timber')
          line([X,Y+.136,.17],[X,Y+.26,.126],.009,red,'linen')
          for(const t of [-1,1]){
             box(X+.091*t,Y+.127,.17,.182,.084,.042,0xf2c487,'timber',0,0,-t*.26)
             box(X+.058*t,Y+.024,.201,.065,.011,.014,dark,'lacquer',0,0,-t*.34)
          }
       }
    })
 }
 floor(100,100,0x837256,'mossfloor',0,0,-.926)
 for(let i=0;i<19;i++)loc(-4.76-1.7*Math.sin(i*.26),-.926,6+i*1.72,-.23,()=>{
    for(const s of [-1,1]){
       cyl(1.41*s,2.25,0,.112,.172,4.52,red,'lacquer',16)
       cyl(1.41*s,.38,0,.189,.192,.79,dark,'lacquer')
    }
    for(const y of [3.6,4.41])box(0,y,0,4.4,.213,.222,red,'lacquer')
    box(0,4.568,0,4.88,.154,.359,dark,'timber')
 })
 for(let i=0;i<108;i++){
    const x=g.rnd()*66-33,z=g.rnd()*61-30
    if(Math.abs(x)>8.3||z<-6||z>9&&x>-.5)g.tree(x,-1,z,7+g.rnd()*11,i%4?'pine':'oak')
 }
}
