// Meridian 01, the starboard launch gallery and the forward pressure deck.
// Each room is built and lit at walking scale. The three bookmarks share
// the same space, controls, airlocks and simulation time.
export const requires=['interstellar']
const half=Math.PI/2
const sides=[-1,1]
function fittings(g){
 const {mat:m,box,mesh,paint,beam,rod,group}=g
 // The atlas on small trim parts has fixed UV islands. For broad sheets
 // instead cut the plate map in metres so bolts do not stretch with a wall.
 function panel(root,mat,p,d,rot,scale=8){
    const o=box(root,mat,p,d,rot),{position:a,normal:n,uv}=o.geometry.attributes
    for(let i=0;i<a.count;i++){
       const y=Math.abs(n.getY(i))>.5,x=Math.abs(n.getX(i))>.5
       uv.setXY(i,(x?-a.getZ(i):a.getX(i))/scale,(y?-a.getZ(i):a.getY(i))/scale)
    }
    return o
 }
 const deck=m.plate(0x465261,.78,.69,{envMapIntensity:.66})
 const strips=m.plate(0xff9943,.48,.92),floorTrim=m.alloy(0x798897,.83,.41)
 const ink=m.flat(0xd4effa,{map:paint(512,80,c=>{
    c.fillStyle='#1d262c';c.fillRect(0,0,512,80)
    c.fillStyle='#ffc16c'
    for(let j=-1;j<9;j++){
       const x=64*j;c.beginPath();c.moveTo(x,0);c.lineTo(x+31,0);c.lineTo(x+64,80);c.lineTo(x+33,80);c.fill()
    }
    c.fillStyle='#13233480';c.fillRect(0,0,512,80)
 })})
 // Soft shadows are restricted to the footprint of equipment. They keep
 // contact with the deck when outside the moving sun-shadow frustum.
 const occlusion=m.flat(0x01040a,{transparent:true,depthWrite:false,map:paint(192,192,c=>{
    const v=c.createRadialGradient(96,96,3,96,96,96)
    v.addColorStop(0,'#ffffffef');v.addColorStop(.56,'#ffffff8c');v.addColorStop(1,'#ffffff00')
    c.fillStyle=v;c.fillRect(0,0,192,192)
 })})
 const shadow=(root,x,z,w,d)=>mesh(root,new g.PlaneGeometry(w,d),occlusion,[x,.021,z],[-half,0,0])
 const stripe=(root,x,z,w,r=0)=>mesh(root,new g.PlaneGeometry(w,.28),ink,[x,.025,z],[-half,r,0])
 function deckFloor(root,width,length,z,h){
    panel(root,deck,[0,-.24,z],[width,.48,length],null,10)
    panel(root,m.gunmetal,[0,h+.28,z],[width,.56,length],null,8)
    for(const sign of sides){
       box(root,m.dark,[sign*(width/2-.52),.127,z],[1.08,.24,length])
       box(root,m.mint,[sign*(width/2-.975),.259,z],[.043,.024,length-.23])
       box(root,floorTrim,[sign*1.85,.006,z],[.089,.012,length-.12])
    }
    for(let i=1;i<length/3;i++){
       const k=z+length/2-i*3
       box(root,floorTrim,[0,.001,k],[width-.6,.008,.04])
    }
 }
 function railing(root,x,z,len,base=0){
    for(let j=0;j<=Math.ceil(len/2.4);j++){
       const zz=z-len/2+j*len/Math.ceil(len/2.4)
       box(root,m.steel,[x,base+.49,zz],[.08,1.03,.084])
       box(root,m.orange,[x,base+.116,zz],[.135,.218,.15])
    }
    for(const h of [.55,1.021])rod(root,h>.8?m.white:m.dark,[x,base+h,z-len/2],[x,base+h,z+len/2],.041,.041,8)
 }
 function arrows(root,x,z,count,delta){
    for(let i=0;i<count;i++)for(const sign of sides){
       const l=z+i*delta
       beam(root,m.warm,[x,.018,l],[x+sign*.22,.018,l+.19],.071,.008)
    }
 }
 return {panel,stripe,deckFloor,shadow,railing,arrows,strips}
}

