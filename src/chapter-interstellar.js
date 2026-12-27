// Only the hardware is local to this chapter. The portal, relativistic
// transit, destination sky and lensed accretion disc use normal flight.
function convoy(g){
 const {group,scene,box,ball,rod,wire,glint,mark,mat:m,hoop,batch}=g
 const squad=group(scene),ships=[]
 function carrier(index){
    const ship=group(squad),core=group(ship),jets=[]
    rod(core,m.steel,[0,0,-14],[0,0,13],1.223,1.864,10)
    for(let j=0;j<4;j++){
       const z=-5.6+j*4.12
       rod(core,j%2?m.white:m.gold,[0,0,z-1.936],[0,0,z+1.944],2.216,2.113,16)
       hoop(core,m.dark,[0,0,z+1.745],2.019,.245)
       for(const x of [-1,1]){
          box(core,m.steel,[2.076*x,0,z],[.432,1.742,3.56],null,.068)
          for(let a=0;a<5;a++)box(core,m.mint,[x*2.304,.582,z-1.34+a*.605],[.033,.074,.346])
       }
    }
    box(core,m.white,[0,1.192,-11.642],[4.931,2.81,6.672],[.098,0,0],.564)
    box(core,m.dark,[0,2.58,-11.216],[4.371,.536,4.948],null,.216)
    box(core,m.ice,[0,2.7,-8.781],[3.611,.12,.135])
    for(const x of [-1,1]){
       rod(core,m.steel,[x*1.553,2.762,-9.72],[x*1.574,5.17,-9.721],.062)
       ball(core,m.warm,[x*1.574,5.17,-9.721],.134)
       box(core,m.dark,[x*4,0,2.794],[6.71,.651,6.76],[0,-x*.21,0],.118)
       box(core,m.orange,[x*4,.219,3.681],[6.542,.498,1.512],[0,-x*.21,0])
       for(let j=0;j<4;j++){
          const z=-5.312+j*3.278
          rod(core,m.white,[x*6.64,0,z],[x*6.64,0,z+3.142],1.456,1.356)
          hoop(core,m.black,[x*6.64,0,z+.591],1.457,.107)
          box(core,m.blue,[x*9.774,.157,z+1.81],[4.228,.179,2.997],null,.066)
          rod(core,m.steel,[x*6.64,.198,z],[x*11.854,.234,z],.083)
          box(core,m.dark,[x*6.676,1.408,z+1.38],[.491,.174,2.538])
       }
       wire(core,m.orange,[[x*1.31,-1.37,3.5],[x*2.83,-1.37,6],[x*5.562,-1.382,7.42],[x*6.66,-.97,7.116]],.113)
       rod(core,m.dark,[x*6.64,0,7.653],[x*6.64,0,9.649],1.292,1.166,24)
       for(let j=0;j<4;j++)hoop(core,j===3?m.mint:m.steel,[x*6.64,0,8.114+j*.51],1.208-j*.026,.118)
       jets.push(glint(ship,[x*6.64,0,9.692],0x60d5ff,7.4))
    }
    rod(core,m.dark,[0,0,12.469],[0,0,14.376],2.012,1.743,24)
    for(let j=0;j<6;j++)hoop(core,j===5?m.mint:m.steel,[0,0,12.42+j*.39],2.095-j*.067,.131)
    for(let j=0;j<3;j++)hoop(core,m.ice,[0,0,14.392],.413+j*.448,.104)
    jets.push(glint(ship,[0,0,14.49],0x69cfff,12.86))
    mark(core,'ARC 0'+index,[0,1.78,-8.198],2.914,.699)
    batch(core)
    ships.push({ship,jets})
 }
 for(let j=0;j<4;j++)carrier(j+1)
 // Small ion skiffs follow the two column leaders. Draw every skiff
 // of the same material in a single batch.
 const wings=[]
 for(const sign of [-1,1]){
    const wing=group(squad)
    for(let j=0;j<16;j++){
       const x=sign*(11+9*(j%4)+Math.floor(j/4)*13),z=-43-j*12.1,y=(j%5-2)*7.45
       rod(wing,m.steel,[x,y,z-5.04],[x,y,z+2.65],.159,.884,8)
       box(wing,m.white,[x,y,z],[6.73,.36,1.61],[0,.061*sign,.168*sign])
       box(wing,m.gold,[x,y,z+.8],[1.92,1.233,2.13],null,.277)
       box(wing,m.mint,[x,y,z+2.754],[1.451,.884,.247])
    }
    wings.push(batch(wing))
 }
 return {squad,move(t,f,thrust,run){
    for(const [j,{ship,jets}] of ships.entries()){
       const sign=j%2?1:-1,i=j>>1
       const ahead=g.s(run,.061*j,.72+.061*j)
       ship.position.set(sign*(26+i*26+f*21)*(1-.72*ahead),
          3.84-10*i+f*(i?15:-10)+1.472*Math.sin(t*.357+j),-33-i*53-7*j-ahead*285)
       ship.rotation.set(.041*Math.cos(.26*t+j),sign*.06,sign*(.117-.144*f))
       for(const jet of jets)jet.power.value=.76+thrust*1.79+.201*Math.sin(31*t+j)
       ship.visible=ahead<.994
    }
    for(const [j,wing] of wings.entries()){
       wing.position.set((j?1:-1)*17*f,6.63*Math.cos(t*.174+j),-run*320)
       wing.visible=run<.78
    }
 }}
}
function gateRig(g){
 const {group,box,rod,hoop,batch,mat:m,tau,glint}=g
 const gate=group(g.scene),rows=[]
 for(let i=0;i<3;i++){
    const pivot=group(gate,[0,0,(i-1)*2.5]),wheel=group(pivot)
    const r=66+i*5.72
    hoop(wheel,m.dark,[0,0,0],r,1.494,null,tau,164)
    hoop(wheel,m.steel,[0,0,1.22],r,1.04,null,tau,164)
    hoop(wheel,m.mint,[0,0,2.18],r,.267,null,tau,164)
    const sparks=[]
    for(let k=0;k<24;k++){
       const a=tau*k/24,u=Math.sin(a),v=Math.cos(a)
       box(wheel,k%3===0?m.orange:m.white,[r*u,r*v,0],[8.865,4.781,5.721],[0,0,-a],.453)
       box(wheel,m.dark,[r*u,r*v,2.963],[6.854,2.941,.598],[0,0,-a],.136)
       for(let j=-1;j<2;j++)
          box(wheel,j===0?m.ice:m.warm,[r*u+j*1.653*v,r*v-j*1.653*u,3.331],[.73,1.756,.204],[0,0,-a])
       if(!(k%3)){
          rod(wheel,m.steel,[r*u,r*v,0],[(r-5.67)*u,(r-5.67)*v,1.09],1.247,.521)
          sparks.push(glint(pivot,[(r-3)*u,(r-3)*v,4.122],0x6acfff,14.8))
       }
    }
    batch(wheel)
    rows.push({pivot,wheel,sparks})
 }
 // A segmented energy curtain lines the mouth. No flat opaque portal.
 const rays=group(gate)
 for(let j=0;j<16;j++){
    const a=tau*j/16
    const points=[]
    for(let i=0;i<12;i++){
       const v=i/11,r=63-14*Math.sin(v*Math.PI)
       points.push([r*Math.sin(a+v*.81),r*Math.cos(a+v*.81),7.61*Math.sin(v*Math.PI)])
    }
    g.wire(rays,j%2?m.mint:m.ice,points,.124)
 }
 batch(rays)
 return {gate,move(t,aligned,energy){
    for(const [j,{pivot,wheel,sparks}] of rows.entries()){
       pivot.rotation.set((j-1)*(1-aligned)*.736,(j===1?.561:-.134)*(1-aligned),0)
       wheel.rotation.z=(j===1?-.136:.079)*t
       for(const [i,glow] of sparks.entries())glow.power.value=energy*(.97+.42*Math.sin(5*t+i))
    }
    rays.visible=energy>.075
    rays.rotation.z=-t*.42
    rays.scale.setScalar(1-.28*(1-energy))
 }}
}
function extractors(g){
 const {group,box,hoop,rod,mesh,mat:m,batch,tau,nadir}=g
 const root=group(g.scene),sets=[],rnd=g.seeded(724)
 root.quaternion.setFromUnitVectors(g.up,nadir.normal)
 for(const sign of [-1,1]){
    const wheel=group(root,[0,sign*294,0])
    const y=sign*296
    for(const k of [-1,1]){
       hoop(wheel,k<0?m.steel:m.orange,[0,k*11,0],129,3.28,[Math.PI/2,0,0],tau,108)
       hoop(wheel,m.mint,[0,13.9*k,0],129,1.223,[Math.PI/2,0,0],tau,108)
    }
    for(let n=0;n<18;n++){
       const a=n*tau/18,x=Math.sin(a),z=Math.cos(a)
       const arm=group(wheel,[129*x,0,129*z],[0,a,0])
       box(arm,m.white,[0,0,0],[17.9,31.4,12.6],null,1.85)
       box(arm,m.dark,[0,0,0],[18.8,18.7,16.24],null,1.36)
       for(const d of [-1,1]){
          box(arm,m.gold,[d*12.821,0,0],[9.14,9.147,10.93])
          box(arm,m.mint,[d*5.82,0,8.31],[2.11,13.36,1.69])
          rod(arm,m.steel,[0,d*10.94,0],[0,0,-73],1.21)
       }
       rod(arm,m.dark,[0,0,-62],[0,0,-85],5.58,3.69)
       box(arm,m.warm,[0,0,-83],[8.96,11.56,3.89],null,1.04)
       batch(arm)
    }
    batch(wheel)
    // Photons are already traced by the native sky pass. The speculative
    // engineering starts outside the shadow and collects two particle beams.
    const plume=group(root,[0,0,0],[sign===1?0:Math.PI,0,0])
    const amount=Math.floor(7900*g.quality.particles),pos=[]
    for(let i=0;i<amount;i++)pos.push(rnd(),rnd()*tau,rnd())
    const geo=new g.BufferGeometry()
    geo.setAttribute('position',new g.Attribute(pos,3))
    const uniforms={tm:{value:0},load:{value:0}}
    const mat=new g.ShaderMaterial({uniforms,transparent:true,depthWrite:false,blending:g.AdditiveBlending,
       vertexShader:`uniform float tm,load;varying float f;varying float q;
       void main(){
          q=fract(position.x+tm*(.62+.15*position.z));
          float a=position.y+5.2*q+tm*1.7;
          float width=(3.+23.*q+6.*sin(9.*q))*position.z;
          width+=load*smoothstep(.61,.93,q)*(50.-width);
          vec3 p=vec3(cos(a)*width,mix(13.,168.,q),sin(a)*width);
          p.y+=141.;
          gl_Position=projectionMatrix*modelViewMatrix*vec4(p,1.);
          gl_PointSize=1.2+2.1*(1.-position.z);
          f=(.38+.62*load)*smoothstep(.0,.18,q)*(1.-smoothstep(.82,1.,q));
       }`,
       fragmentShader:`varying float f,q;
       void main(){float d=length(gl_PointCoord-.5);
          gl_FragColor=vec4(mix(vec3(.88,.44,.28),vec3(.19,.87,1.),q),f*(1.-smoothstep(.04,.5,d))*.49);}`})
    const beam=new g.Points(geo,mat);beam.frustumCulled=false;plume.add(beam)
    const glow=g.glint(root,[0,y,0],0x89ddff,141)
    const pulses=[]
    for(let j=0;j<3;j++)pulses.push(hoop(plume,m.mint,[0,244,0],23,.557,[Math.PI/2,0,0]))
    sets.push({wheel,sign,uniforms,glow,pulses})
 }
 return {root,move(t,load){
    for(const {wheel,sign,uniforms,glow,pulses} of sets){
       wheel.rotation.y=sign*t*(.033+load*.074)
       uniforms.tm.value=t;uniforms.load.value=load
       glow.power.value=.37+.68*load+.091*Math.sin(t*13)
       for(let i=0;i<pulses.length;i++){
          const u=(i/3+t*.5)%1
          pulses[i].visible=load>.16;pulses[i].position.y=191+u*100
          pulses[i].scale.setScalar(.15+u*u*1.912)
       }
    }
 }}
}
export function build(g){
 const {V,FlightDynamics,Jump,systems,nadir,s,clamp,panel,look,cue,flash,view,orbit,ambience}=g
 const sim=new FlightDynamics(),gate=systems[0].gate,craft=g.kite()
 const fleet=convoy(g),rig=gateRig(g),harvest=extractors(g)
 const world=g.earth(352,[-153,-318,-402]),glow=new V(-.62,.76,.13)
 const dir=new V(),camera=g.camera,focus=new V(),eye=new V()
 const start=gate.centre.clone().add(new V(0,0,gate.r*3.69))
 const origin=new V(),entry=new V(),orientation=new g.Quat(),course=new V()
 let mode,age=0,open=0,sync=0,delta=false,formation=0,jump=null,phase='',active=false,charge=0,rotate=true,angle=0
 const skip=f=>['cvSkip',f],free=['cvCruise',()=>g.go('free-sirius')]
 const returnTrip=['cvJumpBack',()=>g.go('solar')]
 const command=[ 'cvTransitNow',()=>set('passage') ]
 function formationKey(){return [delta?'cvFormB':'cvFormA',()=>{delta=!delta;labels()},'KeyG']}
 function labels(){
    if(mode==='earth')panel('cvFleet','cvDrag',[['cvCast',()=>set('depart')],formationKey(),['cvFrame',look.home,'KeyR']])
    if(mode==='depart')panel('cvStarsSub','cvScale',[skip(()=>set('gate'))])
    if(mode==='gate')panel('cvRing','cvScale',[['cvAlign',()=>set('sync')],formationKey()])
    if(mode==='sync')panel('cvStep','cvScale',[skip(()=>set('aligned'))])
    if(mode==='aligned')panel('cvRing','cvStarsSub',[['cvOpen',()=>set('charge')],formationKey()])
    if(mode==='charge')panel('cvOpen','cvRing',[skip(()=>set('ready'))])
    if(mode==='ready')panel('cvStarsSub','cvDrag',[command,formationKey(),['cvFrame',look.home,'KeyR']])
    if(mode==='passage')panel(phase,'cvStarsSub',[skip(()=>set('arrival'))])
    if(mode==='arrival')panel('cvArrive','cvDrag',[
       ['cvSeekBH',()=>set('coast')],free,returnTrip,g.next])
    if(mode==='coast')panel('cvPlantBH','cvScale',[skip(()=>set('collect'))])
    if(mode==='collect')panel('cvPlantBH',active?'cvEnergized':'cvScale',[
       [active?'cvStandby':'cvConnect',()=>{active=!active;cue(active?'align':'click');labels()}],
       [rotate?'cvStop':'cvOrbitBH',()=>{rotate=!rotate;labels()},'KeyX'],
       ['cvDiveBH',()=>g.go('blackhole')],free,returnTrip,g.next])
 }
 function set(next){
    age=0;mode=next;look.home()
    if(mode==='earth'){sim.system=0;ambience(.58,0,.14)}
    if(mode==='depart'){cue('ignition');ambience(.94,0,.85)}
    if(mode==='gate'){
       flash(.9);sim.system=0;sim.pos.copy(start);sim.vel.setScalar(0)
       sync=0;open=0;ambience(.63,0,.24)
    }
    if(mode==='sync')cue('align')
    if(mode==='aligned'){sync=1;cue('click')}
    if(mode==='charge')cue('fold')
    if(mode==='ready'){open=1;cue('arrival')}
    if(mode==='passage'){jump=new Jump(sim);phase=jump.phase;cue('ignition')}
    if(mode==='arrival'){
       if(!jump?.done)flash(.92,'#b3d1ef')
       sim.system=1;sim.pos.copy(g.exitPoint(systems[1]));sim.vel.setScalar(0)
       sim.renderQ.identity();craft.root.quaternion.identity();jump=null
       cue('arrival');ambience(.49,0,.11)
    }
    if(mode==='coast'){entry.copy(sim.pos);cue('align')}
    if(mode==='collect'){cue('arrival');ambience(.64,0,.13)}
    labels()
 }
 function local(t,dt){
    const r=mode==='depart'?s(age,0,9.8):0
    if(mode==='depart'&&age>=9.8){set('gate');return false}
    world.update(t,glow);g.light(origin,glow)
    fleet.move(t,formation,.15+r,r)
    const off=.2*Math.cos(t*.128)*(1-r)
    const pitch=.154+look.pitch*.71
    orbit([0,3,-8],off+look.yaw,clamp(pitch,-1.34,1.35),
       (39-15*r)*clamp(1.38/camera.aspect,1,1.9)/look.zoom,57+r*15,-.066*(1-r))
    craft.power(1.26+r*2)
    return true
 }
 function overGate(t){
    if(mode==='sync'){
       sync=s(age,0,6.65)
       if(sync===1)set('aligned')
    }
    if(mode==='charge'){
       open=s(age,.01,7.41)
       if(open>=.5&&open<.54)flash(.71,'#b8f0ff')
       if(open===1)set('ready')
    }
    if(mode==='sync'||mode==='charge')g.meter('SOL   ⇄   SIRIUS     '+Math.round(100*(mode==='sync'?sync:open))+' %')
    fleet.move(t,formation,.4,0)
    rig.move(t,sync,open)
    rig.gate.position.subVectors(gate.centre,sim.pos).multiplyScalar(.035)
    const width=clamp(.91/camera.aspect,1,1.51)
    orbit([0,2.95,-5.24],clamp(look.yaw,-1.43,1.43),clamp(.145+look.pitch,-.89,1.11),29*width/Math.min(look.zoom,1.61),52)
    craft.power(.83+open*.33)
 }
 function crossing(t,dt){
    const before=jump.mode,prev=jump.light?.t??-100
    jump.step(sim,dt)
    if(before==='approach'&&jump.inTransit)cue('transit')
    if(jump.light&&prev<3.25&&jump.light.t>=3.25)cue('fold')
    if(jump.light&&prev<7.45&&jump.light.t>=7.45)cue('release')
    if(phase!==jump.phase){phase=jump.phase;labels()}
    if(jump.done){set('arrival');return}
    g.meter('SOL   ⇄   SIRIUS     '+Math.round(jump.progress*100)+' %')
    jump.camera(camera,craft.root,sim)
    const flow=jump.inTransit?1:jump.u
    craft.power(1+flow*2);ambience(.88,0,.51+.45*flow)
    fleet.move(t,formation,1,clamp(flow*2.06,0,1))
    fleet.squad.visible=!jump.inTransit&&flow<.56
    rig.gate.visible=!jump.inTransit
    rig.gate.position.subVectors(gate.centre,sim.pos).multiplyScalar(.035)
    rig.move(t,1,1)
 }
 function rendezvous(t){
    craft.power(.81)
    const u=s(age,0,6.5)
    fleet.move(t,formation,.57,0)
    fleet.squad.position.z=-(1-u)*136
    orbit([0,3.14,-4.5],look.yaw,clamp(.13+look.pitch,-1.34,1.34),
       (26+8*u)*clamp(1.35/camera.aspect,1,1.9)/Math.min(look.zoom,1.8),57)
 }
 function polar(t,dt){
    const coast=mode==='coast'
    const u=coast?s(age,0,12):1
    if(!coast&&rotate)angle+=.042*dt
    const yaw=angle-.18+look.yaw,el=clamp(.109+look.pitch*.56,-.56,.56)
    const range=clamp(21.7*clamp(.95/camera.aspect,1,1.58)/look.zoom,14.51,53)
    course.setFromSphericalCoords(nadir.r*range,Math.PI/2-el,yaw).add(nadir.centre)
    sim.pos.lerpVectors(entry,course,u)
    const to=dir.subVectors(nadir.centre,sim.pos)
    harvest.root.position.copy(to)
    charge=g.damp(charge,active?1:0,1.24,dt)
    harvest.move(t,charge)
    const target=to.normalize()
    orientation.setFromUnitVectors(focus.set(0,0,-1),target)
    if(coast)orientation.slerp(new g.Quat(),1-s(age,0,2.63))
    craft.root.quaternion.copy(orientation);craft.power(coast?1.4:.61)
    const a=clamp(.94/camera.aspect,1,1.73)
    const side=Math.min(1,camera.aspect/1.4)*u
    eye.set(7.2*side,6.64,25).multiplyScalar(a).applyQuaternion(orientation)
    focus.set(3.5*side,3.18,-3.3).applyQuaternion(orientation)
    view(eye,focus,55)
    g.light(origin,target)
    g.sun.color.set(0xffb57b);g.sun.intensity=4.76
    if(coast){
       ambience(.77,0,.83-.69*u)
       if(u===1)set('collect')
    }else g.meter('NADIR   /   '+Math.round(100*charge)+' %')
 }
 set(g.entry==='arrival'?'arrival':'earth')
 return {get mode(){return mode},get space(){
    return g.sky.visible?null:{sim,jump,shutter:open<.5&&sim.system===0}
 },tick(dt,t){
    age+=dt
    formation=g.damp(formation,delta?0:1,1.47,dt)
    fleet.squad.visible=true;fleet.squad.position.z=0
    harvest.root.visible=rig.gate.visible=false
    if(['earth','depart'].includes(mode)&&local(t,dt))return g.scene
    g.sky.visible=world.obj.visible=false;camera.far=g.spaceFar
    if(mode==='passage')crossing(t,dt)
    if(mode==='arrival')rendezvous(t)
    else if(mode==='coast'||mode==='collect'){
       harvest.root.visible=true;fleet.squad.visible=false
       polar(t,dt)
    }else if(mode!=='passage'){
       rig.gate.visible=true;overGate(t)
    }
    if(mode!=='coast'&&mode!=='collect'){
       g.light(origin,dir.subVectors(systems[sim.system].star.centre,sim.pos))
       g.sun.color.set(sim.system?0x8cbeff:0xffdfba)
    }
    return g.scene
 }}
}
