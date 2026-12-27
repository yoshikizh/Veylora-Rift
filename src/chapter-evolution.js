// A directed observation, not a single star's life history. The clock cuts
// to a massive progenitor before collapse, then to an unrelated compact pair.
const tau=2*Math.PI
const fragEnd=`
 #include <tonemapping_fragment>
 #include <colorspace_fragment>
}`
const fullVertex=`
 varying vec2 coord;
 void main(){
    coord=uv;
    gl_Position=vec4(position.xy,.999999,1.);
 }`
export function sheet(g,parent,uniforms,body,extra={}){
 const o=g.mesh(parent,new g.PlaneGeometry(2,2),new g.ShaderMaterial({
    uniforms,depthWrite:false,depthTest:false,vertexShader:fullVertex,
    fragmentShader:'varying vec2 coord;\n'+body,...extra
 }))
 o.frustumCulled=false
 o.renderOrder=extra.transparent?99:-52
 return o
}
// Point sizes combine a finite angular core with a soft, energy-conserving
// falloff at distance. Nearby motes and distant spiral arms use the same pass.
export function grains(g,root,count,seed,point,move='',controls={}){
 const p=[],c=[],r=[],rng=g.seeded(seed)
 for(let i=0;i<count;i++){
    const [x,y,z,a,b,d,size,tag=0]=point(rng,i)
    p.push(x,y,z);c.push(a,b,d);r.push(size,rng(),tag)
 }
 const geo=new g.BufferGeometry()
 for(const [key,data] of [['position',p],['lightColor',c],['grain',r]])geo.setAttribute(key,new g.Attribute(data,3))
 const state={power:{value:1},age:{value:0},width:{value:1},...controls}
 const mat=new g.ShaderMaterial({uniforms:state,transparent:true,depthWrite:false,blending:g.AdditiveBlending,
    vertexShader:`
    attribute vec3 lightColor,grain;
    varying vec3 tint;varying float energy;
    uniform float power,age,width;
    void main(){
       vec3 p=position;
       float s=grain.x;
       float intensity=power;
       tint=lightColor;
    `+move+`
       vec4 q=modelViewMatrix*vec4(p,1.);
       gl_Position=projectionMatrix*q;
       float distanceRatio=length(modelViewMatrix[0].xyz)/max(.0001,-q.z);
       float projected=s*width*distanceRatio;
       gl_PointSize=clamp(projected,1.25,63.);
       energy=intensity*min(1.,projected*.795);
       if(q.z>=0.)energy=0.;
    }`,
    fragmentShader:`
       varying vec3 tint;varying float energy;
       void main(){
          vec2 q=gl_PointCoord-.5;float d=dot(q,q);
          float core=exp(-d*58.)+.266*exp(-d*15.);
          gl_FragColor=vec4(tint,energy*core*(1.-smoothstep(.154,.25,d)));
       }`
 })
 const o=g.place(root,new g.Points(geo,mat))
 o.frustumCulled=false
 return {obj:o,state,set(t,b=1,scale=1){
    state.power.value=b;state.age.value=t;state.width.value=scale
    o.visible=b>.0002
 }}
}
export function starfield(g,root,n=6200,k=341){
 return grains(g,root,Math.round(n*g.quality.particles),k,(rnd,i)=>{
    const a=tau*rnd(),v=rnd()*2-1,r=Math.sqrt(1-v*v),d=1900+1300*rnd()
    const w=rnd(),z=(.56+.89*rnd())
    return [Math.cos(a)*d*r,v*d,Math.sin(a)*d*r,.62+w*.51,.72+w*.22,1.1-w*.42,d*(1.13+z+Math.pow(rnd(),15)*5.7)]
 })
}
// The molecular cloud is a low-resolution, front-to-back volume pass.
// Depth parallax comes from sampling the same 3D field at every camera
// position. Only the dust is downsampled, never the stars or the UI.
function nursery(g,root){
 const pass=new g.Scene(),mobile=g.quality.mobile
 const target=g.own(new g.WebGLRenderTarget(2,2,{
    depthBuffer:false,...(g.renderer?.extensions?.has('EXT_color_buffer_float')?{type:g.HalfFloatType}:{})
 }))
 const u={field:{value:g.noise},tm:{value:0},key:{value:0},lens:{value:new g.Vector2()}}
 const sample=sheet(g,pass,u,g.field+`
    uniform float tm,key;uniform vec2 lens;
    void main(){
       vec3 ray=normalize(vec3((coord*2.-1.)*lens,-1.)*mat3(viewMatrix));
       vec3 result=vec3(0.);float trans=1.;
       vec3 front=vec3(0.),wick=vec3(0.);float crisp=0.;
       float jitter=fract(52.982*fract(dot(gl_FragCoord.xy,vec2(.06711056,.00583715))));
       float stepSize=58./float(STEPS);
       vec3 start=cameraPosition+.31*vec3(sin(tm*.03),.0,cos(tm*.05));
       for(int i=0;i<STEPS;i++){
          float s=(float(i)+.478+.044*jitter)*stepSize;
          vec3 p=start+ray*s;
          float r=length(p);
          vec3 q=p*.173;
          float flow=noise3(q*.51+vec3(8.1,tm*.009,10.));
          q.xy+=vec2(.51,-1.12)*flow;
          float f=.55*noise3(q)+.294*noise3(q.yzx*2.38+flow)
             +.156*noise3(q.zxy*5.92+flow*2.);
          float fold=p.y+.57*p.x+6.12*sin(.153*p.z+.164*p.x+1.74*flow)-1.;
          float bulk=exp(-.091*abs(fold));
          // Cavities around two unequal sources cut into the dust ribbon.
          // Bright edges follow the gas density instead of the screen.
          float density=smoothstep(.352,.733,f+.172*bulk-.147);
          float nearStar=smoothstep(.6,4.77+key*6.,r);
          float column=density*density*(.044+.534*bulk)*nearStar;
          vec3 blue=p-vec3(-6.72,2.8,7.59),amber=p-vec3(6.09,-2.63,1.53);
          float cool=31./(4.1+dot(blue,blue)),warm=27./(4.2+dot(amber,amber));
          float shade=smoothstep(-.81,.82,.093*p.x-.047*p.y+1.33*(flow-.5)+.14*(warm-cool));
          float shell=1.-smoothstep(.0,.068,abs(f-.45-.119*flow));
          float knots=pow(shell,3.)*bulk;
          vec3 gas=mix(vec3(.021,.133,.426),vec3(.587,.075,.031),shade);
          vec3 hot=mix(vec3(.102,.927,1.72),vec3(2.32,.847,.214),shade);
          vec3 light=vec3(.234,.922,1.81)*cool+vec3(1.93,.472,.166)*warm;
          vec3 ink=gas*(.061+.51*bulk)+hot*(.05+.831*knots)*(.23+.5*key);
          ink*=.34+81./(19.+r*r);
          ink+=light*(.083+.295*shell);
          ink*=1.-.974*smoothstep(.564,.721,f);
          float absorb=1.-exp(-column*stepSize);
          float weight=trans*absorb*(.36+.641*shell);
          front+=p*weight;crisp+=weight;wick+=ink*weight;
          result+=ink*(trans*absorb);
          trans*=1.-absorb;
          if(trans<.026)break;
       }
       // Resolve the filament structure only once at the emission-weighted depth.
       // No extra full-resolution raymarch or per-frame random grain.
       vec3 q=front*(.57/max(.087,crisp));
       float twist=noise3(q*1.14+tm*.008);
       float fibrils=fbm(q.zxy*vec3(.87,2.06,1.31)+twist*1.43);
       float vein=1.-smoothstep(.018,.133,abs(fibrils+.31*twist-.617));
       result*=.56+.46*vein+.211*smoothstep(.43,.76,fibrils);
       result+=wick*crisp*vein*.397;
       gl_FragColor=vec4(result+trans*vec3(.002,.004,.021),1.);
    }`,{defines:{STEPS:mobile?20:34}})
 g.own(sample.geometry);g.own(sample.material)
 const lamps=[[-6.72,2.8,7.59,0x99dfff],[6.09,-2.63,1.53,0xffb25f]].map(([x,y,z,c],i)=>{
    const o=g.group(root,[x,y,z])
    const rng=g.seeded(3341+35*i)
    const sparks=grains(g,o,307,87+i,r=>{
       const a=r()*tau,d=r()**2*5
       return [d*Math.cos(a),d*Math.sin(a),d*(rng()-.5),i?1.33:.51,i?.74:.89,i?.376:1.3,17+74*r()**7]
    })
    return {lamp:g.glint(o,[0,0,0],c,5.41),sparks}
 })
 const opacity={value:1}
 sheet(g,root,{dust:{value:target.texture},opacity},`
    uniform sampler2D dust;uniform float opacity;
    void main(){
       vec3 rgb=texture2D(dust,coord).rgb;
       gl_FragColor=vec4(rgb*opacity,1.);
 `+fragEnd)
 const seeds=grains(g,root,Math.floor(4400*g.quality.particles),8143,r=>{
    const hue=r()
    return [(r()-.5)*56,(r()-.5)*38,(r()-.5)*63,.32+.68*hue,.56,.88-.36*hue,17+49*r()**4]
 },'intensity*=.52+.33*cos(grain.y*17.+age*.24);')
 return (t,alpha,key)=>{
    if(alpha<.001||!g.renderer?.render)return
    const {camera,renderer}=g
    for(const {lamp,sparks} of lamps){
       lamp.power.value=alpha*.64
       sparks.set(t,alpha*.61)
    }
    const resolution=mobile?414:638
    const h=Math.round(resolution/Math.max(1,Math.sqrt(camera.aspect)))
    const w=Math.round(h*camera.aspect)
    if(target.width!==w||target.height!==h)target.setSize(w,h)
    u.tm.value=t;u.key.value=key
    const ratio=Math.tan(camera.fov*Math.PI/360)
    u.lens.value.set(camera.aspect*ratio,ratio)
    opacity.value=alpha
    seeds.set(t,alpha*.63)
    const prior=renderer.getRenderTarget()
    try{renderer.setRenderTarget(target);renderer.render(pass,camera)}
    finally{renderer.setRenderTarget(prior)}
 }
}
// An opaque photosphere plus the existing physical-scale limb, prominence
// ribbons and plasma. Only the spectral ramp changes as the envelope expands.
function emitter(g,root,cold=false){
 const tm={value:0},red={value:0}
 const o=g.luminary({name:'Meridian',r:1,centre:new g.V(),cool:cold},g.noise,g.field,tm)
 root.add(o)
 const surface=o.children[0].material
 surface.uniforms.reddening=red
 surface.fragmentShader='uniform float reddening;\n'+surface.fragmentShader.replace(
    'gl_FragColor=vec4(col,1.);',
    'col*=mix(vec3(1.),vec3(.98,.177,.061),reddening);gl_FragColor=vec4(col,1.);')
 return {o,update(t,r,heat=0){
    o.visible=r>.002
    o.scale.setScalar(Math.max(.002,r))
    o.rotation.y=t*.029
    tm.value=t;red.value=heat
 }}
}
function bipolar(g,root,color,height,base,wide){
 const u={field:{value:g.noise},age:{value:0},alpha:{value:1},ink:{value:new g.Color(color)}}
 const m=new g.ShaderMaterial({uniforms:u,transparent:true,depthWrite:false,side:g.DoubleSide,blending:g.AdditiveBlending,
    vertexShader:`varying vec3 local;varying vec2 st;
       void main(){
          st=uv;local=position;
          gl_Position=projectionMatrix*modelViewMatrix*vec4(position,1.);
       }`,
    fragmentShader:g.field+`
       varying vec2 st;varying vec3 local;uniform vec3 ink;uniform float age,alpha;
       void main(){
          float y=st.y;
          float a=noise3(vec3(local.xz*6.1,y*15.-age*2.14));
          float b=noise3(vec3(local.xz*21.,y*34.-age*4.4));
          float k=pow(1.-y,1.28)*(.081+.37*a+.116*b);
          gl_FragColor=vec4(ink*(.63+2.51*b),alpha*k);
       }`})
 for(const sign of [-1,1]){
    for(const r of [1,.36]){
       const geo=new g.CylinderGeometry(wide*r,base*r,height,32,1,true)
       g.mesh(root,geo,m,[0,sign*height*.5,0],[sign<0?Math.PI:0,0,0])
    }
 }
 return (t,a)=>{u.age.value=t;u.alpha.value=a}
}

