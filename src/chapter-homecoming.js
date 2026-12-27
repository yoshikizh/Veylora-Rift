// Dawn's outboard service arm. Its centre stays off the navigable axis.
function berth(g){
 const {scene,group,box,rod,mark,hoop,wire,batch,mat:m}=g
 const {port,spokes}=g.dock(m)
 port.scale.setScalar(.16);port.position.set(-36.48,-6.25,-.65);scene.add(port)
 const base=group(scene),clamps=[]
 rod(base,m.dark,[0,-5.1,0],[0,-1.16,0],1.43,.91,24)
 for(let i=0;i<14;i++){
    const y=-4.81+i*.23
    hoop(base,i%6?m.steel:m.orange,[0,y,0],1.48-i*.032,i%6?.046:.114,[Math.PI/2,0,0])
 }
 for(const side of [-1,1]){
    const x=side*1.47
    box(base,m.white,[x,-2.6,0],[.43,3.5,2.34],null,.085)
    for(let i=0;i<6;i++){
       box(base,i===4?m.orange:m.dark,[x,-3.6+i*.42,1.173],[.32,.34,.036])
       box(base,m.ice,[x,-3.49+i*.42,1.196],[.207,.021,.017])
    }
    for(const d of [-1,1]){
       const z=d*.98
       rod(base,m.steel,[x,-1,z],[x*.77,-5,z*.69],.091)
       rod(base,m.orange,[x,-4.9,z],[x,-1.24,z],.08)
       wire(base,m.black,[[x,-.96,z],[x*1.34,-1.72,z],[x*1.4,-2.83,z],[x,-4.72,z]],.059)
    }
    const pivot=group(base,[side*1.05,-.99,0])
    for(const z of [-.58,.58]){
       box(pivot,m.steel,[0,.21,z],[.21,.59,.22],null,.03)
       box(pivot,m.orange,[-side*.105,.457,z],[.38,.176,.34],null,.035)
       box(pivot,m.black,[-side*.267,.44,z],[.085,.144,.19])
       rod(pivot,m.dark,[0,.015,z-.17],[0,.015,z+.17],.15)
    }
    clamps.push([batch(pivot),side])
 }
 box(base,m.dark,[0,-1.09,0],[3.85,.41,2.62],null,.08)
 box(base,m.white,[0,-1.358,1.284],[2.14,.64,.147],null,.03)
 mark(base,'DAWN  08',[0,-1.34,1.359],1.99,.48)
 for(let i=-6;i<=6;i++)box(base,i%3?m.mint:m.orange,[i*.275,-1.02,1.32],[.21,.069,.023])
 for(const d of [-1,1]){
    box(base,m.titanium,[d*1.182,-2.98,1.234],[.246,2.79,.32],null,.034)
    for(let i=0;i<3;i++){
       const x=d*(.58+i*.12)
       wire(base,i===0?m.orange:m.black,[[x,-1.236,1.109],[x,-1.866,1.397],[d*1.062,-2.36,1.369],[d*1.194,-3.913,1.151]],.033)
    }
    for(let j=0;j<9;j++)g.beam(base,m.steel,[d*.48,-2.01-j*.302,1.05],[d*1.413,-2.377-j*.302,1.041],.084,.078)
 }
 g.consolePanel(base,[0,-2.433,1.131],.881,.424,[-.126,0,0],'UMB  /  JJ–01')
 batch(base)
 return (t,f)=>{
    spokes.rotation.z=.009*t
    for(const [pivot,side] of clamps)pivot.rotation.z=-side*1.62*f
 }
}
function satellite(g){
 const {group,mesh,scene,rod,hoop,box,ball,mark,mat:m,wire,batch,s,glint}=g
 const pod=group(scene),wings=[]
 pod.name='Jiajing 01 • Earth observation'
 const core=group(pod)
 g.loft(core,m.gold,[[-.92,.608,.577],[-.753,.755,.715],[.686,.749,.714],[.836,.661,.637]])
 for(const side of [-1,1]){
    box(core,m.white,[0,side*.687,0],[1.48,.118,1.81],null,.035)
    for(const x of [-.64,.64]){
       box(core,m.steel,[x,side*.656,0],[.062,.112,1.96])
       rod(core,m.dark,[x,side*.756,-.72],[x,side*.756,.72],.021)
    }
    for(const z of [-.83,.83]){
       box(core,m.white,[.707*side,0,z],[.113,1.4,.122])
       rod(core,m.steel,[.557*side,-.74,z],[.557*side,.75,z],.04)
       box(core,m.orange,[.69*side,0,z],[.19,.28,.161],null,.023)
    }
    wire(core,m.black,[[side*.47,.04,.86],[side*.667,.311,.95],[side*.53,.49,.91],[side*.39,.72,.382]],.016)
    // Radiator louvers and copper thermal straps.
    for(let j=0;j<13;j++)box(core,m.steel,[side*.334,.763,-.589+j*.087],[.45,.036,.061],[.24,0,0])
    rod(core,m.steel,[side*.51,.78,-.74],[side*.69,1.26,-.89],.012,.007)
    ball(core,m.warm,[side*.69,1.26,-.89],.031)
    rod(core,m.dark,[side*.669,0,0],[side*.943,0,0],.224,.149,24)
    rod(core,m.orange,[side*.791,0,0],[side*.857,0,0],.202,.202,28)
    const trunnion=group(pod,[side*.934,0,0])
    rod(trunnion,m.steel,[0,-.694,0],[0,.694,0],.052)
    let parent=trunnion
    for(let i=0;i<3;i++){
       const dir=(i%2?-1:1)*side
       const hinge=group(parent,[i?side*1.41:0,0,0])
       // Pivot on the board edge so the stowed panels fold like a fan.
       const panel=group(hinge,[side*.705,0,-dir*.032])
       box(panel,m.dark,[0,0,0],[1.353,1.27,.051],null,.012)
       for(const sign of [-1,1]){
          mesh(panel,new g.PlaneGeometry(1.295,1.212),m.blue,[0,0,sign*.027],[0,sign<0?Math.PI:0,0])
          box(panel,m.steel,[0,sign*.629,0],[1.378,.021,.072])
          box(panel,m.steel,[sign*.672,0,0],[.035,1.28,.082])
          for(const x of [-.216,.216])box(panel,m.steel,[x,0,sign*.029],[.01,1.227,.014])
          for(const y of [-.29,.29])box(panel,m.dark,[0,y,sign*.03],[1.325,.012,.011])
          const y=sign*.448
          rod(panel,m.gold,[-side*.705,y-.1,0],[-side*.705,y+.1,0],.051)
          rod(panel,m.steel,[-side*.711,y-.133,0],[-side*.711,y+.133,0],.022)
          wire(panel,m.orange,[[-side*.67,y,0],[-side*.723,y+.133,.063],[-side*.737,y+.17,0],[-side*.634,y+.154,-.04]],.009)
       }
       batch(panel)
       wings.push({hinge,i,dir,trunnion})
       parent=hinge
    }
 }
 // Baffled optical payload. A dark annular recess protects the front glass.
 box(core,m.armor,[0,0,.891],[1.297,1.295,.123],null,.069)
 rod(core,m.black,[0,0,.946],[0,0,1.32],.478,.376,48)
 for(let i=0;i<7;i++)hoop(core,i===2?m.orange:i%2?m.dark:m.steel,[0,0,.97+i*.057],.48-.0168*i,.021)
 ball(core,m.optic,[0,0,1.316],.338,[1,1,.22])
 hoop(core,m.dark,[0,0,1.34],.355,.048)
 mark(core,'JJ • 01',[0,-.555,.955],.596,.123)
 for(const i of [-1,1])for(const j of [-1,1]){
    const p=[i*.549,j*.545,.961]
    ball(core,m.dark,p,.043);ball(core,j<0?m.warm:m.mint,[p[0],p[1],.996],.026)
 }
 // Kinematic payload bench and recessed optical train. Keep the slip
 // rings on the bus so the wing yokes can swivel without pulling wires.
 g.turned(core,m.gunmetal,[[.492,.954],[.504,1.056],[.413,1.342],[.439,1.415],[.359,1.417],[.291,1.267]],undefined,48)
 for(let i=0;i<16;i++){
    const a=i*g.tau/16,x=Math.sin(a),y=Math.cos(a)
    g.beam(core,i%4?m.steel:m.copper,[x*.493,y*.493,1.067],[x*.402,y*.402,1.358],.023,.034)
    rod(core,m.steel,[x*.392,y*.392,1.41],[x*.392,y*.392,1.431],.009,.008,6)
 }
 for(const side of [-1,1]){
    const k=side*.561
    box(core,m.dark,[k,.169,.982],[.169,.512,.085],null,.024)
    for(let n=0;n<8;n++)box(core,n===2?m.copper:m.steel,[k,.02+.047*n,1.027],[.145,.019,.04],[.15,0,0])
    for(const y of [-.457,.457]){
       const mount=group(core,[k,y,-.846],[0,Math.PI,0])
       g.turned(mount,m.steel,[[.142,0],[.107,.107],[.113,.17],[.166,.27],[.145,.277],[.091,.177]],undefined,20)
       rod(mount,m.black,[0,0,.154],[0,0,.178],.108,.11)
       hoop(mount,m.copper,[0,0,.11],.106,.019)
    }
    for(const x of [.671,.609])wire(core,x<.65?m.black:m.copper,[[x*side,-.526,1.02],[x*side,-.329,1.079],[side*.36,-.346,1.021],[side*.23,-.293,1.12]],.012)
    for(let n=0;n<3;n++)hoop(core,n===1?m.steel:m.black,[side*(.782+n*.063),0,0],.185,.021,[0,Math.PI/2,0])
    box(core,m.gunmetal,[side*.556,.855,-.516],[.186,.182,.405],null,.024)
    rod(core,m.black,[side*.556,.861,-.301],[side*.556,.861,-.115],.101,.127,16)
    rod(core,m.optic,[side*.556,.861,-.115],[side*.556,.861,-.108],.092,.091,24)
 }
 rod(core,m.dark,[0,.749,-.67],[0,1.021,-.821],.074,.055)
 g.dish(core,[0,1.111,-.872],.312,[-.68,-.568,0,'YXZ'])
 const glimmer=glint(pod,[.14,.139,1.407],0x96caff,.58)
 g.pack(core)
 return {pod,move(t,u){
    for(const {hinge,i,dir,trunnion} of wings){
       const v=s(u,.021+i*.138,.537+i*.126),j=Math.max(0,u-.538-i*.126)
       const settle=.034*Math.sin(86*j)*Math.exp(-18*j)
       hinge.rotation.y=dir*((i?3.043:1.456)*(1-v)+settle)
       trunnion.rotation.x=-.438*s(u,.666,1)
    }
    glimmer.power.value=.14+.55*Math.pow(Math.max(0,Math.cos(.57*t)),16)
 }}
}

