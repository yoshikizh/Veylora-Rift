// https://www.notredamedeparis.fr/en/understand/architecture/plans/
// https://www.notredamedeparis.fr/en/understand/architecture/the-western-facade/
// https://boutique.notredamedeparis.fr/en/content/18-the-stained-glass-windows-of-notre-dame-de-paris
export const config={
 sky:0x346898,haze:0xfad3ad,soil:0x6e695a,fog:.00244,clouds:.57,sun:[-.61,.26,.74],
 radius:148,focus:[0,29,-32],views:[[-38,25,105,0,32,-6,44],[3,35,43,0,33,0,42],[108,39,-20,16,24,-52,49]],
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
       if(j===4||j===5)continue
       box(a*22,9.39,z,10,18.77,9.307,cream,'limestone')
       // Recess the chapel glazing on both sides of each buttress.
       loc(a*27,0,z,a*PI/2,()=>{
          for(const sign of [-1,1]){
             const p=3.105*sign
             arch(p,4.82,.18,1.017,8.83,.248,.581,pale,'limestone',.63,night,0)
             g.panel('stained',p,9.278,.069,1.983,8.773)
             cyl(p,9.31,.29,.061,.089,8.89,pale,'slab',9)
             ring(p,14.19,.32,.387,.068,pale,'slab',0,0,18)
          }
          for(const y of [1.45,4.59,16.54,18.37])box(0,y,.135,9.33,.34,.697,pale,'slab')
       })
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
    // Paired belfry bays wrap around all four sides, with deep louvres
    // under the arch mouldings and an open parapet on the lead roof.
    const x=13.71*a,centre=-4.08
    box(x,33.34,centre,12.96,66.68,16,cream,'limestone')
    function belfry(){
       for(const u of [-1,1]){
          const m=2.739*u
          arch(m,48.22,.36,2.045,11.96,.47,1.42,pale,'ashlar',.71,night,0)
          arch(m,48.22,.962,2.47,11.96,.211,.42,grey,'slab',.71)
          for(const e of [-1,1]){
             column(m+1.91*e,48.24,.541,11.89,.132,cream,'limestone')
             cyl(m+2.287*e,54.22,1.069,.079,.093,11.98,pale,'limestone',8)
          }
          for(let j=0;j<14;j++){
             const h=j*.798
             box(m,48.699+h,.264,3.88,.129,.241,0x48413e,'timberDeck',0,-.31)
          }
          cyl(m,54.15,.462,.118,.132,11.87,grey,'limestone',9)
          if(!g.mobile)for(let j=1;j<16;j++){
             const angle=PI*j/16
             ball(m+2.592*cos(angle),60.18+2.592*(sin(angle)+.71*(1-Math.abs(cos(angle)))),1.207,.118,.162,.14,pale,'slab')
          }
       }
    }
    loc(x,0,3.92,0,belfry)
    loc(x+6.48*a,0,centre,a*PI/2,()=>{
       for(const y of [3.33,18.94,24.32,39.59,46.28])box(0,y,.204,16.16,.798,1.02,pale,'slab')
       for(const side of [-1,1]){
          box(side*6.79,23.48,.58,1.68,46.96,1.28,cream,'limestone')
          for(const h of [6.64,25.55]){
             const m=side*2.644
             arch(m,h,.19,1.891,8.15,.417,.76,pale,'limestone',.724,night,0)
             g.panel('stained',m,h+4.044,.074,3.73,8.047)
             for(const j of [-1,0,1])cyl(m+j*.92,h+4,.46,.086,.11,8.19,pale,'limestone',8)
             ring(m,h+9.17,.47,.72,.163,pale,'slab',0,0,22)
          }
       }
       for(let i=-5;i<=5;i++)arch(i*1.07,40.01,.261,.46,4.46,.136,.533,pale,'slab',.42,0x604935,0)
    })
    loc(x,0,-12.08,PI,belfry)
    for(const u of [-1,1]){
       loc(x+6.48*u,0,centre,u*PI/2,belfry)
       const X=x+6.04*u
       box(X,32.88,4.43,1.61,65.43,3.38,pale)
       for(let j=0;j<6;j++)box(X,8+j*10.52,4.43,1.938,.581,3.872,pale,'limestone')
       for(const m of [-1,1]){
          spike(X+m*.551,45.9,6.16,3.119,.356)
          cyl(X+.573*m,32.33,6.21,.103,.138,63.42,cream,'limestone')
       }
       const aperture=x+2.63*u
       arch(aperture,26,4.42,2.16,7.42,.635,1.36,pale,'limestone',.76,night,3.92)
       g.panel('stained',aperture,29.73,4.23,4.22,7.379)
       for(const m of [-1,0,1])cyl(aperture+m*1.058,29.73,4.73,.086,.112,7.44,pale,'limestone',8)
       for(const m of [-1,1])arch(aperture+m*1.07,33.345,4.66,.931,0,.156,.443,cream,'slab',.42)
       ring(aperture,35.577,4.709,.638,.146,pale,'slab',0,0,28)
    }
    box(x,66.86,centre,13.73,.757,16.69,pale,'slab')
    for(const u of [-1,1]){
       rail([x-6.69,67.12,centre+7.988*u],[x+6.69,67.12,centre+7.988*u],1.71,cream,'marble',.729)
       rail([x+6.689*u,67.12,centre-7.96],[x+6.689*u,67.12,centre+7.96],1.71,cream,'marble',.729)
       for(const z of [3.92,-12.08])spike(x+u*6.49,67.19,z,2.2,.526)
    }
 }
 box(0,22.93,1.594,15,45.86,4.64,cream,'limestone')
 const sculpted=0xcabc9e
 function figure(x,y,z,size,pose=0){
    loc(x,y,z,0,()=>{
       g.lathe(0,0,0,[[.452,0],[.472,.169],[.331,1.57],[.433,2.082],[.435,2.18],[.179,2.321]],sculpted,'limestone',g.mobile?9:14,8)
       ball(0,2.567,0,.265,.328,.271,pale,'marble')
       ball(.05*pose,2.553,.233,.049,.079,.065,sculpted,'limestone')
       for(const t of [-1,1]){
          line([.337*t,2.09,0],[.41*t,1.64,.217],.147,pale,'limestone',7)
          line([.41*t,1.64,.217],[.128*t,1.793+t*pose*.26,.411],.13,pale,'limestone',7,.092)
          if(!g.mobile)line([.123*t,1.59,.32],[.28*t,.085,.358],.058,pale,'limestone',7,.087)
       }
       cyl(0,2.812,0,.304,.265,.167,grey,'limestone',10)
    },size)
 }
 // Recessed archivolts around the three west portals. The broader
 // central portal has a taller tympanum in three registers.
 for(const x of [-13.71,0,13.71]){
    const scale=x?.842:1.033
    const base=x?.61:0
    loc(x,base,0,0,()=>{
       box(0,-base*.518-.16,6.223,13.47,base+.314,5.73,grey,'paving')
       for(let i=0;i<5;i++)arch(0,0,5.22+i*.254,3.71+.511*i,7.23,.533,1.26,i%2?grey:pale,'ashlar',.72,i===0?0x544237:false)
       g.archStones(0,7.23,7.196,5.73,.545,.267,cream,'limestone',31,.72)
       for(const t of [-1,1]){
          g.dressed(t*1.791,3.49,4.951,3.41,6.95,.197,0x46281d,'timber')
          for(let j=0;j<4;j++){
             const H=1.13+j*1.47
             box(t*1.792,H,5.128,3.29,.153,.145,0x42392f,'bronze')
             for(const m of [-1,1])g.pipe([[t*3.35,H,5.192],[t*2.4,H+.17*m,5.192],[t*1.5,H+.49*m,5.192],[t*1.18,H+.27*m,5.192],[t*1.31,H+.18*m,5.192]],.064,0x887348)
          }
          for(let i=0;i<4;i++){
             const X=t*(3.94+.513*i)
             column(X,0,5.853+.244*i,7.18,.187,pale,'limestone')
             g.dressed(X,.79,6.14+i*.231,.501,1.554,.566,grey,'slab')
             figure(X,1.63,6.46+.244*i,.636,t)
             spike(X,3.617,6.36+.244*i,1.28,.356)
          }
          beam([t*6.54,11,6.85],[0,18.4,6.85],.68,.73,pale,'ashlar')
       }
       box(0,3.6,5.49,.61,7.16,.87,cream,'slab')
       figure(0,1.73,6.031,1.049)
       for(const [j,y] of [7.22,8.627,10.138].entries()){
          const n=j===2?2:j===1?4:5
          box(0,y,5.33,n*1.41+.55,.171,.929,pale,'limestone')
          if(!g.mobile||j===2)for(let l=-n;l<=n;l++)figure(.658*l,y+.09,5.524,j<2?.407:l?.459:.701,l%2)
       }
    },scale)
    if(x)g.steps(x,0,10.48,11.34,3.18,base,4,grey,'limestone')
 }
 for(const y of [18.94,24.32,39.59,46.28])box(0,y,4.696,41,.829,3.4,pale)
 for(let i=0;i<28;i++){
    const x=1.408*(i-13.5)
    arch(x,19.346,5.514,.548,3.328,.168,.76,cream,'ashlar',.51,0x524438)
    figure(x,19.647,5.911,.953,(i%3)-1)
    g.dressed(x,19.438,5.82,.996,.273,.89,pale,'slab')
    arch(x,40.08,5.413,.591,4.56,.145,.696,pale,'ashlar',.6,true)
    ring(x,44.877,5.901,.262,.067,cream,'slab',0,0,16)
    cyl(x+.702,42.38,5.968,.126,.142,4.79,pale,'limestone',8)
 }
 rail([-20,24.61,6.12],[20,24.61,6.12],1.31,cream,'limestone',.727)
 // The Virgin's gallery sits in front of the 9.70 m west rose.
 rose(0,31.82,5.02,4.85)
 for(const x of [-5.969,-1.66,0,1.66,5.969])figure(x,24.873,5.389,x?1.02:1.306,Math.sign(x))
 // The two transept gables interrupt the runs of flying buttresses.
 // A 12.9 m wheel sits over the paired lancets and the sculpted portal.
 for(const sign of [-1,1])loc(30.59*sign,0,-50.13,sign*PI/2,()=>{
    box(0,17.96,-6.62,18.74,35.92,13.24,cream,'limestone')
    rose(0,26.47,.468,6.55)
    for(const side of [-1,1]){
       g.patch(1,1,(u,v)=>[side*9.43*u,35.92+v*(1-u)*9.63,.071,pale],'limestone',side>0)
       box(8.673*side,18.62,.49,1.356,37.25,1.736,pale,'limestone')
       spike(8.673*side,37.08,.49,7.2,.886)
       box(4.57*side,40.69,-6.3,13.44,.583,14.26,roof,'shingle',0,0,-side*.791)
       beam([0,45.89,.34],[9.382*side,35.94,.34],.472,.73,pale,'slab')
       for(let j=0;j<3;j++)arch(side*(4.11+j*1.44),1,.537,.578,8.372,.134,.697,pale,'limestone',.64,night)
       for(let j=0;j<4;j++){
          const x=side*(.772+j*1.624)
          arch(x,12.93,.51,.69,5.04,.144,.411,cream,'slab',.41,night)
          g.panel('stained',x,15.473,.521,1.391,4.99)
       }
    }
    for(let j=0;j<4;j++)arch(0,0,.544+j*.217,2.29+j*.352,6.216,.314,.48,j%2?cream:pale,'limestone',.68,j===0?0x40251a:false)
    for(const y of [12.27,19.48,34.039,35.91])box(0,y,.439,18.949,.396,1.231,pale,'slab')
    rose(0,38.952,.475,1.83)
 })
 // Chevet with radiating chapels instead of a flat rear wall.
 for(let i=0;i<11;i++){
    const a=PI*((i+.5)/11-.5)
    loc(-17.18*sin(a),0,-109.42-17.18*cos(a),a+PI,()=>{
       box(0,17.86,-4.01,5.981,35.83,8.059,cream,'limestone')
       arch(0,20.012,.421,1.68,8.895,.416,.823,pale,'limestone',.66,night)
       g.panel('stained',0,24.432,.24,3.29,8.789)
       box(0,8.97,4.348,7.432,17.939,8.62,cream,'limestone')
       arch(0,3.54,8.982,1.59,8.782,.55,.663,pale,'limestone',.62,night)
       box(3.4,10.789,8.399,1.661,21.41,2.042,grey,'limestone')
       spike(3.41,21.49,8.428,5.73,.91)
       g.pipe([[3.405,19.41,8.801],[3.309,23.862,6.882],[2.994,26.33,4.133],[2.46,28.06,-.1]],.473,pale,'limestone')
    })
 }
 cyl(0,17.875,-109.336,15.67,15.67,35.781,cream,'limestone',44)
 cyl(0,40.74,-106.956,.181,18.319,10.11,roof,'shingle',44)
 for(const x of [-19.75,-7.67,7.67,19.75])for(const y of [25.38,47.13]){
    const body=0xb6a281
    g.dressed(x,y,6.872,.632,.711,2.47,body,'limestone',0,.096)
    ball(x,y-.272,8.021,.457,.533,.576,body,'limestone')
    for(const s of [-1,1]){
       g.line([x+s*.196,y-.013,7.917],[x+s*.43,y+.61,7.854],.194,body,'limestone',8,.041)
       ball(x+s*.201,y-.209,8.524,.061,.083,.052,night,'slab')
    }
 }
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
 // Historical evocation of a smaller parvis with half-timbered houses
 // and covered stalls. Keep the entrance, three photo spots and aisles open.
 g.era(1,()=>{
    for(const sign of [-1,1])for(let j=0;j<9;j++)loc(sign*(33.31+4*cos(j)),0,11.3+9.62*j,-sign*PI*.5,()=>{
       const y=8.73+3.431*cos(j*2.72)*sign,timber=0x674435
       box(0,.5*y,0,9.16,y,7.41,j%2?0xdeba8d:0xe1cba3,'plaster')
       g.patch(2,2,(u,v)=>[(u-.5)*9.161*(1-v),y+3.9*v,3.71,0xffe3aa],'plaster',true)
       for(const d of [-1,1]){
          box(2.36*d,y+1.9,0,6.58,.46,8.39,j%2?0x62585b:0x8e513b,'tile',0,0,-.706*d)
          beam([0,y+3.934,3.788],[4.58*d,y,3.788],.241,.16,timber)
          box(d*2.17,1.49,3.711,1.43,3,.187,0x503421,'timber')
          for(let k=3.96;k<y-1.1;k+=2.75){
             beam([d*.22,k-.94,3.79],[d*4.21,k+1.76,3.79],.156,.211,timber)
             box(d*2.15,k+.5,3.91,1.18,1.56,.121,night,'glass')
          }
       }
       for(let i=-2;i<=2;i++)box(i*2.191,.5*y,3.753,.23,y,.221,timber,'timber')
       for(let k=0;k<=y;k+=2.76)box(0,k,3.751,9.211,.192,.233,timber,'timber')
       box(0,y,3.756,9.3,.35,.262,timber,'timber')
       for(const d of [-1,1])line([3.413*d,0,7.41],[3.413*d,2.993,7.41],.119,timber,'timber')
       for(let k=0;k<9;k++)box((k-4)*.854,3.19,5.59,.852,.153,4.39,k%2?0xebd6a2:sign===1?0x983c28:0x456f6c,'linen',0,.153)
       box(0,.92,6.24,5.46,.32,1.372,0x876342,'timber')
       for(const d of [-1,1])box(d*2.29,.464,6.241,.152,.946,1.21,0x694b33,'timber')
    })
 })
 g.era(2,()=>{
    // Vertically planted terraces flank a clear sightline to the rose.
    for(const sign of [-1,1])for(let j=0;j<8;j++){
       const x=sign*(79.6+j*3.55),z=65-j*29.71,h=4+Math.round(3+3*cos(j*1.74+sign))
       for(let k=0;k<h;k++){
          const a=k*.642+j,dx=3.9*sin(a),dz=2.76*cos(a)
          cyl(x+dx,10.2*k+5,z+dz,9.23,9.81,10,0x6798b3,'glass',22)
          cyl(x+dx,10.2*k+9.774,z+dz,13,12.631,1.374,0xf1e8d8,'slab',32)
          ring(x+dx,10.2*k+10.544,z+dz,11.644,.79,0x689249,'turf')
          for(let l=0;l<8;l++)line([x+dx+9.381*sin(PI*l/4),10.2*k,z+dz+9.381*cos(PI*l/4)],[x+dx+11.59*sin(PI*l/4),10.2*k+9.63,z+dz+11.59*cos(PI*l/4)],.295,0xb3bdc8,'steel')
       }
    }
    for(const y of [18,24,30]){
       ring(0,y,-54,75+y*.707,.401,0xe1e7e7,'steel',0,.49*PI,108)
       ring(0,y+.662,-54,75+y*.707,.103,0xd6af61,'gold',0,.49*PI,108)
    }
    for(let j=0;j<9;j++){
       const a=j*PI*.22222
       loc(92*sin(a),23.91-2.856*cos(a),92*cos(a)-54,a,()=>{
          ball(0,0,0,6.47,1.174,1.473,0xe4eee6,'steel')
          ball(-.816,.6,.331,4.83,1.193,1.231,0x61b6c5,'glass')
       })
    }
 })
 g.birds(2,55,27,29,14)
}