// Gas and dust shear at different angular velocities. The inner edge
// clears first, leaving the protostar, two polar outflows and a young system.
function evolution(g,root){
 const {s,lerp,group,V,mesh,clamp}=g
 const cloud=group(root),dust=nursery(g,cloud)
 const star=emitter(g,root)
 const halo=g.glint(root,[0,0,0],0xffa355,30)
 const spin=group(root,[0,0,0],[.16,.15,.23])
 const jet=group(spin),plumes=bipolar(g,jet,0x7ed8ff,13,.073,.88)
 const disk=grains(g,spin,Math.floor(22700*g.quality.particles),8822,r=>{
    const u=r()**1.5,a=r()*tau,h=.65+u*7.63
    return [Math.cos(a)*h,(r()+r()-1)*(.086+u*.417),Math.sin(a)*h,
       1.03,.216+.48*(1-u),.039+.39*(1-u),6+22*r()**3,u]
 },`
    float angle=age*2.42*pow(1.+grain.z*5.,-1.53);
    float a=angle+grain.y*.027;
    p.xz=mat2(cos(a),sin(a),-sin(a),cos(a))*p.xz;
    p.y+=.031*sin(3.*angle+position.z);
    p*=1.+.51*(1.-smoothstep(.0,9.,age));
    intensity*=.22+.77*grain.y;
 `)
 const discMat=new g.ShaderMaterial({
    uniforms:{age:disk.state.age,power:disk.state.power,field:{value:g.noise}},
    side:g.DoubleSide,transparent:true,depthWrite:false,blending:g.AdditiveBlending,
    vertexShader:`varying vec2 p;
       void main(){p=position.xy;gl_Position=projectionMatrix*modelViewMatrix*vec4(position,1.);}`,
    fragmentShader:g.field+`
       varying vec2 p;uniform float age,power;
       void main(){
          float r=length(p);
          float a=1.73*log(max(.1,r))+age*1.03/(.52+r*.51);
          vec2 y=mat2(cos(a),sin(a),-sin(a),cos(a))*p;
          float n=fbm(vec3(y*1.72,4.+.09*age));
          float d=noise3(vec3(4.4*y+3.*n,4.62*r));
          float ring=sin(18.3*r+3.*n)*.21+.74;
          float light=(1.-smoothstep(2.,8.4,r))*smoothstep(.41,.83,r);
          vec3 col=mix(vec3(1.98,.41,.037),vec3(.73,.212,.067),r/7.);
          gl_FragColor=vec4(col,power*light*ring*(.28+.817*n)*(.43+.68*d));
       }`})
 mesh(spin,new g.PlaneGeometry(17,17),discMat,[0,0,0],[-Math.PI/2,0,0])
 const companion=group(root)
 const toStar={value:new V()},hot={value:0}
 const planetMat=new g.ShaderMaterial({uniforms:{field:{value:g.noise},heat:hot,toStar},
    vertexShader:`varying vec3 p,n;
       void main(){p=normal;n=mat3(modelMatrix)*normal;
          gl_Position=projectionMatrix*modelViewMatrix*vec4(position,1.);}`,
    fragmentShader:g.field+`
       uniform float heat;uniform vec3 toStar;varying vec3 p,n;
       void main(){
          vec3 P=normalize(p);vec3 N=normalize(n);
          float q=fbm(P*3.5+8.);
          float f=fbm(P*23.+q*4.);
          float rock=smoothstep(.442,.53,q+.132*(f-.5));
          float solar=dot(N,toStar);
          vec3 surface=mix(vec3(.012,.066,.113),vec3(.35,.239,.132),rock)*(.42+f);
          surface*=.075+1.3*max(.0,solar);
          float vein=1.-smoothstep(.007,.042,abs(f+.17*q-.55));
          float melt=smoothstep(.28,.95,heat+.19*solar);
          vec3 lava=vec3(1.71,.236,.009)*melt*(.28+vein+1.5*melt*rock);
          gl_FragColor=vec4(surface+lava,1.);
    `+fragEnd})
 mesh(companion,new g.SphereGeometry(.526,64,44),planetMat)
 const tail=grains(g,companion,Math.floor(2700*g.quality.particles),62318,r=>{
    const q=r(),d=r()*tau,w=(.25+q*.32)*r()
    return [q*5.44,Math.sin(d)*w+q*q*.87,Math.cos(d)*w,1.39,.41+.25*r(),.093,6+r()*17,q]
 },`
    float u=fract(grain.z+age*.463);
    p.x=.28+5.44*u;
    p.yz+=vec2(.14,.097)*sin(age*4.5+grain.y*35.+u*5.);
    intensity*=1.-u;
 `)
 const cursor=new V(),eye=new V(),aim=new V(),offset=new V()
 return {reset(){cursor.setScalar(0)},tick(i,u,t,age,dt){
    const birth=age-22,old=age-45
    const newborn=s(birth,-.42,14.3)
    const expand=s(old,2,20.75)
    const radius=.083+.972*newborn+.022*s(age,6,24)+6.21*expand
    const diskPower=s(age,7,23)*(1-s(age,35,46))
    const ignition=Math.exp(-(((birth-13)/2.67)**2))
    star.update(age*.71,radius,.728*expand+.61*(1-newborn))
    halo.power.value=.144+.37*newborn+ignition*1.76+.22*expand
    halo.size.value=7+radius*16
    disk.set(Math.max(.01,age-14),diskPower*.49,1.61)
    discMat.uniforms.power.value=diskPower*.49
    spin.visible=diskPower>.0005
    plumes(age,s(age,19,25)*(1-s(age,32,40))*.78)
    const a=1.71-old*.094
    const orbit=lerp(6.81,2.91,s(old,5,22))
    companion.position.set(Math.cos(a)*orbit,-.63+.32*Math.cos(age*.2),Math.sin(a)*orbit)
    toStar.value.copy(companion.position).normalize().negate()
    companion.visible=old> -2&&radius<orbit+.67
    companion.scale.setScalar(Math.max(.001,s(old,-2,1)))
    companion.children[0].rotation.y=t*.091
    hot.value=s(old,2,14)
    tail.set(age,hot.value*.53,1.78)
    const {look}=g
    const fit=clamp(1/g.camera.aspect,1,1.8)
    if(i===0){
       const amp=dt*4.6
       cursor.x=clamp(cursor.x+amp*(look.x*Math.cos(look.yaw)+look.y*Math.sin(look.yaw)),-11,11)
       cursor.z=clamp(cursor.z+amp*(look.x*Math.sin(look.yaw)-look.y*Math.cos(look.yaw)),-7,11)
       cursor.y=clamp(cursor.y+amp*look.y*Math.sin(look.pitch),-7,7)
       eye.set(-7.51+6.52*u+3.1*Math.sin(u*3.15),2.54+1.27*Math.sin(t*.21),32.4-19.1*u)
       eye.add(offset.copy(cursor).multiplyScalar(1-s(u,.82,1)))
       aim.copy(eye).negate().normalize()
       const yaw=Math.atan2(aim.x,-aim.z)+look.yaw,pitch=clamp(Math.asin(aim.y)+look.pitch,-1.53,1.53)
       aim.set(Math.sin(yaw),Math.tan(pitch),-Math.cos(yaw)).add(eye)
       g.view(eye,aim,clamp(lerp(72,53,s(u,.48,1))/look.zoom,19,100),.095*Math.sin(u*Math.PI))
    }else{
       const angle=i===1?-.075+.398*s(u,0,1):.323-.383*s(u,0,1)
       const r=i===1?lerp(13.56,9.03,s(u,0,1))+.96*Math.sin(Math.PI*u):9.03+8.09*s(u,.28,1)
       const focus=i===1?0:1.71*s(u,.01,.28)*(1-s(u,.61,.97))
       g.orbit([focus,0,0],angle+look.yaw,clamp(.19+.16*Math.sin(u*Math.PI)+look.pitch,-1.43,1.43),
          Math.max(radius*1.21,r*fit),clamp(53/look.zoom,15,105))
    }
    const opacity=.96*(1-s(age,23,43))
    cloud.visible=opacity>.001
    if(cloud.visible)dust(age,opacity,newborn)
    g.ambience(.33+diskPower*.51+expand*.43,.009,.08+.55*ignition+.25*expand,true)
    if(i===0)return 'A   /   '+(u*1.4).toFixed(2)+' Myr'
    if(i===1)return 'A   /   '+(birth<14?(1.4+48.6*s(t,0,14)).toFixed(1)+' Myr':(.05+9.15*s(t,14,23)).toFixed(2)+' Gyr')
    return 'A   /   '+(9.2+2.23*s(u,0,1)).toFixed(2)+' Gyr'
 }}
}
// Shock breakout, an asymmetric homologous ejecta cloud and the exposed
// remnant are all keyed to the same collapse time. Scrubbing never spawns
// duplicate particles or leaves a trail from a previous shot.
function death(g,root){
 const {s,clamp,mesh,group}=g,hot=emitter(g,root)
 const blast=group(root),rest=group(root),star=emitter(g,rest,true)
 const flash=g.glint(root,[0,0,0],0xffe1c6,71)
 const flare=g.glint(rest,[0,0,0],0x7eeaff,11)
 const fragments=grains(g,blast,Math.floor(32170*g.quality.particles),24568,r=>{
    const a=tau*r(),v=r()*2-1,b=Math.sqrt(1-v*v)
    const jet=Math.sin(11*a+4.1*v)*Math.cos(v*15.+2.*Math.sin(5*a))
    const k=.75+.121*jet+.19*(r()+r()-1)+v*v*.393
    const f=r(),cold=f<.28
    return [k*b*Math.sin(a),k*v,k*b*Math.cos(a),
       cold?.136:1.38,.11+f*.46,cold?1.03:.062+.059*f,2.6+11*r()**3,k]
 },'p*=1.+.15*sin(4.*age+13.*grain.z)*grain.y; intensity*=.12+.72*grain.y;')
 const u={field:{value:g.noise},tm:{value:0},power:{value:0}}
 const shockMaterial=new g.ShaderMaterial({uniforms:u,transparent:true,depthWrite:false,side:g.DoubleSide,blending:g.AdditiveBlending,
    vertexShader:g.field+`
       varying vec3 p,n,v;uniform float tm;
       void main(){
          p=position;
          float k=noise3(p*4.14+vec3(0.,0.,tm*.1))-.5;
          vec3 q=p*(.967+.384*k+.173*p.y*p.y);
          vec4 e=modelViewMatrix*vec4(q,1.);
          v=-e.xyz;n=normalMatrix*normal;gl_Position=projectionMatrix*e;
       }`,
    fragmentShader:g.field+`
       uniform float tm,power;varying vec3 p,n,v;
       void main(){
          float fres=pow(1.-clamp(abs(dot(normalize(n),normalize(v))),0.,1.),2.);
          float gas=fbm(p*4.92+vec3(tm*.019,1.,4.));
          vec3 q=p*12.51+gas*3.11;
          float detail=fbm(q);
          float filaments=pow(1.-smoothstep(.0,.116,abs(detail-.513)),3.);
          vec3 ink=mix(vec3(.011,.41,1.31),vec3(1.81,.243,.018),smoothstep(.39,.606,gas));
          float k=(.078+.71*filaments+fres*1.34)*smoothstep(.25,.69,gas);
          gl_FragColor=vec4(ink+vec3(1.,.78,.39)*fres,power*k);
       }`})
 for(const d of [1,.744]){
    const o=mesh(blast,new g.SphereGeometry(d,g.quality.mobile?72:144,g.quality.mobile?52:87),shockMaterial)
    o.rotation.set(1.3*d,2.148*d,.71*d)
 }
 const pole=group(rest),axis=group(pole,[0,0,0],[.4,.12,.646])
 const jets=bipolar(g,axis,0x77cdff,17,.107,1.126)
 const loops=group(axis)
 const m=g.mat.flat(0x4eb4f4,{transparent:true,opacity:.307,depthWrite:false,blending:g.AdditiveBlending})
 for(let j=0;j<17;j++){
    const a=j*tau/17,h=1.47+2.73*(j%4)/3
    const way=[]
    for(let x=.369;x<2.804;x+=.085){
       const k=h*Math.sin(x)**2
       way.push([Math.cos(a)*k*Math.sin(x),k*Math.cos(x),Math.sin(a)*k*Math.sin(x)])
    }
    g.wire(loops,m,way,.011)
 }
 const stream=grains(g,rest,Math.floor(g.quality.particles*3800),452,r=>{
    const a=tau*r(),b=1.13+3.16*r()**2
    return [Math.sin(a)*b,(r()-.5)*.24*b,Math.cos(a)*b,.09,.536,1.1,1.93+9*r()**5,b]
 },'float a=age*3./grain.z;p.xz=mat2(cos(a),sin(a),-sin(a),cos(a))*p.xz;')
 return (i,u0,t)=>{
    const v=i===3?t:21+t,age=v-6.1
    const implode=s(age,-1.24,-.1),hit=s(age,-.17,.51)*(1-s(age,.51,3.48))
    const x=Math.max(age,0),cool=s(age,2,15.1)
    const fade=1-s(age,15.1,20.2)
    const expand=.36+Math.pow(x,.771)*2.17
    hot.update(v*1.24,(1-implode)*(2.8+.142*Math.sin(v*4.9)),.835)
    blast.visible=age>-.05&&fade>.001
    blast.scale.setScalar(expand);blast.rotation.z=.217+.029*x
    fragments.set(v*.07,(.98-.44*cool)*fade)
    u.tm.value=v;u.power.value=(.537+.792*hit)*fade
    flash.size.value=16+hit*149+cool*29;flash.power.value=.356*(1-implode)+4.17*hit
    rest.visible=age>=0
    const pulse=Math.pow(.5+.5*Math.cos(2.14*v),5)
    star.update(v*2.3,.626)
    flare.power.value=.496+.52*pulse
    pole.rotation.set(.067,2.14*v,-.273,'ZXY')
    stream.set(v,.394)
    jets(v,1+.322*pulse)
    m.opacity=.142+.176*pulse
    const distance=i===3?10.78+15.3*s(age,-.03,8)-17.98*s(age,9.4,14.9):8.1+1.25*Math.sin(t*.248)
    g.orbit([0,0,0],.227+v*.053+g.look.yaw,clamp(.276+.166*Math.sin(v*.285)+g.look.pitch,-1.45,1.45),
       distance*clamp(1/g.camera.aspect,1,1.86),clamp(55/g.look.zoom,13,106),.124*Math.sin(v*.41))
    g.ambience(.396+hit*.57,.06,.15+.8*hit+.264*pulse*cool,true)
    if(i===4)return 'B   /   '+(1.7+t*.045).toFixed(2)+' kyr'
    return age<0?'B   /   '+(12+.19*t/6.1).toFixed(3)+' Myr':'B   /   T + '+(age<2?age.toFixed(1)+' s':Math.round(1700*s(age,2,14.9))+' yr')
 }
}