export function build(g){
 const {V,clamp,s,lerp,scene,camera,look,panel,orbit,view,cue,flash,ambience}=g
 const presets=['cvEdge','cvCoast','cvLagoon']
 let mode='',age=0,index=0,cockpit=false,manual=false,delta=0,slip=0
 let bay,craft,sat,world,land,spot,spark,stowed=0,deploy=0,frame
 const here=new V(),focus=new V(),eye=new V(),ahead=new V(),aim=new V()
 const dir=new V(-.64,.61,.54).normalize()
 const meter=clock=>g.meter('JJ–01   /   '+Math.round(clock*100)+' %')
 const jump=(m,a=0)=>{mode=m;age=a}
 const handoff=()=>{look.home();flash();cue('align')}
 const skip=fn=>['cvSkip',fn]
 const home=['cvLand',()=>g.go('earth')]
 const quick=['cvScreen',()=>receiver()]
 function shore(){
    if(land)return
    land=g.terrain()
    const [x,z]=g.solWorlds[2].beacon
    spot=new V(x-.353,land.ground(x,z)+1.11,z+.052)
    const star=g.group(land.layer)
    spark={star,light:g.glint(star,[0,0,0],0xffecd1,18)}
    // The point source has an unfiltered core even at low pixel density.
    g.ball(star,g.mat.ice,[0,0,0],.53)
    star.visible=false
 }
 function intro(){
    shore();jump('intro');ambience(.94,.9,0,true)
    panel('cvIntro','cvHomeSub',[skip(approach),g.readFrame()&&quick])
 }
 function prepare(){
    if(world)return
    world=g.earth(1530,[120,-1220,-1695])
    bay=berth(g);sat=satellite(g);craft=g.kite()
    craft.power(.51)
 }
 function approach(){
    prepare();handoff();jump('approach');ambience(.74,.02,.34)
    panel('cvBerth','cvHomeSub',[skip(ready),['cvCabin',()=>{cockpit=true;ready()},'KeyC']])
 }
 function ready(){jump('ready');layout()}
 function layout(){
    const cab=[cockpit?'cvChase':'cvCabin',()=>{cockpit=!cockpit;layout()},'KeyC']
    const pilot=[manual?'cvFollow':'cvPilot',()=>{manual=!manual;look.home();layout()},'KeyG']
    const reset=['cvFrame',()=>{look.home();delta=slip=0},'KeyR']
    const [title,cmd]={
       ready:['cvBerth',['cvLatch',release]],
       release:['cvLatch',skip(clear)],
       clear:['cvFree',['cvExtend',unfold]],
       unfold:['cvPoint',skip(steady)],
       steady:['cvTracked',['cvSpace',()=>lens(0)]]
    }[mode]
    panel(title,manual?'cvDrift':'cvDrag',[cmd,cab,pilot,reset],{stick:manual})
 }
 function release(){jump('release');layout();cue('release')}
 function clear(){jump('clear');stowed=1;cue('align');layout()}
 function unfold(){jump('unfold');layout();cue('hatch')}
 function steady(){jump('steady');deploy=1;cue('arrival');layout()}
 function lens(i,reset=true,failed=false){
    if(reset)handoff()
    index=i;jump('lens');ambience(.43,0,0,true)
    if(i)shore()
    panel(presets[i],failed?'cvPhotoFailed':'cvDrag',[
       ['cvShot',()=>g.pushPhoto(review),'KeyB'],
       ...presets.map((label,n)=>n!==i&&[label,()=>lens(n),'Digit'+(n+1)]),
       ['cvFrame',look.home,'KeyR'],['cvBack',()=>{look.home();jump('steady');layout()}]
    ],{lens:true})
 }
 function review(data){
    if(!data)return lens(index,false,true)
    frame=data;jump('review');cue('hatch')
    panel('cvReview',presets[index],[['cvSend',send],['cvRedo',()=>lens(index,false)],save(frame)],{photos:[[frame,presets[index]]]})
 }
 function save(data){return ['cvSave',()=>g.saveImage(data,'JJ-01')]}
 function send(){
    const record=g.transmit('homecoming',frame,{index,yaw:look.yaw,pitch:look.pitch,zoom:look.zoom})
    jump('sent');cue('arrival')
    panel('cvReceived',record.temporary?'cvTemporary':'cvScreenHint',
       [home,quick,save(frame),['cvSpace',()=>lens(index)],g.exit],{photos:[[frame,presets[index]]]})
 }
 function receiver(){
    shore();handoff();jump('receiver');ambience(.97,.92,0,true)
    const record=g.readFrame(),moon=g.readFrame('moonbase')
    panel('cvScreen',record||moon?'cvReceived':'cvIntro',[
       (record||moon)&&[record&&moon?'cvPair':'cvReceive',album],
       record?['cvPass',flyover]:['cvHome',()=>g.start('homecoming','dock')],
       ['cvEras',()=>g.start('eras','present'),'KeyT'],g.next,['cvPlanet',()=>g.start('earthfuture')],['cvSunScope',()=>g.start('dyson','scope')],g.exit])
 }
 function album(){
    const record=g.readFrame(),moon=g.readFrame('moonbase')
    const photos=[record&&[record.image,'cvOrbit'],moon&&[moon.image,'cvLunar']].filter(Boolean)
    const pair=photos.length===2
    jump('album')
    panel(pair?'cvPair':photos[0][1],record?.temporary||moon?.temporary?'cvTemporary':pair?'cvDownloadBoth':'cvLocal',[
       record&&['cvPass',flyover],record&&[pair?'cvOrbit':'cvSave',()=>g.saveImage(record.image,'JJ-01')],
       moon&&[pair?'cvLunar':'cvSave',()=>g.saveImage(moon.image,'Hadley')],
       ['cvBack',receiver],g.exit],{photos})
 }
 function flyover(){
    handoff();jump('pass')
    panel('cvTwilight','cvTwilightHint',[['cvBack',receiver],skip(shadow)])
 }
 function shadow(){
    jump('shadow')
    panel('cvShadow','',[['cvWatch',flyover],quick,g.next,g.exit])
 }
 function beach(dt,t){
    const pass=mode==='pass'||mode==='shadow'
    spark.star.visible=pass
    land.celestial.value.x=pass?1:0
    if(pass){
       const v=mode==='shadow'?1:clamp(age/23,0,1)
       const a=lerp(-.835,.92,v),e=.098+.379*Math.sin(v*Math.PI)
       const factor=s(v,0,.064)*(1-s(v,.8,.948)),brilliance=1.35+3.7*Math.exp(-(((v-.49)/.063)**2))
       spark.light.power.value=brilliance*factor
       spark.star.scale.setScalar(factor)
       spark.star.position.set(Math.sin(a),Math.tan(e),-Math.cos(a)).setLength(260).add(spot)
       const yaw=a*.85+look.yaw,pitch=.079+.31*Math.sin(v*Math.PI)+look.pitch
       eye.copy(spot).add(new V(0,.76,2.3))
       aim.set(Math.sin(yaw),Math.tan(clamp(pitch,-.52,1.46)),-Math.cos(yaw)).add(eye)
       view(eye,aim,51/look.zoom)
       if(age>=23&&mode==='pass')shadow()
    }else{
       const v=mode==='intro'?s(age,0,5.7):1
       orbit(spot,-.085+look.yaw+.51*(1-v),clamp(.084+look.pitch+.13*(1-v),-.41,1.25),
          lerp(3.56,.78,v)*Math.max(1,1/camera.aspect*.72),44/look.zoom)
       if(mode==='intro'&&age>=5.7)approach()
    }
    return land.draw(t,dt,spot)
 }
 function exposure(dt,t){
    if(index===0){
       // Put the craft and station behind the sensor. The blue arc is real
       // globe geometry with the same cloud, day and city layers as in flight.
       const p=clamp(look.pitch*.63,-1.27,.67),a=look.yaw*.75
       eye.set(115,42,-165)
       aim.set(Math.sin(a),Math.tan(p),-Math.cos(a)).add(eye)
       view(eye,aim,50/look.zoom,-.184)
       world.update(t*.66,dir)
       return scene
    }
    const wide=index===1
    focus.set(wide?0:4,.36,wide?-7:-26)
    const pitch=clamp((wide?1.07:.46)+look.pitch,.13,1.52)
    orbit(focus,(wide?-2.63:2.44)+look.yaw,pitch,(wide?115:37)*Math.max(1,.81/camera.aspect),49/look.zoom)
    land.celestial.value.x=0
    return land.draw(t,dt,focus)
 }
 function flight(dt,t){
    const onApproach=mode==='approach'
    if(onApproach&&age>=12)ready()
    if(mode==='release'){
       stowed=s(age,.93,7.85);meter(stowed)
       if(age>=8)clear()
    }
    if(mode==='unfold'){
       deploy=clamp(age/11.5,0,1);meter(deploy)
       if(deploy===1)steady()
    }
    const opening=mode==='release'?s(age,.02,1.03):stowed
    bay(t,opening)
    sat.move(t,deploy)
    const settle=mode==='steady'?s(age,0,12):0
    here.set(2.8*stowed,4.95*stowed,16.5*stowed)
    sat.pod.position.copy(here)
    sat.pod.rotation.set(-.12*stowed,stowed*(-.32+.065*Math.sin(t*.48))-.41*s(deploy,.67,1),.095*stowed)
    g.light(here,dir);world.update(t*.54,dir)
    const wide=clamp(.9/camera.aspect,1,2.36)
    const u=onApproach?1-s(age,0,12):0
    const f=1-s(age,0,4.8)
    if(manual){
       slip=clamp(slip+look.x*dt*.54,-1.37,1.37)
       delta=clamp(delta-look.y*dt*5.3,-4,17)
    }else{
       delta=g.damp(delta,0,2.1,dt);slip=g.damp(slip,0,2.1,dt)
    }
    const a=.32+.31*u-.44*stowed-.17*settle+look.yaw+slip
    const pitch=clamp(.12+.163*u+look.pitch,-.39,1.17)
    const distance=(7.9+deploy*3.47+delta+u*41)*wide
    focus.copy(here);focus.y-=u*.79
    const near=(cockpit?1:0)
    const range=clamp(distance/look.zoom,3.46,145)
    eye.setFromSphericalCoords(range,Math.PI/2-pitch,a).add(focus)
    const ship=craft.root
    ship.position.copy(eye)
    ahead.copy(focus).sub(eye).normalize()
    ship.position.addScaledVector(ahead,-1.413)
    ship.position.y-=1.23
    ship.rotation.set(-pitch,a,0,'YXZ')
    craft.cabin(!!near)
    // From the chase view the pilot flies below the line of sight.
    // A close inspection camera leaves the vessel behind the lens.
    const chase=!near&&(onApproach||manual)
    craft.root.visible=!!near||chase
    if(near){
       eye.set(0,1.23,-1.413).applyQuaternion(ship.quaternion).add(ship.position)
       view(eye,focus,74)
    }else if(chase){
       eye.set(0,5.8,18*wide).applyQuaternion(ship.quaternion).add(ship.position)
       view(eye,focus,50)
    }else view(eye,focus,47,.019*f)
    return scene
 }
 if(g.entry==='archive'&&(g.readFrame()||g.readFrame('moonbase'))){receiver();album()}
 else if(g.entry==='screen')receiver()
 else if(g.entry==='dock')approach()
 else intro()
 return {get mode(){return mode},tick(dt,t){
    age+=dt
    if(['intro','receiver','pass','shadow','album'].includes(mode))return beach(dt,t)
    if(['lens','review','sent'].includes(mode)){
       if(mode==='lens')g.meter('JJ–01   /   ×'+look.zoom.toFixed(2))
       return exposure(dt,t)
    }
    return flight(dt,t)
 }}
}