function bulkheads(g,f){
 const {box,group,mat:m,beam,pack,rod,mark}=g,locks=[]
 const passage=group(g.scene)
 const trim=group(passage)
 for(const [z,w,h,id] of [[-11,30,12,'02  CORE'],[-21,22,12,'01  BAY'],[-45,22,12,'03  NAV'],[-55,24,8,'02  CORE']]){
    const front=z===-11||z===-45?1:-1
    const head=group(trim,[0,0,z],[0,front>0?0:Math.PI,0])
    // A clear opening 4 m wide at the sill. Door leaves retract into the wall.
    for(const sign of sides){
       f.panel(head,m.titanium,[sign*(w*.25+1),h/2,0],[w/2-2,h,.54])
       box(head,m.dark,[sign*2.2,1.7,.27],[.43,3.4,.39])
       box(head,m.ice,[sign*2.049,1.78,.486],[.05,2.62,.04])
       box(head,m.orange,[sign*2.33,.45,.397],[.33,.9,.32])
       for(let i=0;i<3;i++){
          const x=sign*(3.1+i*.34)
          rod(head,i===1?m.copper:m.steel,[x,.05,.444],[x,h-.25,.444],.122)
          for(let j=0;j<h;j+=2.45)box(head,m.dark,[x,j+.28,.444],[.32,.14,.346])
       }
       for(let x=4.73;x<w/2-.47;x+=2.33){
          box(head,m.gunmetal,[x*sign,h*.5,.367],[.39,h,.37])
          box(head,m.orange,[x*sign,1.32,.574],[.378,.93,.049])
          beam(head,m.steel,[x*sign,h-1.29,.432],[x*sign,h,.98],.27,.36)
       }
       g.consolePanel(head,[sign*2.719,1.41,.42],.482,.67,null,sign>0?'AIRLOCK':'PRESSURE')
    }
    f.panel(head,m.gunmetal,[0,(3.38+h)/2,0],[4,h-3.38,.55])
    box(head,m.steel,[0,3.445,.38],[4.87,.48,.45])
    mark(head,id,[0,3.97,.636],3.12,.619,null,'#efeee2','#253440')
    box(head,m.warm,[0,3.19,.411],[3.84,.048,.172])
    const doors=sides.map(sign=>{
       const leaf=group(passage,[sign,0,z])
       box(leaf,m.dark,[0,1.68,0],[1.997,3.35,.137])
       for(const face of sides){
          const skin=group(leaf,[0,0,0],[0,face===1?0:Math.PI,0])
          box(skin,m.ceramic,[0,1.723,.099],[1.873,3.16,.066])
          box(skin,m.orange,[0,.76,.142],[1.875,.247,.034])
          box(skin,m.black,[0,1.757,.144],[1.12,.428,.075])
          box(skin,m.lens,[0,1.757,.185],[.984,.291,.041])
          box(skin,m.mint,[.77*sign*face,2.203,.162],[.056,1.278,.031])
       }
       return pack(leaf)
    })
    locks.push({z,doors,open:0,close:false})
 }
 // Cable trays, floor recesses, repeated frame ribs and sequenced sill lights.
 for(const z of [-16,-50]){
    f.deckFloor(trim,5.6,10,z,4.16)
    f.arrows(trim,0,z-3,4,2)
    for(const sign of sides){
       f.panel(trim,m.armor,[sign*2.82,2.1,z],[.21,4.21,10])
       box(trim,m.dark,[sign*2.72,1.53,z],[.24,.41,10])
       rod(trim,m.steel,[sign*2.38,1.15,z-5],[sign*2.38,1.15,z+5],.058)
       for(let j=0;j<4;j++)rod(trim,j===2?m.copper:m.black,[sign*(.82+.191*j),3.942,z-5],[sign*(.82+.191*j),3.942,z+5],.087)
       for(let j=-4;j<5;j+=2){
          box(trim,m.white,[sign*2.55,1.71,z+j],[.28,3.53,.241])
          beam(trim,m.steel,[sign*2.59,3.04,z+j],[sign*1.38,4.02,z+j],.17,.31)
          box(trim,m.mint,[sign*2.394,2.29,z+j],[.058,1.18,.107])
          box(trim,m.warm,[sign*1.23,.018,z+j],[.062,.026,.86])
       }
    }
    box(trim,m.ice,[0,4.01,z],[.85,.17,9.62])
 }
 pack(trim)
 return (dt,p)=>{
    for(const lock of locks){
       const close=Math.abs(p.z-lock.z)<5.1&&Math.abs(p.x)<4.85
       if(close&&!lock.close)g.cue('hatch')
       lock.close=close
       lock.open=g.damp(lock.open,close?1:0,7,dt)
       lock.doors[0].position.x=-(lock.doors[1].position.x=1+2.035*lock.open)
    }
 }
}

