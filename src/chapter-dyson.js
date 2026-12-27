// Disjoint orbital shells leave the equatorial maintenance corridor open.
// No per-frame CPU loop over individual mirrors. Each ring rotates as a unit.
function swarm(g){
 const {group,scene,tau,mat:m,rod,box,batch}=g
 const rings=[],helper=new g.Object3D()
 const count=36
 const shape=g.own(g.mergeGeometries([
    new g.BoxGeometry(3.14,3.15,.17).translate(-1.979,0,0),
    new g.BoxGeometry(3.14,3.15,.17).translate(1.979,0,0),
    new g.BoxGeometry(.681,4.16,.72),new g.BoxGeometry(7.68,.14,.24)
 ]))
 const surface=m.alloy(0xeac49f,.54,.39,{map:m.cells,emissive:0x385675,emissiveIntensity:.47})
 const bright=m.alloy(0xe2c49f,.43,.34,{map:m.foil,emissive:0x64402b,emissiveIntensity:.45})
 for(let j=0;j<count;j++){
    const radius=j%3===0?136+2.01*j:263+2.8*j
    const n=Math.floor(tau*radius/(j%3===0?10.7:13.7))
    const tilt=j<3?.082+j*.158:Math.acos(((j*13)%count+.5)/count)
    const parent=group(scene,[0,0,0],[tilt,(j*.711)%tau,0,'YXZ'])
    const unit=new g.InstancedMesh(shape,j%5===1?bright:surface,n)
    unit.name='Heliostat orbit '+(j+1)
    for(let i=0;i<n;i++){
       const a=i*tau/n
       helper.position.set(radius*Math.sin(a),0,radius*Math.cos(a))
       helper.rotation.set(0,a,Math.sin(i)*.16)
       helper.scale.setScalar(.92+.091*(i%3))
       helper.updateMatrix();unit.setMatrixAt(i,helper.matrix)
    }
    // Keep the whole orbit inside the bounds while the reveal varies the instance count.
    unit.computeBoundingSphere()
    parent.add(unit);rings.push({unit,parent,radius,n})
 }
 // The solar-facing plates and rear radiator rails share a mesh instance.
 // Build one high-detail truss, then replicate it along the local flight path.
 const model=new g.Group()
 box(model,m.dark,[0,0,0],[1.48,10.42,1.79],null,.216)
 for(const side of [-1,1]){
    box(model,m.blue,[5.15*side,0,0],[8.587,8.01,.304])
    box(model,m.gold,[side*.908,0,.16],[.239,8.932,.734])
    for(const y of [-4,0,4]){
       box(model,m.steel,[5.17*side,y,0],[8.768,.144,.514])
       rod(model,m.white,[side*.72,0,.84],[side*9.331,y,.23],.094)
    }
    for(const x of [3.062,5.18,7.32,9.451])box(model,m.white,[side*x,0,0],[.08,8.04,.509])
    box(model,m.mint,[side*9.492,0,0],[.118,2.41,.573])
    box(model,m.warm,[0,side*4.96,0],[1.691,.133,1.911])
 }
 for(let j=0;j<8;j++)box(model,j===2?m.orange:m.titanium,[0,2.66-j*.75,.947],[1.164,.201,.34])
 for(const d of [-1,1]){
    g.beam(model,m.steel,[d*.86,-3.81,-.617],[d*9.33,3.94,-.391],.134)
    g.beam(model,m.copper,[d*1.24,-3.91,.427],[d*1.24,3.89,.427],.166,.211)
 }
 batch(model)
 const lane=group(scene),total=52
 for(const part of model.children){
    const field=new g.InstancedMesh(part.geometry,part.material,total*2)
    for(let i=0;i<total*2;i++){
       const a=tau*((i%total)+(i<total?.43:0))/total
       const r=i<total?198:244
       helper.position.set(Math.sin(a)*r,i<total?-3:3,Math.cos(a)*r)
       helper.scale.setScalar(1);helper.rotation.set(i<total?.25:-.19,a,.152*Math.sin(a*3))
       helper.updateMatrix();field.setMatrixAt(i,helper.matrix)
    }
    lane.add(field)
 }
 const gates=group(lane)
 for(let i=0;i<13;i++){
    const a=tau*i/13
    const portal=group(gates,[221*Math.sin(a),0,221*Math.cos(a)],[0,a-Math.PI/2,0])
    for(const x of [-1,1]){
       rod(portal,m.dark,[x*14,-6,0],[x*14,6,0],.17)
       for(let j=-2;j<=2;j++)box(portal,j%2?m.mint:m.warm,[x*14,j*2,0],[.583,1.28,.61])
    }
    batch(portal)
 }
 const stages=[1,11,count]
 function set(t,phase,progress){
    let units=0,active=0
    // Count complete rows. Each new arc fills in order at construction time.
    const depth=stages[phase]*progress
    for(let i=0;i<rings.length;i++){
       const {unit,parent,radius,n}=rings[i]
       const amount=g.clamp((depth-i+3*progress)/4,0,1)
       unit.count=Math.floor(n*amount)
       parent.visible=unit.count>0
       if(!parent.visible)continue
       active++;units+=unit.count
       unit.rotation.y=t*.055*(173/radius)**1.5+i
    }
    lane.visible=phase>0&&progress>.31
    if(lane.visible){units+=total*2;active+=2}
    return [active,units]
 }
 return {set,lane}
}
function mirror(g){
 const {group,scene,box,rod,hoop,wire,ball,mat:m,mark,batch}=g
 const hub=group(scene,[-19,1.5,220.1],[0,-.086,0]),frame=group(hub),wings=[]
 g.loft(frame,m.gold,[[-1.041,.739,1.594],[-.816,.887,1.939],[.753,1.019,1.881],[.941,.904,1.642]])
 for(const x of [-1,1]){
    rod(frame,m.steel,[x*.831,-2.06,.95],[x*.831,2.06,.95],.088)
    rod(frame,m.dark,[x*.816,0,0],[x*1.778,0,0],.39)
    rod(frame,m.orange,[x*1.14,0,0],[x*1.35,0,0],.46)
    const wing=group(hub,[x*1.624,0,0])
    for(let i=0;i<3;i++){
       const panel=group(wing,[x*(1.81+3.704*i),0,0])
       for(const z of [-1,1]){
          box(panel,z<0?m.gold:m.blue,[0,0,.143*z],[3.58,5.451,.224])
          for(let j=-2;j<=2;j++)box(panel,m.steel,[0,j*1.366,.292*z],[3.63,.068,.085])
          for(const xx of [-1,1])box(panel,m.white,[xx*1.793,0,.29*z],[.085,5.629,.104])
       }
       for(let j=-1;j<2;j++){
          rod(panel,m.dark,[-1.759,j*1.803,.332],[1.771,j*1.803,.332],.057)
          rod(panel,m.steel,[-1.769,j*1.803,.328],[0,0,.612],.049)
          rod(panel,m.steel,[1.769,j*1.803,.328],[0,0,.612],.049)
       }
       rod(panel,m.orange,[-1.843,-.479,0],[-1.843,.479,0],.178)
       rod(panel,m.steel,[-1.834,-2.71,0],[-1.834,2.71,0],.106)
       box(panel,m.mint,[0,2.778,.121],[1.185,.056,.155])
       for(const d of [-1,1]){
          for(let k=0;k<4;k++)box(panel,k===1?m.orange:m.dark,[d*1.781,-2.348+1.504*k,.261],[.197,.352,.23])
          g.beam(panel,m.copper,[d*1.722,-2.701,-.419],[d*1.722,2.73,-.419],.056,.134)
          for(const y of [-2.67,2.67])g.beam(panel,m.steel,[d*1.713,y,-.381],[0,0,-.62],.05,.115)
       }
       wire(panel,m.dark,[[-1.83,.144,.19],[-1.26,.506,.612],[-.23,.18,.673],[0,.01,.611]],.031)
       batch(panel);wings.push([panel,x,i])
    }
    wire(frame,m.black,[[x*.39,.617,.952],[x*.737,.839,1.21],[x*1.379,.43,1.14],[x*1.628,0,.336]],.064)
 }
 const fins=[]
 box(frame,m.black,[0,.151,.952],[1.52,2.921,.438],null,.077)
 for(let j=0;j<11;j++){
    const fin=box(hub,m.steel,[0,-.964+.232*j,1.371],[1.312,.078,.579],[.53,0,0])
    fins.push(fin)
 }
 mark(frame,'D – 07',[0,-1.56,1.027],1.42,.366)
 hoop(frame,m.orange,[0,2.01,0],.813,.104,[Math.PI/2,0,0])
 rod(frame,m.steel,[0,1.911,0],[0,3.275,0],.153)
 // Split heat pipes return along the radiator. Overhung fan fins sit
 // inside a rectangular guard rather than floating off the bus.
 for(const sign of [-1,1]){
    g.beam(frame,m.armor,[sign*.786,-1.342,1.291],[sign*.786,1.539,1.291],.134,.444)
    for(let k=0;k<3;k++){
       const x=sign*(.926+.091*k)
       wire(frame,k===1?m.copper:m.dark,[[sign*.681,1.69,1.215],[x,1.53,1.34],[x,.887,1.17],[x,-.723,1.03],[x,-1.771,.772],[sign*.623,-1.95,.21]],.042)
    }
    for(let i=0;i<9;i++)box(frame,i===2?m.orange:m.gunmetal,[sign*.801,-1.128+i*.307,1.524],[.096,.183,.097])
    g.beam(frame,m.titanium,[sign*.649,-1.73,-.84],[sign*.38,-2.399,-.548],.125)
    rod(frame,m.dark,[sign*.421,-2.194,-.613],[sign*.421,-2.52,-.613],.219,.273,16)
 }
 g.dish(frame,[0,3.297,.013],.924,[-.83,.36,0,'YXZ'])
 g.pack(frame)
 const skiff=group(hub)
 rod(skiff,m.white,[0,-.31,0],[0,.319,0],.472,.357,8)
 rod(skiff,m.dark,[0,.165,0],[0,.232,0],.463,.456)
 for(const x of [-1,1]){
    box(skiff,m.gold,[x*.517,0,0],[.221,.359,.594],null,.034)
    rod(skiff,m.orange,[x*.473,0,.14],[x*.577,.135,.68],.047)
    rod(skiff,m.steel,[x*.577,.135,.68],[x*.293,-.09,1.138],.037)
    ball(skiff,m.mint,[x*.291,-.09,1.141],.071)
 }
 for(let i=0;i<3;i++){
    const a=i*g.tau/3
    const x=.396*Math.cos(a),z=.396*Math.sin(a)
    rod(skiff,m.steel,[x,-.214,z],[x,-.461,z],.096,.147,12)
    rod(skiff,m.mint,[x,-.462,z],[x,-.494,z],.105,.086,12)
 }
 for(const d of [-1,1]){
    for(const z of [.14,.68])rod(skiff,m.gunmetal,[d*.397,.12,z],[d*.658,.12,z],.087,.088,12)
    wire(skiff,m.black,[[d*.553,.108,.134],[d*.652,.222,.376],[d*.577,.212,.682],[d*.333,-.021,1.065]],.021)
    rod(skiff,m.black,[d*.138,.062,.319],[d*.138,.062,.479],.083,.098,16)
    rod(skiff,m.optic,[d*.138,.062,.475],[d*.138,.062,.501],.083,.071,16)
    g.beam(skiff,m.steel,[d*.338,-.14,1.07],[d*.251,-.21,1.236],.049)
 }
 hoop(skiff,m.steel,[0,.319,0],.321,.037,[Math.PI/2,0,0])
 g.pack(skiff)
 const lamp=g.glint(hub,[.36,-.28,1.738],0x8aeaff,1.25)
 const task=g.place(hub,new g.PointLight(0x81edff,0,3.53),[.046,0,2.247])
 return {hub,move(t,u,repair,fix){
    for(const [panel,x,i] of wings){
       const v=g.s(u,.118*i,.736+.124*i)
       panel.rotation.x=x*(1-v)*1.516
       panel.position.x=x*(g.lerp(.518+i*.795,1.81+i*3.704,v))
       panel.rotation.y=x*(1-v)*1.562
    }
    for(const [i,fin] of fins.entries())fin.rotation.x=.511+.517*g.s(repair,.047*i,.489+.041*i)+.027*Math.sin(t+i)
    skiff.position.set(5.18*(1-g.s(repair,0,.3))+.112,1.82*Math.cos(3.2*repair)-.193,
       3.213+1.26*Math.sin(6.47*repair)+g.s(repair,.81,1)*7.1)
    skiff.rotation.set(.09*Math.sin(t),Math.PI+Math.sin(t)*.12,.17*Math.sin(t*.6))
    skiff.visible=fix&&repair<1
    lamp.power.value=fix&&repair>.27&&repair<.862?.88+.59*Math.sin(t*42):0
    task.intensity=lamp.power.value*5.1
 }}
}

