// A speculative Hainan waterfront. The seaward promenade, three rail stops
// and offshore launch complex use one local coordinate system in metres.
const half=Math.PI/2,tau=Math.PI*2,waterline=-2.45
const sides=[-1,1]
function bay(g){
 const {scene,mesh,camera}=g
 g.sky.visible=false
 scene.fog=new g.FogExp2(0xe3bc9a,.00218)
 const uniforms={field:{value:g.noise},sunward:{value:new g.V()},time:{value:0},dark:{value:0},
    reflected:{value:null},vp:{value:new g.Matrix()},live:{value:0},upper:{value:0}}
 const atmosphere=g.field+`
 uniform vec3 sunward;uniform float dark,time,upper;
 vec3 air(vec3 d){
    float y=max(.0,d.y),mu=max(0.,dot(d,sunward));
    vec3 zenith=mix(vec3(.045,.27,.66),vec3(.003,.008,.059),dark);
    vec3 horizon=mix(vec3(1.14,.714,.437),vec3(.16,.094,.205),dark);
    vec3 sky=mix(zenith,horizon,exp(-y*5.));
    sky+=vec3(.66,.34,.135)*pow(mu,9.)*(1.-dark*.86);
    sky=mix(sky,sky*vec3(.032,.055,.165),upper*smoothstep(.02,.6,y));
    return sky;
 }
 `
 const sky=mesh(scene,new g.SphereGeometry(7200,36,24),new g.ShaderMaterial({
    side:g.BackSide,depthWrite:false,uniforms,
    vertexShader:`varying vec3 dir;void main(){dir=position;gl_Position=projectionMatrix*modelViewMatrix*vec4(position,1.);}`,
    fragmentShader:atmosphere+`
    varying vec3 dir;
    void main(){
       vec3 d=normalize(dir);float sun=max(0.,dot(d,sunward)),y=max(.003,d.y);
       vec3 sky=air(d);
       vec3 p=vec3(d.xz/(y+.086),.53)*1.68;p.x+=.009*time;
       float f=fbm(p*vec3(.98,.49,.725));
       float cl=smoothstep(.481,.682,f)*smoothstep(.025,.24,y)*(1.-upper);
       vec3 cumulus=mix(vec3(1.55,1.16,.819),vec3(.341,.463,.606),smoothstep(.488,.69,f));
       cumulus+=vec3(1.73,.88,.43)*pow(sun,8.);
       sky=mix(sky,cumulus*mix(1.,.082,dark),.84*cl);
       float edge=distance(d,sunward);
       sky+=(1.-.97*cl)*(1.-dark)*vec3(1.,.75,.444)*(7.*(1.-smoothstep(.018,.0205,edge))+.054/(.001+edge*edge*8.));
       vec3 moon=normalize(vec3(-.55,.403,-.86));
       float lunar=distance(d,moon);
       sky+=vec3(.56,.71,.98)*dark*(.006/(.018+lunar)+1.-smoothstep(.023,.025,lunar))*(1.-cl);
       vec3 star=floor(d*586.);
       float mask=fract(sin(dot(star,vec3(24.63,49.1,75.73)))*4539.19);
       sky+=step(.9987,mask)*smoothstep(.18,.5,y)*(1.-cl)*max(upper,dark)*.65;
       gl_FragColor=vec4(sky,1.);
       #include <tonemapping_fragment>
       #include <colorspace_fragment>
    }`
 }))
 sky.frustumCulled=false;sky.renderOrder=-12
 const water=mesh(scene,new g.PlaneGeometry(3800,3800),new g.ShaderMaterial({
    uniforms,vertexShader:`varying vec3 p;
    void main(){
       vec4 q=modelMatrix*vec4(position,1.);p=q.xyz;
       gl_Position=projectionMatrix*viewMatrix*q;
    }`,fragmentShader:atmosphere+`
    varying vec3 p;
    uniform sampler2D reflected;uniform mat4 vp;uniform float live;
    float h(vec2 q){
       float a=noise3(vec3(q*vec2(.41,1.056)+time*.25,time*.123));
       float b=noise3(vec3(q.yx*vec2(3.17,1.288)-time*.41,2.57+time*.2));
       return a+.3*b;
    }
    void main(){
       vec3 v=cameraPosition-p;float d=length(v);v/=d;
       vec2 q=p.xz;
       q.y+=.22*sin(.796*q.x+time);
       float k=.034+.00083*d,wave=h(q);
       vec2 slope=(wave-vec2(h(q+vec2(k,0.)),h(q+vec2(0.,k))))/k;
       vec3 n=normalize(vec3(slope.x*.072+.007*cos(.319*p.z+time),1.,slope.y*.084));
       vec3 ray=reflect(-v,n);
       float f=.053+.87*pow(1.-max(0.,dot(n,v)),3.37);
       vec3 reflection=air(ray);
       if(live>.0){
          vec4 projected=vp*vec4(p,1.);
          vec2 uv=.5+.5*projected.xy/max(.0001,projected.w);
          uv+=vec2(n.x*.174,n.z*.23)*(1.-smoothstep(110.,490.,d));
          vec2 fade=min(uv,1.-uv);
          float weight=live*smoothstep(0.,.042,min(fade.x,fade.y))*step(.0,projected.w);
          reflection=mix(reflection,texture2D(reflected,uv).rgb,weight);
       }
       vec3 body=mix(vec3(.011,.308,.321),vec3(.009,.103,.166),smoothstep(2.,51.,d));
       body*=1.-.88*dark;
       vec3 col=mix(body,reflection,f);
       float spec=max(.0,dot(ray,sunward));
       col+=vec3(1.,.69,.348)*(9.*pow(spec,1630.)+.84*pow(spec,102.))*(1.-dark);
       float wake=smoothstep(.545,.85,wave)*exp(-abs(p.z+7.)*.82);
       col+=wake*.55;
       col=mix(col,air(normalize(p-cameraPosition)),smoothstep(185.,1100.,d));
       gl_FragColor=vec4(col,1.);
       #include <tonemapping_fragment>
       #include <colorspace_fragment>
    }`
 }),[0,waterline,0],[-half,0,0])
 const reflect=g.planar(g,water,waterline,uniforms)
 const morning=new g.Color(0xe6c2a4),twilight=new g.Color(0x3b4668)
 const dawn=new g.Color(0xffd3a1),night=new g.Color(0x9db9ff)
 const hemi=scene.children.find(o=>o.isHemisphereLight)
 return (time,dark)=>{
    uniforms.time.value=time;uniforms.dark.value=dark
    uniforms.upper.value=g.s(camera.position.y,48,314)
    const sun=uniforms.sunward.value.set(.324,.371-dark*.463,-.854).normalize()
    sky.position.copy(camera.position)
    scene.fog.color.copy(morning).lerp(twilight,dark)
    scene.fog.density=.00202+.0003*dark
    g.sun.color.copy(dawn).lerp(night,dark)
    g.sun.intensity=4.13*(1.-dark)+.23
    g.rim.intensity=.65-.43*dark
    g.rim.position.set(-2,3,2)
    hemi.intensity=1.36-.81*dark
    scene.environmentIntensity=.68-.43*dark
    g.light(camera.position,[sun.x,Math.max(.17,sun.y),sun.z],g.quality.mobile?24:39)
    reflect()
 }
}

