// A tesseract has 16 vertices, 32 edges and eight cubic boundary cells.
// Rotate XYZW before intersecting the edges with W=w. Each intersected
// cubic cell contributes one convex polygon to the three-dimensional cut.
const bit=(v,d)=>(v>>d)&1
const edges=[]
for(let i=0;i<16;i++)for(let d=0;d<4;d++)if(!bit(i,d))edges.push([i,i+(1<<d)])
export function section(w,t,project=false){
 const turns=[[0,3,.71+t],[1,3,.49+.61*t],[2,3,.34-.458*t],[0,2,.16+.113*t]]
 const vertices=[]
 for(let i=0;i<16;i++){
    const p=[0,1,2,3].map(d=>2*bit(i,d)-1)
    for(const [x,y,a] of turns){
       const c=Math.cos(a),s=Math.sin(a),u=p[x],v=p[y]
       p[x]=u*c-v*s;p[y]=v*c+u*s
    }
    vertices.push(p)
 }
 if(project)return {points:vertices.map(([x,y,z,q])=>[x,y,z].map(v=>v*2.71/(3.74-q))),links:edges,faces:[]}
 const points=[],links=[],faces=[],cells=Array.from({length:8},()=>[])
 for(const [a,b] of edges){
    const p=vertices[a],q=vertices[b],dw=q[3]-p[3]
    if(Math.abs(dw)<1e-9)continue
    const f=(w-p[3])/dw
    if(f<0||f>1)continue
    const hit=[0,1,2].map(i=>p[i]+f*(q[i]-p[i]))
    let index=points.findIndex(v=>v.every((k,j)=>Math.abs(k-hit[j])<1e-7))
    if(index<0){index=points.length;points.push(hit)}
    for(let d=0;d<4;d++)if(bit(a,d)===bit(b,d)){
       const list=cells[2*d+bit(a,d)]
       if(!list.includes(index))list.push(index)
    }
 }
 // A cell normal is a rotated 4D basis vector projected into XYZ.
 // Drop its largest component, then sort around the polygon centroid.
 for(const [cell,indices] of cells.entries()){
    if(indices.length<3)continue
    const d=cell>>1,u=vertices[0],v=vertices[1<<d]
    const n=[0,1,2].map(i=>Math.abs(v[i]-u[i])),axis=n.indexOf(Math.max(...n))
    const x=(axis+1)%3,y=(axis+2)%3
    const mid=k=>indices.reduce((sum,i)=>sum+points[i][k],0)/indices.length
    const cx=mid(x),cy=mid(y)
    const angle=i=>Math.atan2(points[i][y]-cy,points[i][x]-cx)
    indices.sort((i,j)=>angle(i)-angle(j))
    for(let j=0;j<indices.length;j++){
       const a=indices[j],b=indices[(j+1)%indices.length]
       if(!links.some(([p,q])=>p===a&&q===b||p===b&&q===a))links.push([a,b])
    }
    faces.push({cell,indices})
 }
 return {points,links,faces}
}
function crystal(g){
 const {group,scene,mat:m,V,up}=g
 const obj=group(scene,[0,7.15,-36])
 const edgeMat=m.flat(0xffffff)
 const lines=new g.InstancedMesh(new g.CylinderGeometry(.019,.019,1,8),edgeMat,32)
 const beads=new g.InstancedMesh(new g.SphereGeometry(.059,12,9),m.ice,32)
 obj.add(lines,beads)
 const geo=new g.BufferGeometry()
 const attr=new g.Attribute(new Float32Array(8*6*9),3)
 const colors=new g.Attribute(new Float32Array(8*6*9),3)
 geo.setAttribute('position',attr);geo.setAttribute('color',colors)
 const skin=g.mesh(obj,geo,m.flat(0xffffff,{vertexColors:true,transparent:true,opacity:.184,side:g.DoubleSide,depthWrite:false,blending:g.AdditiveBlending}))
 for(const v of [lines,beads,skin])v.frustumCulled=false
 const helper=new g.Object3D(),dir=new V()
 const inks=[0x74f3ff,0xffb67b,0xb8a2ff,0x44b9fc,0x537bf7,0x69edd7,0xc8a6ff,0xff9d6a].map(c=>new g.Color(c))
 const glow=g.glint(obj,[0,0,0],0x58ebff,32)
 let prior=''
 return (w,t,project)=>{
    const key=w+' '+t+' '+project
    if(key===prior)return
    prior=key
    const {points,links,faces}=section(w,t,project)
    const p=points.map(v=>new V(...v))
    beads.count=points.length;lines.count=links.length
    for(const [j,v] of p.entries())beads.setMatrixAt(j,helper.matrix.makeTranslation(v.x,v.y,v.z))
    for(const [j,[a,b]] of links.entries()){
       dir.subVectors(p[b],p[a])
       helper.position.copy(p[a]).lerp(p[b],.5)
       helper.scale.set(1,dir.length(),1)
       helper.quaternion.setFromUnitVectors(up,dir.normalize())
       helper.updateMatrix();lines.setMatrixAt(j,helper.matrix)
       lines.setColorAt(j,project&&Math.abs(a-b)===8?inks[1]:inks[(j%3)*2])
    }
    let count=0
    for(const {cell,indices} of faces){
       const c=inks[cell]
       for(let j=1;j+1<indices.length;j++)for(const n of [indices[0],indices[j],indices[j+1]]){
          attr.setXYZ(count,...points[n]);colors.setXYZ(count++,c.r,c.g,c.b)
       }
    }
    geo.setDrawRange(0,count);attr.needsUpdate=colors.needsUpdate=true
    lines.instanceMatrix.needsUpdate=beads.instanceMatrix.needsUpdate=true
    if(lines.instanceColor)lines.instanceColor.needsUpdate=true
    obj.scale.setScalar(2.91)
    glow.power.value=.32+.22*Math.sin(2*t)**2
 }
}