function solarScope(g){
 const land=g.terrain()
 const x=.74,z=-20.7,y=land.ground(x,z)
 const {mat:m,box,rod,group,mark,batch,hoop}=g
 const pier=group(land.layer,[x,y,z]),barrel=group(pier,[0,1.28,0],[.58,-.41,0])
 for(let i=0;i<3;i++){
    const a=i*g.tau/3
    rod(pier,m.steel,[.72*Math.sin(a),-.12,.72*Math.cos(a)],[0,1.16,0],.039,.063)
 }
 rod(pier,m.orange,[0,1.02,0],[0,1.24,0],.176)
 rod(barrel,m.white,[0,0,-.69],[0,0,.297],.171,.145,24)
 rod(barrel,m.black,[0,0,.284],[0,0,.47],.148,.071)
 rod(barrel,m.optic,[0,0,.46],[0,0,.493],.061,.056)
 for(const z of [-.683,-.56,.23,.38])hoop(barrel,z<0?m.orange:m.dark,[0,0,z],z<0?.181:.14,.017)
 box(pier,m.dark,[-.431,.957,.034],[.611,.356,.061],null,.024)
 g.consolePanel(pier,[-.436,.967,.106],.534,.247,[-.32,.17,0,'YXZ'],'SOLAR / II')
 for(const d of [-1,1]){
    rod(pier,m.dark,[d*.226,1.026,0],[d*.231,1.271,0],.071,.05)
    rod(pier,m.steel,[d*.142,1.281,0],[d*.288,1.281,0],.073,.063)
    g.wire(pier,m.black,[[d*.117,1.121,0],[d*.309,1.101,-.117],[d*.231,.821,-.23],[d*.093,.491,-.135]],.014)
    rod(barrel,m.steel,[d*.164,.012,-.569],[d*.162,.012,.418],.016)
 }
 for(let j=0;j<9;j++)hoop(barrel,m.gunmetal,[0,0,-.154+j*.043],.174,.011)
 g.turned(barrel,m.titanium,[[.127,.334],[.112,.468],[.113,.51],[.132,.539],[.099,.544],[.075,.45]])
 hoop(barrel,m.black,[0,0,.52],.114,.021)
 rod(barrel,m.steel,[0,.171,-.513],[0,.17,-.113],.047,.043)
 g.pack(barrel);g.pack(pier)
 return (t,dt,age)=>{
    g.orbit([x,y+1.26,z],-.412+.571*(1-g.s(age,0,4)),.186,3.65-2.31*g.s(age,0,4),47)
    return land.draw(t,dt,[x,y,z])
 }
}
export function build(g){
 const {V,clamp,s,damp,lerp,view,orbit,look,panel,cue,ambience,flash}=g
 const time={value:0}
 const sun=g.luminary({name:'Sun',r:85,centre:new V(),cool:false},g.noise,g.field,time)
 g.scene.add(sun);g.scene.environmentIntensity=.61
 const collector=mirror(g),array=swarm(g),craft=g.kite()
 const names=['cvDyson0','cvDyson1','cvDyson2']
 const center=collector.hub.position,origin=new V(),aim=new V(),eye=new V(),sunward=new V(),offset=new V()
 let mode,phase=0,age=0,repair=0,spread=0,angle=-.45,speed=22,drift=0,alt=0,hold=false,first=false,scope
 const wide=['cvDeck',()=>enter('wide')],fly=['cvLane',()=>enter('flight')]
 const service=['cvReflect',()=>enter('detail')]
 const port=['cvSunScope',()=>enter('beach')]
 const jump=fn=>['cvSkip',fn]
 function years(){return names.map((k,i)=>phase!==i&&[k,()=>{phase=i;labels()},'Digit'+(i+1)])}
 function labels(){
    if(mode==='detail')panel('cvReflect','cvDrag',[
       spread<1?['cvMirror',()=>enter('open')]:['cvPull',()=>enter('reveal')],
       ['cvInspect',()=>enter('repair')],fly,port])
    if(mode==='open')panel('cvMirror','cvDrag',[jump(()=>enter('unfurled'))])
    if(mode==='unfurled')panel('cvReflect','cvDrag',[
       ['cvPull',()=>enter('reveal')],['cvInspect',()=>enter('repair')],fly,port])
    if(mode==='repair')panel('cvInspect','cvDrag',[jump(()=>enter('fixed'))])
    if(mode==='fixed')panel('cvFixed','cvDrag',[['cvPull',()=>enter('reveal')],fly,service])
    if(mode==='reveal')panel('cvPull','cvScale',[jump(()=>enter('wide')),fly])
    if(mode==='wide')panel(names[phase],'cvBuilders',[fly,...years(),service,port,g.next])
    if(mode==='beach')panel('cvSunScope','cvScale',[['cvTransit',()=>enter('transit')],wide])
    if(mode==='transit')panel(names[phase],'cvBuilders',[...years(),['cvFrame',look.home,'KeyR'],wide,g.next])
    if(mode==='flight')panel('cvLane','cvLaneHint',[
       [first?'cvChase':'cvCabin',()=>{first=!first;look.home();labels()},'KeyC'],
       [hold?'cvMove':'cvStop',()=>{hold=!hold;labels()},'KeyX'],
       service,wide,g.next],{stick:true})
 }
 function enter(next){
    mode=next;age=0;look.home()
    if(!['open','unfurled','fixed','reveal'].includes(mode))flash(.48)
    if(mode==='beach')scope??=solarScope(g)
    if(mode==='open'){spread=0;cue('hatch')}
    if(mode==='repair'){spread=1;repair=0;cue('align')}
    if(mode==='fixed'){repair=1;cue('arrival')}
    if(mode==='unfurled'){spread=1;cue('align')}
    if(mode==='wide'||mode==='reveal'||mode==='flight'||mode==='transit'){phase=2;spread=1}
    if(mode==='reveal')cue('release')
    if(mode==='flight'){hold=false;drift=alt=0;speed=22;cue('ignition')}
    labels()
 }
 function lane(dt,t){
    if(look.y&&hold){hold=false;labels()}
    const boost=look.key('ShiftLeft')
    speed=clamp(speed+look.y*dt*25,2,boost?87:56)
    const thrust=hold?0:speed*(boost?1.42:1)
    angle+=dt*thrust/221
    // The existing ship has a broad wingspan. Keep both tips clear of the guide posts.
    drift=clamp(drift-look.x*dt*13,-5.45,5.45)
    alt=clamp(alt+(look.key('KeyE')-look.key('KeyQ'))*dt*7,-8,8)
    const r=221+drift,a=angle,sa=Math.sin(a),ca=Math.cos(a)
    const vessel=craft.root
    vessel.position.set(r*sa,alt+.76*Math.sin(6*a),r*ca)
    vessel.rotation.set(.019*Math.cos(6*a),a-Math.PI/2,.19*look.x-.069,'YXZ')
    craft.cabin(first);craft.power(.64+thrust*.017)
    g.light(vessel.position,sunward.copy(vessel.position).negate())
    if(first){
       eye.set(0,1.23,-1.413).applyQuaternion(vessel.quaternion).add(vessel.position)
       aim.set(0,0,-1).applyQuaternion(vessel.quaternion).add(eye)
       view(eye,aim,78)
       g.camera.quaternion.copy(vessel.quaternion)
       g.camera.rotateY(-clamp(look.yaw,-1.28,1.28));g.camera.rotateX(clamp(look.pitch,-.6,.96)-.064)
    }else{
       offset.setFromSphericalCoords(21.4*clamp(.9/g.camera.aspect,1,1.83)/clamp(look.zoom,.7,1.46),
          Math.PI/2-clamp(.235+look.pitch,-.62,1.29),a-Math.PI/2+look.yaw)
       eye.copy(vessel.position).add(offset)
       aim.copy(vessel.position);aim.y+=1.65
       view(eye,aim,57+thrust*.079)
    }
    ambience(.77,0,.15+thrust/112)
    g.meter(Math.round(thrust)+' m/s    •    '+Math.round(((angle*180/Math.PI)%360+360)%360)+'°')
 }
 enter(g.entry==='scope'?'beach':'detail')
 return {get mode(){return mode},tick(dt,t){
    age+=dt;time.value=t
    if(mode==='beach'){
       ambience(.89,.74,0,true)
       if(age<4.4)return scope(t,dt,age)
       enter('transit')
    }
    if(mode==='open'){
       spread=clamp(age/8.6,0,1)
       if(spread===1)enter('unfurled')
    }
    if(mode==='repair'){
       repair=clamp(age/11.4,0,1)
       if(repair===1)enter('fixed')
    }
    if(mode==='reveal'&&age>=16)enter('wide')
    const pull=mode==='reveal'?s(age,0,16):mode==='wide'?1:0
    const full=pull>0||mode==='wide'||mode==='flight'||mode==='transit'
    const [orbits,units]=array.set(t,full?phase:0,mode==='reveal'?s(pull,0,.88):1)
    craft.root.visible=mode==='flight'
    collector.hub.visible=!['flight','transit','wide'].includes(mode)
    collector.move(t,spread,repair,mode==='repair')
    if(mode==='flight'){lane(dt,t);return g.scene}
    if(full)g.meter(g.tr('cvCount',orbits,units))
    else if(mode==='open'||mode==='repair')g.meter('D–07   /   '+Math.round(100*(mode==='open'?spread:repair))+' %')
    ambience(.47,0,.06,true)
    g.light(center,sunward.copy(center).negate())
    if(mode==='transit'){
       // The telescope compresses the Sun's angular scale and keeps the
       // observer outside every collector orbit, even at maximum zoom.
       orbit(origin,-.04+look.yaw*.15,.055+clamp(look.pitch,-.8,.8)*.24,890,15*clamp(.94/g.camera.aspect,1,2)/look.zoom)
    }else if(full){
       const zoom=clamp(look.zoom,.68,1.54)
       const r=(790+123*Math.sin(pull*3.14))*clamp(.97/g.camera.aspect,1,2.36)/zoom
       aim.copy(center).lerp(origin,pull)
       orbit(aim,look.yaw+.41-.89*pull+(mode==='wide'?age*.018:0),
          clamp(.18+look.pitch+.152*pull,-1.454,1.454),lerp(33,r,pull),53)
    }else{
       const close=mode==='repair'||mode==='fixed'
       const factor=clamp(1.16/g.camera.aspect,1,2.49)
       const dist=close?10.4:lerp(15.1,33.1,s(spread,.03,.79))
       orbit(center,.41+look.yaw+.085*Math.sin(.39*t),clamp(.18+look.pitch,-1.45,1.45),
          Math.max(5.1,dist*factor/look.zoom),52)
    }
    return g.scene
 }}
}