// Painted ceramic mullions and lit interiors share a window grid. A twisted
// perimeter mesh keeps glazing vertical between floor slabs, including at
// the setbacks of the two landmark towers.
function city(g){
 const {group,rod,box,beam,mesh,hoop,stamp,pack,mat:m,paint}=g
 const rng=g.seeded(847318),built=group(g.scene),spires=group(g.scene)
 const shell=m.alloy(0xebe4d4,.46,.304),edge=m.alloy(0x9faba8,.62,.255)
 const frames=m.alloy(0x1f3541,.61,.44)
 const atlas=[]
 for(let i=0;i<4;i++){
    const color=paint(512,768,c=>{
       c.fillStyle='#122635';c.fillRect(0,0,512,768)
       for(let row=0;row<24;row++)for(let col=0;col<16;col++){
          const x=col*32,y=row*32
          const v=rng()*21+25,lift=14*rng()
          c.fillStyle='hsl('+(189+i*8)+',34%,'+v+'%)';c.fillRect(x+1,y+1,30,29)
          c.fillStyle='#bdd9ec66';c.fillRect(x+1,y+1,30,lift)
          c.fillStyle='#14202d88';c.fillRect(x+1,y+23,30,7)
          if(col%4===0){c.fillStyle='#b2c1c8';c.fillRect(x,y,3,32)}
          if(row%6===0){c.fillStyle='#86939e';c.fillRect(x,y+29,32,3)}
       }
    })
    const windows=paint(512,768,c=>{
       c.fillStyle='#050a19';c.fillRect(0,0,512,768)
       for(let row=0;row<24;row++)for(let col=0;col<16;col++){
          const x=col*32,y=row*32
          if(rng()>.51)continue
          c.fillStyle=rng()<.57?'#ffa86c':'#9aeaff'
          c.globalAlpha=.32+rng()*.67
          c.fillRect(x+3,y+6,27,13+rng()*7)
          c.fillStyle='#0a2840';c.fillRect(x+12,y+7,2,24)
          c.fillRect(x+3,y+15,27,2)
       }
    })
    for(const t of [color,windows])if(t)t.wrapS=t.wrapT=g.RepeatWrapping
    atlas.push(m.alloy([0xc0eafe,0xd9edff,0x9ecad8,0xc3c6d3][i],.52,.235,{
       map:color,emissiveMap:windows,emissive:0xfff2e4,emissiveIntensity:.1,
       side:g.DoubleSide,envMapIntensity:1.35
    }))
 }
 function tower(x,z,height,r,type,hero=false){
    const root=group(spires,[x,-2.8,z])
    const n=hero?20:10,levels=hero?18:6,twist=(type%2?-1:1)*(.13+rng()*.88),shift=hero?Math.sign(-42-x)*.266:rng()*.097
    const pos=[],uv=[],idx=[]
    const path=(a,h)=>{
       const span=r*(1-.37*h+.071*Math.sin(h*5.8+type)+(hero?.171*Math.cos(h*6.33):0))
       const theta=a+h*twist
       return [Math.sin(theta)*span+shift*height*h*h,h*height,Math.cos(theta)*span*(type===2?.61:.888)]
    }
    for(let j=0;j<=levels;j++){
       const h=j/levels
       for(let i=0;i<=n;i++){
          const a=i*tau/n
          pos.push(...path(a,h));uv.push(i/n*Math.ceil(r*.212),h*height/72)
          if(i<n&&j<levels){
             const a=j*(n+1)+i,b=a+n+1
             idx.push(a,a+1,b,a+1,b+1,b)
          }
       }
       if(hero&&j>0&&j%3===0){
          for(let i=0;i<n;i++)beam(root,j===15?m.warm:shell,path(i*tau/n,h),path((i+1)*tau/n,h),.69,.85)
       }
    }
    const geom=new g.BufferGeometry()
    geom.setAttribute('position',new g.Attribute(pos,3));geom.setAttribute('uv',new g.Attribute(uv,2));geom.setIndex(idx)
    geom.computeVertexNormals()
    mesh(root,geom,atlas[type])
    const top=[shift*height,height,0]
    rod(root,frames,[top[0],height-.34,0],top,r*.62,r*.59,16)
    if(!hero&&rng()<.46){
       rod(root,edge,top,[top[0],height+height*.14,0],r*.105,.14)
       box(root,m.warm,[top[0],height+height*.14,0],[.38,.36,.38])
    }
    if(hero){
       for(let j=0;j<n;j+=4){
          const line=Array.from({length:10},(_,i)=>path(j*tau/n,i/9))
          g.wire(root,shell,line,.591)
       }
       rod(root,shell,top,[top[0]*1.18,height+11.48,0],.891,.217)
    }
 }
 for(let i=-8;i<7;i++){
    const x=-36+i*34
    const z=-135-20*rng()
    if(i!==0&&Math.abs(i)>=2){
       const h=12+38*rng()
       tower(x,z,h,6+rng()*7,Math.floor(rng()*4))
    }
    for(let j=0;j<3;j++){
       const p=x+19*rng(),d=z-89-j*47
       const h=(27+rng()*86)*(p>7&&p<94?.466:1)
       tower(p,d,h,11+5*rng(),Math.floor(rng()*4))
    }
 }
 // A city across the water and an inhabited pair of bowed towers.
 // A continuous stepped sea wall, with the lower storeys set back from it.
 // Each strip inherits the same evening window lighting as the towers.
 box(built,frames,[-23,-1.77,-226],[601,5.32,169])
 box(built,m.gunmetal,[-6,-2.36,-147],[491,4.11,33])
 const quay=g.seeded(619453)
 for(let j=0;j<42;j++){
    const x=-238+j*11.33,cap=3.1+2.98+1.5*rng(),d=19+rng()*9
    const front=-148+d*.5,height=cap+quay()*3.2
    box(built,frames,[x,.32,-148],[11.19,1.61,d+.6])
    const facade=box(built,atlas[j%4],[x,(1+height)*.5,-148],[10.78,height-1,d])
    const uv=facade.geometry.attributes.uv
    for(let k=0;k<uv.count;k++)uv.setXY(k,uv.getX(k)*.58,uv.getY(k)*.175+.127*j)
    for(const y of [1.32,height*.62,height]){
       box(built,j%4?edge:shell,[x,y,-148],[11.05,.32,d+.54])
    }
    for(const s of sides)box(built,shell,[x+s*4.62,height*.5,front+.06],[.34,height,.46])
    if(j%3===0)box(built,m.mint,[x,height-.19,front+.29],[9.83,.12,.096])
    if(j%5===0)box(built,edge,[x,height+.69,-147],[6.73,1.16,5.12])
 }
 for(let j=0;j<84;j++){
    const x=-242+j*5.7
    box(built,j%5?edge:m.safety,[x,-1.63,-130.322],[.72,3.08,.673])
    if(j%4===1)box(built,m.warm,[x,-.01,-130.31],[.56,.153,.541])
 }
 for(const side of sides){
    const x=-42+side*36.4
    tower(x,-124,92.5,14.93,side<0?0:1,true)
    rod(built,m.gunmetal,[x,-4,-124],[x,-.66,-124],22.61,22.45,40)
    rod(built,shell,[x,-.72,-124],[x,-.18,-124],22.55,22.37,40)
    const lobby=rod(built,atlas[2],[x,-.19,-124],[x,3.49,-124],21.75,19.02,48)
    const uv=lobby.geometry.attributes.uv
    for(let k=0;k<uv.count;k++)uv.setXY(k,uv.getX(k)*5,uv.getY(k)*.12)
    rod(built,shell,[x,2.56,-124],[x,3.28,-124],21.58,20.84,40)
    for(let k=0;k<28;k++){
       const a=tau*k/28
       rod(built,edge,[x+22.18*Math.cos(a),-.23,-124+22.18*Math.sin(a)],[x+20.09*Math.cos(a),2.69,-124+20.09*Math.sin(a)],.206,.179,7)
    }
    for(let j=0;j<3;j++)rod(built,frames,[x,3.3+j*1.7,-124],[x,4+j*1.7,-124],19.07-j,18.233-j,36)
    beam(built,shell,[x,5,-124],[-42+side*23.8,32,-122],2.72,1.58)
    beam(built,shell,[-42+side*26,42,-122],[-42+side*15,71,-124],1.55,2.94)
 }
 for(const r of [23.97,26.58]){
    hoop(built,shell,[-42,47.26,-120],r,1.04,null,tau,96)
    hoop(built,m.mint,[-42,47.26,-118.98],r,.155,null,tau,96)
 }
 for(let j=0;j<48;j++){
    const a=j*tau/48,x=Math.cos(a),y=Math.sin(a)
    rod(built,edge,[-42+x*24,47.26+y*24,-120],[-42+x*26.51,47.26+y*26.51,-120],.206)
 }
 box(built,frames,[-42,20.15,-120],[62,3.64,6.08])
 box(built,m.windows,[-42,20.41,-116.94],[57,2.39,.13])
 // A second skyline and floating viaducts remain visible from the train.
 for(let i=0;i<19;i++){
    const x=-160+i*19
    box(built,i%3?m.gunmetal:frames,[x,-1.787,85],[18.97,5.9,66])
    tower(x,68+rng()*49,24+rng()*62,6+rng()*7,i%4)
 }
 for(const z of [-100,46]){
    box(built,edge,[-24,11.33,z],[479,1.508,3.478])
    box(built,m.mint,[-24,11.574,z+(z<0?1.742:-1.742)],[473,.146,.071])
    for(let i=-8;i<8;i++){
       const x=i*27
       rod(built,shell,[x,-4,z],[x,10.991,z],1.14,.6)
       for(const side of sides)beam(built,shell,[x,4.253,z],[x+side*7.27,10.7,z],.891,.962)
    }
 }
 pack(built);pack(spires)
 for(const o of [...built.children,...spires.children])o.castShadow=false
 // Streamlined commuter pods on two levels of the aerial transit grid.
 const pod=new g.Group()
 g.loft(pod,shell,[[-5,.17,.18],[-2,1.17,.875],[2.42,1.231,.765],[4.29,.714,.546]])
 g.loft(pod,m.lens,[[-4.36,.47,.14,.18],[-1.75,1.13,.397,.531],[1.35,1.074,.326,.514]])
 for(const side of sides){
    beam(pod,edge,[0,-.12,-1.14],[side*2.673,.29,2.623],.852,.164)
    rod(pod,frames,[side*2.013,.207,1.21],[side*2.013,.207,3.27],.273,.426)
    rod(pod,m.mint,[side*2.013,.207,3.27],[side*2.013,.207,3.34],.28)
 }
 const pods=stamp(g.scene,pod,Array.from({length:14},()=>[0,0,0]))
 const pose=new g.Object3D()
 return (t,dark)=>{
    for(const mat of atlas)mat.emissiveIntensity=.083+dark*1.69
    for(let i=0;i<14;i++){
       const dir=i%2?1:-1,v=(t*(7+i%5*3.4)+i*211)%382
       pose.position.set((v-191)*dir,14.8+(i%4)*3.82+1.83*Math.cos(.023*v+i),-54-(i%5)*13.6+9*Math.sin(v*.013+i))
       pose.rotation.set(0,-dir*half+.107*Math.cos(v*.013+i),.057*Math.sin(v*.013+i),'YXZ')
       pose.scale.setScalar(.45+.11*(i%4));pose.updateMatrix()
       for(const o of pods.children)o.setMatrixAt(i,pose.matrix)
    }
    for(const o of pods.children){o.instanceMatrix.needsUpdate=true;o.frustumCulled=false}
 }
}