// Cross-sections of three skew prisms. The visible width of each bridge
// is also the collision width. Each end has a permanent safe platform.
const codes=[-.72,.64,-.17],station=i=>12-i*13
export function spans(w){
 return codes.map((k,i)=>{
    const amount=Math.max(0,1-Math.abs(k-w)/.274)
    return {x:[-1.61,1.57,-.82][i]+(k-w)*2.36,width:4.26*amount,open:amount>.29}
 })
}
function palace(g){
 const {scene,group,rod,hoop,mark,ball,mesh,box,batch,mat:m,tau}=g
 const glyph=g.paint(512,512,(c,w,h)=>{
    c.fillStyle='#222737';c.fillRect(0,0,w,h)
    const rng=g.seeded(3139)
    for(let j=0;j<512;j++){
       c.fillStyle='rgba(115,111,125,'+.13*rng()+')';c.fillRect(0,j,512,1)
    }
    for(let x=0;x<8;x++)for(let y=0;y<8;y++){
       c.save();c.translate(32+64*x,32+64*y);c.rotate(Math.floor(4*rng())*Math.PI/2)
       c.lineWidth=3;c.strokeStyle=rng()>.82?'#d7ae67':'#5d6574'
       c.beginPath();c.moveTo(-28,28);c.lineTo(-28,-24);c.lineTo(19,-24)
       c.lineTo(19,8);c.lineTo(-9,8);c.lineTo(-9,-8);c.stroke();c.restore()
    }
 })
 const dark=m.alloy(0xcfd5da,.62,.263,{map:glyph,bumpMap:glyph,bumpScale:.017})
 const basalt=m.alloy(0x353846,.57,.361,{map:m.plates,bumpMap:glyph,bumpScale:.021})
 const brass=m.alloy(0xedbb7c,.71,.31,{map:m.foil})
 const ivory=m.plate(0xe8d7ce,.48,.85)
 const ruin=group(scene),pillars=group(ruin),bridges=[]
 const time={value:0}
 const star=g.luminary({name:'Sirius',r:44,centre:new g.V(-148,58,-262),cool:true},g.noise,g.field,time)
 scene.add(star)
 for(let i=0;i<4;i++){
    const z=station(i),plinth=group(ruin,[0,0,z])
    box(plinth,basalt,[0,-.727,0],[9.51,1.184,5.364],null,.129)
    rod(plinth,dark,[0,-17.7,0],[0,-1.12,0],.066,3.075,5)
    for(let j=0;j<5;j++){
       const x=(j-2)*1.79
       box(plinth,j===2?ivory:dark,[x,-.073,0],[1.77,.146,4.98],null,.021)
       for(const k of [-1,1])box(plinth,brass,[x+k*.852,.003,0],[.034,.023,4.925])
    }
    for(const side of [-1,1]){
       const x=4.1*side
       box(plinth,ivory,[x,2.89,-1],[.603,6.41,1.136],null,.051)
       box(plinth,brass,[x,6.13,-1],[.72,.32,1.267])
       box(plinth,dark,[x,3.38,-.379],[.442,5.09,.179])
       for(let j=0;j<13;j++)box(plinth,j===i?m.warm:m.mint,[x,.58+.425*j,-.27],[.217,.04,.047])
       rod(plinth,m.mint,[side*3.92,.18,-.187],[side*3.92,6.02,-.187],.011)
    }
    if(i===3){
       batch(plinth);continue
    }
    box(plinth,dark,[0,5.683,-1],[8.426,.631,1.01],null,.115)
    box(plinth,m.mint,[0,5.32,-.971],[7.612,.064,.191])
    const label='W '+(codes[i]>0?'+':'')+codes[i].toFixed(2)
    mark(plinth,label,[0,5.674,-.478],2.057,.541,null,'#ffdfad','#111d2e')
    batch(plinth)
    const road=group(ruin,[0,0,z-6.5])
    for(let k=0;k<12;k++){
       box(road,k%4?basalt:dark,[0,-.153,(k-5.5)*.667],[1,.296,.638],null,.023)
       for(const d of [-1,1]){
          box(road,m.mint,[d*.485,.023,(k-5.5)*.667],[.023,.043,.611])
          box(road,brass,[d*.432,-.014,(k-5.5)*.667],[.029,.045,.614])
       }
    }
    const signal=group(ruin,[[-1.61,1.57,-.82][i],1.241,z-10.36])
    mark(signal,label,[0,0,0],2.17,.572,null,'#e0fbff','#102f3d')
    const clue=group(ruin,[[-1.61,1.57,-.82][i],.47,z-3.16])
    for(let k=0;k<3;k++)for(const side of [-1,1]){
       box(clue,m.warm,[.173*side,k*.23,.06],[.426,.05,.082],[0,0,.562*side])
    }
    bridges.push({road:batch(road),clue:batch(clue),signal})
 }
 for(let j=0;j<54;j++){
    const sign=j%2?1:-1,x=sign*(10+3.6*Math.cos(j*.63)+9*(j%4)),z=24-j*1.52
    const top=5.71+12.0*Math.sin(j*.73)**2
    box(pillars,basalt,[x,-16+top*.5,z],[1.91,32+top,2.05],[0,.58,0],.089)
    box(pillars,dark,[x,top-.39,z],[2.35,1.94,2.34],[0,.58,0],.052)
    rod(pillars,brass,[x,top+.57,z],[x,top+3.354,z],1.37,.052,4)
    box(pillars,m.warm,[x,top-.1,z],[2.411,.125,2.398],[0,.58,0])
    for(let i=0;i<3;i++)box(pillars,m.steel,[x,top-2.84-i*.47,z],[2.061,.187,2.231],[0,.58,0])
 }
 batch(pillars)
 const halo=group(ruin,[0,7.15,-36])
 for(let i=0;i<3;i++){
    const r=6.03+i*.47
    hoop(halo,i===2?brass:basalt,[0,0,0],r,.157,null,tau,112)
    for(let j=0;j<36;j++){
       const a=tau*j/36+.074*i
       box(halo,j%4?brass:m.mint,[r*Math.sin(a),r*Math.cos(a),.104],[.142,.649,.17],[0,0,-a])
    }
 }
 batch(halo)
 // Suspended fragments keep their parallax as the player crosses the gaps.
 const rng=g.seeded(7421),dummy=new g.Object3D()
 const shards=new g.InstancedMesh(new g.BoxGeometry(1,1,1),brass,512)
 for(let j=0;j<shards.count;j++){
    const x=(rng()>.5?-1:1)*(6+38*rng()),a=.049+Math.pow(rng(),4)*.62
    dummy.position.set(x,-19+37*rng(),-54+74*rng())
    dummy.rotation.set(rng()*4,rng()*tau,.74);dummy.scale.set(a,a*2.78,a)
    dummy.updateMatrix();shards.setMatrixAt(j,dummy.matrix)
 }
 ruin.add(shards)
 g.place(ruin,new g.PointLight(0x64d7ff,79,18),[0,6.11,-34])
 g.sun.color.set(0xf2dec2);g.rim.color.set(0x7bcaff)
 g.light([0,3,-29],[-.771,.57,.39]);scene.environmentIntensity=.72
 return (t,state)=>{
    time.value=t;halo.rotation.z=t*.07;shards.position.y=.55*Math.sin(t*.47)
    for(const [j,{road,clue,signal}] of bridges.entries()){
       const p=state[j]
       road.position.x=p.x;road.scale.x=Math.max(.001,p.width)
       road.visible=p.width>.045;signal.visible=!p.open;clue.visible=p.open
       clue.position.y=.62+.127*Math.sin(t*3.29)
    }
 }
}