// The two shadows and lensed background are ray-space approximations.
// A retarded quadrupole distorts a faint measuring grid. Its displacement
// and colour have been magnified deliberately so it can be seen at all.
function binary(g,root){
 const {s,clamp,V}=g
 const u={field:{value:g.noise},pair:{value:new V()},lens:{value:new g.Vector2()},age:{value:0},
    merge:{value:0},wave:{value:1}}
 const pass=sheet(g,root,u,g.field+`
 uniform vec3 pair;uniform vec2 lens;uniform float age,merge,wave;
 float fleck(vec2 p){
    vec2 a=fract(p)-.5;
    vec3 k=fract(floor(p).xyx*vec3(.1031,.103,.0973));
    k+=dot(k,k.yzx+33.33);
    float t=fract((k.x+k.y)*k.z);
    return step(.955,t)*exp(-dot(a,a)*63.)*t;
 }
 // Bending is finite around the photon ring. Compose two deflections
 // on the same ray to avoid a hard seam at the pair's perpendicular bisector.
 vec3 bend(vec3 ray,vec3 c,float r){
    vec3 d=c-cameraPosition;
    vec3 b=d-ray*dot(ray,d);
    float a=max(length(b),.82*r);
    return normalize(ray+b*(.562*r/(a*a+.013)));
 }
 vec4 shadow(vec3 ray,vec3 centre,float radius,float side){
    vec3 d=centre-cameraPosition;
    vec3 b=(ray*dot(ray,d)-d)/radius;
    float r=length(b);
    vec3 axis=normalize(vec3(.22*side,1.,.197*side));
    vec3 X=normalize(cross(axis,normalize(d)));
    float x=dot(b,X),y=dot(b,normalize(cross(normalize(d),X)));
    float a=atan(y,x);
    float tilt=clamp(abs(dot(normalize(d),axis)),.11,1.);
    float edge=.015+.94*fwidth(r);
    float mask=1.-smoothstep(.975-edge,1.+edge,r);
    float ring=exp(-abs(r-1.025)*45.);
    float photon=exp(-abs(r-1.082)*10.)*smoothstep(.965,1.04,r);
    float disk=length(vec2(x,y/tilt));
    float arch=length(vec2(x*.83,(y-.028)*1.075));
    float arc=smoothstep(1.01,1.27,arch)*(1.-smoothstep(1.28,1.85,arch));
    arc*=smoothstep(.12,.54,abs(y));
    float rho=mix(arch,disk,1.-arc);
    float az=atan(y/tilt,x)+side*age*1.39-1.54*log(.21+rho);
    vec3 q=vec3(cos(az),sin(az),rho*9.46);
    float f=noise3(q*1.47)+.43*noise3(q*3.24+age*.286);
    float threads=.61+.28*cos(rho*62.9+3.37*f)+.21*cos(rho*127.2+1.46*f);
    float light=smoothstep(1.13,1.47,disk)*(1.-smoothstep(1.63,3.84,disk));
    float front=smoothstep(-.72,.13,y)*smoothstep(.05,.86,1.-tilt);
    float diskPower=(light*(1.-mask)+.84*arc)*(threads*.738+.37)*f;
    float blue=clamp(.5+.32*side*x,.0,1.);
    vec3 col=mix(vec3(1.14,.219,.037),vec3(1.67,.824,.332),blue)*(.16+1.83*blue);
    if(side<.0)col=mix(col,vec3(.17,.56,1.39),.687);
    vec3 flux=col*(1.49*diskPower+.69*photon+.035*exp(-abs(r-1.)*.72)*(1.-mask));
    flux+=vec3(1.33,1.41,1.55)*ring*(.68+blue);
    flux+=col*.34*front*exp(-abs(disk-1.83)*3.47)*f*(1.-mask);
    return vec4(flux,mask);
 }
 void main(){
    vec3 ray=normalize(vec3((coord*2.-1.)*lens,-1.)*mat3(viewMatrix));
    vec3 normal=normalize(-cameraPosition);
    vec3 plane=ray*dot(ray,-cameraPosition)+cameraPosition;
    float r=length(plane);
    float theta=atan(plane.y,plane.x);
    float t=age-.56*r;
    float after=max(.0,t-16.7);
    float before=min(t,16.7);
    float phase=before*(.96+.071*before)+after*5.25-2.*theta;
    float pulse=exp(-abs(t-16.7)*.53)+.137*(1.-smoothstep(14.,18.,t));
    float crest=cos(phase)*pulse;
    vec2 grid=plane.xy+vec2(plane.x,-plane.y)*(.063*crest*wave);
    vec2 cell=abs(fract(grid*1.11+.5)-.5);
    float ruler=1.-smoothstep(.0,.022+fwidth(grid.x),min(cell.x,cell.y));
    float rA=mix(.82,1.22,merge),rB=mix(.661,.001,merge);
    vec3 direction=bend(ray,pair,rA);
    if(merge<.999)direction=bend(direction,-pair*1.146,rB);
    vec3 p=direction*3.1+1.23;
    float a=noise3(p*1.51)+.483*noise3(p*3.1)+.197*noise3(p*7.8);
    float arm=exp(-3.18*abs(direction.y+.31*direction.x+.31*a-.24));
    vec3 sky=vec3(.002,.003,.012)+mix(vec3(.009,.082,.195),vec3(.196,.054,.167),a*.57)*arm*a;
    vec2 skyUV=vec2(atan(direction.z,direction.x),asin(clamp(direction.y,-1.,1.)));
    sky+=vec3(.78,.821,1.)*(fleck(skyUV*280.)+.5*fleck(skyUV*569.))*.79;
    vec4 A=shadow(ray,pair,rA,1.);
    vec4 B=vec4(0.);
    if(merge<.995)B=shadow(ray,-pair*1.146,rB,-1.);
    vec3 light=dot(pair,normal)<.0?A.rgb+B.rgb*(1.-A.a):B.rgb+A.rgb*(1.-B.a);
    float uncovered=(1.-A.a)*(1.-B.a);
    float line=pow(.5+.5*cos(phase),8.);
    float weight=smoothstep(1.2,2.6,r)*(1.-smoothstep(6.,11.,r));
    sky+=wave*weight*mix(vec3(.062,.51,.91),vec3(.52,.194,.96),.5+.5*sin(2.*theta))*
         (ruler*.153*pulse+(.025+.61*line)*pulse);
    light+=vec3(.79,.537,.984)*exp(-abs(age-16.7)*3.7)*exp(-.342*r)*wave;
    gl_FragColor=vec4(light+sky*uncovered,1.);
 `+fragEnd)
 pass.renderOrder=-49
 return (t,waves)=>{
    const k=s(t,.34,16.87),m=s(t,15.273,16.84)
    const span=(2.589-1.837*k)*(1-m)
    const a=.39+t*.498+t*t*.0148+k*k*3.619
    u.pair.value.set(span*Math.cos(a),span*.68*Math.sin(a),span*.732*Math.sin(a))
    u.age.value=t;u.merge.value=m;u.wave.value=Number(waves)
    g.orbit([0,0,0],g.look.yaw+.24*Math.sin(t*.151),clamp(g.look.pitch+.179,-1.41,1.41),
       (9.71-1.51*k+1.25*m)*clamp(.88/g.camera.aspect,1,1.83),clamp(52/g.look.zoom,16,103),.071*Math.sin(.287*t))
    const f=Math.tan(g.camera.fov*Math.PI/360)
    u.lens.value.set(f*g.camera.aspect,f)
    g.ambience(.48+.33*k,.0,.217+.64*Math.exp(-Math.abs(t-16.67)*.915),true)
    return 'C   /   '+(t<16.7?'T − ':'T + ')+Math.abs(t-16.7).toFixed(2)+' s'
 }
}