const hubs=[-44,18,80]
function promenade(g){
 const {mat:m,box,rod,hoop,group,mesh,beam,stamp,pack,paint}=g
 const pier=group(g.scene),dressing=group(g.scene),beds=[]
 const rng=g.seeded(247089)
 const ribs=m.alloy(0xf5eddf,.34,.43),silver=m.alloy(0x89aab9,.84,.21)
 const slate=m.alloy(0x284655,.55,.38)
 const oak=m.alloy(0xa15e36,.23,.59)
 const deckmap=paint(1024,1024,(c,w)=>{
    c.fillStyle='#575550';c.fillRect(0,0,w,w)
    for(let i=0;i<8;i++)for(let j=0;j<8;j++){
       const x=i*128,y=j*128,d=53+Math.floor(rng()*9)
       c.fillStyle='hsl(31,14%,'+d+'%)';c.fillRect(x+1,y+1,126,126)
       c.fillStyle='#fff7e58c';c.fillRect(x+1,y+1,126,1)
       c.fillStyle='#3e404067';c.fillRect(x+1,y+126,126,1)
       for(let k=0;k<600;k++){
          c.fillStyle=k%2?'#11233024':'#faf7e11c'
          c.fillRect(x+126*rng(),y+126*rng(),1+2*rng(),1.6)
       }
    }
 })
 if(deckmap)deckmap.wrapS=deckmap.wrapT=g.RepeatWrapping
 const stone=m.alloy(0xe7dfd5,.073,.72,{map:deckmap,bumpMap:deckmap,bumpScale:.029})
 function paving(x,z,w,d,r=0){
    const geom=r?new g.CircleGeometry(r,72):new g.PlaneGeometry(w,d)
    const {uv,position}=geom.attributes
    for(let i=0;i<uv.count;i++)uv.setXY(i,(position.getX(i)+x)*.113,(position.getY(i)-z)*.113)
    mesh(pier,geom,stone,[x,r?.008:0,z],[-half,0,0])
 }
 paving(18,2.488,154,17)
 box(pier,slate,[18,-.723,2.488],[154,1.37,17])
 for(const x of [-58.974,94.974]){
    box(pier,ribs,[x,.51,2.488],[.27,1.052,17])
    box(pier,silver,[x,1.142,2.488],[.119,.087,17])
 }
 const posts=[]
 for(let i=0;i<10;i++){
    const x=-54+i*16
    rod(pier,slate,[x,-3.47,0],[x,-.517,0],2.713,3.98,16)
 }
 function barrier(x,z,dx,dz,n){
    for(let i=0;i<=n;i++){
       posts.push([x+dx*i/n,0,z+dz*i/n])
    }
    for(const y of [.29,.69,1.115])rod(pier,y>1?silver:slate,[x,y,z],[x+dx,y,z+dz],y>1?.046:.021,.021,8)
 }
 for(const side of sides){
    box(pier,slate,[18,.009,1.54+side*2.42],[153,.017,.23])
    box(pier,m.mint,[18,.019,1.54+side*2.42],[152.91,.009,.043])
 }
 const leaves=[],trunks=[]
 for(const [i,x] of hubs.entries()){
    const centre=-4,r=10.82
    rod(pier,slate,[x,-3.873,centre],[x,-.056,centre],6.18,r,72)
    paving(x,centre,0,0,r)
    hoop(pier,silver,[x,-.147,centre],r-.096,.136,[half,0,0],tau,96)
    const a=Math.acos(2/r)
    for(let j=-8;j<8;j++){
       const t=j*a/8,u=(j+1)*a/8
       const p=x+Math.sin(t)*r,q=centre-Math.cos(t)*r
       barrier(p,q,x+Math.sin(u)*r-p,centre-Math.cos(u)*r-q,1)
    }
    if(i<2)barrier(x+10.64,-5.97,40.72,0,19)
    if(i===0)barrier(-58.9,-5.97,4.26,0,2)
    if(i===2)barrier(90.64,-5.97,4.26,0,2)
    const label=['01   /   GARDENS','02   /   CENTRAL','03   /   LAUNCH'][i]
    const station=group(pier,[x,0,0])
    box(station,slate,[0,-.587,12.52],[21.424,1.09,3.308])
    paving(x,12.534,21.34,3.143)
    box(station,m.warm,[0,.019,13.739],[20.97,.028,.08])
    if(i<2)barrier(x+10.671,10.961,40.64,0,19)
    if(i===0)barrier(-58.9,10.961,4.21,0,2)
    if(i===2)barrier(90.67,10.961,4.22,0,2)
    // Arched array canopies are open above the central boarding lane.
    for(const side of sides){
       const a=side*7.35
       for(const z of [7.68,12.85]){
          rod(station,silver,[a,0,z],[a,1.36,z],.39,.221)
          for(const s of sides)beam(station,ribs,[a,1.12,z],[a+s*2.294,5.91,z],.23,.29)
          box(station,m.mint,[a,.91,z],[.51,.074,.51])
       }
       box(station,slate,[side*6.74,2.43,7.46],[1.77,2.66,.364],null,.087)
       g.consolePanel(station,[side*6.74,2.63,7.24],1.505,1.648,[0,Math.PI,0],'TERMINAL 0'+(i+1))
       g.mark(station,'0'+(i+1),[side*6.74,1.534,7.222],1.297,.426,[0,Math.PI,0],'#112c3b','#baffea')
    }
    for(let j=0;j<13;j++){
       const k=-.833+j*1.666/13,h=k+1.666/13
       const xx=15*Math.sin(k),yy=15*Math.cos(k)-5.36
       const X=15*Math.sin(h),Y=15*Math.cos(h)-5.36
       const mid=(k+h)*.5
       box(station,j%3?m.blue:ribs,[(xx+X)/2,(yy+Y)/2,11.6],[1.91,.159,9.612],[0,0,-mid])
       for(const z of [6.86,11.7,16.27]){
          beam(station,ribs,[xx,yy-.19,z],[X,Y-.19,z],.196,.331)
          if(z===6.86)beam(station,m.ice,[xx,yy-.413,z],[X,Y-.413,z],.086,.102)
       }
    }
    box(station,slate,[0,5.278,7.52],[7.23,1.653,.259],null,.068)
    g.mark(station,label,[0,5.278,7.369],6.992,1.396,[0,Math.PI,0],'#c0fff4','#0e2d40')
    for(const side of sides)rod(station,silver,[side*2.283,6,7.51],[side*2.283,9.306,7.51],.051)
    for(const side of sides){
       const bx=x+side*8.26
       // The planters frame the open boarding lane on both sides.
       for(const z of [-2.98,4.93]){
          const h=3.456+rng()*1.667
          trunks.push([bx,.44,z,0,.63*i,0,h/4])
          leaves.push([bx,h+.44,z,0,tau*rng(),0,.85+.43*rng()])
          beds.push([bx,z,1.82])
          rod(dressing,ribs,[bx,.026,z],[bx,.597,z],1.34,1.67,32)
          rod(dressing,slate,[bx,.6,z],[bx,.67,z],1.6,1.6,32)
          hoop(dressing,m.warm,[bx,.478,z],1.618,.04,[half,0,0])
          for(let j=0;j<14;j++){
             const a=j*tau/14
             box(dressing,oak,[bx+1.465*Math.sin(a),.713,z+1.465*Math.cos(a)],[.632,.115,.417],[0,a,0],.041)
          }
       }
    }
 }
 const post=new g.Group()
 box(post,slate,[0,.574,0],[.055,1.148,.071])
 box(post,m.mint,[0,.094,0],[.11,.151,.104])
 stamp(g.scene,post,posts)
 // Coconut palms have a fibrous bark with old petiole scars. A continuous
 // taper keeps the crown and roots attached when the trunk curves.
 const barkRandom=g.seeded(70915)
 const bark=paint(256,1024,(c,w,h)=>{
    c.fillStyle='#796651';c.fillRect(0,0,w,h)
    for(let j=0;j<36;j++){
       const y=j*h/36
       const grain=c.createLinearGradient(0,y,0,y+29)
       grain.addColorStop(0,'#443424');grain.addColorStop(.12,'#c4ac87')
       grain.addColorStop(.37,'#95836d');grain.addColorStop(1,'#705b45')
       c.fillStyle=grain;c.fillRect(0,y,w,29)
       for(let k=0;k<6;k++){
          c.beginPath()
          c.strokeStyle=k<3?'#493725c9':'#d9bf9377';c.lineWidth=.8+1.3*barkRandom()
          for(let i=0;i<=64;i++){
             const x=i*w/64
             c.lineTo(x,y+k*.88+3.4*Math.sin(tau*x/w+1.4*j)+.72*barkRandom())
          }
          c.stroke()
       }
    }
    for(let j=0;j<11200;j++){
       c.fillStyle=j%3?'#2e19102e':'#f0dcb745'
       c.fillRect(w*barkRandom(),h*barkRandom(),.32+barkRandom()*1.4,1+10*barkRandom())
    }
 })
 const trunk=new g.Group(),timber=m.alloy(0xe9dac8,.019,.94,{map:bark,bumpMap:bark,bumpScale:.038})
 const stem=new g.CylinderGeometry(.131,.226,4,16,40,true),p=stem.attributes.position
 for(let k=0;k<p.count;k++){
    const t=p.getY(k)*.25+.5
    const girth=1+.231*Math.exp(-t*14)+.227*Math.exp(-((t-.934)**2)*811)+.028*Math.sin(t*tau*12)
    p.setXYZ(k,p.getX(k)*girth+.245*Math.sin(t*Math.PI),4*t,p.getZ(k)*girth+.09*Math.sin(t*tau))
 }
 stem.computeVertexNormals()
 mesh(trunk,stem,timber)
 for(let j=0;j<10;j++){
    const a=2.4*j,h=3.79+.129*Math.cos(j*2)
    rod(trunk,timber,[.05,h-.12,0],[.38*Math.sin(a),h+.416,.38*Math.cos(a)],.101,.034,7)
 }
 stamp(g.scene,trunk,trunks,true)
 // Curved leaf ribbons with a cut-out fan of leaflets, a midrib and a
 // soft translucent underside. Instanced crowns keep shadows inexpensive.
 const fern=paint(256,512,c=>{
    c.fillStyle='#8ba65a';c.fillRect(123,0,10,512)
    for(let i=0;i<64;i++){
       const u=i/64,y=512*u,l=13+108*Math.sin(u*Math.PI)**.7
       for(const side of sides){
          const leafColor=c.createLinearGradient(128,y,128+side*l,y-44)
          const hue=89+rng()*17,lum=25+12*rng()
          for(const [offset,shade] of [[0,2],[.16,-6],[.74,5],[1,13]])
             leafColor.addColorStop(offset,'hsl('+hue+',36%,'+(lum+shade)+'%)')
          c.fillStyle=leafColor
          c.beginPath();c.moveTo(128,y);c.quadraticCurveTo(128+side*l*.89,y-12,128+side*l,y-44-rng()*19)
          c.quadraticCurveTo(128+side*l*.81,y-4,128,y+12);c.fill()
       }
    }
 })
 const mat=m.alloy(0xe1e6b0,.01,.82,{map:fern,side:g.DoubleSide,alphaTest:.37,bumpMap:fern,bumpScale:.014})
 const fan=new g.Group()
 for(let i=0;i<19;i++){
    const leaf=new g.PlaneGeometry(1.17,1,6,16),a=leaf.attributes.position,b=leaf.attributes.uv
    const r=2.457+rng()*1.38
    for(let n=0;n<a.count;n++){
       const v=b.getY(n)
       const x=a.getX(n),curl=2.27+i*.157
       a.setXYZ(n,x+.084*v*Math.sin(i+v*5.6),v*3.4-curl*v*v-.46*Math.abs(x)+x*Math.sin(3.3*i+v*6.72)*.27,r*v)
    }
    leaf.computeVertexNormals()
    mesh(fan,leaf,mat,[0,0,0],[0,2.39996*i,0])
 }
 for(const [x,z] of beds)for(let i=0;i<4;i++)
    leaves.push([x+Math.sin(i*half)*.78,.68,z+Math.cos(i*half)*.78,0,rng()*tau,0,.257])
 stamp(g.scene,fan,leaves,true)
 pack(pier);pack(dressing)
 return (x,z)=>{
    if(x< -58.13||x>94.13)return false
    if(beds.some(([a,b,r])=>(x-a)**2+(z-b)**2<r*r))return false
    const d=Math.min(...hubs.map(v=>Math.abs(x-v)))
    if(z>6.6&&z<8.525&&Math.abs(d-6.91)<1.47||Math.abs(d-7.35)<.86&&Math.abs(z-12.85)<.82)return false
    return z> -5.42&&z<(d<10?13.48:10.41)||d*d+(z+4)**2<10.18**2
 }
}