// A physical cradle supports the parked fighter. Catapult travel starts only
// after the capture arms have folded away from the wing roots.
function hangar(g,f){
 const {group,box,mesh,beam,rod,hoop,glint,mark,mat:m,stamp,pack}=g
 const fixed=group(g.scene),glass=group(g.scene)
 f.deckFloor(fixed,30,30,4,12)
 f.panel(fixed,m.titanium,[0,6,19],[30,12,.58])
 f.panel(fixed,m.gunmetal,[-15,6,4],[.58,12,30])
 for(const side of sides){
    f.panel(fixed,m.titanium,[14.88,6,4+side*12.9],[.66,12,4.2])
    box(fixed,m.dark,[14.562,5.58,4+side*10.89],[.792,11.16,.55])
    box(fixed,m.mint,[14.094,5.08,4+side*10.766],[.109,10.1,.125])
    for(let i=0;i<7;i++){
       const y=1.07+i*1.329
       box(fixed,m.orange,[14.03,y,4+side*11.1],[.42,.73,.446])
       box(fixed,m.ice,[13.801,y,4+side*11.1],[.033,.24,.18])
    }
    for(const x of [-12.8,12.54]){
       beam(fixed,m.armor,[x,7.9,4+side*14.46],[x*.83,11.92,4+side*10.4],.531,.53)
    }
    for(let i=0;i<2;i++){
       const y=5.15+3.36*i
       box(fixed,m.windows,[-14.29,y,4+side*6.3],[.36,1.788,11.7])
       box(fixed,m.dark,[-13.85,y-1.35,4+side*6.3],[1.608,.45,12.016])
       f.railing(fixed,-13.18,4+side*6.3,11.64,y-1.125)
    }
    for(const x of [-9.45,9.45]){
       box(fixed,m.gunmetal,[x,4.49,18.351],[7.858,8.961,.61])
       for(let i=0;i<18;i++)box(fixed,i===3?m.orange:m.dark,[x,.35+i*.43,17.984],[7.06,.37,.167])
       box(fixed,m.ice,[x,8.71,17.913],[5.247,.135,.164])
    }
 }
 f.panel(fixed,m.titanium,[14.85,11.038,4],[.82,1.947,21.6])
 mark(fixed,'M R    0 1',[13.99,10.858,4],6.245,1.58,[0,-half,0],'#dbe6e3','#3e4b5b')
 mark(fixed,'FLIGHT    07',[0,6.86,18.35],8.43,1.93,[0,Math.PI,0])
 mark(fixed,'BAY    01',[-14.268,7.028,4],4.36,1.3,[0,half,0])
 // One-way pressure field with a bright Fresnel edge, no opaque fake sky.
 const field=new g.ShaderMaterial({transparent:true,depthWrite:false,side:g.DoubleSide,
    uniforms:{clock:{value:0}},blending:g.AdditiveBlending,
    vertexShader:`varying vec2 p;
    void main(){p=uv;gl_Position=projectionMatrix*modelViewMatrix*vec4(position,1.);}`,
    fragmentShader:`uniform float clock;varying vec2 p;
    void main(){
       vec2 q=min(p,1.-p);float e=min(q.x*2.,q.y);
       float d=sin(360.*p.y-3.*clock);
       float a=exp(-22.*e)*(.45+.08*d)+.025+.012*d;
       gl_FragColor=vec4(.12,.69,1.,a);
    }`})
 mesh(glass,new g.PlaneGeometry(21.6,10.1),field,[14.45,5,4],[0,-half,0])
 const gantry=new g.Group()
 for(const side of sides){
    box(gantry,m.steel,[side*10,11.28,0],[.382,1.29,.67])
    for(let i=0;i<2;i++){
       const y=10.46+i*.98
       box(gantry,m.dark,[side*5.61,y,0],[11.23,.171,.422])
    }
    for(let j=0;j<8;j++){
       const a=side*j*1.41
       beam(gantry,j===6?m.orange:m.steel,[a,10.46+(j%2)*.98,0],[a+side*1.41,11.44-(j%2)*.98,0],.136,.124)
    }
    box(gantry,m.ice,[side*6.51,10.24,0],[4.97,.122,.43])
 }
 stamp(g.scene,gantry,[-8,-3,2,7,12,17].map(z=>[0,0,z]),true)
 const hoist=group(g.scene,[0,10,1.36])
 box(hoist,m.orange,[0,-.12,0],[3.78,.654,1.81])
 for(const d of sides){
    box(hoist,m.dark,[d*1.26,-.43,0],[.72,.456,1.488])
    rod(hoist,m.steel,[d*1.29,-.52,0],[d*.73,-1.56,0],.098)
 }
 box(hoist,m.dark,[0,-1.58,0],[2.219,.29,.72])
 box(hoist,m.warm,[0,-1.731,0],[1.973,.047,.541])
 pack(hoist)
 // Service island beside the personnel access lane.
 for(let i=0;i<6;i++){
    const z=-6.5+i*4.23
    box(fixed,m.steel,[-14.26,5.97,z],[1.24,11.96,.44])
    beam(fixed,m.armor,[-14.191,7.911,z],[-11,11.783,z],.41,.71)
    box(fixed,m.warm,[-13.458,2.29,z],[.176,3.683,.103])
    box(fixed,m.dark,[-12.54,1.071,z],[2.6,2.142,1.94],null,.12)
    box(fixed,i%2?m.titanium:m.orange,[-12.54,1.156,z],[2.68,.155,2.02])
    for(let j=0;j<5;j++)box(fixed,m.steel,[-11.17,.366+j*.121,z],[.154,.058,1.697])
 }
 const station=group(fixed,[-10.4,0,6.6],[0,1.77,0])
 box(station,m.gunmetal,[0,.56,0],[2.34,1.12,.727],null,.077)
 g.consolePanel(station,[0,1.316,.102],2.11,.824,[-.545,0,0],'07    /    LAUNCH')
 f.shadow(station,0,0,4.05,2.88)
 f.arrows(fixed,-8.2,-6,7,3.18)
 for(const sign of sides){
    box(fixed,m.warm,[-7.33,.012,4+sign*4.67],[.057,.019,9.21])
    for(let i=-5;i<6;i++){
       const z=4+i*1.68
       f.stripe(fixed,-6.92,z,1.68,half)
    }
    for(let i=0;i<11;i++){
       const x=-5.64+i*1.828
       f.stripe(fixed,x,4+sign*9.39,1.775)
       box(fixed,m.mint,[x,.016,4+sign*9.85],[.96,.021,.081])
    }
 }
 // Radially milled landing collar, axial launch tracks and amber lock lights.
 const cradle=group(fixed,[2,0,4])
 rod(cradle,m.black,[0,0,0],[0,.162,0],6.61,6.41,80)
 rod(cradle,m.titanium,[0,.15,0],[0,.214,0],5.9,5.78,72)
 for(const r of [3.35,5.48,6.12]){
    hoop(cradle,r===6.12?m.warm:m.steel,[0,r>6?.178:.224,0],r,.046,[half,0,0],g.tau,80)
 }
 for(let i=0;i<32;i++){
    const a=i*g.tau/32
    box(cradle,i%4?m.steel:m.orange,[Math.sin(a)*6.096,.216,Math.cos(a)*6.096],[.16,.049,.63],[0,a,0])
 }
 for(const sign of sides){
    box(cradle,m.gunmetal,[2.819,.272,sign*2.63],[18.94,.327,.993])
    box(cradle,m.steel,[2.819,.462,sign*2.63],[18.94,.08,.39])
    for(let j=0;j<17;j++)box(cradle,j%4?m.dark:m.mint,[-5.92+j*1.075,.445,sign*2.23],[.735,.036,.097])
 }
 f.shadow(fixed,2,4,24,25)
 pack(fixed)
 const trolley=group(g.scene,[2,0,4]),arms=[]
 for(const sign of sides){
    box(trolley,m.dark,[0,.601,sign*2.63],[6.89,.217,.8])
    for(let i=0;i<9;i++){
       const x=-3.15+i*.79
       box(trolley,m.steel,[x,.615,sign*3.035],[.631,.104,.052])
       box(trolley,i%3?m.black:m.warm,[x,.621,sign*3.067],[.44,.045,.018])
    }
    for(const x of [-2.12,.98]){
       const arm=group(trolley,[x,.682,sign*2.63])
       rod(arm,m.black,[-.41,0,0],[.41,0,0],.163,.163,14)
       for(const s of sides){
          rod(arm,m.orange,[s*.314,0,0],[s*.43,0,0],.145,.132)
          rod(arm,m.steel,[s*.43,0,0],[s*.456,0,0],.073,.073,8)
          const u=s*.229
          rod(arm,m.orange,[u,.054,0],[u,.377,0],.137,.117)
          rod(arm,m.black,[u,.31,0],[u,.396,0],.129)
          rod(arm,m.steel,[u,.393,0],[u,.55,0],.079)
          beam(arm,m.dark,[s*.327,.178,0],[s*.07,.516,0],.076,.119)
       }
       box(arm,m.titanium,[0,.564,0],[.853,.115,.524],null,.033)
       box(arm,m.black,[0,.642,0],[.742,.082,.486],null,.027)
       g.batch(arm)
       arms.push({arm,sign})
    }
 }
 g.batch(trolley)
 // A hull contact patch sits on the raised turntable. The broad floor
 // shadow is underneath that opaque plate and cannot ground the hull alone.
 const contact=f.shadow(g.scene,2,4,11.41,11.48)
 contact.position.y=.23
 contact.material=contact.material.clone()
 const craft=g.kite(),plume=g.place(g.scene,new g.PointLight(0x5bbdff,0,15),[-4,3.5,4])
 craft.root.rotation.y=-half
 craft.cabin(false)
 return (t,p)=>{
    const lift=g.s(p,.056,.328),run=g.s(p,.302,1),burn=g.s(p,.225,.474)*(1-g.s(p,.84,1))
    for(const {arm,sign} of arms)arm.rotation.x=sign*g.s(p,.091,.263)*1.48
    contact.material.opacity=.82*(1-.61*lift)*(1-g.s(p,.32,.506))
    contact.position.x=2+run*159
    trolley.position.x=2+g.s(p,.301,.454)*1.7*(1-g.s(p,.55,.8))
    craft.root.position.set(2+run*159,2.226+lift*(1.695+.11*Math.sin(t*2.51))+run*run*22,4-run*run*36)
    craft.root.rotation.set(.041*lift+.275*run,-half+run*.32,run*.396,'YXZ')
    craft.power(burn*1.19,t)
    plume.position.copy(craft.root.position);plume.position.x-=6.51;plume.intensity=burn*164
    field.uniforms.clock.value=t
    hoist.position.x=-4.4+3.28*Math.sin(.28*t)
 }
}

