// The last six movements of the journey. The folded geometry is a
// 4D projection. The timelines and the return signal belong to the story.
export const requires=['evolution','eras']
export const finishes=['timber','bough','lichen','slab','steel']
const pi=Math.PI,tau=2*pi
const paths=['cvPathGarden','cvPathOrbit','cvPathRemnant']
const tints=[0x74ffd6,0xffbe62,0xd0a3ff]
// The same rhythm survives every change of scale. Two brief beats, a pause,
// then a long light. It returns as the harbour light in the last scene.
function signal(t){
 const p=(t%3.7+3.7)%3.7
 return Math.exp(-((p-.39)**2)*56)+Math.exp(-((p-.851)**2)*56)+Math.exp(-((p-1.89)**4)*31)
}
function aim(g,at,a,h,r,fov=49){
 const {look,clamp,camera}=g
 const portrait=clamp(1/camera.aspect,1,1.87)
 g.orbit(at,a+look.yaw,clamp(h+look.pitch,-1.475,1.475),
    r*portrait,clamp(fov/look.zoom,10,104))
}
function ringLight(g,color,amount){
 return g.mat.flat(color,{transparent:true,opacity:amount,depthWrite:false,blending:g.AdditiveBlending})
}

// A Clifford torus in R4. Rotate its XW and YZ planes independently before
// perspective projection. The ribbon and light packets share the map.
const projection=`
 vec2 turn(vec2 p,float a){
    float c=cos(a),s=sin(a);
    return vec2(c*p.x-s*p.y,s*p.x+c*p.y);
 }
 vec3 fold(vec2 uv,float t,float strength){
    float a=6.2831853*uv.x,b=6.2831853*uv.y;
    vec4 p=vec4(.752*cos(a),.752*sin(a),.659*cos(b),.659*sin(b));
    p.xw=turn(p.xw,strength*(.716+1.144*sin(t*.249)));
    p.yz=turn(p.yz,strength*(.421+.917*cos(t*.176)));
    vec3 mapped=p.xyz*(5.113/(1.415-p.w));
    vec3 circle=vec3((4.24+1.17*cos(b))*cos(a),(4.24+1.17*cos(b))*sin(a),1.17*sin(b));
    return mix(circle,mapped,strength);
 }
`
function folded(g,root){
 const {mesh,group,library,quality}=g
 const panel=group(root),frame=group(panel)
 const uniforms={age:{value:0},strength:{value:0},field:{value:g.noise}}
 const mat=new g.ShaderMaterial({
    side:g.DoubleSide,uniforms,
    vertexShader:projection+`
       varying vec2 st;varying vec3 eyePos;
       uniform float age,strength;
       void main(){
          st=uv;
          vec4 p=modelViewMatrix*vec4(fold(uv,age,strength),1.);
          eyePos=p.xyz;
          gl_Position=projectionMatrix*p;
       }`,
    fragmentShader:g.field+`
       varying vec2 st;varying vec3 eyePos;uniform float age;
       float stroke(float p,float count,float size){
          float q=p*count,w=clamp(fwidth(q),.0002,.62);
          return (1.-smoothstep(size,size+w,abs(fract(q+.5)-.5)))*(1.-smoothstep(.25,.64,w));
       }
       void main(){
          vec2 lane=st*vec2(13.,8.);
          float h=fract(lane.y),d=abs(h-.5);
          // Leave gaps for the far side to pass between the near ribs.
          if(d>.268&&d<.477)discard;
          vec3 n=normalize(cross(dFdx(eyePos),dFdy(eyePos)));
          float rim=1.-abs(dot(n,normalize(-eyePos)));
          float grazed=pow(clamp(rim,0.,1.),3.);
          float k=.5+.5*cos(floor(lane.y)*3.141593);
          vec3 ink=mix(vec3(.98,.272,.049),vec3(.132,.675,1.13),k);
          float band=stroke(st.y,8.,.007)+stroke(st.y+.032,8.,.012)+stroke(st.y-.032,8.,.012);
          float rail=stroke(st.y+.0625,8.,.018);
          float tick=stroke(st.x,117.,.056)*smoothstep(.098,.219,d);
          float cell=stroke(st.x,39.,.017)+.49*stroke(st.y,144.,.036);
          vec3 metal=vec3(.017,.026,.057)*(.54+.93*noise3(vec3(st*vec2(90.,168.),8.)));
          float forward=st.x-age*.049*(1.-k*2.);
          float trail=pow(max(.0,cos(forward*18.84956)),17.);
          float unit=step(.36,noise3(vec3(floor(lane.x*27.),floor(lane.y*12.),1.)));
          float dots=unit*stroke(st.x,351.,.26)*stroke(st.y,96.,.149);
          float gain=.153*cell+.349*tick+(.08+.94*trail)*rail+.432*dots;
          vec3 col=metal+ink*(.21*grazed+.39*gain+band*(.31+trail));
          col+=.75*ink*grazed*trail+vec3(.56,.74,1.)*pow(max(.0,dot(n,normalize(vec3(-.24,.57,.8)))),21.);
          gl_FragColor=vec4(col,1.);
          #include <tonemapping_fragment>
          #include <colorspace_fragment>
       }`
 })
 const ribbon=mesh(frame,new g.PlaneGeometry(1,1,quality.mobile?134:212,96),mat)
 ribbon.frustumCulled=false
 // Shader displacement affects the visible sheet and the moving packets.
 const grains=library.evolution.grains(g,frame,Math.floor(7750*quality.particles),17691,(r,i)=>{
    const k=i%8
    return [r(),(k+.5)/8,(r()-.5)*.061,k%2?1.28:.37,k%2?.56:.84,k%2?.23:1.29,14+53*r()**4,k%2?1:-1]
 },`
    float v=fract(position.x+.049*grain.z*age);
    p=fold(vec2(v,position.y+position.z),age,strength);
    p.z+=.036*grain.y;
    intensity*=.15+pow(max(.0,cos(18.84956*position.x)),9.);
 `,{strength:uniforms.strength})
 grains.obj.material.vertexShader=projection+'uniform float strength;\n'+grains.obj.material.vertexShader
 const globe=g.earth(1.04,[0,0,0])
 panel.add(globe.obj)
 const light=g.glint(panel,[0,.035,1.03],0xffd693,2.41)
 return (u,t,dt,state)=>{
    const fold=state.unfold?0:.64+.36*g.s(u,.04,.31)
    const strength=uniforms.strength
    strength.value=state.changed?g.damp(strength.value,fold,4.3,dt):fold
    if(Math.abs(strength.value-fold)<.002)state.changed=false
    uniforms.age.value=t;grains.set(t,.862,1.2)
    frame.rotation.set(-.36+.426*Math.sin(t*.211),.228+.271*Math.cos(.223*t),t*.057)
    globe.update(t,[-.75,.45,.13]);globe.obj.rotation.y=-1.24+t*.064
    light.power.value=.021+signal(t)*.526
    aim(g,[0,0,0],-.416+.92*u,.134*Math.sin(.311*t),14.45-5.53*g.s(u,.057,.62)+3.02*g.s(u,.73,1),48)
    g.ambience(.44,0,.135,true)
    return '4D    /    XW  ×  YZ'
 }
}
// A branch is a whole projected history, not an image on a plane. The
// coda inherits its colour and the chosen light remains visible at sea.
function timelines(g,root){
 const {V,group,library,quality,mat:m}=g
 const entry=new V(0,-3.16,4.1),focus=new V(),all=new V(0,-.25,0)
 const branches=[]
 for(let i=0;i<3;i++){
    const j=i-1,stop=new V(j*4.79,1.66-1.487*j*j,-2.6+1.96*j*j)
    const node=group(root,stop),clock=group(node,[0,0,0],[.269+.21*j,.026,-.297-.38*j])
    const path=new g.Curve([entry,new V(j*.25,-2.76,2.6),new V(1.68*j,-1.11,1.532),
       new V(3.452*j,-.516-.689*j*j,.4),stop])
    const pale=ringLight(g,tints[i],.69),accent=ringLight(g,tints[i],.22)
    g.mesh(root,new g.TubeGeometry(path,99,.023,6,false),pale)
    for(const r of [1.6,1.82])g.hoop(clock,accent,[0,0,0],r,.011,undefined,tau,102)
    const scratch=group(clock)
    for(let n=0;n<66;n++){
       const a=n*tau/66,k=n%6===0
       g.box(scratch,k?pale:accent,[1.71*Math.sin(a),1.71*Math.cos(a),0],[k?.032:.019,k?.163:.071,.024],[0,0,-a])
    }
    g.pack(scratch)
    const globe=g.earth(1.18,[0,0,0],.314)
    node.add(globe.obj)
    const orbit=group(node,[0,0,0],[.934,.126,.381+j*.71])
    if(i===0){
       // A biosphere girdled by silvery habitats.
       for(let j=0;j<3;j++)g.hoop(orbit,j===1?m.ice:accent,[0,0,.046*(j-1)],1.364+j*.038,.008,undefined,tau,104)
       for(let j=0;j<21;j++){
          const a=tau*j/21
          g.ball(orbit,m.ceramic,[1.405*Math.sin(a),1.405*Math.cos(a),0],.049,[1.33,.883,1.257])
       }
       g.pack(orbit)
    }else if(i===1){
       // The spacefaring path builds a dense swarm around the home world.
       const wing=new g.Group(),places=[]
       g.box(wing,m.gold,[0,0,0],[.034,.147,.029])
       for(const d of [-1,1])g.box(wing,m.blue,[d*.073,0,0],[.095,.229,.02])
       for(let n=0;n<112;n++){
          const a=tau*n/28+.17*(n%4),r=1.547+.087*(n%4)
          places.push([r*Math.sin(a),r*Math.cos(a),(n%4-1.5)*.277,.16,.15,-a,.74])
       }
       g.stamp(orbit,wing,places)
       for(let j=0;j<2;j++)g.hoop(orbit,pale,[0,0,j?.269:-.269],1.425,.016,undefined,tau,94)
    }else{
       // Gaps in the last branch and a precessing arc of broken trusses.
       const rng=g.seeded(39821)
       for(let j=0;j<6;j++)g.hoop(orbit,j%2?m.copper:m.armor,[0,0,0],1.69,.041,[.07*rng(),.066*rng(),j*1.047],.67,22)
       for(let j=0;j<146;j++){
          const a=rng()*tau,r=1.44+.522*rng(),k=.013+.061*rng()**2
          g.box(orbit,j%2?m.steel:m.copper,[r*Math.sin(a),r*Math.cos(a),(rng()-.5)*.673],[k,k*1.153,k*3.1],[rng(),rng(),a])
       }
       g.pack(orbit)
    }
    const color=new g.Color(tints[i])
    const field=library.evolution.grains(g,root,Math.floor(4674*quality.particles),85654+i,r=>{
       const v=r(),a=r()*tau,offset=(.057+.264*Math.sin(pi*v))*r()**.79
       const p=path.getPoint(v)
       return [p.x+Math.cos(a)*offset,p.y+Math.sin(a)*offset,p.z+(r()-.5)*.187,
          .17+color.r,.17+color.g,.17+color.b,15+65*r()**6,v]
    },`float run=fract(age*.311-grain.z);
       intensity*=.096+exp(-17.*run)*1.44+(1.-smoothstep(.0,.043,1.-run))*.711;`)
    const glimmer=g.glint(node,[0,0,1.19],tints[i],3.12)
    branches.push({path,clock,globe,pale,accent,field,glimmer,orbit,stop,weight:i===1?1:0})
 }
 const beacon=g.glint(root,entry,0xffe7b9,3.41)
 const orb=g.group(root)
 g.ball(orb,m.ice,[0,0,0],.068)
 g.glint(orb,[0,0,.037],0xffd784,1.86)
 return (u,t,dt,state)=>{
    let shot=0
    focus.setScalar(0)
    for(const [i,b] of branches.entries()){
       const target=i===state.choice?1:0
       const w=b.weight=state.switching?g.damp(b.weight,target,4.53,dt):target
       if(target===1&&w>.998)state.switching=false
       b.globe.update(t,[i===2?.637:-.65,.532,i===2?-.59:.591])
       b.globe.obj.rotation.y=-.842+.062*t-.92*i
       b.clock.rotation.z=t*(.079+.022*i)
       b.orbit.rotation.z=t*(.23-.079*i)
       b.pale.opacity=.319+.64*w;b.accent.opacity=.133+.447*w
       b.glimmer.power.value=.039+w*(.12+.73*signal(t))
       b.field.set(t,.473+w,1.21)
       focus.addScaledVector(b.stop,w);shot+=w*i
    }
    const phase=t*.311%1
    orb.position.copy(branches[state.choice].path.getPoint(phase))
    beacon.power.value=.44+signal(t)
    const zoom=g.s(u,.28,.78)*.96
    focus.lerp(all,1-zoom)
    aim(g,focus,.122*Math.sin(t*.147)+.147*(shot-1)*zoom,.158-.189*zoom,16.1-10.99*zoom,48)
    g.ambience(.43,.0,.122,true)
    return '5D    /    '+g.tr(paths[state.choice])
 }
}
// This is the existing commander's bind-pose face. It resolves from
// stardust behind a small, fully lit Earth and a moving ring of habitats.
function witness(g,root){
 const {V,group,mat:m,quality,library}=g
 const mind=group(root,[0,1.073,-3.49],[.227,-.144,0])
 const skull=g.commander()
 const stars=skull?.attributes.position
 const echo=group(mind)
 const face={field:{value:g.noise},age:{value:0},reveal:{value:1},glow:{value:1}}
 if(skull){
    const shell=new g.ShaderMaterial({uniforms:face,transparent:true,depthWrite:false,blending:g.AdditiveBlending,
       vertexShader:`
          varying vec3 norm,eye,spot;
          void main(){
             vec4 q=modelViewMatrix*vec4(position,1.);
             eye=-q.xyz;
             norm=normalMatrix*normal;
             spot=position*8.;
             gl_Position=projectionMatrix*q;
          }`,
       fragmentShader:g.field+`
          varying vec3 norm,eye,spot;
          uniform float age,reveal,glow;
          void main(){
             vec3 n=normalize(norm),v=normalize(eye);
             float shade=dot(n,normalize(vec3(-.55,.869,.426)));
             float edge=1.-clamp(dot(n,v),.0,1.);
             vec3 p=spot*1.71;
             float drift=fbm(p+vec3(0.,-.117*age,.0));
             float arc=spot.y+.36*sin(2.4*spot.x)+.33*drift+.38*spot.z;
             float arcGlow=pow(.5+.5*cos(26.*arc-age*.967),14.);
             float metal=.139+.307*max(.0,shade)+.463*pow(edge,2.)+.18*arcGlow;
             vec3 color=mix(vec3(.092,.446,.822),vec3(.716,.925,1.),max(.0,shade))*metal;
             color+=vec3(1.38,.694,.294)*pow(edge,3.)*(.33+glow*.51)*smoothstep(.36,.68,drift);
             float pattern=smoothstep(.16,.61,drift);
             float fade=smoothstep(-3.14,-1.6,spot.y)*(1.-smoothstep(2.32,3.08,spot.y));
             gl_FragColor=vec4(color,reveal*fade*(.184+.72*pattern));
          }`})
    const obj=g.mesh(echo,skull,shell)
    obj.scale.setScalar(9.73)
 }
 const stardust=library.evolution.grains(g,echo,Math.floor(22300*quality.particles),4353,(r,i)=>{
    const j=stars?Math.floor(r()*stars.count):0,a=tau*r(),h=r()*2-1
    const radius=Math.sqrt(1-h*h),scatter=.004+.08*r()**5
    const x=stars?stars.getX(j)*9.73:radius*2.381*Math.sin(a)
    const y=stars?stars.getY(j)*9.73:h*3.48
    const z=stars?stars.getZ(j)*9.73:radius*2.34*Math.cos(a)
    const fire=i%9===0
    return [x+scatter*Math.sin(a),y+scatter*h,z+scatter*Math.cos(a),
       fire?1.31:.316,fire?.667:.686,fire?.218:1.137,13+48*r()**6,r()]
 },`
    float height=smoothstep(-3.29,-1.86,position.y)*(1.-smoothstep(2.45,3.76,position.y));
    float drift=(1.-form)*(.5+grain.y*4.312);
    p+=vec3(cos(14.86*grain.z+age*.169),sin(33.7*grain.y-age*.27),cos(grain.y*19.))*(drift+.018);
    intensity*=(.32+.68*height)*(.21+.49*grain.y)*(.37+.628*form);
 `,{form:face.reveal})
 stardust.obj.material.vertexShader='uniform float form;\n'+stardust.obj.material.vertexShader
 const halo=group(root,[0,1.07,-5.52],[.233,0,0])
 const aurum=ringLight(g,0xf9bd73,.69),cyan=ringLight(g,0x6cdcff,.386)
 const bud=group(halo),mantle=group(halo)
 for(let j=0;j<10;j++)g.hoop(bud,j%4?cyan:aurum,[0,0,-j*.15],3.81+j*.26,j%4?.012:.033,undefined,tau,140)
 const rib=new g.Group()
 g.rod(rib,m.gold,[0,0,0],[0,1.129,0],.019,.007,7)
 g.ball(rib,aurum,[0,1.13,0],.039)
 g.rod(rib,cyan,[.061,0,0],[.061,.75,0],.011)
 g.stamp(bud,rib,Array.from({length:154},(_,i)=>{
    const a=tau*i/154
    return [5.22*Math.sin(a),5.22*Math.cos(a),-.55,-.097,0,-a,i%7?.4:1.61]
 }))
 const world=group(root,[0,-1.59,1.866]),earth=g.earth(1.278,[0,0,0])
 world.add(earth.obj)
 const cradle=group(world,[0,0,0],[1.166,.188,.053])
 for(let j=0;j<7;j++){
    const a=tau*j/7
    g.hoop(cradle,j%2?aurum:cyan,[0,0,0],1.64+.087*j,.013,[0,0,a],.71,29)
    g.ball(cradle,m.warm,[Math.cos(a)*1.64,Math.sin(a)*1.64,0],.04)
 }
 const start=new V(0,-1.59,1.866),end=new V(0,1.38,-1.89)
 const tether=library.evolution.grains(g,mantle,Math.floor(10340*quality.particles),8164,(r,i)=>{
    const v=r(),d=i%2?1:-1,f=i%17
    const k=Math.sin(pi*v),width=(.329+.538*r())*k
    const x=d*(1.463+6.1*k+width*1.26+.651*Math.sin(8*v+f*.287))
    return [x,4.59-8.747*v-1.87*k+.537*width*Math.cos(f),3.93*v+4.37*v*v+k*Math.cos(f),
       i%13?.318:1.174,.641,.997,11+84*r()**6,v]
 },`float p1=fract(grain.z-age*.13);
    intensity*=.178+.752*pow(max(.0,cos(18.849*p1)),6.);
    p.x+=.281*sin(age*.54+11.*grain.z)*grain.z;`)
 const pulse=group(root)
 g.ball(pulse,m.warm,[0,0,0],.049)
 const heart=g.glint(pulse,[0,0,0],0xffd18b,3.26)
 const gaze=g.glint(world,[0,0,1.291],0x8bdeff,3.04)
 const center=new V(0,-.07,.02)
 let nearer=0
 return (u,t,dt,state)=>{
    const viz=.14+.86*g.s(u,.091,.667)
    const reply=signal(t)
    nearer=g.damp(nearer,state.near?1:0,4.31,dt)
    face.reveal.value=viz;face.age.value=t;face.glow.value=reply
    stardust.set(t,.747,1.06);tether.set(t,.721,1.16)
    earth.update(t,[-.617,.433,.328])
    earth.obj.rotation.y=-1.226+.046*t
    mind.rotation.y=-.316+.399*g.s(u,.11,.846)
    mind.rotation.x=.167+.214*g.s(u,.07,.89)
    bud.rotation.z=t*.063;cradle.rotation.z=t*.229
    const q=(t/3.7)%1
    pulse.position.copy(end).lerp(start,q)
    pulse.position.x+=1.735*Math.sin(q*pi)
    heart.power.value=.453+.671*reply;gaze.power.value=.082+.814*reply
    center.set(0,-.07,.02).lerp(start,nearer)
    aim(g,center,-.477+.852*u,.041+.132*nearer,(14.166-2.111*g.s(u,.07,.57))*(1-nearer)+4.425*nearer,48)
    g.ambience(.327,0,.091,true)
    return g.tr(paths[state.choice])+'    /    2 · 1'
 }
}
// The last galaxy recedes. The visual rhythm at the origin is deliberately
// preserved through the near-black interval, including at quarter speed.
function midnight(g,root){
 const {library,quality}=g
 const spiral=library.evolution.spiral(g,root,231123,.71)
 const ember=library.evolution.grains(g,root,Math.floor(17110*quality.particles),37577,r=>{
    const d=.057+Math.pow(r(),1.83)*14,theta=r()*tau,f=r()
    return [Math.cos(theta)*d,(r()-.5)*d*.961,Math.sin(theta)*d,1.183,.37+.443*f,.109+.636*f,16+125*r()**7,r()]
 },`float alive=1.-smoothstep(grain.z*.47,.29+grain.z*.46,age);
    intensity*=alive*(.184+.599*grain.y);
    p*=1.+age*(.71+grain.z*1.38);`)
 const atlas=[]
 for(let i=0;i<5;i++){
    const r=g.seeded(101+52*i),d=library.evolution.spiral(g,root,3109+i,.084)
    d.root.rotation.set(.72*r(),r()*pi,.9-r()*2)
    const point=new g.V((i%2?1:-1)*(3.2+r()*6),-2.6+r()*7,-3.4-r()*8)
    atlas.push({d,point})
 }
 const last=g.glint(root,[0,0,0],0xffb559,2.17)
 return (u,t)=>{
    const k=g.s(u,.039,.772),sleep=g.s(u,.61,.85)
    spiral.update(t,1-g.s(u,.17,.667),1-.998*k)
    for(const [i,{d,point}] of atlas.entries()){
       d.root.position.copy(point).multiplyScalar(1+2.811*k)
       d.update(t,.77*(1-g.s(u,0,.29+.061*i)),.513-.494*k)
    }
    ember.set(u,.76*(1-sleep),1.3-.65*k)
    last.power.value=(.87+.31*signal(t))*(1-.92*sleep)+.852*g.s(u,.91,1)
    last.size.value=(3.14-2.83*sleep)+.42*g.s(u,.91,1)
    aim(g,[0,0,0],-.653+.642*u,.491+.643*k,9.66+2.34*k,48)
    g.ambience(.377*(1-sleep),0,.086*(1-k),true)
    return u<.819?'S  →  Sₘₐₓ':'·  ·    ─'
 }
}

