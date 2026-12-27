// A reversible, speculative time study. No buildings are added to the
// normal island, and historical destinations keep their original terrain.
const liftX=17,liftZ=-81
function car(g,parent){
 const {group,box,rod,hoop,mesh,mark,batch,mat:m}=g
 const pod=group(parent),half=Math.PI/2
 for(const y of [-1.93,1.93]){
    rod(pod,m.dark,[0,y-.28,0],[0,y+.28,0],2.04,2.04,24)
    rod(pod,m.white,[0,y-.193,0],[0,y+.193,0],2.076,2.076,24)
    hoop(pod,y<0?m.mint:m.warm,[0,y,0],2.073,.043,[half,0,0])
    hoop(pod,m.steel,[0,y*.862,0],1.884,.077,[half,0,0])
 }
 for(let j=0;j<8;j++){
    const a=(j+.5)*Math.PI/4,x=Math.sin(a)*1.874,z=Math.cos(a)*1.874
    rod(pod,m.steel,[x,-1.782,z],[x,1.778,z],.093,.109)
    box(pod,m.white,[x,0,z],[.176,3.155,.221],[0,a,0],.033)
    box(pod,m.orange,[x,-.94,z],[.225,.216,.255],[0,a,0],.034)
 }
 // Leave a clear forward viewing sector. The acrylic panels are cut into
 // the same eight bays as the pressure members.
 const pane=m.alloy(0x63adcf,.19,.14,{transparent:true,opacity:.097,depthWrite:false,side:g.DoubleSide})
 mesh(pod,new g.CylinderGeometry(1.86,1.86,3.27,8,1,true,Math.PI/8),pane)
 hoop(pod,m.dark,[0,-.752,0],1.726,.049,[half,0,0])
 for(const x of [-.51,.51]){
    box(pod,m.dark,[x,0,-1.973],[.49,5.27,.95],null,.093)
    for(let i=0;i<6;i++)rod(pod,m.orange,[x-.302,-2.21+i*.843,-2.24],[x+.302,-2.21+i*.843,-2.24],.235)
 }
 mark(pod,'ASCENT  03',[0,1.94,2.079],1.53,.329)
 batch(pod)
 return pod
}
function fusion(g,parent){
 const {group,box,rod,ball,mesh,hoop,glint,wire,mark,mat:m,tau,batch}=g
 const center=group(parent,[-12.7,0,-74]),rotor=group(center,[0,6.7,0])
 const half=Math.PI*.5
 rod(center,m.dark,[0,.563,0],[0,2.12,0],10.17,9.39,48)
 rod(center,m.white,[0,1.31,0],[0,2.23,0],10.05,9.63,48)
 for(const y of [1.34,2.274,3.46,12.29,13.03])hoop(center,y===1.34?m.orange:m.steel,[0,y,0],y<3?9.83:y<5?7.6:1.66,.155,[half,0,0],tau,80)
 for(let j=0;j<12;j++){
    const a=tau*j/12,z=Math.cos(a),x=Math.sin(a)
    const foot=group(center,[8.16*x,0,8.16*z],[0,a,0])
    rod(foot,m.steel,[0,-12,0],[0,.86,0],.635,.799)
    box(foot,m.white,[0,2.92,0],[2.274,1.36,1.54],null,.16)
    for(let l=0;l<6;l++)box(foot,m.dark,[-.861+.335*l,2.98,.781],[.197,.77,.086],[.11,0,0])
    box(foot,m.orange,[0,3.66,.16],[1.95,.142,.66],null,.047)
    if(!(j%2)){
       rod(foot,m.white,[0,3.44,0],[0,10.22,-2.25],.66,.343,8)
       rod(foot,m.steel,[0,3.44,-3.09],[0,10.22,-2.25],.24)
       rod(foot,m.steel,[0,10.22,-2.25],[0,12.41,-6.83],.21)
       ball(foot,m.mint,[0,10.23,-2.25],.191)
       wire(foot,m.black,[[.32,3.66,.61],[.43,6.47,-.33],[.2,8.06,-1.17],[.12,10.06,-2.18]],.079)
    }
    batch(foot)
    // Each toroidal field coil surrounds a separate vacuum vessel.
    hoop(rotor,j%3?m.gold:m.orange,[4.54*x,0,4.54*z],1.488,.243,[0,a+half,0])
    hoop(rotor,m.dark,[4.54*x,0,4.54*z],1.78,.145,[0,a+half,0])
 }
 rod(center,m.dark,[0,2.25,0],[0,14.18,0],1.86,1.21,24)
 rod(center,m.white,[0,11.83,0],[0,13.7,0],1.86,1.46,24)
 for(let j=0;j<9;j++)hoop(center,j%3?m.steel:m.mint,[0,4.18+j*.63,0],1.861,.134,[half,0,0])
 hoop(center,m.dark,[0,6.76,0],4.54,.876,[half,0,0],tau,90)
 const plasma=g.own(new g.ShaderMaterial({uniforms:{time:{value:0},energy:{value:0}},
    vertexShader:`varying vec2 p;void main(){p=uv;gl_Position=projectionMatrix*modelViewMatrix*vec4(position,1.);}`,
    fragmentShader:`varying vec2 p;uniform float time,energy;
    void main(){
       float wave=6.283185*p.x*11.-time*6.;
       float a=sin(wave+sin(8.*wave+time*3.)*.16+4.*cos(p.y*6.283185-time*2.));
       gl_FragColor=vec4(mix(vec3(.011,.07,.087),mix(vec3(.06,.45,.99),vec3(.79,1.,1.),a*.5+.5),energy),1.);
    }`}))
 hoop(center,plasma,[0,6.76,0],4.54,.942,[half,0,0],tau,136)
 mark(center,'H / 01',[0,1.861,9.958],2.28,.603)
 batch(center);batch(rotor)
 const spark=glint(center,[0,6.89,4.98],0x32caff,16)
 const light=g.place(center,new g.PointLight(0x39dfff,0,16),[0,6.65,3.15])
 return (t,f)=>{
    plasma.uniforms.energy.value=f;plasma.uniforms.time.value=t
    rotor.rotation.y=t*.016
    spark.power.value=f*(.42+.06*Math.sin(4*t))
    light.intensity=f*(48+8*Math.sin(t*6))
 }
}
function tower(g,parent,low,high){
 const {group,rod,box,hoop,mark,mat:m,batch}=g
 const pillar=group(parent,[liftX,0,liftZ]),half=Math.PI/2
 for(let side of [-1,1]){
    box(pillar,m.steel,[side*.63,(high+low)/2,-2.57],[.451,high-low,.214])
    box(pillar,m.mint,[side*.91,(high+low)/2,-2.55],[.113,high-low,.144])
    rod(pillar,m.black,[side*2.82,low,-2.66],[side*2.82,high,-2.66],.079)
 }
 for(let j=Math.ceil(low/16)*16;j<high;j+=16){
    box(pillar,m.dark,[0,j,-2.792],[5.842,.437,.596],null,.06)
    for(const x of [-2.73,2.73])box(pillar,m.warm,[x,j,-2.475],[.22,.221,.21])
 }
 if(low<0){
    rod(pillar,m.dark,[0,-10,0],[0,1.74,0],6.67,8.2,16)
    rod(pillar,m.white,[0,1.74,0],[0,3.68,0],8.31,7.8,16)
    for(const side of [-1,1]){
       for(const z of [-4.2,2.85]){
          rod(pillar,m.steel,[side*5.71,-8.6,z],[side*5.71,4.1,z],.831)
          rod(pillar,m.white,[side*5.71,3.68,z],[side*3.53,20.01,z*.46],.843,.363)
          rod(pillar,m.orange,[side*5.71,3.68,z],[side*4.863,10,z*.78],.908,.759)
          rod(pillar,m.steel,[side*3.53,20.01,z*.46],[side*1.91,31.7,-2.64],.335,.113)
       }
    }
    for(let i=0;i<3;i++)hoop(pillar,i%2?m.mint:m.dark,[0,18.11+i*.595,0],4.12,.239,[half,0,0])
    mark(pillar,'ELEVATOR',[0,2.799,8.064],4.95,1.021)
 }
 return batch(pillar)
}
export function coastFuture(g,land){
 const plant=g.group(land.layer),city=g.group(land.layer)
 const core=fusion(g,plant)
 tower(g,city,-4,350)
 const coach=car(g,city);coach.position.set(liftX,6.63,liftZ)
 const {group,box,rod,mesh,mat:m,batch,tau}=g
 // Offshore platforms, tidal breakwaters and wind generators stay beyond
 // the shallow reef. Their reflections use the island's moving water.
 const fans=[]
 for(let j=0;j<9;j++){
    const x=(j<4?-1:1)*(39+(j%5)*13.5),z=-91+(j%3)*14
    rod(plant,m.white,[x,-12,z],[x,13,z],.62,.237)
    const wheel=group(plant,[x,13,z],[0,-.43,0])
    rod(wheel,m.orange,[0,0,-.81],[0,0,1.03],.624,.388,18)
    for(let k=0;k<3;k++){
       const a=k*tau/3
       rod(wheel,m.white,[0,0,.7],[7.56*Math.cos(a),7.56*Math.sin(a),.82],.411,.053,8)
    }
    fans.push(batch(wheel))
 }
 for(let j=0;j<12;j++){
    const x=(j<6?-1:1)*(27+j%6*8.22),z=-143+(j%4)*6.04,h=11+13*Math.cos(j*2.6)**2
    rod(city,m.white,[x,-14,z],[x,h,z],3.5,1.36,9)
    for(let y=3;y<h;y+=1.2)rod(city,y%3>.8?m.lens:m.steel,[x,y,z],[x,y+.68,z],3.29-y*.059,3.26-y*.059,12)
    rod(city,m.mint,[x,h,z],[x,h+.37,z],1.48)
 }
 batch(city);batch(plant)
 return {coach,show(era,t,power=1){
    plant.visible=era>0;city.visible=era>1
    for(const [i,o] of fans.entries())o.rotation.z=.56*t+i*.76
    core(t,power)
 }}
}

