export const config={
 sky:0x346898,haze:0xfad3ad,soil:0x6e695a,fog:.00244,clouds:.57,sun:[-.61,.26,.74],
 radius:148,focus:[0,29,-32],views:[[-54,33,118,0,30,-11,45],[3,35,43,0,33,0,42],[124,68,-13,0,31,-56,52]],
 walk:[0,47,0,24,0,-50,50,8,90,0]
}
export function build(g){
 const {PI,cos,sin,rnd,each,loc,box,ring,cyl,arch,column,beam,ball,line,rail,houses,tree}=g
 const cream=0xd6bc92,pale=0xf1dcb4,grey=0xb59a77,roof=0x405066,night=0x242636
 box(0,-.72,0,420,1.41,484,0xa19485,'paving')
 function spike(x,y,z,h,r){
    box(x,y+h*.126,z,1.46*r,.286*h,1.46*r,cream)
    cyl(x,y+h*.624,z,.042*r,r,.748*h,cream,'ashlar',8)
    ball(x,y+h,z,.13*r,.16*r,.13*r,pale)
 }
 function rose(x,y,z,r){
    for(const [k,t,c] of [[1,.127,pale],[.85,.057,grey],[.6,.032,cream],[.21,.033,pale]])ring(x,y,z,k*r,t*r,c,'marble',0,0,54)
    g.panel('rose',x,y,z-.203,r*1.96,r*1.96)
    for(const scale of [.917,.982])ring(x,y,z+.081,r*scale,.026*r,pale,'limestone',0,0,82)
    each(24,(a,i)=>{
       line([x,y,z],[x+r*sin(a),y+r*cos(a),z],.016*r,cream,'rock',6)
       ring(x+.719*r*sin(a),y+.719*r*cos(a),z,.089*r,r*.019,pale,'marble',0,0,14)
       ball(x+.459*r*sin(a),y+.459*r*cos(a),z-.21,r*.043,r*.043,.105,[0x516998,0xac4932,0x6d82a2][i%3],'glass')
    })
 }
 box(0,17.93,-54,35,35.89,111,cream)
 for(const a of [-1,1]){
    box(a*9.25,39.24,-54,22.19,.82,107,roof,'shingle',0,0,-a*.65)
    for(let j=0;j<11;j++){
       const z=-7.4-j*9.33
       box(a*22,9.39,z,10,18.77,9.39,cream)
       box(a*28,13,z,2.94,26,3.09,grey)
       spike(a*28,25.56,z,8.53,1.61)
       for(const h of [19,27]){
          // Curved ribs carry the upper wall out to detached piers.
          for(let i=0;i<8;i++){
             const p=t=>[a*(28-11*t),h-4+10*t+1.97*sin(PI*t),z]
             beam(p(i/8),p((i+1)/8),1.27,1.36,pale,'ashlar')
          }
       }
       loc(a*17.76,0,z,a*PI/2,()=>{
          arch(0,21.38,.16,2.22,7.74,.72,1,grey,'limestone',.78,night)
          g.panel('stained',0,25.31,.061,4.38,7.68)
          for(const col of [-1,0,1])cyl(col*1.096,25.31,.193,.085,.097,7.75,pale,'limestone',9)
          g.archStones(0,29.12,.735,2.24,.47,.215,pale,'limestone',13,.78)
       })
    }
    const x=15.85*a
    box(x,33.25,-5.8,14.86,66.5,19.43,cream)
    for(const u of [-1,1]){
       box(x+7.11*u,32.88,4.43,1.79,65.43,3.38,pale)
       arch(x+3.126*u,48.14,4.32,2.39,11.65,.54,1.64,pale,'ashlar',.53,night,3.915)
       column(x+3.126*u,48.09,4.74,11.61,.21,pale)
       for(let j=0;j<12;j++)box(x+3.126*u,49+j*.83,4.209,4.81,.169,.237,roof,'timber')
       arch(x+2.97*u,26,4.42,2.46,7.42,.69,1.36,pale,'limestone',.62,night,3.915)
       g.panel('stained',x+2.97*u,29.73,4.23,4.73,7.379)
       for(const m of [-1,0,1])cyl(x+2.97*u+m*1.19,29.73,4.73,.115,.14,7.44,pale,'limestone',8)
       for(let j=0;j<6;j++)box(x+7.11*u,8+j*10.52,4.43,2.39,.581,3.872,pale,'limestone')
       for(const m of [-1,1])spike(x+7.11*u+m*.71,45.9,6.16,4.05,.41)
    }
    box(x,66.27,-5.8,16.88,1.55,20.54,pale)
    rail([x-8,67,4.24],[x+8,67,4.24],1.66,cream,'marble',1.12)
    for(const b of [-1,1])spike(x+b*7.1,67,4.43,3.12,.72)
 }
 box(0,22.93,1.62,18,45.86,4.64,cream)
 for(const x of [-15.97,0,15.97]){
    for(let i=0;i<5;i++)arch(x,0,4.67+i*.269,3.71+.511*i,7.23,.549,1.31,i%2?grey:pale,'ashlar',.72,i===0?0x3b2c2b:false)
    g.archStones(x,7.23,6.46,5.73,.545,.267,cream,'limestone',31,.72)
    g.panel('stained',x,9.17,4.258,5.54,3.74)
    for(const t of [-1,1]){
       g.dressed(x+t*1.791,3.49,4.298,3.41,6.95,.197,0x46281d,'timber')
       for(let j=0;j<4;j++){
          const H=1.13+j*1.47
          box(x+t*1.792,H,4.427,3.29,.153,.145,0x42392f,'bronze')
          for(const m of [-1,1])g.pipe([[x+t*3.35,H,4.49],[x+t*2.4,H+.17*m,4.49],[x+t*1.5,H+.49*m,4.49],[x+t*1.18,H+.27*m,4.49],[x+t*1.31,H+.18*m,4.49]],.064,0x887348)
       }
       for(let i=0;i<4;i++){
          const X=x+t*(3.94+.513*i)
          column(X,0,5.45+.231*i,7.18,.187,pale,'limestone')
          g.dressed(X,.49,5.44+i*.231,.463,1.01,.366,grey,'slab')
       }
    }
    for(const t of [-1,1])beam([x+t*6.54,11,6],[x,18.4,6],.68,.73,pale,'ashlar')
 }
 for(const y of [18.2,24.32,39.59,46.28])box(0,y,4.69,47.48,1.04,3.4,pale)
 for(let i=0;i<28;i++){
    const x=1.59*(i-13.5)
    arch(x,18.82,5.25,.568,3.44,.22,.52,cream,'ashlar',.51,0x473627)
    cyl(x,20.44,5.89,.29,.53,2.66,pale,'marble',8)
    ball(x,21.991,5.91,.323,.406,.323,cream,'limestone')
    for(const q of [-1,1])line([x+.305*q,21.44,5.91],[x+.134*q,20.84,6.32],.131,pale,'limestone',7)
    cyl(x,22.348,5.9,.279,.317,.115,grey,'limestone',10)
    g.dressed(x,19.02,5.82,.996,.273,.89,pale,'slab')
    arch(x,39.89,5.17,.658,4.68,.17,.62,pale,'ashlar',.6,true)
 }
 rose(0,32,5.02,6.388)
 cyl(0,49,-51,3.5,5.81,13.14,roof,'steel',8)
 cyl(0,75,-51,.02,4.63,40.64,roof,'steel',8)
 for(const t of [-1,1]){
    g.railings(t*32,0,-39,85,1.05,PI/2)
    for(let j=0;j<9;j++)g.lamp(t*39,0,-86+j*17,5.29)
 }
 each(8,a=>spike(4.2*sin(a),45,-51+4.2*cos(a),16.9,.994))
 for(let level=0;level<5;level++)each(8,a=>{
    const r=4.66-.782*level
    line([r*sin(a),55.45+7.55*level,-51+r*cos(a)],[(r-.78)*sin(a),63+7.55*level,-51+(r-.78)*cos(a)],.114,grey,'copper')
 })
 line([0,94,-51],[0,99.1,-51],.127,0xcda449,'brass')
 line([-1.13,97.29,-51],[1.13,97.29,-51],.127,0xcda449,'brass')
 box(0,-3.2,0,1500,5.61,1500,0x7f8164,'turf')
 houses(840,153,355,22)
 for(const a of [-1,1]){
    box(a*54,.04,12,5.5,.27,242,0xbdb4a5,'paving')
    for(let i=0;i<10;i++){
       const x=51.7*a,z=-58+i*17.3
       cyl(x,2.76,z,.072,.123,5.44,0x393935,'steel')
       cyl(x,.56,z,.157,.257,1.14,0x312d2b,'steel')
       cyl(x,5.53,z,.393,.249,.75,0xf2dfbd,'glass',6)
       cyl(x,6.09,z,.051,.537,.39,0x373537,'steel',6)
       for(let j=0;j<4;j++)box(x-a*(.38+.169*j),.57,z+4,.153,.1,2.85,0x6c503c,'timber')
       for(const d of [-1,1])box(x-a*.64,.291,z+4+d,.63,.541,.1,0x484441,'steel')
    }
 }
 for(const a of [-1,1])for(let i=0;i<21;i++)tree(55*a,0,-121+i*11.8,8+6*rnd(),'oak')
 g.birds(2,55,27,29,14)
}
