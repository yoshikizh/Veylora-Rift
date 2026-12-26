// https://www.inah.gob.mx/boletines/alistan-muografia-para-detectar-estructuras-interiores-en-el-castillo-de-chichen-itza?highlight=WyJ0ZW90aWh1YWNhbiJd
export const config={indoor:true,closed:true,radius:11,focus:[0,2,0],haze:0x726152,ambient:0xc5aa89,fog:.017,
 bounds:[-2.45,2.45,-3.42,3.42],
 views:[[-.39,1.63,2.92,0,1.08,-1.53,65],[1.824,1.63,-.48,.37,1.05,-1.45,63],[-1.69,1.63,-1.62,.48,1.15,-1.64,65]]}

export function build(g){
 const {PI,cos,sin,box,ball,cyl,ring,dressed,panel}=g
 const {floor,block,lamp}=g.room
 floor(6.1,8,0x8e7661)
 const stone=0xbfaa8d
 for(const s of [-1,1]){
    box(s*3.04,1.16,0,.661,2.321,7.93,stone,'oldstone')
    box(0,2.31,s*3.959,6.98,4.638,.61,stone,'limestone')
    for(let i=0;i<7;i++)box(s*(2.814-i*.339),2.471+i*.306,0,.897,.308,7.694,stone,'limestone')
    for(const z of [-2.91,-.16,2.6])panel('maya',s*2.696,1.65,z,1.12,.96,-s*PI/2,0,0,1,1,0x928366)
 }
 box(0,4.65,0,2.51,.391,7.8,stone,'slab')
 block(0,-1.49,2.59,1.676)
 dressed(0,.157,-1.49,2.592,.33,1.678,0x9c7b5e,'sandstone')
 // The red jaguar turns its head towards the doorway. Jade rosettes
 // follow the curved flanks rather than floating on a flat decal.
 const red=0xb3341e,jade=0x469580
 const Z=-1.49
 ball(0,.962,Z,.879,.32,.42,red,'plasterRed')
 dressed(-.057,1.19,Z,1.174,.133,.604,red,'plasterRed')
 for(const s of [-1,1]){
    for(const x of [-.561,.52]){
       ball(x,.666,Z+s*.227,.208,.355,.176,red,'plasterRed')
       ball(x-.049,.416,Z+s*.227,.217,.113,.186,red,'plasterRed')
    }
    for(let i=-4;i<=4;i++)for(let j=-1;j<=1;j++){
       const x=.15*i+(j===0?.07:0),y=.144*j
       const dz=.42*Math.sqrt(1-(x/.879)**2-(y/.32)**2)
       ball(x,.962+y,Z+s*dz,.043,.044,.035,jade,'marble')
    }
 }
 const x=.736
 ball(x,1.101,Z+.09,.361,.329,.327,red,'plasterRed')
 ball(x,1.013,Z+.384,.281,.166,.206,0xce4427,'plasterRed')
 ball(x,1.012,Z+.555,.167,.058,.042,0x37201b,'basalt')
 for(const s of [-1,1]){
    ball(x+s*.225,1.365,Z+.079,.113,.151,.064,red,'plasterRed')
    ring(x+s*.143,1.19,Z+.375,.079,.024,0x382623,'basalt',0,0,18)
    ball(x+s*.143,1.19,Z+.385,.074,.075,.064,jade,'marble')
    cyl(x+s*.122,.96,Z+.579,.049,.012,.119,0xffead1,'marble')
 }
 lamp(-1.85,2.6,-.29,0xffd3a2,13,6)
 lamp(1.721,.986,-2.39,0xffefa8,5.7,4)
}