// Depth-tested vapour sheets let the car and exterior camera pass
// through the same cloud bank on both sides of the scale handoff.
function cloudDeck(g,root){
 const clouds=g.group(root,[liftX,0,liftZ])
 const time={value:0}
 for(let i=0;i<4;i++){
    const material=new g.ShaderMaterial({transparent:true,depthWrite:false,side:g.DoubleSide,
       uniforms:{field:{value:g.noise},time,seed:{value:i*.927}},
       vertexShader:`varying vec2 q;void main(){q=position.xy;
          gl_Position=projectionMatrix*modelViewMatrix*vec4(position,1.);}`,
       fragmentShader:g.field+`
       varying vec2 q;uniform float time,seed;
       void main(){
          vec3 p=vec3(q*.037+vec2(time*.071,seed),seed+2.);
          float b=filteredFbm(p,.011);
          float d=filteredFbm(p*3.11+b,.034);
          float billow=smoothstep(.32,.72,b*.67+d*.33);
          vec3 col=mix(vec3(.34,.49,.68),vec3(1.32,1.42,1.56),.51*b+.51*billow);
          gl_FragColor=vec4(col,(1.-smoothstep(81.,177.,length(q)))*(.1+.8*billow));
          #include <tonemapping_fragment>
          #include <colorspace_fragment>
       }`})
    g.mesh(clouds,new g.PlaneGeometry(362,362),material,[0,73+i*12,0],[Math.PI/2,0,0])
 }
 return (active,t)=>{clouds.visible=active;time.value=t}
}
function terminal(g,root){
 const {mat:m,group,box,hoop,rod,mesh,batch,tau}=g
 const center=group(root,[liftX,531,liftZ])
 const platform=group(center)
 for(let i=0;i<3;i++){
    hoop(platform,i===1?m.white:m.dark,[0,(i-1)*1.412,0],26,i===1?1.638:.744,[Math.PI/2,0,0],tau,112)
    hoop(platform,i===1?m.mint:m.warm,[0,(i-1)*1.482,0],i===1?27.69:26.81,.106,[Math.PI/2,0,0],tau,112)
 }
 for(let i=0;i<28;i++){
    const a=tau*i/28
    const out=group(platform,[26*Math.sin(a),0,26*Math.cos(a)],[0,a,0])
    box(out,m.steel,[0,0,0],[2.31,4.97,4.094],null,.371)
    box(out,i%4?m.white:m.orange,[0,.023,2.081],[2.263,3.83,.185])
    for(const y of [-1.41,-.94,.94,1.41])box(out,m.ice,[0,y,2.196],[1.63,.171,.19])
    if(i%4===0){
       rod(out,m.dark,[0,0,0],[0,0,-22],.946,.624)
       for(const side of [-1,1]){
          rod(out,m.white,[0,side*1.49,0],[0,side*4.95,-21],.285)
          mesh(out,new g.PlaneGeometry(7.34,15.2),m.blue,[side*3.931,.29,10.04],[-1.27,0,0])
          rod(out,m.steel,[0,0,1.54],[0,2.71,18],.291)
       }
    }
    batch(out)
 }
 batch(platform)
 for(const y of [-6,6]){
    hoop(center,m.dark,[0,y,0],6.691,1.06,[Math.PI/2,0,0])
    hoop(center,m.orange,[0,y,0],7.747,.17,[Math.PI/2,0,0])
 }
 for(const side of [-1,1])for(const z of [-4.61,4.61])rod(center,m.steel,[side*4.61,-6,z],[side*4.61,6,z],.662)
 batch(center)
 const shuttle=group(center)
 for(let k=0;k<3;k++){
    const arm=group(shuttle,[0,0,0],[0,k*tau/3,0])
    const ship=group(arm,[39,1.5*k,0],[0,k%2?.036:-.074,.22])
    rod(ship,m.white,[0,0,-3.82],[0,0,3.52],1.17,.7,12)
    rod(ship,m.dark,[0,0,3.41],[0,0,5.34],.758,.137,12)
    for(const x of [-1,1]){
       box(ship,m.gold,[x*.73,.079,0],[.76,.75,5.87],null,.145)
       box(ship,m.blue,[x*2.46,0,-.682],[3.5,.134,2.65],[0,-x*.4,0])
       g.glint(ship,[x*.617,0,-4.06],0x45cfff,3.516)
    }
    batch(ship)
 }
 return t=>{platform.rotation.y=t*.018;shuttle.rotation.y=-t*.23}
}
function cityGrid(g,root){
 const {V,group,mesh,wire,mat:m,ball,clamp,s,batch}=g
 const grid=group(root)
 // Longitudes share the meridian in solar-bodies.js. The rotating Earth
 // and links use the same angle, including crossings of the date line.
 const nodes=[[110.5,19],[121,31],[116,40],[139,36],[126,37],[103,1],[151,-34],
    [77,28],[72,19],[55,25],[31,30],[18,-34],[0,51],[2,49],[37,55],
    [-74,41],[-118,34],[-99,19],[-46,-23],[-58,-35],[174,-37],[-157,21],[100,13],
    [13,52],[37,-1],[-3,40],[-79,44],[90,24],[106,-6],[10,60]]
 const points=nodes.map(([lon,lat])=>new V().setFromSphericalCoords(102.94,(90-lat)*Math.PI/180,(lon-110.5)*Math.PI/180))
 const hubs=group(grid),routes=[]
 for(const [i,p] of points.entries()){
    ball(hubs,i===0?m.warm:m.ice,p,i===0?.93:.416)
    const endpoints=points.map((q,k)=>[p.distanceTo(q),k]).sort((a,b)=>a[0]-b[0]).slice(1,4)
    for(const [distance,k] of endpoints){
       if(routes.some(r=>r.i===k&&r.k===i))continue
       const way=[]
       for(let j=0;j<=10;j++)way.push(p.clone().lerp(points[k],j/10).setLength(102.94+distance*.106*Math.sin(Math.PI*j/10)))
       const curve=new g.Curve(way)
       const route=mesh(grid,new g.TubeGeometry(curve,32,distance>60?.16:.085,5,false),i%6?m.mint:m.warm)
       const packet=ball(grid,m.ice,p,.293);packet.name='Transfer'
       routes.push({i,k,curve,route,packet})
    }
 }
 batch(hubs)
 return (t,power)=>{
    grid.visible=power>0;grid.rotation.y=.003*t
    for(const [j,{curve,route,packet}] of routes.entries()){
       const progress=s(power,j/routes.length*.78,j/routes.length*.78+.22)
       route.geometry.setDrawRange(0,Math.floor(32*progress)*30)
       packet.visible=progress>.035
       curve.getPointAt((t*.147+j*.148)%1*progress,packet.position)
    }
 }
}
export function build(g){
 const {V,group,scene,look,panel,cue,flash,ambience,view,orbit,clamp,lerp,s}=g
 const land=g.terrain(),future=coastFuture(g,land)
 const skyPort=group(scene),night=group(scene)
 const stages=['cvEra0','cvEra1','cvEra2']
 const mist=cloudDeck(g,land.layer),cirrus=cloudDeck(g,skyPort)
 let port,network,coach,orb,planet,mode='shore',era=0,age=0,power=0,on=false,glass=true,live=true,links=0
 const feed=new V(-.71,.38,.88).normalize()
 const gridDir=new V(-.93,.14,-.59).normalize()
 const skyCenter=new V(liftX,0,liftZ),eye=new V(),target=new V()
 const reset=['cvFrame',look.home,'KeyR'],coast=['cvShore',()=>select(2,true)]
 const ride=['cvBoard',()=>start('lift')]
 const grid=['cvNetwork',()=>start('grid')]
 const period=n=>[stages[n],()=>select(n),'Digit'+(n+1)]
 const hand=()=>{glass=!glass;look.home();labels()}
 function select(n,reset=false){
    if(mode!=='shore'||reset)look.home()
    era=n;age=0;mode='shore';flash(.24)
    if(era===2)on=true
    if(era===1&&!on)power=0
    labels()
 }
 function start(next){
    flash(.56);look.home();mode=next;age=0
    if(next==='core'){cue('ignition');on=true;power=0}
    if(next==='lift'){cue('align');glass=true;on=true;era=2}
    if(next==='port')cue('arrival')
    if(next==='grid'){links=0;live=true;cue('align')}
    labels()
 }
 function labels(){
    if(mode==='shore')panel(stages[era],'cvEraHint',[
       era===0?period(1):era===1?['cvPower',()=>start('core')]:ride,
       ...[0,1,2].map(n=>n!==era&&!(era===0&&n===1)&&period(n)),era===2&&grid,reset])
    if(mode==='core')panel('cvPlant','cvScale',[['cvEra2',()=>select(2,true)],['cvShore',()=>select(1,true)],ride])
    if(mode==='lift')panel('cvLift','cvScale',[[glass?'cvOutside':'cvGlass',hand,'KeyC'],['cvSkip',()=>start('port')],coast])
    if(mode==='port')panel('cvPort','cvDrag',[grid,['cvRideAgain',()=>start('lift')],coast,g.next])
    if(mode==='grid')panel('cvNetwork','cvDrag',[
       [live?'cvOffline':'cvOnline',()=>{live=!live;cue('align');labels()}],
       ['cvPort',()=>start('port')],coast,reset,g.next])
 }
 function openPort(){
    if(port)return
    tower(g,skyPort,0,779)
    port=terminal(g,skyPort)
    coach=car(g,skyPort)
    orb=g.earth(980,[liftX,-980,liftZ],-1.24);skyPort.add(orb.obj)
 }
 function openGrid(){
    if(network)return
    planet=g.earth(102,[0,0,0],0);night.add(planet.obj)
    network=cityGrid(g,night)
 }
 function cabin(pos,h,t){
    if(glass){
       eye.copy(pos);eye.y+=.173
       const yaw=look.yaw+.24*s(h,10,490)
       target.set(-Math.sin(yaw),Math.tan(clamp(look.pitch-.26-.41*s(h,0,360),-1.47,1.39)),Math.cos(yaw)).add(eye)
       view(eye,target,67/look.zoom)
    }else orbit(pos,look.yaw+Math.PI+.331+.26*Math.sin(t*.24),clamp(.25+look.pitch,-.25,1.19),13.9/look.zoom,54)
 }
 select(0)
 return {get mode(){return mode},tick(dt,t){
    age+=dt
    const lift=mode==='lift'
    if(lift&&age>=30)start('port')
    const u=clamp(age/30,0,1)
    const h=6.62+s(u,0,1)*524.38
    const surface=mode==='shore'||mode==='core'||mode==='lift'&&h<92
    mist(mode==='lift'&&h>22,t);cirrus(mode==='lift'&&h<243,t)
    if(surface){
       power=g.damp(power,on?1:0,1.18,dt)
       future.show(era,t,power)
       future.coach.position.y=mode==='lift'?h:7.01+.25*Math.sin(.4*t)
       land.celestial.value.x=era===2?.42:0
       if(mode==='lift')cabin(future.coach.position,h,t)
       else if(mode==='core'){
          orbit([-12.7,6.8,-74],.29+.094*age+look.yaw,clamp(.34+look.pitch,.04,1.36),clamp(30/look.zoom,15,73),49)
          g.meter('H–01   /   '+Math.round(power*100)+' %')
          if(age-dt<3.6&&age>=3.6){cue('arrival');labels();panel('cvEnergized','cvScale',[period(2),ride,coast])}
       }else{
          const a=look.yaw-.028
          eye.set(-.42,3.039,-19.82)
          target.set(Math.sin(a),Math.tan(clamp(look.pitch+.101,-.83,1.47)),-Math.cos(a)).add(eye)
          view(eye,target,(g.camera.aspect<.91?77:49)/look.zoom)
       }
       ambience(.81,lift?1-s(h,9,79):mode==='shore'?.95:.31,lift?.47:.19,!lift)
       if(mode==='lift'){
          g.meter('↑   '+Math.round(100*u)+' %')
          if(h>76)flash(s(h,76,92),'#b9d8ea')
       }
       return land.draw(t,dt,mode==='core'?[-12.7,6.8,-74]:eye)
    }
    skyPort.visible=mode!=='grid';night.visible=!skyPort.visible
    if(night.visible){
       openGrid();ambience(.26,0,0,true)
       links=clamp(links+(live?dt*.248:-dt*.71),0,1)
       planet.update(t,gridDir);network(t,links)
       const width=clamp(.96/g.camera.aspect,1,1.92)
       return orbit([0,0,0],look.yaw+.25*Math.sin(.117*t),clamp(look.pitch+.334,-1.46,1.46),
          clamp(286*width/look.zoom,116,1100),49)
    }
    openPort();port(t);orb.update(t,feed)
    coach.position.set(liftX,mode==='lift'?h:531,liftZ)
    g.light(coach.position,feed)
    if(mode==='lift'){
       cabin(coach.position,h,t)
       g.meter('↑   '+Math.round(100*u)+' %')
       ambience(.73,0,.59*(1-u))
    }else{
       ambience(.44,0,0,true)
       skyCenter.y=531
       orbit(skyCenter,.27+.068*age+look.yaw,clamp(.83+.103*s(age,0,15)+look.pitch,-1.39,1.43),
          94*clamp(.98/g.camera.aspect,1,2.3)/look.zoom,52)
    }
    return scene
 }}
}