function railway(g){
 const {box,beam,group,rod,mesh,mat:m,pack}=g
 const track=group(g.scene),train=group(g.scene),arches=group(train),gates=[]
 const ceramic=m.alloy(0xdfe8e7,.53,.295),trim=m.alloy(0x25455a,.722,.22)
 const point=x=>{
    const k=Math.sin(Math.PI*(x+44)/62)**2
    return [x,.028+6.09*k,16.14+8.13*k]
 }
 for(let i=-67;i<103;i++){
    const a=point(i),b=point(i+1)
    a[1]-=.99;b[1]-=.99
    beam(track,trim,a,b,2.521,.835)
    for(const side of sides){
       beam(track,ceramic,[i,a[1]+.159,a[2]+side*1.16],[i+1,b[1]+.159,b[2]+side*1.16],.277,.844)
       beam(track,m.mint,[i,a[1]-.119,a[2]+side*1.306],[i+1,b[1]-.119,b[2]+side*1.306],.044,.109)
    }
    if(i%8===0){
       rod(track,trim,[i,-3.75,a[2]],[i,a[1]-.2,a[2]],.951,.534)
       for(const sign of sides)beam(track,ceramic,[i,-2.51,a[2]],[i+sign*1.822,a[1]-.21,a[2]],.367,.435)
    }
 }
 pack(track)
 box(arches,trim,[0,-.161,0],[11.3,.351,3.493],null,.147)
 box(arches,ceramic,[0,.031,0],[11.09,.034,3.312])
 box(arches,ceramic,[0,3.011,0],[11.39,.398,3.716],null,.172)
 box(arches,m.ice,[0,2.788,0],[9.68,.086,.421])
 const glass=m.alloy(0x96dfe7,.37,.154,{transparent:true,opacity:.117,depthWrite:false,side:g.DoubleSide})
 for(const side of sides){
    const tip=group(arches,[side*5.42,0,0],[0,side*half,0])
    g.loft(tip,ceramic,[[-.28,1.712,1.69,1.376],[.91,1.612,1.446,1.252],[2.06,1.38,.624,.749],[2.47,.646,.289,.707]])
    g.loft(tip,m.lens,[[.12,1.728,.64,2.177],[1,1.616,.549,1.964],[2.11,1.26,.13,1.211]])
    for(const sign of sides){
       beam(tip,m.ice,[sign*1.521,.82,1.842],[sign*.678,.823,2.471],.113,.11)
       box(arches,ceramic,[side*3.39,.524,sign*1.691],[4.536,1.012,.187],null,.046)
       box(arches,trim,[side*3.39,.839,sign*1.81],[4.532,.093,.06])
       box(arches,m.orange,[side*3.39,.378,sign*1.812],[4.532,.134,.05])
       box(arches,trim,[side*3.3,.364,sign*1.214],[3.969,.54,.767],null,.119)
       box(arches,trim,[side*3.3,.886,sign*1.471],[4.018,.652,.21],[sign*.18,0,0],.063)
       for(let k=0;k<3;k++)box(arches,ceramic,[side*(1.173+2.116*k),1.841,sign*1.694],[.109,2.15,.167])
       mesh(arches,new g.PlaneGeometry(4.152,1.778),glass,[side*3.29,1.921,sign*1.706])
       const leaf=group(train,[side*.561,0,sign*1.7])
       for(const dx of [-.514,.514])box(leaf,ceramic,[dx,1.433,0],[.076,2.77,.091])
       box(leaf,trim,[0,.368,0],[1.071,.659,.103])
       box(leaf,m.mint,[0,.727,0],[1.071,.053,.102])
       mesh(leaf,new g.PlaneGeometry(1.04,2.076),glass,[0,1.798,0])
       pack(leaf);gates.push({leaf,side,sign})
    }
    rod(arches,trim,[side*1.357,.061,.818],[side*1.357,2.91,.818],.043)
 }
 pack(arches)
 return {train,update(x,open){
    const [px,y,z]=point(x),a=Math.PI*Math.sin(2*Math.PI*(x+44)/62)/62
    train.position.set(px,y,z)
    train.rotation.set(0,-Math.atan(8.13*a),Math.atan2(6.09*a,Math.hypot(1,8.13*a)),'YXZ')
    for(const {leaf,side,sign} of gates){
       leaf.position.x=side*(.561+(sign<0?1.069*open:0))
       leaf.position.z=sign*(1.69+(sign<0?.258*g.s(open,0,.16):0))
    }
 }}
}