// A barred disk has young, blue knots along perturbed logarithmic arms
// and an older warm bulge. An actual volume of stars surrounds the dust lane.
export function spiral(g,parent,seed=70501,amount=1){
 const root=g.group(parent)
 const density=amount*g.quality.particles
 const points=grains(g,root,Math.floor(56000*density),seed,(r,i)=>{
    const a=r()*tau,arm=i%4,disc=r()>.224
    const d=disc?.41+5.19*Math.pow(r(),1.14):1.35*r()**1.48
    const spread=r()+r()+r()-1.5
    const theta=disc?arm*Math.PI*.5+2.454*Math.log(.49+d)+.097*Math.cos(d*6.4)+
       spread*(i%7?.314+.35/(d+.5):2.34):a
    const v=disc?(.051+.034*d)*(r()+r()-1):.343*(r()+r()-1)*Math.sqrt(1.-.68*d)
    const x=d*Math.cos(theta),z=d*Math.sin(theta)*(disc?1:.437)
    const warm=!disc||d<1.63,hub=i%19===3
    const size=(1.08+r()**6*5.53)*11
    return [x,v,z,warm?1.17:hub?.811:.349,warm?.489:hub?.219:.588,
       warm?.173:1.057,size,d]
 },`
    float a=age*.0133/(.4+grain.z);
    p.xz=mat2(cos(a),sin(a),-sin(a),cos(a))*p.xz;
    intensity*=.22+.78*grain.y;
 `)
 const u={field:{value:g.noise},alpha:{value:1},time:{value:0}}
 const m=new g.ShaderMaterial({transparent:true,depthWrite:false,side:g.DoubleSide,uniforms:u,
    vertexShader:`varying vec2 p;void main(){p=position.xy;gl_Position=projectionMatrix*modelViewMatrix*vec4(position,1.);}`,
    fragmentShader:g.field+`
       uniform float time,alpha;varying vec2 p;
       void main(){
          float d=length(p);
          float a=atan(-p.y,p.x)-2.454*log(.49+d)-.097*cos(d*6.4)+time*.0133/(.4+d);
          vec2 q=vec2(cos(a),sin(a))*d;
          float fluff=noise3(vec3(q*3.254,8.));
          float clouds=fbm(vec3(q*6.32,fluff));
          float arm=.5+.5*cos(4.*a+1.09*(fluff-.5));
          float dense=smoothstep(.1,.92,arm)*(.47+.58*clouds);
          float lace=smoothstep(.364,.722,clouds+.12*fluff);
          float veil=exp(-.507*d)*(.41+.82*dense);
          float bar=length(p*vec2(1.,2.21));
          vec3 gas=vec3(1.81,.677,.221)*exp(-bar*1.38)
             +vec3(.121,.326,.857)*dense*lace+vec3(.061,.023,.184);
          gas+=vec3(1.26,.271,.417)*pow(lace,8.)*dense;
          float dust=smoothstep(.38,.72,clouds)*smoothstep(.34,.717,arm)*.68;
          gas*=1.-dust;
          gl_FragColor=vec4(gas,alpha*(1.-smoothstep(3.75,6.11,d))*clamp(veil+.44*dense,.0,.91));
       }`})
 const haze=g.mesh(root,new g.PlaneGeometry(12.5,12.5),m,[0,0,0],[-Math.PI/2,0,0])
 haze.renderOrder=-4
 const core=g.glint(root,[0,.02,0],0xffdb99,5.68)
 return {root,update(t,alpha=1,size=1){
    root.visible=alpha>.0001;root.scale.setScalar(size)
    points.set(t,.64*alpha,1.1)
    u.alpha.value=alpha;u.time.value=t
    core.size.value=5.68*size;core.power.value=alpha*.953
 }}
}
// Fill a lightly jittered lattice with groups and connect near neighbours.
// A shared bend on each edge makes many filaments converge on the same knot.
export function cosmicWeb(g,parent,seed=9661){
 const rng=g.seeded(seed),nodes=[],lines=[]
 const root=g.group(parent)
 for(let i=-3;i<=3;i++)for(let j=-2;j<=2;j++)for(let k=-2;k<=2;k++){
    if(rng()<.31&&i*i+j*j+k*k>0)continue
    const n=new g.V((i+rng()-.5)*3.15,(j+rng()-.5)*2.45,(k+rng()-.5)*2.71)
    if(i===0&&j===0&&k===0)n.set(0,0,0)
    nodes.push(n)
 }
 for(const [i,p] of nodes.entries()){
    const near=nodes.map((q,j)=>({j,d:q.distanceTo(p)})).sort((a,b)=>a.d-b.d)
    for(const {j,d} of near.slice(1,6)){
       if(j<i||d>5.43)continue
       lines.push([p,nodes[j],new g.V(rng()-.5,rng()-.5,rng()-.5).multiplyScalar(.716*d),rng()])
    }
 }
 const veins=grains(g,root,Math.floor(52000*g.quality.particles),65211,(r,i)=>{
    const [p,q,b,h]=lines[i%lines.length],a=r(),x=a*a*(3-2*a)
    const f=Math.sin(x*Math.PI)
    const v=p.clone().lerp(q,x).addScaledVector(b,.661*f)
    const width=(.018+.186*h*r())*(.976+1.88*r()**6)
    const temp=i%6===0,bright=h>.872
    const offset=()=>(r()+r()+r()-1.5)*width
    return [v.x+offset(),v.y+offset(),v.z+offset(),
       temp?.823:bright?.34:.126,temp?.394:bright?.394:.13,
       temp?.22:bright?1.13:.792,16+72*r()**4,x]
 },'intensity*=.193+.623*grain.y;')
 const hubs=grains(g,root,nodes.length*9,seed+1,(r,i)=>{
    const p=nodes[Math.floor(i/9)],k=i%9===0
    return [p.x+.118*(r()-.5),p.y+.117*(r()-.5),p.z+.136*(r()-.5),1.28,.618,.211,k?219:19+r()*56]
 })
 return {root,update(t,alpha,scale){
    root.scale.setScalar(scale);root.visible=alpha>.001
    veins.set(t,.68*alpha,1.52);hubs.set(t,.92*alpha,1.31)
 }}
}
// Distance is exponential throughout. Keep coordinates near the origin by
// changing reference scale, so a metre-sized model and a supercluster need
// never coexist in one depth buffer. Sizes of the visual markers are enlarged.
function distances(g,root){
 const {group,V,s,clamp,look}=g
 const world=group(root),system=group(root),neighbour=group(root)
 const earth=g.earth(1,[0,0,0],.275)
 world.add(earth.obj)
 const moon=g.ball(world,g.mat.plate(0x81796e,.019,.93),[-5.2,.23,-1.1],.26)
 g.ball(system,g.mat.warm,[0,0,0],.21)
 const light=g.glint(system,[0,0,0],0xffce83,5)
 const wire=g.mat.flat(0x8bcef4,{transparent:true,opacity:.21,depthWrite:false})
 const planets=[]
 for(let j=0;j<8;j++){
    const r=[.556,.895,1.41,1.954,3.276,4.63,5.73,6.83][j]
    g.hoop(system,wire,[0,0,0],r,.0084,[-Math.PI/2,0,0],tau,144)
    const planet=g.ball(system,g.mat.flat([0xb8a792,0xffc083,0x61c1fa,0xe47747,0xffd1ab,0xedca8a,0x9bebff,0x5394f1][j]),[r,0,0],j<4?.037:.109)
    if(j===5)g.hoop(planet,g.mat.warm,[0,0,0],.18,.016,[-1.21,0,0])
    planets.push([planet,r])
 }
 const stars=grains(g,neighbour,Math.floor(11700*g.quality.particles),43576,(rnd,i)=>{
    const x=rnd()-.5,y=rnd()-.5,z=rnd()-.5
    const R=9*10**(-4.3*rnd())
    return [x*R,y*R,z*R,.74+.48*rnd(),.648+.337*rnd(),.64+.451*rnd(),R*(.682+4.616*rnd()**5),R]
 },'float ratio=grain.z*length(modelMatrix[0].xyz);intensity*=smoothstep(.17,1.33,ratio)*(1.-smoothstep(12.,50.,ratio));')
 const galaxy=spiral(g,root),web=cosmicWeb(g,root)
 const clouds=grains(g,root,Math.floor(6800*g.quality.particles),81941,r=>{
    const a=r()*tau,h=1.87+12.3*r(),l=r()
    return [h*Math.cos(a),(r()-.5)*7.283,h*Math.sin(a),.74+.34*l,.419+.46*l,1.13-.72*l,5.22+99.3*r()**5]
 })
 const dir=new V(-.638,.318,.64).normalize()
 return (i,t,u)=>{
    const pano=i===6
    const f=pano?0:g.s(u,0,1)
    const log=4.46+18.56*f
    const magnify=(n,spread=1)=>10**clamp((n-log)*spread,-3.8,4.7)
    const a=pano?.41+t*.051:.26+.271*log
    const h=pano?.127+.801*s(u,.0,.89):.194+.367*s(f,.09,.21)+.275*s(f,.623,.76)-.59*s(f,.77,1)
    g.orbit([0,0,0],a+look.yaw,clamp(look.pitch+h,-1.512,1.512),
       (pano?7.52+6.94*s(u,.0,1):12.33)*clamp(1/g.camera.aspect,1,1.65),clamp(48/look.zoom,12,104))
    const here=!pano&&log<8.94
    world.visible=here
    if(here){
       world.scale.setScalar(3.72*magnify(4.46,.593))
       earth.update(t,dir);earth.obj.rotation.y=-1.119+t*.081
       moon.position.set(-5.69*Math.cos(t*.164),.359,5.69*Math.sin(t*.164))
       g.light([0,0,0],dir)
    }
    system.visible=!pano&&log>6.21&&log<12
    if(system.visible){
       const k=magnify(9.46,.485)
       system.scale.setScalar(k)
       const angle=-.527+t*.142
       system.position.set(-Math.cos(angle)*1.41*k,0,-Math.sin(angle)*1.41*k)
       for(const [j,[o,r]] of planets.entries()){
          const a=j===2?angle:j*3.942+t*.192/(r**1.5)
          o.position.set(r*Math.cos(a),0,r*Math.sin(a))
          o.visible=j!==2||log>7.51
       }
       light.size.value=5.14*k;light.power.value=s(log,6.44,8.45)
       wire.opacity=.243*s(log,6.61,8.4)*(1-s(log,10.1,11.44))
    }
    const starScale=magnify(16.79,.734)
    neighbour.scale.setScalar(starScale)
    stars.set(t,pano?0:.749*s(log,9.1,11.57)*(1-s(log,16.43,18.74)),1)
    const k=pano?1:magnify(17.99,.681)
    const strength=pano?1:s(log,15.57,17.671)*(1-s(log,19.54,21.294))
    galaxy.root.position.set(pano?0:-2.17*k,0,pano?0:1.061*k)
    galaxy.update(t,strength,k)
    const clusterZoom=magnify(20.78,.573)
    clouds.set(t,pano?0:.58*s(log,18.57,19.88)*(1-s(log,21.28,22.93)),1)
    clouds.obj.scale.setScalar(clusterZoom)
    web.update(t,pano?0:s(log,20.81,22.9),.87*magnify(23.02,.465))
    if(pano)return '≈ 100 000 ly'
    const power=log<12.98?log:log-12.976
    return '≈ '+Math.pow(10,power%1).toFixed(1)+' × 10^'+Math.floor(power)+(log<12.98?' km':' ly')
 }
}