// Helical plasma follows the central field rather than a rotating texture.
// Optical depth increases at the limb; the inductors counter-rotate outside it.
function reactor(g,f){
 const {group,box,mesh,beam,rod,hoop,wire,mat:m,pack,glint}=g
 const shell=group(g.scene,[0,0,-33]),stator=group(shell)
 const coils=[],pulse=[]
 f.deckFloor(stator,22,24,0,12)
 for(const side of sides){
    f.panel(stator,m.gunmetal,[side*11.08,6,0],[.46,12,24])
    for(let i=-2;i<=2;i++){
       const z=i*4.38
       box(stator,m.titanium,[side*10.38,6,z],[.77,12,.587])
       beam(stator,m.steel,[side*10.127,6.1,z],[side*6.68,11.828,z],.616,.77)
       box(stator,m.warm,[side*9.967,3.95,z],[.109,4.765,.163])
    }
    for(let j=0;j<6;j++){
       const y=1.6+j*1.342
       rod(stator,j%3?m.steel:m.copper,[side*10.428,y,-11.7],[side*10.428,y,11.7],.276)
    }
    for(let j=0;j<4;j++){
       const z=-6.78+4.52*j
       rod(stator,m.dark,[side*8.97,.11,z],[side*8.97,4.21,z],.898,.866,18)
       for(const y of [.31,.81,3.62,4.07])rod(stator,m.titanium,[side*8.97,y,z],[side*8.97,y+.134,z],.968,.968,18)
       for(const s of sides){
          const a=side*8.97+.312*s
          wire(stator,s<0?m.steel:m.orange,[[a,4.05,z],[a,6.118,z],[a*.76,9.96,z*.76],[side*2.61+s*.31,11.03,z*.329]],.161)
       }
    }
    f.arrows(stator,side*5.736,-8.71,7,2.73)
    f.railing(stator,side*3.888,0,6.53)
    for(const z of [-9.32,9.32]){
       const d=group(stator,[side*6.9,0,z],[0,-side*Math.sign(z)*.71+(z>0?Math.PI:0),0])
       box(d,m.dark,[0,.54,0],[2.64,1.08,.98],null,.1)
       g.consolePanel(d,[0,1.314,.12],2.23,.925,[-.57,0,0],'FIELD / PHASE')
       f.shadow(d,0,0,4.85,2.85)
    }
 }
 for(const end of [0,1]){
    const piece=group(stator,[0,end?12:0,0],[end?Math.PI:0,0,0])
    rod(piece,m.gunmetal,[0,0,0],[0,.31,0],4.06,3.8,64)
    rod(piece,m.steel,[0,.31,0],[0,.42,0],3.49,3.45,64)
    rod(piece,m.dark,[0,.42,0],[0,1.138,0],2.79,2.51,40)
    rod(piece,m.copper,[0,1.138,0],[0,1.51,0],2.08,2.34,60)
    for(const y of [.215,.417,.937,1.48,1.64]){
       const r=y<.3?3.94:y<.5?3.29:y<1?2.68:2.254
       hoop(piece,y===.417||y===1.64?m.mint:m.steel,[0,y,0],r,.056,[half,0,0])
    }
    for(let i=0;i<16;i++){
       const cell=group(piece,[0,0,0],[0,i*g.tau/16,0])
       box(cell,m.armor,[0,.632,2.834],[.683,.526,.841])
       box(cell,m.orange,[0,.711,3.266],[.453,.134,.034])
       rod(cell,m.steel,[0,.898,2.657],[0,1.729,2.462],.142)
    }
 }
 f.shadow(stator,0,0,13.6,13.6)
 for(const angle of [.84,-.84,Math.PI+.84,Math.PI-.84]){
    const strut=group(stator,[0,0,0],[0,angle,0])
    box(strut,m.titanium,[0,6,3.119],[.394,11.65,.572])
    for(const side of sides){
       rod(strut,m.copper,[side*.312,.371,3.119],[side*.312,11.621,3.119],.086)
       for(const end of [1.28,10.72])beam(strut,m.steel,[side*.24,end,3.02],[side*1.823,end<2?.38:11.62,2.702],.27,.23)
    }
    for(let j=0;j<9;j++){
       box(strut,m.black,[0,1.69+j*1.031,3.119],[.917,.276,.697])
       box(strut,m.mint,[0,1.69+j*1.031,3.476],[.697,.052,.04])
    }
 }
 pack(stator)
 for(let i=0;i<4;i++){
    const rotor=group(shell,[0,2.04+2.627*i,0])
    hoop(rotor,m.dark,[0,0,0],2.506,.147,[half,0,0],g.tau,72)
    for(let j=0;j<12;j++){
       const r=group(rotor,[0,0,0],[0,j*g.tau/12,0])
       box(r,m.steel,[0,0,2.439],[.981,.425,.484],null,.054)
       for(let k=-2;k<=2;k++)box(r,m.copper,[k*.159,0,2.466],[.122,.502,.537])
       box(r,j%3?m.ice:m.warm,[0,0,2.752],[.77,.084,.039])
    }
    coils.push(pack(rotor))
 }
 const uniforms={field:{value:g.noise},time:{value:0},power:{value:.15}}
 const energy=new g.ShaderMaterial({
    uniforms,transparent:true,depthWrite:false,blending:g.AdditiveBlending,
    vertexShader:`varying vec3 p;varying float rim;
       void main(){p=position;vec4 v=modelViewMatrix*vec4(p,1.);
       rim=1.-abs(dot(normalize(normalMatrix*normal),normalize(-v.xyz)));
       gl_Position=projectionMatrix*v;}`,
    fragmentShader:g.field+`
    varying vec3 p;varying float rim;uniform float time,power;
    void main(){
       float angle=atan(p.x,p.z),y=p.y;
       vec3 q=vec3(p.xz*2.,y-time*1.8);
       float n=noise3(q*1.21)+.35*noise3(q*4.7)+.12*noise3(q*12.);
       float a=angle*3.+y*2.89-time*4.8+2.56*n;
       float b=angle*2.-y*2.-time*3.76+n;
       float wire=pow(.5+.5*cos(a),16.)+.37*pow(.5+.5*cos(b),23.);
       float pool=pow(.52+.48*cos(y*1.5-1.8*time+n),4.);
       float light=(.31+n*.21+wire+pool*.39)*(1.-.52*rim);
       vec3 c=mix(vec3(.052,.49,1.),vec3(.42,.95,1.),wire*.68+pool*.21);
       c+=power*vec3(.54,.34,.2)*pow(max(0.,light),2.);
       gl_FragColor=vec4(c,(.28+.52*power)*light);
    }`})
 mesh(shell,new g.CylinderGeometry(1.877,1.877,9.23,56,1,true),energy,[0,6,0])
 const hot=m.flat(0x72edff)
 mesh(shell,new g.CylinderGeometry(.56,.56,9.04,32,1,true),hot,[0,6,0])
 for(const y of [1.71,5.54,10.29])pulse.push(glint(shell,[0,y,0],0x52dbff,9))
 const lamp=g.place(shell,new g.PointLight(0x41cfff,121,15),[0,3.01,0])
 let angle=0
 return (dt,t,power)=>{
    angle+=dt*(.137+.912*power);uniforms.time.value=angle*1.57
    uniforms.power.value=power
    lamp.intensity=(146+412*power)*(1+.036*Math.sin(t*19))
    hot.color.setRGB(.128+.82*power,.65+.35*power,1)
    for(const f of pulse)f.power.value=.38+.64*power
    for(const [i,o] of coils.entries())o.rotation.y=i*.53+(i%2?1:-1)*angle*(.98+i*.16)
 }
}