// The actual shores and the speculative orbital port share their landscape
// with chapters one and three. Only the tidal-garden branch is additional.
export const requires=['earthfuture']
function gardens(g,land){
 const {group,box,ball,rod,hoop,wire,batch,mesh,tau,mat:m}=g
 const root=group(land.layer),rng=g.seeded(7752)
 const leaf=g.paint(256,128,c=>{
    c.fillStyle='#adc398';c.fillRect(0,0,256,128)
    for(let i=-2;i<19;i++){
       c.strokeStyle='#edf2c666';c.lineWidth=1.56
       c.beginPath()
       c.moveTo(i*16-14,0);c.lineTo(i*16,63);c.lineTo(i*16-14,128);c.stroke()
    }
    c.fillStyle='#dde2bc';c.fillRect(0,63,256,2)
 })
 const leaves=[0x397d58,0x5aa665,0x94af62,0x3a9b86].map(color=>m.alloy(color,.04,.67,{map:leaf}))
 const glass=m.alloy(0x2bb7c3,.34,.184,{transparent:true,opacity:.32,depthWrite:false})
 const hull=m.plate(0xeee5ca,.36,.958)
 const rings=[]
 for(let i=0;i<7;i++){
    const x=(i-3)*14.1,z=-63-14*Math.cos(i*3.1),scale=.68+rng()*.53
    const garden=group(root,[x,.09,z]);garden.scale.setScalar(scale)
    rod(garden,m.dark,[0,-8,0],[0,1.02,0],2.44,6.457,24)
    rod(garden,hull,[0,.32,0],[0,1.35,0],6.478,6.151,36)
    rod(garden,leaves[0],[0,1.339,0],[0,1.522,0],5.902,5.732,36)
    for(let j=0;j<2;j++)hoop(garden,j?m.mint:m.steel,[0,.46+.56*j,0],6.541-.211*j,.091,[Math.PI/2,0,0])
    const bower=group(garden,[0,1.39,0])
    mesh(bower,new g.SphereGeometry(4.103,36,18,0,tau,0,Math.PI/2),glass)
    for(let j=0;j<9;j++){
       const a=tau*j/9
       hoop(bower,hull,[0,0,0],4.113,.081,[0,a,0],Math.PI,36)
    }
    for(let j=1;j<4;j++){
       const a=j*.382
       hoop(bower,m.steel,[0,4.112*Math.sin(a),0],4.113*Math.cos(a),.043,[Math.PI/2,0,0])
    }
    for(let j=0;j<7;j++){
       const a=tau*j/7,k=rng(),x=Math.sin(a)*4.91,z=Math.cos(a)*4.91,h=1.97+k*2.09
       rod(garden,m.dark,[x,1.31,z],[x*.93,h,z*.92],.187,.095)
       for(let l=0;l<6;l++){
          const u=tau*l/6+1.08*k
          const foliage=ball(garden,leaves[(i+j+l)%4],[x*.93+Math.sin(u)*.645,h,z*.92+Math.cos(u)*.645],.61,[.413,.134,1.44])
          foliage.rotation.set(.35,u,0,'YXZ')
       }
    }
    const crown=group(garden,[0,5.69,0])
    rod(garden,m.steel,[0,1.51,0],[0,5.85,0],.235,.174)
    for(let j=0;j<6;j++){
       const a=tau*j/6
       const vane=group(crown,[0,.155,0],[.016,Math.PI/2-a,-.115,'YXZ'])
       g.loft(vane,hull,[[.416,.201,.114],[2.998,.873,.139],[4.739,.532,.096],[5.42,.051,.047]])
       g.loft(vane,m.blue,[[.849,.223,.048,.146],[2.977,.784,.068,.146],[4.591,.486,.035,.112],[5.139,.048,.017,.086]])
       g.beam(vane,m.steel,[0,-.119,.541],[0,-.531,3.089],.097)
       g.beam(vane,m.steel,[0,-.531,3.089],[0,-.077,4.56],.085)
       for(let i=0;i<3;i++)box(vane,m.titanium,[0,.208,2.145+i*.989],[i===1?1.577:1.119,.051,.073])
    }
    rod(crown,m.gunmetal,[0,-.187,0],[0,.477,0],.643,.77,20)
    hoop(crown,m.copper,[0,.437,0],.706,.086,[Math.PI/2,0,0])
    rod(crown,m.armor,[0,.47,0],[0,.739,0],.784,.383)
    g.pack(crown);batch(garden);batch(bower)
    rings.push(crown)
    if(i)for(const dy of [0,.5])wire(root,dy?m.warm:m.dark,[[x-14,1.04+dy,-63-14*Math.cos((i-1)*3.1)],[x-7,2.14+dy,-63],[x,1.04+dy,z]],dy?.074:.334)
 }
 batch(root)
 return (t,value)=>{
    root.visible=value
    for(const [i,r] of rings.entries())r.rotation.y=t*(.07+i*.008)+i*.63
 }
}
export function build(g){
 const {V,clamp,s,lerp,look,panel,view,orbit,cue,ambience,flash}=g
 const animate=palace(g),slice=crystal(g)
 const center=new V(0,7.15,-36),eye=new V(),target=new V()
 let mode='geometry',w=0,spin=true,angle=0,project=false,row=0,x=0,z=station(0),pass=false,auto=null
 let elapsed=0,land,port,garden,branch=0,state=spans(0),data
 const line=['cvWild','cvSkyport','cvGardens']
 const portal=['cvBranches',()=>travel(0,true)]
 const geometry=['cvSlice',()=>enter('geometry')]
 function ui(){
    const slider=['cvSection',-.97,.97,.01,w,setW]
    if(mode==='geometry'){
       panel(project?'cvShape':'cvSlice','cvSlicing',[
          ['cvEnterRuin',()=>enter('walk')],
          [project?'cvSlice':'cvShape',()=>{project=!project;ui()}],
          [spin?'cvFreeze':'cvRotate',()=>{spin=!spin;ui()}],portal,
          ['cvFrame',()=>{look.home();angle=0;setW(0)}]
       ],project?{}:{range:slider})
    }
    if(mode==='walk'){
       const move=['cvCross',()=>{auto={x,z,t:0};look.home();ui()}]
       panel(pass?'cvWalkway':'cvRuin','cvPathHint',[
          auto?['cvStop',()=>{auto=null;ui()}]:pass?move:['cvKey',()=>setW(codes[row])],
          geometry,portal
       ],{stick:true,range:slider})
    }
    if(mode==='solved')panel('cvBranches','cvHigherSub',[portal,geometry,g.replay])
    if(mode==='branches')panel(line[branch],'cvEraHint',[
       ...line.map((key,j)=>j!==branch&&[key,()=>travel(j),'Digit'+(j+1)]),
       ['cvEpilogue',()=>enter('final')],geometry,['cvFrame',look.home,'KeyR']])
    if(mode==='final')panel('cvEpilogue',data?'cvEcho':'cvAwait',[
       ['cvFinish',()=>g.start('homecoming',data?'screen':'dock')],
       data&&['cvSave',()=>g.saveImage(data.image,'Earth')],portal,g.next,g.exit],
       {photos:data?[[data.image,'cvEpilogue']]:[]})
 }
 function enter(m){
    mode=m;elapsed=0;look.home();flash(.48);auto=null
    if(m==='geometry'){project=false;ambience(.44,0,.035,true)}
    if(m==='walk'){
       project=false;spin=false;row=0;x=0;z=station(0);pass=state[0].open
       ambience(.54,0,0,true);cue('fold')
    }
    if(m==='solved'){cue('arrival');spin=true}
    if(m==='final'){
       data=g.readFrame()||g.readFrame('moonbase')
       cue('arrival')
    }
    ui()
 }
 function setW(v){
    w=clamp(v,-.97,.97);state=spans(w);g.slider(w)
    if(mode!=='walk')return
    const p=state[row]
    const wasWalking=!!auto
    auto=null
    if(z<station(row)-2.48&&(!p.open||Math.abs(x-p.x)>p.width*.5-.199)){
       // Restore the last stable platform instead of stranding a walker
       // when the slab containing their feet moves out of the current slice.
       z=station(row);x=0;flash(.54)
    }
    if(pass!==p.open||wasWalking){
       pass=p.open;if(pass)cue('align')
       ui()
    }
 }
 function travel(n,arrive=false){
    if(!land){
       land=g.terrain()
       port=g.library.earthfuture.coastFuture(g,land)
       garden=gardens(g,land)
    }
    if(arrive)look.home()
    mode='branches';branch=n;elapsed=0
    flash(arrive?.89:.197);cue('align');ambience(.84,.86,0,true)
    ui()
 }
 function cross(dt,t){
    const p=state[row],a=station(row),yaw=look.yaw
    if(auto){
       auto.t+=dt
       const u=auto.t/5.21
       x=lerp(auto.x,p.x,s(u,0,.17))
       z=lerp(auto.z,a-13,s(u,.156,1))
    }else{
       const dx=look.x*Math.cos(yaw)+look.y*Math.sin(yaw),dz=look.x*Math.sin(yaw)-look.y*Math.cos(yaw)
       let nextX=x+dx*dt*3.73,nextZ=Math.min(a+2.21,z+dz*dt*3.73)
       if(nextZ<a-2.38&&nextZ>a-10.62){
          const bound=p.width*.5-.191
          if(p.open&&Math.abs(nextX-p.x)<bound)z=nextZ
          else if(z<a-2.38&&z>a-10.62)nextX=clamp(nextX,p.x-bound,p.x+bound)
       }else z=nextZ
       x=clamp(nextX,-3.58,3.58)
    }
    if(auto?auto.t>=5.21:z<=a-10.79){
       row++;cue('gate');auto=null
       if(row===3){enter('solved');return}
       pass=state[row].open;look.home();ui()
    }
    const bob=.033*Math.sin(t*8)*(auto?1:Math.min(1,Math.abs(look.x)+Math.abs(look.y)))
    eye.set(x,1.662+bob,z)
    target.set(Math.sin(look.yaw),Math.tan(clamp(look.pitch-.077,-1.44,1.44)),-Math.cos(look.yaw)).add(eye)
    view(eye,target,65/clamp(look.zoom,.81,1.49))
    g.meter((row+1)+' / 3    W '+w.toFixed(2)+'   →   '+codes[row].toFixed(2))
 }
 function parallel(dt,t){
    if(mode==='final'&&!data&&land)branch=0
    port.show(branch===1?2:0,t)
    garden(t,branch===2)
    land.celestial.value.x=[0,.42,.836][branch]
    const a=look.yaw-.028
    eye.set(-.42,3.039,-19.82)
    target.set(Math.sin(a),Math.tan(clamp(look.pitch+.101,-.84,1.47)),-Math.cos(a)).add(eye)
    view(eye,target,(g.camera.aspect<.91?77:49)/look.zoom)
    return land.draw(t,dt,eye)
 }
 enter('geometry')
 return {get mode(){return mode},tick(dt,t){
    elapsed+=dt
    if(mode==='branches'||mode==='final')return parallel(dt,t)
    if(!project&&mode!=='solved'&&(look.key('KeyE')||look.key('KeyQ')))setW(w+(look.key('KeyE')-look.key('KeyQ'))*dt*.43)
    if(spin)angle+=dt*.211
    animate(t,state);slice(w,angle,project)
    if(mode==='walk')cross(dt,t)
    if(mode==='solved'){
       const r=s(elapsed,0,6.77)
       eye.set(lerp(x,0,r),1.68+4.81*r,lerp(z,-29,r))
       view(eye,center,62)
    }
    if(mode==='geometry'){
       orbit(center,look.yaw-.03,clamp(look.pitch+.119,-1.28,1.23),
          clamp(17.8*clamp(1/g.camera.aspect,1,2.13)/look.zoom,6.69,44),52)
       g.meter(project?'XYZW   →   XYZ':'W   '+w.toFixed(2))
    }
    return g.scene
 }}
}