// Expanding, turbulent photospheres pass the camera in real depth. Their
// receding material yields first to the web and then to a younger galaxy.
function dawn(g,root){
 const {library,quality,group,s}=g
 const shells=group(root),life=group(root)
 const field=library.evolution.cosmicWeb(g,root,84361)
 const younger=library.evolution.spiral(g,life,62721,.74)
 const light=g.glint(root,[0,0,0],0xffd797,.84)
 const halo=g.glint(root,[0,0,0],0xa7c8ff,43)
 const photosphere=new g.SphereGeometry(1,quality.mobile?49:86,quality.mobile?32:58)
 const orbs=[0,1,2].map(j=>{
    const state={field:{value:g.noise},age:{value:0},stage:{value:j},strength:{value:0}}
    const layer=new g.ShaderMaterial({side:g.DoubleSide,blending:g.AdditiveBlending,transparent:true,depthWrite:false,
       uniforms:state,
       vertexShader:`
          uniform float age,stage;
          varying vec3 v,n,h;
          void main(){
             vec3 point=position;
             float q=sin(position.x*13.+age)*cos(9.6*position.z+stage*3.5)*cos(15.87*position.y-age*1.486);
             point*=1.+.032*q;
             vec4 k=modelViewMatrix*vec4(point,1.);
             v=-k.xyz;n=normalMatrix*normal;h=position;
             gl_Position=projectionMatrix*k;
          }`,
       fragmentShader:g.field+`
          varying vec3 v,n,h;
          uniform float stage,age,strength;
          void main(){
             float rim=pow(1.-abs(dot(normalize(n),normalize(v))),2.);
             vec3 p=h*3.63+vec3(14.3*stage,age*-.131,age*.071);
             float drift=fbm(p);
             float n0=fbm(p*3.719+drift*2.749);
             float ripples=abs(n0-.481+.136*(drift-.5));
             float hot=1.-smoothstep(.0,.093,ripples);
             float fine=1.-smoothstep(.0,.018,ripples);
             float layer=.114+.481*hot+.647*fine;
             vec3 glow=mix(vec3(1.346,.245,.047),vec3(.147,.376,.974),clamp(stage*.422+ripples*.7,.0,1.));
             glow=mix(glow,vec3(1.41,1.13,.742),hot*.64);
             gl_FragColor=vec4(glow,strength*(.104+.91*rim)*layer*(.14+1.36*drift));
          }`
    })
    const obj=g.mesh(shells,photosphere,layer)
    return {obj,state}
 })
 const ejecta=library.evolution.grains(g,shells,Math.floor(25281*quality.particles),87614,(r,i)=>{
    const a=tau*r(),h=r()*2-1,w=Math.sqrt(1-h*h)
    const m=r(),rad=.13+.811*m**.52+.016*Math.sin(38*h+8*a)
    return [Math.cos(a)*w*rad,h*rad,Math.sin(a)*w*rad,
       1.28-.857*m,.496+.33*r(),.22+m,1.13+5.942*r()**4,m]
 },`p*=.681+.34*grain.y+age*.35*grain.z;
    intensity*=.39+.61*grain.y;`)
 return (u,t)=>{
    const burst=s(t,1.24,2.46),open=s(t,3.77,10.94)
    const radius=.066+1.229*burst+Math.pow(Math.max(0,t-1.42),1.524)*1.062
    const enter=s(u,.53,.971)
    halo.power.value=.718*Math.exp(-(((t-2.031)*1.38)**2))
    light.size.value=.71+27*burst*(1-open)
    light.power.value=.365+.631*signal(t)+2.414*burst*(1-open)
    shells.visible=t<11.1
    for(const [j,{obj,state}] of orbs.entries()){
       obj.scale.setScalar(radius*(1-.293*j));obj.rotation.set(.022*t,.04*t+.135*j,.028*t)
       state.age.value=t;state.strength.value=burst*(1-open)*.815
    }
    ejecta.obj.scale.setScalar(radius)
    ejecta.set(t*.1,burst*(1-open)*.655,.83)
    const emerge=s(t,4.4,9.88)
    field.update(t,emerge*(1-s(u,.642,.897)),.157+.781*emerge+11.51*enter**2)
    life.rotation.set(.46+.184*enter,-.314,.22)
    younger.update(t,s(u,.63,.974),.002+.977*enter**3)
    aim(g,[0,0,0],.328*u,.175+.249*enter,12-3.77*enter,48+16.1*burst*(1-open))
    g.ambience(.12+.51*burst-.318*open,0,.381*burst*(1-open),true)
    return u<.23?'t  →  0⁺':u<.644?'·  ·    ─':'01   /   ∞'
 }
}
// A return to the actual sea, terrain and village of chapter 11. The
// original flight and the tide receiver's saved photo remain untouched.
function returnSignal(g){
 const {V,group,look,s,lerp,clamp}=g
 const land=g.terrain()
 const receiver=land.scene.getObjectByName('Jiajing / tide logger')
 if(receiver)receiver.visible=false
 const harbour=g.library.eras.firstSettlement(g,land)
 const vessel=g.kite(land.layer)
 const hull=vessel.root
 hull.scale.setScalar(.674)
 const antenna=group(land.layer),bolt=group(land.layer)
 const window=new V(-8.411,3.788,-29.401)
 const inlet=new V(-5.811,.29,-30.93)
 const ray=g.glint(antenna,[0,0,0],0xffdf92,14.7)
 const lamp=g.glint(land.layer,window,0xffa951,4.5)
 const light=g.place(land.layer,new g.PointLight(0xffb469,16,9),window)
 const flare=g.glint(bolt,[0,0,0],0xffe4b7,5.76)
 const lights=[]
 for(let j=0;j<3;j++){
    const surface=group(land.layer)
    const ring=g.hoop(surface,ringLight(g,0xffca75,.56),[0,0,0],1,.0088,[pi*.5,0,0],tau,103)
    surface.position.copy(inlet)
    lights.push({surface,ring})
 }
 const end=new V(),a=new V(),b=new V(),c=new V()
 const train=Array.from({length:17},(_,i)=>{
    const part=group(land.layer)
    const h=g.glint(part,[0,0,0],0xfff1d5,.97-.042*i)
    return {part,h}
 })
 const far=new V(),target=new V()
 function update(t,u,dt,state){
    const daylight=s(t,12.3,24)
    land.celestial.value.x=.99-.291*daylight
    const send=s(t,5,5.36),fade=s(t,7.993,8.46)
    const answer=s(t,8,8.71),approach=s(t,8.4,21.3)
    harbour(t,approach)
    const to=ray.tint.value.setHex(tints[state.choice])
    hull.position.set(-19.45+t*1.856,14.569+Math.cos(t*.343)+12.5*s(t,9.7,19),-63+8.49*Math.sin(t*.133)-63*s(t,12,22.7))
    hull.rotation.set(-.193-.213*s(t,9,17),-1.31-.529*Math.sin(t*.159),.162*Math.cos(t*.27),'YXZ')
    vessel.power(.24+.11*signal(t))
    antenna.position.copy(hull.position).add(a.set(0,-1.09,1.14))
    ray.power.value=.25+.36*signal(t)+1.31*send*(1-fade)
    end.copy(window)
    const flight=clamp((t-5)/3.08,0,1)
    function point(dst,h){
       dst.copy(antenna.position).lerp(end,h)
       dst.x+=6.1*Math.sin(pi*h);dst.y+=2.03*Math.sin(pi*h)
    }
    point(bolt.position,flight)
    bolt.visible=t>=5&&t<=8.63
    flare.power.value=1.731*(1-fade);flare.tint.value.copy(to)
    for(const [i,{part,h}] of train.entries()){
       const q=flight-(i+1)*.0171
       part.visible=bolt.visible&&q>=0
       if(part.visible){
          point(part.position,q);h.tint.value.copy(to)
          h.power.value=.863*(1-fade)
       }
    }
    const reply=answer*(.174+1.317*signal(t-8.076))
    lamp.power.value=.093+reply
    light.intensity=3.24+16.719*reply
    for(const [j,{surface,ring}] of lights.entries()){
       const q=(t-8.077-[.39,.851,1.89][j])/3.7
       surface.visible=q>=0&&q<3
       const v=q-Math.floor(q)
       surface.scale.setScalar(.16+6.23*v)
       ring.material.opacity=(1-s(v,.18,1))*.61
       ring.material.color.copy(to)
    }
    b.set(-.11,7.11,-40.22)
    c.set(-5.17,4.14,-34.799)
    far.set(-1.152,3.81,-36.528)
    target.copy(b).lerp(c,s(t,2,9.7)).lerp(far,s(t,11.5,21.4))
    const d=lerp(23.5,14.31,s(t,1,10))+9.2*daylight
    g.orbit(target,-.128+.184*Math.sin(.246*t)+look.yaw,
        clamp(.168-.257*s(t,.097,7)+.37*daylight+look.pitch,-Math.asin((target.y-.93)/d),1.29),
        d,clamp((50+21*clamp(1.22-g.camera.aspect,0,1))/look.zoom,16,92))
    g.ambience(.49,.83,.181*(1-answer))
    return land.draw(t,dt,g.camera.position,0)
 }
 return {update}
}