function bridge(g,f){
 const {box,rod,hoop,group,beam,mat:m,pack}=g
 const room=group(g.scene,[0,0,-65]),fixed=group(room)
 f.deckFloor(fixed,24,20,0,8)
 // The forward sill stays below the viewer's eye. In the command well
 // both the actual escorts and their tactical tracks can be seen at once.
 for(const sign of sides){
    f.panel(fixed,m.gunmetal,[sign*11.975,4,5.35],[.47,8,9.3])
    for(const y of [.414,7.385]){
       box(fixed,m.titanium,[sign*11.92,y,-4.61],[.592,1.067,10.86])
    }
    for(let j=0;j<4;j++){
       const z=-9.87+j*3.46
       beam(fixed,m.steel,[sign*11.84,.89,z],[sign*10.992,7.87,z+.49],.282,.3)
    }
    for(const z of [3.46,7.96]){
       box(fixed,m.steel,[sign*11,3.813,z],[1.54,7.91,.693])
       box(fixed,m.warm,[sign*10.184,3.91,z],[.13,5.89,.325])
       g.consolePanel(fixed,[sign*11.38,2.379,z-1.416],2.3,2.668,[0,-sign*half,0],'MR  /  01')
    }
    box(fixed,m.dark,[sign*7.64,7.76,0],[1.85,.61,19.84])
    box(fixed,m.ice,[sign*7.64,7.429,0],[.417,.102,18.14])
    for(const z of [-3.99,2.21,6.69]){
       const desk=group(fixed,[sign*6.63,0,z],[0,-.42*sign,0])
       box(desk,m.dark,[0,.576,0],[4.33,1.152,1.32],null,.133)
       box(desk,m.white,[0,1.023,.217],[4.59,.188,1.387],null,.048)
       for(const side of sides){
          const station=group(desk,[side*1.062,1.535,0],[0,-side*.14,0])
          g.consolePanel(station,[0,0,0],1.955,.863,[-.33,0,0],z<0?'ORBITAL / NAV':z>5?'ECHO / 11':'LANE / 07')
          for(let a=0;a<8;a++)box(station,a===5?m.orange:m.black,[-.83+a*.211,-.391,.609],[.15,.065,.227])
       }
       for(const side of sides){
          const chair=group(desk,[side*1.087,0,1.55])
          rod(chair,m.steel,[0,0,0],[0,.47,0],.22,.116)
          box(chair,m.black,[0,.548,0],[.792,.194,.817],null,.092)
          box(chair,m.dark,[0,1.086,.36],[.745,1.213,.181],[.153,0,0],.083)
          box(chair,m.armor,[0,1.43,.538],[.63,.381,.124],[.153,0,0],.049)
          for(const s of sides)box(chair,m.steel,[s*.409,.738,.046],[.086,.294,.453],null,.04)
       }
       f.shadow(desk,0,.62,7,5.74)
    }
 }
 f.panel(fixed,m.titanium,[0,.438,-10],[24,.899,.73])
 f.panel(fixed,m.gunmetal,[0,7.24,-10],[24,1.536,1.26])
 for(let i=-2;i<=2;i++){
    const x=i*5.814
    if(i!==0){
       beam(fixed,m.dark,[x,.87,-9.8],[x*.831,6.67,-9.81],.349,.512)
       beam(fixed,m.steel,[x,.89,-9.54],[x*.831,6.91,-9.55],.09,.109)
    }
    box(fixed,m.ice,[x*.86,6.456,-9.502],[3.16,.055,.146])
    box(fixed,m.mint,[x*.86,.905,-9.889],[4.78,.028,.058])
 }
 for(const r of [2.292,2.763,3.84]){
    hoop(fixed,m.dark,[0,7.71,-1.298],r,.208,[half,0,0])
    hoop(fixed,r===2.292?m.warm:m.ice,[0,7.54,-1.298],r,.068,[half,0,0])
 }
 const hub=group(fixed,[0,0,-1.298])
 rod(hub,m.gunmetal,[0,0,0],[0,.68,0],1.101,.761,28)
 rod(hub,m.steel,[0,.68,0],[0,1.023,0],.743,1.632,48)
 rod(hub,m.black,[0,1.025,0],[0,1.104,0],1.632,1.552,64)
 hoop(hub,m.mint,[0,1.106,0],1.488,.02,[half,0,0])
 f.shadow(hub,0,0,4.652,4.652)
 for(let i=0;i<24;i++){
    const d=group(hub,[0,0,0],[0,i*g.tau/24,0])
    box(d,i%4?m.dark:m.orange,[0,1.044,1.581],[.291,.091,.182])
    box(d,i%3?m.mint:m.warm,[0,1.113,1.302],[.044,.017,.13])
 }
 pack(fixed)
 const chart=group(room,[0,1.867,-1.298])
 const globe=m.flat(0x39bdee,{transparent:true,opacity:.28,wireframe:true,blending:g.AdditiveBlending,depthWrite:false})
 g.ball(chart,globe,[0,0,0],.493)
 const tracks=[],light=m.flat(0x81edff,{transparent:true,opacity:.42,blending:g.AdditiveBlending,depthWrite:false})
 for(const sign of sides){
    hoop(chart,light,[0,0,0],sign<0?.82:1.11,.005,[1.482,0,.35*sign])
    for(let i=0;i<6;i++){
       const icon=group(chart)
       g.loft(icon,i===0?m.warm:m.mint,[[-.103,.002,.004],[.05,.053,.017],[.067,.021,.01]])
       tracks.push({icon,i,sign})
    }
 }
 g.glint(room,[0,1.81,-1.298],0x56c8fc,2.43)
 g.place(room,new g.PointLight(0x37c7ff,13,7),[0,2.33,-1.298])
 const squad=g.library.interstellar.convoy(g,true)
 squad.squad.scale.setScalar(.376)
 squad.squad.position.z=-4
 return (t,delta)=>{
    chart.rotation.y=t*.216
    for(const {icon,i,sign} of tracks){
       icon.position.set(sign*(.51+i*.116+delta*(.376-i*.108)),.07*Math.sin(t*1.7+i),-.662+i*.26)
       icon.rotation.z=sign*.34
    }
    squad.move(t,delta,.29,0)
    squad.squad.position.y=23+6.16*Math.sin(.145*t)
    squad.squad.position.x=Math.sin(.24*t)*13.8
 }
}

