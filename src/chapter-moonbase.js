// The observatory stands on the level apron east of Hadley Rille.
// Geometry in the optical path is open, including the main pressure window.
function laboratory(g,pad){
 const {mat:m,box,rod,hoop,wire,mesh,group,batch,mark,tau}=g
 const base=group(pad,[3.8,0,-1.4]),shell=group(base,[0,2.27,0]),r=2.06
 const hull=m.alloy(0xe3e2d7,.29,.48,{map:m.plates,side:g.DoubleSide})
 mesh(shell,new g.CylinderGeometry(r,r,7.4,32,1,true),hull,[0,0,0],[Math.PI/2,0,0])
 for(let i=-3;i<=3;i++){
    const z=i*1.04
    hoop(shell,i===-1||i===3?m.orange:m.steel,[0,0,z],r,.067)
    hoop(shell,m.black,[0,0,z-.092],r,.025)
 }
 for(const end of [-1,1]){
    mesh(shell,new g.RingGeometry(end===1?.89:1.36,2.08,48),hull,[0,0,end*3.69])
    hoop(shell,m.dark,[0,0,end*3.7],2.021,.134)
    hoop(shell,end===-1?m.steel:m.orange,[0,0,end*3.71],end===-1?1.37:.958,.085)
    for(let j=0;j<32;j++){
       const a=j*tau/32,x=1.832*Math.cos(a),y=1.832*Math.sin(a)
       rod(shell,m.steel,[x,y,3.645*end],[x,y,3.75*end],.048,.043,6)
    }
 }
 // Recessed airlock, captive wheel and stencilled warning band.
 rod(shell,m.dark,[0,0,3.57],[0,0,3.75],.899,.9,32)
 rod(shell,m.white,[0,0,3.74],[0,0,3.818],.81,.771,12)
 hoop(shell,m.orange,[0,-.145,3.94],.3,.029)
 for(let i=0;i<4;i++){
    const a=i*tau/4
    rod(shell,m.dark,[0,-.145,3.83],[.3*Math.cos(a),-.145+.3*Math.sin(a),3.94],.026)
 }
 mark(shell,'HADLEY  1',[0,1.333,3.702],1.37,.338)
 mark(shell,'AIRLOCK',[0,.426,3.821],.68,.172,null,'#fff5dd','#bc4813')
 for(const x of [-1,1]){
    for(let i=0;i<3;i++){
       const z=i*2.83-2.83
       rod(base,m.steel,[x*1.22,.88,z],[x*1.79,.13,z],.113)
       rod(base,m.black,[x*1.79,-.16,z],[x*1.79,.16,z],.334,.197)
       box(base,m.orange,[x*1.41,.665,z],[.22,.46,.24],[0,0,x*.72],.023)
       rod(base,m.white,[x*1.96,1.49,z-.99],[x*1.96,1.49,z+1],.072)
       rod(base,m.steel,[x*2,1.62,z-.99],[x*2,1.62,z+1],.048)
    }
    wire(base,m.orange,[[x*.78,1.64,3.83],[x*.78,1.75,4.43],[x*.78,.63,6.06],[x*.78,.02,6.11]],.037)
    rod(base,m.dark,[x*.727,1.3,3.65],[x*.727,.01,6.13],.063)
    for(let i=0;i<3;i++)box(shell,m.mint,[x*1.277,.4-i*.4,3.71],[.12,.212,.026])
    box(base,m.gold,[x*1.19,4.03,.9],[.31,.38,2.09],null,.083)
    rod(base,m.steel,[x*1.19,4.19,1.84],[x*1.19,5.98,1.84],.029,.012)
 }
 for(let i=0;i<8;i++){
    const pos=[0,1.281-i*.165,3.832+i*.297]
    box(base,m.steel,pos,[1.53,.079,.366],null,.021)
    box(base,m.orange,[0,pos[1]+.013,pos[2]+.18],[1.5,.042,.016])
 }
 batch(shell);batch(base)

 const room=group(base),wall=group(room),screens=[]
 box(wall,m.dark,[0,.981,0],[3.15,.12,7.35])
 for(let j=-4;j<=4;j++){
    box(wall,m.steel,[0,1.055,j*.804],[3.12,.044,.778],null,.014)
    for(const x of [-.92,.92])box(wall,m.orange,[x,1.08,j*.804],[.05,.01,.75])
 }
 for(const sign of [-1,1]){
    for(let j=-2;j<=2;j++){
       const z=j*1.23
       box(wall,m.white,[1.47*sign,1.63,z],[.556,1.15,1.196],null,.074)
       box(wall,m.dark,[1.179*sign,1.75,z],[.053,.691,1.085],null,.021)
       for(let i=0;i<6;i++)box(wall,i%3?m.mint:m.orange,[1.142*sign,1.47,z-.397+.157*i],[.021,.049,.087])
       const panel=mesh(room,new g.PlaneGeometry(.966,.423),m.flat(0xffffff,{map:g.paint(384,168,c=>{
          c.fillStyle='#041a29';c.fillRect(0,0,384,168)
          c.font='bold 17px monospace';c.fillStyle='#e1f5ff';c.fillText('LR / 0'+(3+j)+'    18° 26′ N',14,25)
          for(let x=0;x<350;x++){
             const h=18+15*Math.sin(x*.043+j)+9*Math.cos(x*.33+j)
             c.fillStyle='#27819d';c.fillRect(x+16,148-h,1,h)
             c.fillStyle='#98ffed';c.fillRect(x+16,78+24*Math.sin(x*.052+2*j),2,3)
          }
       })}),[1.146*sign,1.804,z],[0,-sign*Math.PI/2,0])
       screens.push(panel)
       box(wall,m.ice,[sign*.69,4.062,z],[.114,.068,1.122],[0,0,sign*-.349])
    }
    rod(wall,m.orange,[sign*.94,3.87,-3.36],[sign*.94,3.87,3.36],.046)
 }
 for(let j=-3;j<=3;j++)hoop(wall,m.dark,[0,2.27,j*1.071],1.993,.057)
 for(let j=-1;j<=1;j++)g.place(room,new g.PointLight(0xabddff,4.6,4.8),[0,3.69,j*2.55])
 hoop(wall,m.ice,[0,2.27,-3.59],1.431,.021)
 batch(wall)
 return room
}
function telescope(g,pad){
 const {group,box,rod,hoop,mesh,mark,mat:m,tau,batch}=g
 const pier=group(pad,[-4.35,0,-2.2])
 for(let i=0;i<4;i++){
    const a=(i+.5)*tau/4,x=1.41*Math.cos(a),z=1.41*Math.sin(a)
    rod(pier,m.black,[x,-.32,z],[x,.21,z],.334,.19)
    rod(pier,m.steel,[x,.21,z],[x*.58,1.362,z*.58],.138)
    rod(pier,m.orange,[x*.873,.526,z*.873],[x*.687,1.022,z*.687],.149)
    rod(pier,m.dark,[x,.21,z],[-x*.58,1.362,z*.58],.063)
 }
 rod(pier,m.dark,[0,1.166,0],[0,1.617,0],1.421,1.358,40)
 rod(pier,m.orange,[0,1.431,0],[0,1.54,0],1.428,1.428,40)
 const fork=group(pier,[0,1.67,0])
 rod(fork,m.white,[0,-.1,0],[0,.354,0],1.29,1.25,32)
 for(const side of [-1,1]){
    box(fork,m.white,[side*1.11,1.09,0],[.37,1.88,.841],null,.105)
    box(fork,m.dark,[side*1.312,1.09,0],[.04,1.49,.579])
    rod(fork,m.steel,[side*.83,1.998,0],[side*1.389,1.998,0],.367,.337,32)
    rod(fork,m.orange,[side*1.4,1.998,0],[side*1.469,1.998,0],.239,.225,24)
    g.wire(fork,m.black,[[side*1.27,.58,.1],[side*1.36,.891,.61],[side*1.34,1.63,.612],[side*1.09,2,.255]],.041)
 }
 const tube=group(fork,[0,2,0])
 for(let k=0;k<2;k++){
    const a=k?1.15:-2.67,b=k?2.21:-.076
    rod(tube,k?m.gold:m.white,[0,0,a],[0,0,b],.931,.878,36)
    for(let i=0;i<5;i++)hoop(tube,i===1?m.orange:m.dark,[0,0,a+i*(b-a)/4],.931-i*.014,.047)
 }
 for(let i=0;i<12;i++){
    const a=tau*i/12,u=.887*Math.cos(a),v=.887*Math.sin(a)
    rod(tube,m.steel,[u,v,-.22],[u,v,1.23],.027)
    rod(tube,m.steel,[u,v,-.22],[.887*Math.cos(a+.524),.887*Math.sin(a+.524),1.23],.027)
    rod(tube,m.black,[u,v,2.04],[u,v,2.27],.053)
 }
 rod(tube,m.lens,[0,0,-2.68],[0,0,-2.692],.838,.828,48)
 rod(tube,m.dark,[0,0,2.212],[0,0,2.798],.64,.413,36)
 rod(tube,m.steel,[0,0,2.743],[0,0,2.886],.461,.423,24)
 rod(tube,m.black,[0,0,2.875],[0,0,3.131],.325,.289,24)
 mark(tube,'H–01',[0,0,3.134],.46,.131)
 batch(tube);batch(fork);batch(pier)
 return (az,el)=>{fork.rotation.y=-az;tube.rotation.x=el}
}
function yard(g,pad){
 const {group,box,hoop,rod,mark,mat:m,batch,mesh,tau}=g
 const rover=group(pad,[-3.6,0,4.6],[0,-.57,0])
 box(rover,m.gold,[0,.715,0],[1.79,.496,2.816],null,.086)
 box(rover,m.white,[0,.97,0],[1.87,.198,2.915],null,.072)
 for(const x of [-1,1]){
    for(const z of [-1.24,0,1.24]){
       rod(rover,m.steel,[x*.542,.761,z+.273],[x*1.09,.45,z],.082)
       hoop(rover,m.dark,[x*1.09,.45,z],.354,.118,[0,Math.PI/2,0])
       rod(rover,m.white,[x*1.11,.45,z],[x*1.241,.45,z],.298,.215,24)
       rod(rover,m.orange,[x*1.237,.45,z],[x*1.27,.45,z],.157,.156)
       for(let j=0;j<16;j++){
          const a=j*tau/16
          box(rover,m.black,[x*1.09,.45+.455*Math.cos(a),z+.455*Math.sin(a)],[.239,.033,.068],[a,0,0])
       }
    }
    box(rover,m.blue,[.438*x,1.104,.271],[.846,.081,2.05])
    box(rover,m.ice,[.66*x,.782,1.422],[.31,.109,.046])
    box(rover,m.steel,[.62*x,1.236,-1.089],[.398,.509,.534],null,.04)
 }
 mark(rover,'L–03',[0,.713,1.413],.635,.154)
 rod(rover,m.white,[0,.991,-1.19],[0,2.225,-1.19],.071)
 box(rover,m.orange,[0,2.207,-1.19],[.806,.279,.31],null,.046)
 for(let x of [-.29,.29])rod(rover,m.lens,[x,2.216,-1.05],[x,2.216,-.96],.101)
 batch(rover)
 const farm=group(pad,[.02,0,-8.8])
 for(const x of [-7.7,-4.55,-1.4,1.75,4.9,8.05]){
    rod(farm,m.steel,[x,-1.94,0],[x,1.18,0],.056)
    box(farm,m.dark,[x,1.183,0],[3.079,.094,1.845],[.46,0,0])
    mesh(farm,new g.PlaneGeometry(2.97,1.773),m.blue,[x,1.236,.029],[-1.111,0,0])
 }
 batch(farm)
}
export function build(g){
 const {V,panel,look,view,s,clamp,ambience,flash,orbit}=g
 const az=-.184,el=.235
 const site={...g.moonWorld,skyBody:[az,el],light:[-.73,.32,.63]}
 const land=g.terrain(site),room=laboratory(g,land.layer),track=telescope(g,land.layer)
 yard(g,land.layer)
 const walk=new g.Walker(site)
 walk.solids=[...land.solids,[-4.35,-2.2,1.63],[-3.6,4.6,1.71],[3.8,3.63,1.19]]
 for(let i=-4;i<=2;i+=1.32)walk.solids.push([3.8,i,2.29])
 for(let x=-8.7;x<=9;x+=1.2)walk.solids.push([x,-8.8,.87])
 walk.pos.set(.14,0,7.58)
 const eye=new V(),target=new V()
 let mode='wide',age=0,hop=false,focus=0,stride=0,deep=false,photo
 const base=['cvDeck',()=>choose('wide')],lab=['cvLab',()=>choose('room')],scope=['cvScope',()=>choose('optics'),'KeyT']
 const outside=['cvWalk',()=>choose('walk')],toEarth=['cvLand',()=>g.go('earth')]
 function choose(next){
    flash(.54);look.home();age=0;mode=next;hop=false
    if(mode==='optics')deep=false
    if(mode==='room')g.cue('hatch')
    ambience(mode==='room'?.87:.24,0,0,true)
    controls()
 }
 function controls(failed=false){
    if(mode==='wide')panel('cvMoonSub','cvDrag',[scope,outside,lab,['cvMoonReturn',()=>g.go('moon')],g.next])
    if(mode==='room')panel('cvLabInside','cvDrag',[scope,outside,base])
    if(mode==='walk')panel('cvMoon','cvFloor',[
       ['cvHop',()=>{hop=true},'Space'],scope,lab,base],{stick:true})
    if(mode==='optics'){
       panel('cvLunar',failed?'cvPhotoFailed':'cvDrag',[
          ['cvShot',()=>g.pushPhoto(review),'KeyB'],
          [deep?'cvLimb':'cvAim',()=>{deep=!deep;look.home();controls()},'KeyT'],
          ['cvFrame',look.home,'KeyR'],base],{lens:true})
    }
 }
 function review(data){
    if(!data)return controls(true)
    photo=data;mode='review';g.cue('hatch')
    panel('cvReview','cvLunar',[['cvSend',send],['cvRedo',()=>{mode='optics';controls()}],
       ['cvSave',()=>g.saveImage(data,'Hadley')]],{photos:[[data,'cvLunar']]})
 }
 function send(){
    const f=g.transmit('moonbase',photo,{deep,yaw:look.yaw,pitch:look.pitch,zoom:look.zoom})
    mode='sent';g.cue('arrival')
    const first=g.readFrame()
    panel('cvReceived',f.temporary?'cvTemporary':'cvScreenHint',[
       [first?'cvPair':'cvScreen',()=>g.start('homecoming','archive')],toEarth,scope,g.next,g.exit],
       {photos:[[photo,'cvLunar']]})
 }
 function sight(a,h,fov){
    target.set(Math.sin(a),Math.tan(h),-Math.cos(a)).add(eye)
    view(eye,target,fov)
 }
 choose('wide')
 return {get mode(){return mode},tick(dt,t){
    age+=dt
    room.visible=mode==='room'
    const optical=!['wide','room','walk'].includes(mode)
    const vertical=clamp(.184+look.pitch,-1.38,1.49)
    const yaw=look.yaw
    if(mode==='wide'){
       const width=clamp(1.18/g.camera.aspect,1,2.25)
       orbit([0,3.05,0],-.04+yaw+.16*(1-s(age,0,12)),clamp(.045+.057*(1-s(age,0,12))+look.pitch,-.036,1.38),
          17.3*width/Math.min(look.zoom,1.49),49)
    }else if(mode==='walk'){
       walk.update(dt,look.x,look.y,yaw,look.key('ShiftLeft'),hop,t);hop=false
       if(walk.ground)stride+=walk.speed*dt
       if(walk.launched||walk.landed)g.cue('step')
       eye.copy(walk.pos);eye.y+=1.647+.027*Math.sin(stride*3.54)
       sight(yaw,vertical-.1,65/look.zoom)
       g.meter('0.165 g   /   '+walk.air.toFixed(1)+' m')
    }else if(mode==='room'){
       eye.set(3.8,1.95,-1.36);sight(yaw+az*.45,vertical-.058,68/look.zoom)
    }else{
       const a=az+clamp(yaw,-1.21,1.21)*.35,h=clamp(el+(deep?0:-.089)+look.pitch*.38,-.132,.89)
       eye.set(-4.35,3.67,-2.2).addScaledVector(target.set(Math.sin(a),Math.tan(h),-Math.cos(a)).normalize(),3.33)
       sight(a,h,(deep?16:36)*Math.max(1,.78/g.camera.aspect)/look.zoom)
       if(mode==='optics')g.meter('AZ '+((360+a*180/Math.PI)%360).toFixed(1)+'°    EL '+(h*180/Math.PI).toFixed(1)+'°')
       track(a,h)
    }
    if(!optical){
       focus=g.damp(focus,1,1.01,dt)
       track(az+.91*(1-focus),el+.153*(1-focus))
    }
    return land.draw(t,dt,mode==='walk'?walk.pos:[0,0,0],.14)
 }}
}