export function build(g){
 const {library,scene,group,s}=g
 const shots=[
    ['cvSpaceFold',21,'cvFoldStory'],['cvForks',24,'cvForkStory'],
    ['cvWitness',21,'cvWitnessStory'],['cvMidnight',18,'cvMidnightStory'],
    ['cvSecondDawn',22,'cvDawnStory'],['cvGuides',26,'cvSendStory']
 ].map(([name,length,hint])=>({name,length,hint}))
 const state={unfold:false,changed:false,choice:1,switching:false,near:false,answered:false}
 const roots=shots.map(()=>group(scene)),routines=[]
 const builders=[folded,timelines,witness,midnight,dawn,returnSignal]
 scene.background=new g.Color(0x020415);g.sky.visible=false
 const sky=library.evolution.starfield(g,scene,8957,4831)
 const shade={value:0},temperature={value:1}
 library.evolution.sheet(g,scene,{shade,temperature},`
    uniform float shade,temperature;
    void main(){
       vec2 r=coord*2.-1.;
       float edge=dot(r,r);
       vec3 col=mix(vec3(.001,.0,.003),vec3(.008,.012,.041),temperature);
       gl_FragColor=vec4(col,clamp(shade+.119*edge,.0,1.));
    }`,{transparent:true})
 let show,view=scene
 const action=(title,fn)=>[title,()=>{fn();g.cue('align');show.labels()},'KeyF']
 shots[0].action=()=>action(state.unfold?'cvBend':'cvFlatten',()=>{
    state.unfold=!state.unfold;state.changed=true
 })
 shots[1].action=()=>action('cvChoosePath',()=>{
    state.choice=(state.choice+1)%3;state.switching=true
 })
 shots[2].action=()=>action(state.near?'cvBack':'cvEarthLens',()=>{state.near=!state.near})
 shots[5].hint=()=>g.tr(state.answered?'cvRevealStory':'cvSendStory')
 shots[5].action=()=>[state.answered?'cvPulseAgain':'cvFirstPulse',()=>{
    g.cue('sonar');g.look.home();show.playFrom(5.02)
 },'KeyF']
 show=g.chronicle(g,shots,{
    done:['cvCoastNow',()=>g.start('eras','present'),'KeyE'],
    select(i){
       for(const [k,r] of roots.entries())r.visible=k===i
       routines[i]??=builders[i](g,roots[i])
       if(i===5)g.flash(.62)
    },
    frame(i,u,t,at,dt,prev){
       view=scene
       if(prev>=0&&prev<at){
          for(const [beat,key] of [[21,'gate'],[45,'align'],[66,'sonar'],[85.87,'thunder'],[106,'arrival'],[111,'sonar'],[114.33,'align']])
             if(prev<beat&&at>=beat)g.cue(key)
       }
       if(i===5){
          const lit=t>=8.12
          if(state.answered!==lit){state.answered=lit;show.labels()}
          view=routines[i].update(t,u,dt,state)
          return (lit?'·  ·    ─    /    ':'')+g.tr(paths[state.choice])
       }
       const edge=shots[i].length-t
       const energy=i===3?1-s(u,.12,.776):i===4?s(t,2.4,8.9):1
       sky.set(at,.618*energy)
       temperature.value=energy
       scene.background.setRGB(.0011*energy,.0023*energy,.0091*energy)
       const incoming=i>0&&i!==4?1-s(t,0,.657):0
       const outgoing=i!==3?1-s(edge,0,.542):0
       shade.value=show.paused?0:.934*Math.max(incoming,outgoing)
       return routines[i](u,t,dt,state)
    }
 })
 return {key:show.key,tick(dt,clock,elapsed){show.tick(dt,clock,elapsed);return view}}
}