function launchPad(g){
 const {group,box,rod,beam,hoop,mark,mat:m,mesh,pack}=g
 const site=group(g.scene,[80,0,-62]),base=group(site),arms=[]
 const white=m.alloy(0xe6e6da,.353,.346),steel=m.alloy(0x465a65,.74,.373)
 rod(base,m.gunmetal,[0,-5,0],[0,1.3,0],21.4,18.54,48)
 rod(base,m.titanium,[0,1.3,0],[0,1.66,0],18.54,18.54,64)
 for(let j=0;j<36;j++){
    const a=j*tau/36,k=Math.sin(a),l=Math.cos(a)
    box(base,j%3?m.mint:m.warm,[k*18.16,1.697,l*18.16],[.694,.131,.231],[0,a,0])
    if(j%3===0)rod(base,steel,[k*19.71,-3.5,l*19.71],[k*17.7,1.3,l*17.7],.784,.33)
 }
 for(const sign of sides){
    const d=group(base,[sign*10,1.6,0])
    for(const x of [-1.65,1.65])for(const z of [-1.63,1.63])rod(d,m.titanium,[x,0,z],[x,36,z],.27,.14)
    for(let i=0;i<10;i++){
       const a=i*3.52
       box(d,i%3===2?m.orange:m.dark,[0,a,0],[4.38,.261,4.39])
       for(const side of sides){
          beam(d,m.steel,[side*1.664,a,1.63],[-side*1.664,a+3.52,1.63],.158,.213)
          beam(d,m.steel,[side*1.67,a,-1.65],[side*1.67,a+3.52,1.65],.193,.106)
          box(d,m.ice,[side*1.71,a+.17,1.719],[.271,.231,.25])
       }
    }
    rod(d,steel,[0,35,0],[0,43.35,0],.21,.08)
    box(d,m.orange,[0,35.59,0],[4.52,.769,4.39])
    box(d,m.warm,[0,43.38,0],[.204,.326,.208])
    for(const [y,w] of [[13.41,3.87],[27.83,5.57],[32.14,5.75]]){
       const arm=group(site,[sign*8.56,y,0])
       for(const k of [-.51,.51]){
          beam(arm,m.titanium,[0,k,.59],[-sign*w,k,.59],.2,.264)
          beam(arm,m.steel,[0,k,-.59],[-sign*w,k,-.59],.261,.244)
       }
       for(let j=0;j<6;j++){
          const i=j%2?1:-1
          beam(arm,m.orange,[-sign*w*j/6,.515*i,.597],[-sign*w*(j+1)/6,-.515*i,.597],.169,.15)
       }
       box(arm,m.dark,[-sign*w,0,0],[.54,1.32,1.61])
       pack(arm);arms.push([arm,sign])
    }
    for(let j=0;j<2;j++){
       const x=sign*(8+j*4.31),z=-10+j*2.46
       rod(base,m.steel,[x,1,z],[x,10,z],1.88,1.88,24)
       g.ball(base,white,[x,10,z],1.873,[1,.557,1])
       for(let n=2;n<11;n+=2)hoop(base,m.orange,[x,n,z],1.897,.084,[half,0,0])
    }
 }
 // Offshore launch stacks beyond the pad leave an unobstructed ascent lane.
 for(const sign of sides){
    const x=sign*33.2,z=-45
    rod(base,m.gunmetal,[x,-7,z],[x,1.8,z],12,9.15,24)
    for(const n of [-1,1])rod(base,white,[x+n*4.2,1,z],[x+n*2,32,z],1.4,.87)
    rod(base,steel,[x,27,z],[x,46,z],.57,.13)
    g.dish(base,[x,33,z],4.5,[-.62,sign*.78,0])
 }
 pack(base)
 const vehicle=group(site),body=group(vehicle)
 const tanks=[[0,2.818,35.4],[-4.02,1.25,21.61],[4.02,1.25,21.61]]
 for(const [x,r,h] of tanks){
    const core=group(body,[x,0,0]),t=h-r*2.51
    const profile=[[r*.76,.44],[r,.996],[r,1.367],[r,1.426],[r,t],[r*.956,t+.5*r],[r*.809,t+1.08*r],[r*.34,t+2.19*r],[.04,h]]
    mesh(core,new g.LatheGeometry(profile.map(v=>new g.Vector2(...v)),48),white)
    for(const z of [1.23,2.118,t*.54,t*.962])rod(core,z===1.23||z===t*.54?steel:m.orange,[0,z,0],[0,z+.379,0],r+.028,r+.028,36)
    for(let j=0;j<8;j++){
       const a=j*tau/8
       box(core,m.titanium,[Math.sin(a)*r,t*.522,Math.cos(a)*r],[.086,t*.885,.097],[0,a,0])
    }
    rod(core,m.gunmetal,[0,-.713,0],[0,1.017,0],r*.86,r*.506,32)
    rod(core,m.dark,[0,-.82,0],[0,-.694,0],r*.896,r*.896,36)
    if(x===0){
       for(const side of sides){
          g.loft(core,steel,[[-1.47,.511,1.38,5,side*2.45],[0,.49,3.126,4.13,side*3.21],[1.45,.381,1.799,3.31,side*3.81]])
          box(core,m.lens,[side*1.03,t-.834,2.61],[1.447,.82,.261],[0,side*.38,0],.125)
       }
       mark(core,'V R    /    08',[0,19,r+.081],5.635,1.537,[0,0,half],'#182c3b','#e0e1da')
    }
 }
 pack(body)
 const p=[],seed=[],rng=g.seeded(24327)
 const count=g.quality.mobile?1630:3840
 for(let j=0;j<count;j++){
    const a=rng()*tau
    p.push(Math.cos(a),Math.sin(a),rng());seed.push(rng(),rng(),rng(),j%3)
 }
 const geo=new g.BufferGeometry()
 geo.setAttribute('position',new g.Attribute(p,3));geo.setAttribute('start',new g.Attribute(seed,4))
 function exhaust(root,vapor){
    const uniforms={time:{value:0},strength:{value:0},mist:{value:vapor?1:0},scale:{value:1}}
    const fx=new g.Points(geo,new g.ShaderMaterial({
       uniforms,transparent:true,depthWrite:false,...(vapor?{}:{blending:g.AdditiveBlending}),
       vertexShader:`uniform float time,strength,mist,scale;
       attribute vec4 start;varying vec4 tint;
       void main(){
         float k=fract(start.y+time*mix(1.47,.39,mist)*(.81+start.x*.38));
         float side=start.w<.5?0.:(start.w>1.5?1.:-1.);
         float size=side==0.?1.:.48;
         vec3 p;
         if(mist>.5){
            float len=2.1+k*(11.+start.x*16.);
            p=vec3(position.x*len,2.41+start.z*1.11+start.x*k*k*8.1,position.y*len);
            tint=vec4(mix(vec3(.58,.57,.55),vec3(.92,.92,.94),start.z),strength*.19*(1.-k));
         }else{
            float r=size*sqrt(position.z)*(1.69+3.82*k*k);
            p=vec3(position.x*r+4.02*side,-.75-k*(10.+start.z*16.)*strength,position.y*r);
            tint=vec4(mix(vec3(.55,.85,1.),vec3(1.,.34,.07),smoothstep(.0,.62,k)),strength*(1.-k)*.858);
         }
         vec4 v=modelViewMatrix*vec4(p,1.);
         gl_Position=projectionMatrix*v;
         gl_PointSize=clamp(scale*mix(.36+k,1.93+5.2*k,mist)/max(1.,-v.z),1.,113.);
       }`,
       fragmentShader:`varying vec4 tint;
       void main(){
          vec2 p=gl_PointCoord*2.-1.;
          gl_FragColor=vec4(tint.rgb,tint.a*(1.-smoothstep(.02,1.,dot(p,p))));
       }`
    }))
    fx.frustumCulled=false;root.add(fx)
    return (t,a)=>{
       fx.visible=a>.001;uniforms.time.value=t;uniforms.strength.value=a
       uniforms.scale.value=(g.renderer?.domElement.height||840)*.71
    }
 }
 const steam=exhaust(site,true),flame=exhaust(vehicle,false)
 const glow=g.glint(vehicle,[0,-1.27,.4],0xffac61,19.7),lamp=g.place(vehicle,new g.PointLight(0xffad62,0,31),[0,-1.53,0])
 return (t,age)=>{
    const release=g.s(age,.28,3.21)
    for(const [o,sign] of arms)o.rotation.y=-sign*1.38*release
    const burn=g.s(age,2.51,4.04)
    const v=Math.max(0,age-4),h=1.326*v*v+.083*v*v*v
    flame(t,burn);steam(t,g.s(age,1.66,3.81)*(1-g.s(age,6.3,11.4)))
    glow.power.value=(1.36+.179*Math.sin(t*46.19))*burn
    lamp.intensity=burn*1103
    vehicle.position.set(h*g.s(v,3,17)*.24,2.681+h,-h*g.s(v,3,16)*.34)
    vehicle.rotation.set(-.32*g.s(v,3,15),0,-.244*g.s(v,4,15))
    return vehicle
 }
}

