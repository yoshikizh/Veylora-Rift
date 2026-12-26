export const config={
 sky:0x346898,haze:0xfad3ad,soil:0x6e695a,fog:.00244,clouds:.57,sun:[-.61,.26,.74],
 radius:148,focus:[0,29,-32],views:[[-54,33,118,0,30,-11,45],[3,35,43,0,33,0,42],[124,68,-13,0,31,-56,52]],
 walk:[0,47,0,24,0,-50,50,12,90,0]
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
    ball(x,y,z-.46,r,r,.22,0x171829,'glass')
    each(24,(a,i)=>{
       line([x,y,z],[x+r*sin(a),y+r*cos(a),z],.016*r,cream,'rock',6)
       ring(x+.719*r*sin(a),y+.719*r*cos(a),z,.089*r,r*.019,pale,'marble',0,0,14)
       ball(x+.459*r*sin(a),y+.459*r*cos(a),z-.21,r*.043,r*.043,.105,[0x516998,0xac4932,0x6d82a2][i%3],'glass')
    })
 }
 box(0,17.93,-54,35,35.89,111,cream)
 for(const a of [-1,1]){
    box(a*9.25,39.24,-54,22.19,.82,107,roof,'steel',0,0,-a*.65)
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
       loc(a*17.76,0,z,a*PI/2,()=>arch(0,21.38,0,2.22,7.74,.72,1,grey,'ashlar',.78,night))
    }
    const x=15.85*a
    box(x,33.25,-5.8,14.86,66.5,19.43,cream)
    for(const u of [-1,1]){
       box(x+7.11*u,32.88,4.43,1.79,65.43,3.38,pale)
       arch(x+3.126*u,48.14,4.32,2.39,11.65,.54,1.64,pale,'ashlar',.53,night)
       column(x+3.126*u,48.09,4.74,11.61,.21,pale)
       for(let j=0;j<12;j++)box(x+3.126*u,49+j*.83,4.03,4.81,.169,.49,roof,'timber')
       arch(x+2.97*u,26,4.42,2.46,7.42,.69,1.36,pale,'ashlar',.62,night)
    }
    box(x,66.27,-5.8,16.88,1.55,20.54,pale)
    rail([x-8,67,4.24],[x+8,67,4.24],1.66,cream,'marble',1.12)
    for(const b of [-1,1])spike(x+b*7.1,67,4.43,3.12,.72)
 }
 box(0,22.93,1.62,18,45.86,4.64,cream)
 for(const x of [-15.97,0,15.97]){
    for(let i=0;i<5;i++)arch(x,0,4.67+i*.269,3.71+.511*i,7.23,.549,1.31,i%2?grey:pale,'ashlar',.72,i===0?0x3b2c2b:false)
    for(const t of [-1,1])beam([x+t*6.54,11,6],[x,18.4,6],.68,.73,pale,'ashlar')
 }
 for(const y of [18.2,24.32,39.59,46.28])box(0,y,4.69,47.48,1.04,3.4,pale)
 for(let i=0;i<28;i++){
    const x=1.59*(i-13.5)
    arch(x,18.82,5.25,.568,3.44,.22,.52,cream,'ashlar',.51,0x473627)
    cyl(x,20.44,5.89,.29,.53,2.66,pale,'marble',8)
    ball(x,21.991,5.91,.323,.406,.323,cream)
    arch(x,39.89,5.17,.658,4.68,.17,.62,pale,'ashlar',.6,true)
 }
 rose(0,32,5.02,6.388)
 cyl(0,49,-51,3.5,5.81,13.14,roof,'steel',8)
 cyl(0,75,-51,.02,4.63,40.64,roof,'steel',8)
 each(8,a=>spike(4.2*sin(a),45,-51+4.2*cos(a),16.9,.994))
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