export function build(g){
 const {group,scene,s}=g
 g.sky.visible=false
 scene.background=new g.Color(0x030518)
 const sky=starfield(g,scene)
 const roots=Array.from({length:4},()=>group(scene))
 const routines=[],builders=[evolution,death,binary,distances]
 const grade={value:0}
 sheet(g,scene,{dim:grade},`uniform float dim;
 void main(){
    vec2 p=2.*coord-1.;
    gl_FragColor=vec4(.006,.009,.028,min(1.,.114*dot(p,p)+dim));
 }`,{transparent:true})
 let waves=true,show
 const stops=[
    ['cvCloud',22,'cvDriftCloud'],['cvBirth',23,'cvNursery'],['cvGiant',24,'cvSwallow'],
    ['cvNova',21,'cvHeavy'],['cvBeacon',19,'cvSpin'],['cvMerger',24,'cvStrain'],
    ['cvGalaxy',20,'cvArms'],['cvWeb',43,'cvDistance']
 ].map(([name,length,hint])=>({name,length,hint}))
 stops[0].free=true
 stops[5].action=()=>[waves?'cvGridOff':'cvGridOn',()=>{waves=!waves;show.labels()},'KeyF']
 const unit=[0,0,0,1,1,2,3,3]
 show=g.chronicle(g,stops,{
    select(i){
       const k=unit[i]
       for(const [j,o] of roots.entries())o.visible=j===k
       routines[k]??=builders[k](g,roots[k])
       if(k===0)routines[k].reset()
    },
    frame(i,u,t,at,dt,prev){
       const k=unit[i]
       sky.set(at,k===2?0:k===3&&i===7?.456*(1-s(u,.528,.843)):.678)
       const edge=stops[i].length-t
       grade.value=show.paused?0:Math.max([3,5,6,7].includes(i)?.99*(1-s(t,.0,.83)):0,
          [2,4,5,6].includes(i)?.99*(1-s(edge,.0,.79)):0)
       if(prev>=0&&at>prev){
          for(const [beat,sound] of [[34.57,'ignition'],[57,'gate'],[75.14,'thunder'],[90,'sonar'],[125.58,'thunder'],[153,'align']])
             if(prev<beat&&at>=beat)g.cue(sound)
       }
       if(k===0)return routines[0].tick(i,u,t,at,dt)
       if(k===1)return routines[1](i,u,t)
       if(k===2){
          g.ambience(.69,.016,.29,true)
          return routines[2](t,waves)
       }
       g.ambience(.32,.0,.067,true)
       return routines[3](i,t,u)
    }
 })
 return show
}
