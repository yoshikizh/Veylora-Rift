// https://egymonuments.gov.eg/en/monuments/the-great-pyramid/
export const config={indoor:true,closed:true,radius:9,focus:[0,2.8,0],haze:0x4c2c1f,ambient:0xb6957e,fog:.013,
 bounds:[-2.32,2.32,-4.9,4.9],views:[[1.29,1.63,4.74,0,1.2,-3.6,70],[-1.83,1.63,-2.58,.53,.77,-3.98,70],[-.34,1.63,.67,-2.5,3.1,-2,82]]}

export function build(g){
 const {box,dressed,loc,PI,blend,rnd}=g
 const {floor,block,lamp}=g.room
 const granite=0xaa7564,k='basalt'
 floor(5.25,10.48,0xbd9280,k)
 // The west end lies along -Z. Five tall granite courses, flat stone
 // beams overhead and a short, low north passage at the eastern end.
 for(let i=0;i<4;i++)loc(0,0,0,i*PI/2,()=>{
    const r=i%2?2.615:5.235,w=i%2?10.47:5.23
    box(0,2.91,-r-.897,w+1.75,5.87,.133,0x281510,k)
    for(let j=0;j<5;j++){
       let start=-w*.5
       while(start<w*.5-.05){
          let end=Math.min(w*.5,start+1.59+rnd()*1.26)
          if(end>w*.5-.63)end=w*.5
          if(i===1&&j===0)end=Math.min(end,w*.5-1.09)
          const W=end-start
          const x=(end+start)/2,y=1.164*(j+.5)
          box(x,y,-r-.41,W-.007,1.156,.82,blend(0x945f50,0xc78d76,rnd()),k)

          start=end
          if(i===1&&j===0&&end>=w*.5-1.09)break
       }
    }
 })
 for(const s of [-1,1])box(s*2.566,2.778,-.46,.076,.217,.215,0x281510,k)
 for(let i=0;i<9;i++)box(0,6.21,-4.65+1.163*i,5.53,.779,1.154,granite,k)
 box(-4,.63,-4.711,2.16,1.26,1.18,0x271915,k)
 box(-2.947,.569,-4.704,.81,1.16,1.14,0x36221b,k)
 box(0,6.72,0,6,.14,11,0x412018,k)
 // An open, empty granite coffer. The damaged lip tapers at one corner.
 const c=0x78443a,z=-4.15
 block(0,z,2.32,1.09)
 dressed(0,.111,z,2.313,.22,1.01,c,k)
 for(const a of [-1,1]){
    box(a*1.065,.604,z,.176,.789,.73,c,k)
    if(a<0)box(0,.604,z-.436,2.311,.789,.148,c,k)
    else{
       box(.14,.604,z+.436,2.019,.789,.148,c,k)
       box(-1.01,.53,z+.436,.271,.641,.148,c,k)
       g.rock(-.991,.834,z+.433,.159,.078,.071,c,k)
    }
 }
 for(const x of [-2.36,2.36])for(const z of [-3.15,2.3]){
    box(x,.064,z,.12,.128,1.14,0x463636,'bronze')
    g.panel('lantern',x,.132,z,.067,1.028,0,-PI/2)
 }
 lamp(1.71,.66,-2.724,0xffce98,9.6,6)
 lamp(-1.84,1.31,2.75,0xffd6a6,11,7)
 lamp(.64,4.72,.12,0xffd9b4,10,8)
}