export function build(g){
 const f=fittings(g),planet=g.earth(4240,[3150,-2175,-4480],.36)
 const locks=bulkheads(g,f),launch=hangar(g,f),engine=reactor(g,f),helm=bridge(g,f)
 g.scene.environmentIntensity=.69;g.rim.intensity=.69
 const sun=new g.V(.772,.52,.362).normalize()
 const wash=g.place(g.scene,new g.PointLight(0xe3edff,89,15),[0,5,0])
 const key=g.place(g.scene,new g.PointLight(0xffb266,219,22),[-7,7.2,5.6])
 const stops=[['cvBay',-8.69,12.12,.925,.1],['cvCore',-3.59,-24.19,.393,.292],['cvBridge',-.29,-59.52,.032,.099]]
 let away=false,hot=false,delta=false,progress=0,output=.22,formation=0
 function inside(x,z){
    const a=Math.abs(x)
    if(z>17||z< -73.91)return false
    // Door frames occupy the shoulders at both ends of each personnel link.
    if((z< -9.73&&z> -22.24)||(z< -43.78&&z> -56.22))return a<1.698
    if(z>=-9.73){
       if(x< -10.73||x>13.47||x< -9.26&&Math.abs(z-6.6)<1.767)return false
       if(Math.abs(z-4)<10.1&&x> -6.78)return false
       return true
    }
    if(z>=-43.78)return a<7.48&&Math.hypot(x,z+33)>4.57&&(Math.abs(z+33)<7.23||a<4.88)
    const row=z+65
    return a<10.24&&Math.hypot(x,row+1.298)>2.132&&
       !(a>3.4&&row> -5.93&&row<9.12)
 }
 const walker=g.roam(g,{inside,stops,zone:(x,z)=>z> -16?0:z> -50?1:2,
    actions:i=>i===0?[[away?'cvRecall':'cvSortie',()=>{
       away=!away;g.cue(away?'ignition':'hatch');walker.labels()
    },'KeyE']]:i===1?[[hot?'cvIdle':'cvFlux',()=>{
       hot=!hot;g.cue(hot?'align':'release');walker.labels()
    },'KeyE']]:[[delta?'cvFormB':'cvFormA',()=>{
       delta=!delta;g.cue('gate');walker.labels()
    },'KeyE'],['cvFleetView',()=>g.start('interstellar'),'KeyC'],['cvHarbor',()=>g.start('skyport')]]})
 walker.visit(0,true)
 return {tick(dt,t){
    walker.tick(dt)
    const p=walker.pos
    locks(dt,p)
    const old=progress
    progress=g.clamp(progress+(away?dt/6.7:-dt/8.27),0,1)
    if((old>0&&progress===0)||(old<1&&progress===1))g.cue('arrival')
    output=g.damp(output,hot?1:.22,1.4,dt)
    formation=g.damp(formation,delta?1:0,1.43,dt)
    launch(t,progress);engine(dt,t,output);helm(t,formation)
    planet.update(t,sun)
    g.light(p,sun,19)
    const chamber=g.s(13-Math.abs(p.z+33),0,6)
    const corridor=Math.min(Math.abs(p.z+16),Math.abs(p.z+50))<5.2
    wash.position.set(p.x*.74,corridor?3.22:5.62,p.z-1.33)
    wash.intensity=corridor?19:82-54*chamber
    key.intensity=217+6*Math.sin(t*1.7)
    g.ambience(.374+.34*chamber,0,.037+output*chamber*.67+Math.abs(progress-old)*2.74)
    if(!walker.reviewing)g.meter('MR–01   /   '+(walker.station===1?Math.round(output*100)+' %':walker.station===0?'KITE–07':'32  ◈'))
 }}
}