export function build(g){
 const {look,view,panel,clamp,lerp,s,cue,flash}=g
 const sea=bay(g),skyline=city(g),inside=promenade(g),rail=railway(g),booster=launchPad(g)
 const stops=[['cvQuay',-43.77,3.12,.026,.236],['cvPier',18.22,.34,Math.PI,.215],['cvSpaceport',79.8,-3.541,.01,.32]]
 let mode='walk',night=false,dark=0,from=0,to=1,ride=0,elapsed=0,interior=false,carX=-44
 let airborne=false,follow=false
 const eye=new g.V(),aim=new g.V(),home=new g.V(80,3.21,-9.54)
 const orbit=['cvPort',()=>g.start('earthfuture','port'),'KeyO']
 const sunset=()=>[night?'cvSunrise':'cvSunset',()=>{
    night=!night
    if(mode==='walk')walker.labels()
    else labels()
 },'KeyH']
 const rideButton=()=>['cvTram',depart,'KeyE']
 const walker=g.roam(g,{stops,inside,speed:4.63,zone:x=>x< -13?0:x<49?1:2,
    arrive:i=>{carX=hubs[i]},
    actions:i=>i===2?[
       ['cvFlightDay',liftoff,'KeyE'],['cvTram',depart,'KeyT'],sunset(),orbit
    ]:[rideButton(),sunset(),i===0&&['cvDiveIn',()=>g.start('depths'),'KeyL']]})
 function homeView(i){
    mode='walk';elapsed=0;airborne=false
    walker.visit(i)
 }
 function labels(){
    const switchView=fn=>{look.home();flash(.41);fn();labels()}
    if(mode==='ride')panel(()=>g.tr('cvRideTo',g.tr(stops[to][0])),'cvDrag',[
       [interior?'cvOutside':'cvGlass',()=>switchView(()=>interior=!interior),'KeyC'],
       sunset(),['cvSkip',()=>homeView(to),'KeyE']])
    if(mode==='launch')panel('cvLiftoff','cvScale',[
       [follow?'cvGroundCam':'cvFollow',()=>switchView(()=>{airborne=false;follow=!follow}),'KeyC'],
       ['cvSpaceport',()=>homeView(2),'KeyR'],orbit])
 }
 function depart(){
    mode='ride';walker.pause();elapsed=0
    from=walker.station;to=(from+1)%3;interior=true
    ride=to===0?17.6:11.4
    carX=hubs[from];look.home();cue('align');flash(.78);labels()
 }
 function liftoff(){
    mode='launch';walker.pause();elapsed=0
    follow=true;airborne=false;look.home();cue('hatch');flash(.44);labels()
 }
 function overlook(start,yaw,pitch,fov){
    aim.set(Math.sin(yaw),Math.tan(clamp(pitch,-1.46,1.46)),-Math.cos(yaw)).add(start)
    view(start,aim,clamp(fov/look.zoom,17,97))
 }
 function railView(){
    if(interior){
       eye.set(0,1.756,.436).applyQuaternion(rail.train.quaternion).add(rail.train.position)
       overlook(eye,look.yaw+(to===0?-.061:.061),look.pitch+.087,78)
    }else{
       const a=look.yaw-(to===0?-.497:.497),h=clamp(.204+look.pitch,-.023,1.38)
       const r=clamp((g.camera.aspect<.81?26:18.9)/look.zoom,10.5,38)
       const center=aim.copy(rail.train.position);center.y+=1.742
       eye.set(Math.sin(a)*r*Math.cos(h),r*Math.sin(h),Math.cos(a)*r*Math.cos(h)).add(center)
       view(eye,center,64)
    }
    const fraction=s(elapsed,1.22,ride-1.72)
    g.meter('H–0'+(to+1)+'   /   '+Math.round(100*fraction)+' %')
    g.ambience(.47,.096,.12+.41*Math.sin(fraction*Math.PI))
 }
 function orbitalView(o){
    const ratio=clamp(1/g.camera.aspect,1,1.66),height=o.position.y-2.681
    const far=follow?s(elapsed,5.78,10.47):0
    const boost=s(elapsed,2.13,4.04)
    if(!airborne&&follow&&elapsed>7.02){cue('gate');airborne=true}
    o.localToWorld(aim.set(0,15.61,0))
    const a=.89+.21*Math.sin(elapsed*.161)
    eye.set(43*ratio*Math.sin(a),2.58+6*Math.cos(elapsed*.401),44*ratio*Math.cos(a)).add(aim)
    eye.lerp(home,1-far)
    const dir=aim.sub(eye)
    const yaw=Math.atan2(dir.x,-dir.z)+look.yaw
    const elevation=Math.atan2(dir.y,Math.hypot(dir.x,dir.z))+look.pitch
    // Maintain a useful ground view even as the apparent vehicle shrinks.
    const angle=follow?56:clamp(2650/dir.length(),14,55)
    overlook(eye,yaw,elevation,angle+8*(ratio-1))
    const telemetry=elapsed<4?'T − '+Math.ceil(4-elapsed):'↑  '+Math.round(height)+' m'
    g.meter('VR–08   /   '+telemetry)
    g.ambience(.66+.28*boost,.16,.12+.89*boost)
 }
 walker.visit(g.entry==='pad'?2:0,true)
 g.camera.near=.086
 return {tick(dt,t){
    elapsed+=dt
    dark=g.damp(dark,night?1:0,1.02,dt)
    let open=1
    if(mode==='ride'){
       if(elapsed>=ride){cue('arrival');homeView(to)}
       else{
          open=1-s(elapsed,0,1.14)+s(elapsed,ride-1.54,ride-.188)
          carX=lerp(hubs[from],hubs[to],s(elapsed,1.22,ride-1.72))
       }
    }
    if(mode==='walk'){
       const offset=hubs[walker.station]-carX
       carX+=clamp(offset,-dt*13,dt*13)
       open=1-s(Math.abs(offset),0,6.4)
    }
    rail.update(carX,open)
    skyline(t,dark)
    const vehicle=booster(t,mode==='launch'?elapsed:0)
    if(mode==='walk'){
       walker.tick(dt)
       if(!walker.reviewing)g.meter('HN  /  0'+(walker.station+1))
       g.ambience(.66,.33,.06,true)
    }else if(mode==='ride')railView()
    else{
       if(elapsed>=3.02&&elapsed-dt<3.02)cue('ignition')
       if(elapsed>=17.4){
          flash(1,'#b2e2f3');g.start('earthfuture','port');return
       }
       orbitalView(vehicle)
       if(elapsed>16.71)flash(s(elapsed,16.71,17.4),'#b2e2f3')
    }
    sea(t,dark)
 }}
}
