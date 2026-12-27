// Hainan research dive. Depths, the short transfer to a dry gallery and
// the illuminated crystal caverns are an invented, compressed transect.
export const finishes=['sand','coral','basalt','strata']
const tau=Math.PI*2,half=Math.PI*.5,signs=[-1,1]
const bell=x=>Math.exp(-x*x)
const step=(x,a,b)=>{const k=Math.max(0,Math.min(1,(x-a)/(b-a)));return k*k*(3-2*k)}
function bed(x,z){
 const slope=step(-z,1,36)
 const shelf=step(Math.abs(x),9,29)*(5.1+3.3*slope)
 return -9.3-21.5*slope+shelf+.41*Math.cos(x*.37+z*.23)+.28*Math.sin(z*.536-x*.231)
    +.084*Math.sin(2.24*z+.6*Math.sin(1.43*x))+.13*Math.cos(x*1.31-z)
}
function ledge(x,z){
 return .168*Math.sin(z*.365)+.037*Math.cos(x*1.8+z*.6)+.064*Math.sin(x*.42+z)+.026*Math.cos(x*1.9-z*2.55)
    +step(-z,12,26)*1.414-step(-z,38,57)*1.035
}
const middle=z=>1.99*Math.sin(.152*z)-.84
function width(z){
 return 2.42+2.06*bell((z-12)/7)+1.53*bell((z+10)/5)+2.366*bell((z+42)/8)
}
// Displaced grids have world-scaled UVs. Normals belong to the actual
// relief, including the uneven basalt lip walked on in the dry section.
function grid(g,root,mat,span,length,mid,nx,nz,sample,uvSize,ceiling=false){
 const geom=new g.PlaneGeometry(span,length,nx,nz)
 geom.rotateX(ceiling?half:-half)
 const {position:p,uv}=geom.attributes
 for(let i=0;i<p.count;i++){
    const x=p.getX(i),z=p.getZ(i)+mid
    p.setXYZ(i,x,sample(x,z),z)
    uv.setXY(i,x/uvSize,-z/uvSize)
 }
 geom.computeVertexNormals()
 const obj=g.mesh(root,geom,mat);obj.castShadow=false
 return obj
}
function geology(g,state){
 const {mat:m,group}=g
 function finish(name,color,rough=.84,normal=.63){
    const [map,normalMap]=g.atlas?.get(name)||[]
    const mat=m.alloy(color,.046,rough,{map:map||null,normalMap:normalMap||null,normalScale:new g.Vector2(normal,normal)})
    // Keep the physical material, using the deformed and instanced world
    // coordinates for the same light field on sand, stone and coral.
    mat.onBeforeCompile=program=>{
       Object.assign(program.uniforms,state)
       program.vertexShader='varying vec3 divePos;\n'+program.vertexShader.replace('#include <project_vertex>',`
          vec4 pointInWorld=vec4(transformed,1.);
          #ifdef USE_INSTANCING
             pointInWorld=instanceMatrix*pointInWorld;
          #endif
          divePos=(modelMatrix*pointInWorld).xyz;
          #include <project_vertex>`)
       program.fragmentShader=g.field+`
          varying vec3 divePos;
          uniform vec3 pingOrigin;
          uniform float waterTime,pulseRadius,ocean,flare;
       `+program.fragmentShader.replace('#include <opaque_fragment>',`
          if(ocean>.5){
             vec2 st=divePos.xz+vec2(.445,.33)*divePos.y;
             float k=waterTime*.271;
             float swell=noise3(vec3(st*.486,k));
             vec2 bend=st+vec2(.439*swell,.34*sin(swell*5.+k));
             float q=noise3(vec3(bend*.927,k))+.279*noise3(vec3(st*2.317,-k));
             float line=abs(q-.611);
             float w=clamp(fwidth(line),.001,.067);
             float ridge=1.-smoothstep(.0,.031+w,line);
             float film=1.-smoothstep(.0,.103+w,line);
             float lit=(.78*ridge+.36*film)*smoothstep(-24.,-4.,divePos.y)*(.35+swell);
             outgoingLight*=vec3(.57,.866,1.)*(.919+lit*.99);
             outgoingLight+=vec3(.009,.049,.064)*lit;
          }else{
             float rift=smoothstep(19.,37.,-divePos.z);
             float lava=rift*(.106+.47*flare)*exp(-max(0.,divePos.y)*.32);
             outgoingLight+=vec3(1.,.12,.013)*lava*(.71+.29*sin(waterTime*3.+divePos.z));
          }
          float echo=distance(divePos,pingOrigin)-pulseRadius;
          float edge=1.-smoothstep(.027,.159+fwidth(echo),abs(echo));
          outgoingLight+=vec3(.09,1.49,1.777)*edge;
          #include <opaque_fragment>`)
    }
    mat.customProgramCacheKey=()=> 'charted-rock'
    return mat
 }
 function stones(parent,material,rows,seed=1){
    const rng=g.seeded(3165+seed),rock=group(parent)
    for(let k=0;k<3;k++){
       const samples=rows.filter((_,i)=>i%3===k)
       if(!samples.length)continue
       const n=g.quality.mobile?12:18
       const geom=new g.SphereGeometry(1,n,n-3)
       const {position,uv}=geom.attributes
       const h=seed+k*.874
       for(let j=0;j<position.count;j++){
          const x=position.getX(j),y=position.getY(j),z=position.getZ(j)
          const ripple=.063*Math.cos(6*x+4*y+h)+.104*Math.sin(4*z-3*x+h)+.029*Math.cos(16*z+17*y)
          const s=(1+ripple)/Math.pow(x**4+y**4+z**4,.192)
          position.setXYZ(j,s*x+y*.143,s*y*(1+.13*z),s*z)
          uv.setXY(j,uv.getX(j)*3,uv.getY(j)*1.5)
       }
       geom.computeVertexNormals()
       const shape=new g.InstancedMesh(geom,material,samples.length),o=new g.Object3D()
       for(const [i,[x,y,z,w,a,d,tilt=0]] of samples.entries()){
          o.position.set(x,y,z);o.scale.set(w,a,d)
          o.rotation.set(.102*rng(),rng()*1.251,tilt,'YXZ')
          o.updateMatrix();shape.setMatrixAt(i,o.matrix)
       }
       shape.castShadow=!g.quality.modest;shape.receiveShadow=true;rock.add(shape)
    }
    return rock
 }
 return {finish,stones}
}

// One particle layout, separate local flow fields for bubbles, mineral
// plumes, suspended plankton, waterfall mist and ballistic lava droplets.
function particles(g,parent,state,kind,n,p,spread){
 const count=Math.floor(n*g.quality.particles),rng=g.seeded(351+n+kind)
 const a=[],b=[]
 for(let i=0;i<count;i++){
    const angle=tau*rng(),radius=Math.sqrt(rng())
    a.push(radius*Math.sin(angle),rng(),radius*Math.cos(angle));b.push(rng(),rng(),rng())
 }
 const geo=new g.BufferGeometry()
 geo.setAttribute('position',new g.Attribute(a,3))
 geo.setAttribute('grain',new g.Attribute(b,3))
 const material=new g.ShaderMaterial({
    depthWrite:false,transparent:true,...(kind!==1&&kind!==3?{blending:g.AdditiveBlending}:{}),
    uniforms:{...state,kind:{value:kind},extent:{value:new g.V(...spread)}},
    vertexShader:`uniform float waterTime,flare,pixelScale;
       uniform int kind;uniform vec3 extent;attribute vec3 grain;
       varying vec4 tint;varying float bubble;
       void main(){
          float t=waterTime*(.67+.58*grain.x);
          float a=fract(position.y+t*.128);float size=.07;
          vec3 p=position*extent;
          bubble=0.;
          if(kind==0){
             p.y=extent.y*a;
             p.xz+=vec2(.31*cos(4.*t+grain.y*6.),.21*sin(t*3.+grain.z*12.))*a;
             tint=vec4(.65,.926,1.,.71*sin(3.14159*a));size=.039+.086*grain.x;bubble=1.;
          }else if(kind==1){
             p.xz*=.11+a*1.47;p.y=a*extent.y;
             p.x+=a*(1.29+sin(.97*t+a*8.));
             size=.53+4.1*a;
             tint=vec4(.022,.061,.079,.379*(1.-a)*smoothstep(.0,.139,a));
          }else if(kind==2){
             p.x+=1.28*cos(.67*t+grain.x*6.);p.y+=.61*sin(t*.56);
             size=.023+.07*grain.x;
             tint=vec4(.43,.9,1.,.46*(.68+.31*sin(t*1.9)));
          }else if(kind==3){
             float d=fract(position.y+t*.96);
             p.y=extent.y*4.*d*(1.-d)*grain.y;
             p.xz*=.46+d*1.7;
             size=.059+.69*d;
             tint=vec4(.67,.934,1.,.44*(1.-d));
          }else{
             float d=fract(position.y+t*.52);
             p.xz*=(.05+d)*(1.+.679*flare);
             p.y=4.*d*(1.-d)*extent.y*(.18+.89*grain.y)*(.16+.84*flare);
             size=.07+grain.z*.14;
             tint=vec4(1.,.298+.61*(1.-d),.041,(1.-d)*(.42+.58*flare));
          }
          vec4 q=modelViewMatrix*vec4(p,1.);
          gl_Position=projectionMatrix*q;
          gl_PointSize=clamp(size*pixelScale/max(.1,-q.z),1.,89.);
          tint.a*=smoothstep(.06,.9,-q.z)*(1.-smoothstep(18.,49.,-q.z));
       }`,
    fragmentShader:`varying vec4 tint;varying float bubble;
       void main(){
          vec2 p=gl_PointCoord*2.-1.;float r=length(p);
          float glow=mix(1.-smoothstep(.02,1.,r),exp(-12.*abs(r-.718))+.67*exp(-18.*length(p+vec2(.36))),bubble);
          gl_FragColor=vec4(tint.rgb,glow*tint.a);
       }`
 })
 const points=g.place(parent,new g.Points(geo,material),p)
 points.frustumCulled=false
 return points
}

function marineLife(g,sea,state){
 const {group,mat:m,mesh,rod,wire,pack}=g,rng=g.seeded(519618)
 const ray=group(sea),skin=g.paint(512,512,c=>{
    c.fillStyle='#1a3c54';c.fillRect(0,0,512,512)
    c.fillStyle='#c2e1de'
    c.beginPath();c.moveTo(0,485);c.quadraticCurveTo(271,337,353,171);c.lineTo(79,373);c.fill()
    c.fillStyle='#9bd4d9a4'
    // Fine flank spots break up the reflected blue at glancing angles.
    for(let i=0;i<229;i++){
       const x=rng()*512,y=rng()*512,r=.93+rng()*3.34
       c.beginPath();c.arc(x,y,r,0,tau);c.fill()
    }
 })
 const back=m.alloy(0xe6f4fa,.03,.402,{map:skin,side:g.DoubleSide})
 const bellyMap=g.paint(256,256,c=>{
    const wash=c.createLinearGradient(0,0,256,0)
    wash.addColorStop(0,'#91b2b8');wash.addColorStop(.34,'#d5e0d7')
    wash.addColorStop(.87,'#7f9eaa');wash.addColorStop(1,'#203e52')
    c.fillStyle=wash;c.fillRect(0,0,256,256)
    const ink=g.seeded(15436)
    for(let i=0;i<164;i++){
       const u=ink()**2
       c.fillStyle=i%4?'#1839457f':'#f7ffe48a'
       c.beginPath();c.ellipse(31+213*u,171*ink()+34,1+ink()*2.7,1+ink()*3.6,i,0,tau);c.fill()
    }
 })
 const belly=m.alloy(0xc1e5dd,.04,.57,{map:bellyMap,side:g.DoubleSide})
 const gray=m.alloy(0x294354,.03,.37)
 const animate=mat=>{
    mat.onBeforeCompile=sh=>{
       sh.uniforms.swim=state.waterTime
       sh.vertexShader='uniform float swim;\n'+sh.vertexShader.replace('#include <begin_vertex>',`
          vec3 transformed=vec3(position);
          float span=abs(position.x)*.336;
          transformed.y+=1.061*pow(span,1.674)*sin(swim*1.65-span*1.94+position.z*.86);
          transformed.x*=1.-.074*span*abs(sin(swim*1.65));
          transformed.x+=smoothstep(1.1,4.15,position.z)*.246*sin(2.2*swim-position.z);
       `)
    }
 }
 for(const mat of [back,belly,gray])animate(mat)
 g.ball(ray,gray,[0,0,0],1,[.814,.29,1.37])
 g.ball(ray,belly,[0,-.088,-.027],1,[.745,.237,1.234])
 wire(ray,gray,[[0,.073,.933],[.016,.064,2.28],[.033,.128,3.482],[.063,.058,4.467]],.032)
 for(const sign of signs){
    for(const upper of [true,false]){
       const geo=new g.PlaneGeometry(1,1,27,13),{position:p,uv}=geo.attributes
       for(let j=0;j<p.count;j++){
          const u=uv.getX(j),v=uv.getY(j)
          const z=-1.309+1.627*u+(2.53-.28*u)*Math.pow(1-u,.756)*v
          const y=(upper?.167:-.151)*(1-u)*Math.sin(v*Math.PI)
          p.setXYZ(j,sign*(.14+2.92*u),y+.069*Math.sin(u*3.14)-.084*v,z)
       }
       geo.computeVertexNormals();mesh(ray,geo,upper?back:belly)
    }
    wire(ray,gray,[[sign*.421,0,-.976],[sign*.571,-.017,-1.424],[sign*.533,.012,-1.819]],.119)
    g.ball(ray,m.lens,[sign*.626,.068,-.777],.097,[.86,.84,1.23])
    for(let j=0;j<5;j++)
       rod(ray,gray,[sign*.32,-.271,-.913+j*.128],[sign*.62,-.157,-.821+j*.109],.015,.009,6)
 }
 pack(ray)
 // Two schools share the same instanced, fork-tailed fish profile. Each
 // individual oscillates about the local velocity of its shoal.
 const body=new g.Group()
 const scales=g.paint(256,128,c=>{
    const v=c.createLinearGradient(0,0,0,128)
    v.addColorStop(0,'#154358');v.addColorStop(.44,'#8edbe2');v.addColorStop(.64,'#d8efe9');v.addColorStop(1,'#6389a2')
    c.fillStyle=v;c.fillRect(0,0,256,128)
    for(let i=0;i<6;i++){c.fillStyle='#0d395b8f';c.fillRect(18+i*38,0,7,71)}
    const flakes=g.seeded(32658)
    for(let i=0;i<17;i++)for(let j=0;j<32;j++){
       c.strokeStyle=i%2?'#e4ffff63':'#15465e47';c.lineWidth=.6+flakes()*.38
       c.beginPath();c.arc(j*8+i%2*4,i*7+3,4.73,.27,2.87);c.stroke()
    }
    c.fillStyle='#ffda7b';c.fillRect(0,61,256,6)
 })
 const silver=m.alloy(0xaaebff,.405,.36,{map:scales}),fin=m.alloy(0xf9ba4e,.086,.41)
 const eyes=m.alloy(0x0c1720,.22,.16)
 const bodyGeo=new g.SphereGeometry(1,12,8)
 bodyGeo.scale(.087,.176,.412)
 mesh(body,bodyGeo,silver)
 for(const sign of signs){
    mesh(body,new g.SphereGeometry(.027,7,5),eyes,[.058*sign,.038,-.267])
    rod(body,fin,[0,0,.283],[0,.158*sign,.593],.061,.017,6)
    rod(body,silver,[0,.157*sign,.02],[0,.203*sign,.228],.042,.007,6)
 }
 const count=g.quality.modest?34:g.quality.mobile?62:113
 const shoal=g.stamp(sea,body,Array.from({length:count},()=>[0,0,0]))
 const offsets=Array.from({length:count},(_,i)=>[i%2,(rng()-.5)*7.01,(rng()-.5)*2.21,(rng()-.5)*3.72,.41+rng()*.674])
 const pose=new g.Object3D()
 for(const o of shoal.children)o.frustumCulled=false
 return t=>{
    const lane=t*.197+.343
    ray.position.set(8.54*Math.sin(lane),-4.125+.692*Math.sin(.74*t),9.2-3.2*Math.cos(lane))
    ray.rotation.set(.089*Math.sin(t*.73),Math.atan2(-8.54*Math.cos(lane),-3.2*Math.sin(lane)),-.23*Math.cos(lane),'YXZ')
    for(let i=0;i<count;i++){
       const [band,x,y,z,k]=offsets[i],a=t*.423+band*3.14159+x*.073
       pose.position.set(8.673*Math.cos(a)+x,-5.432+band*1.625+y+.51*Math.sin(t*.76+x),7+3.135*Math.sin(a)+z+band*4.6)
       pose.rotation.set(.061*Math.sin(t*2.16+i),Math.atan2(8.673*Math.sin(a),-3.135*Math.cos(a))+.112*Math.sin(t*11+i),
          .179*Math.cos(a),'YXZ')
       pose.scale.setScalar(k);pose.updateMatrix()
       for(const o of shoal.children)o.setMatrixAt(i,pose.matrix)
    }
    for(const o of shoal.children)o.instanceMatrix.needsUpdate=true
 }
}
function garden(g,sea,state,geo){
 const {mat:m,mesh,rod}=g,rng=g.seeded(987104)
 const colonies=[0xff7751,0xe24275,0xfad68b].map(color=>geo.finish('coral',color,1.029,.51))
 const stems=geo.finish('coral',0x904754)
 for(let n=0;n<3;n++){
    const fan=new g.Group(),loc=[]
    function branch(x,y,z,a,len,k){
       const p=[x+Math.sin(a)*len,y+Math.cos(a)*len,z+(rng()-.45)*len*.71]
       rod(fan,k>2?stems:colonies[n],[x,y,z],p,.217*len,.162*len,6)
       if(k>0)for(const sign of signs)branch(...p,a*.76+sign*(.28+rng()*.732),len*(.573+rng()*.239),k-1)
    }
    for(let j=-2;j<=2;j++)branch(0,0,0,j*.54,.469,3)
    for(let j=0;j<(g.quality.mobile?29:49);j++){
       const x=(j%2?-1:1)*(3.538+rng()*10.42),z=rng()*32-9
       loc.push([x,bed(x,z)-.174,z,0,rng()*half,0,.596+rng()*1.139])
    }
    g.stamp(sea,fan,loc)
 }
 // Each ribbon bends more towards its tip. Caustic streaks reach the
 // underside as the blade rolls, while the root stays in its socket.
 const blade=g.paint(128,512,(c,w,h)=>{
    const v=c.createLinearGradient(0,0,0,h)
    v.addColorStop(0,'#b8b049');v.addColorStop(.41,'#619044');v.addColorStop(1,'#234a37')
    c.fillStyle=v;c.fillRect(0,0,w,h)
    const vein=g.seeded(79819)
    for(let i=0;i<49;i++)for(const sign of signs){
       const y=i*11
       c.beginPath();c.moveTo(w*.5,y)
       c.quadraticCurveTo(64+23*sign,y-13,64+65*sign,y-41-vein()*53)
       c.lineWidth=.7+1.6*vein();c.strokeStyle=i%4?'#c1ca7580':'#19392c75';c.stroke()
    }
    c.fillStyle='#cedc73aa';c.fillRect(62,0,4,512)
    c.fillStyle='#203a4180';c.fillRect(66,0,3,512)
 })
 const green=m.alloy(0xc3eda1,.012,.621,{map:blade,bumpMap:blade,bumpScale:.014,side:g.DoubleSide})
 green.onBeforeCompile=shader=>{
    shader.uniforms.sway=state.waterTime
    shader.vertexShader='uniform float sway;\n'+shader.vertexShader.replace('#include <begin_vertex>',`
       vec3 transformed=vec3(position);
       transformed.x+=uv.y*uv.y*(.423*sin(sway+.98*position.y+instanceMatrix[3].x)+.418);
       transformed.z+=uv.y*uv.y*.42*cos(.762*sway+instanceMatrix[3].z);
    `)
 }
 const kelp=new g.Group(),sites=[]
 for(let k=0;k<9;k++){
    const geo=new g.PlaneGeometry(1,1,g.quality.mobile?2:4,17),{position:p,uv}=geo.attributes
    const d=.779+rng()*.678
    for(let i=0;i<p.count;i++){
       const v=uv.getY(i)
       const x=p.getX(i),w=.291*Math.sin(Math.PI*v)**.43
       const phase=7.6*v+k
       p.setXYZ(i,x*w*(1+.11*Math.sin(29*v+k))+.17*Math.sin(phase),v*d*2.31,
          v*v*.781+.076*Math.cos(v*16)+x*w*Math.cos(phase)+.126*x*x)
    }
    geo.computeVertexNormals()
    mesh(kelp,geo,green,[0,0,0],[0,tau*k/9,0])
 }
 for(let i=0;i<(g.quality.mobile?38:92);i++){
    const x=(i%2?1:-1)*(6.1+rng()*8.67),z=25-rng()*34
    sites.push([x,bed(x,z)-.2,z,0,rng()*tau,0,.37+1.22*rng()])
 }
 g.stamp(sea,kelp,sites)
}

function waterColumn(g,sea,state){
 const {mesh}=g
 const sheet=new g.ShaderMaterial({side:g.DoubleSide,uniforms:state,
    vertexShader:`varying vec3 p;
       void main(){vec4 q=modelMatrix*vec4(position,1.);p=q.xyz;
       gl_Position=projectionMatrix*viewMatrix*q;}`,
    fragmentShader:g.field+`
       uniform float waterTime;varying vec3 p;
       void main(){
          vec3 v=p-cameraPosition;
          float d=length(v);v/=d;
          float k=waterTime*.29;
          vec2 st=p.xz+.31*sin(p.zx*2.072+k);
          float wave=noise3(vec3(st*.88,k))+.46*noise3(vec3(st*1.68,-k));
          float light=dot(v,normalize(vec3(-.381,1.,-.71)));
          float window=smoothstep(.643,.78,v.y+(wave-.72)*.17);
          vec3 ceiling=mix(vec3(.007,.184,.274),vec3(.43,1.07,1.33),window);
          ceiling*=.63+.92*wave;
          ceiling+=vec3(1.17,1.53,1.4)*pow(max(0.,light),24.)*(.39+.85*wave);
          float lobe=abs(wave-.64);
          ceiling+=vec3(.21,.49,.59)*(1.-smoothstep(.0,.062+fwidth(lobe),lobe))*(.62+wave);
          ceiling+=vec3(.031,.091,.11)*noise3(vec3(st*4.21,k));
          gl_FragColor=vec4(mix(vec3(.005,.126,.198),ceiling,exp(-.058*d)),1.);
          #include <tonemapping_fragment>
          #include <colorspace_fragment>
       }`})
 mesh(sea,new g.PlaneGeometry(290,290),sheet,[0,0,-11],[half,0,0])
 const rays=new g.ShaderMaterial({transparent:true,depthWrite:false,side:g.DoubleSide,
    blending:g.AdditiveBlending,uniforms:state,
    vertexShader:`varying vec2 v;varying float d;
       void main(){v=uv;vec4 q=modelViewMatrix*vec4(position,1.);d=-q.z;gl_Position=projectionMatrix*q;}`,
    fragmentShader:`varying vec2 v;varying float d;uniform float waterTime;
       void main(){
          float x=v.x+.027*sin(7.*v.y+waterTime*.46);
          float edge=sin(3.14159265*clamp(x,.0,1.));
          float fold=sin(x*37.+waterTime)+.45*cos(x*98.-waterTime*.61);
          float intensity=pow(max(edge,0.),2.)*smoothstep(.05,.81,v.y)*(.093+.047*fold);
          gl_FragColor=vec4(.386,.871,.982,intensity*smoothstep(1.,5.,d)*(1.-smoothstep(11.,44.,d)));
       }`})
 const rng=g.seeded(803)
 for(let i=0;i<(g.quality.mobile?9:17);i++){
    const x=(rng()-.5)*27,z=14-rng()*34
    mesh(sea,new g.PlaneGeometry(1.7+5*rng(),20),rays,[x,-7.7,z],[.23,.1,.38+.046*rng()])
 }
 particles(g,sea,state,2,1709,[0,-14,2],[17,14,26])
 particles(g,sea,state,2,1173,[0,-31,-35],[17,12,22])
}
function trench(g,sea,state,geo){
 const {rod,hoop,mesh,group,mat:m}=g,rng=g.seeded(943287)
 const chimney=geo.finish('basalt',0x77766b,.861,.94)
 const tips=geo.finish('strata',0xc38d52)
 const cols=[[6,-37,8.2,1.29],[-7,-41,6.7,1.4],[-8,-31,5.5,1.26],[8,-47,4.812,.786]]
 const foot=m.alloy(0xf3ebdd,.01,.496)
 const worms=new g.Group(),fans=[]
 for(let i=0;i<16;i++){
    const x=rng()-.5,z=rng()-.5,h=.347+rng()*.51
    rod(worms,foot,[x*.331,0,z*.333],[x,h,z],.03,.016,6)
    rod(worms,m.warm,[x,h,z],[x*1.02,h+.099,z*1.091],.046,.009,6)
 }
 for(const [x,z,h,w] of cols){
    const root=group(sea,[x,bed(x,z)-.21,z])
    const parts=group(root)
    for(let j=0;j<12;j++){
       const a=j*tau/12,b=j===0?0:w*(.383+rng()),ox=b*Math.sin(a),oz=b*Math.cos(a)
       const height=j===0?h:h*(.158+rng()*.511),r=j===0?w:.28+rng()*.446
       const geom=new g.CylinderGeometry(r*.382,r,height,15,13,true),{position:p,uv}=geom.attributes
       for(let i=0;i<p.count;i++){
          const x=p.getX(i),y=p.getY(i),z=p.getZ(i)
          const f=1.072+.223*Math.sin(7*y+6*x)+.071*Math.cos(12*z+y)
          p.setXYZ(i,x*f+.041*Math.sin(y*3.),y,z*f)
          uv.setXY(i,uv.getX(i)*2,y*.349)
       }
       geom.computeVertexNormals()
       mesh(parts,geom,chimney,[ox,height/2,oz])
       hoop(parts,tips,[ox,height,oz],.379*r,.078*r,[half,0,0],tau,16)
       rod(parts,m.black,[ox,height-.161,oz],[ox,height-.051,oz],.397*r,.364*r,14)
       if(j%2===1)fans.push([x+1.82*ox,bed(x+1.82*ox,z+1.87*oz)-.115,z+1.87*oz,0,a,0,1.25])
    }
    g.pack(parts)
    particles(g,root,state,1,313,[0,h,0],[1.39,12.4,1.42])
    particles(g,root,state,0,116,[0,h+.18,0],[.817,11.03,.816])
    g.glint(root,[0,h-.075,.14],0x2ec5ea,3.34).power.value=.287
 }
 g.stamp(sea,worms,fans)
 // The final twenty metres are a flooded basalt throat. The clear radius
 // used by guidance and hand steering is smaller than its narrowest section.
 const tunnel=new g.CylinderGeometry(1,1,27,32,42,true)
 const {position:p,uv}=tunnel.attributes
 for(let i=0;i<p.count;i++){
    const x=p.getX(i),y=p.getY(i),z=p.getZ(i)
    const r=5.845+.57*Math.sin(y+3*x)+.42*Math.cos(z*9.+y*.77)+1.37*step(-y,9,13)
    p.setXYZ(i,x*r,y,z*r);uv.setXY(i,uv.getX(i)*6,y*.183)
 }
 tunnel.computeVertexNormals()
 const skin=geo.finish('basalt',0x737b84,.838,.86);skin.side=g.DoubleSide
 mesh(sea,tunnel,skin,[0,-27.3,-64],[-half,0,0])
 for(let j=0;j<6;j++){
    const z=-51-j*4.47
    for(const side of signs){
       const x=side*3.271
       rod(sea,m.black,[x,-31,z],[x,-28.86,z],.111,.07,7)
       rod(sea,m.mint,[x,-28.86,z],[x,-28.54,z],.086,.074,7)
       g.glint(sea,[x,-28.641,z],0x66dbff,2.62)
    }
 }
 const inlet=new g.ShaderMaterial({side:g.DoubleSide,transparent:true,
    vertexShader:`varying vec2 v;void main(){v=uv*2.-1.;gl_Position=projectionMatrix*modelViewMatrix*vec4(position,1.);}`,
    fragmentShader:`varying vec2 v;void main(){
       float l=length(v);
       gl_FragColor=vec4(mix(vec3(.66,.982,1.),vec3(.02,.32,.51),smoothstep(.0,.71,l)),1.-smoothstep(.65,1.,l));
    }`})
 mesh(sea,new g.PlaneGeometry(15,15),inlet,[0,-27.1,-74])
 g.place(sea,new g.PointLight(0x77efff,286,25),[0,-26.27,-70])
 g.place(sea,new g.PointLight(0x5ddbef,188,29),[-1,-22,-39])
 return cols
}
function ocean(g,sea,state,geo){
 const sand=geo.finish('sand',0xfcebd4,.87,.664)
 const stone=geo.finish('coral',0x93c6ac,.9,.847)
 const basalt=geo.finish('basalt',0x97bcca,.782,.72)
 grid(g,sea,sand,96,129,-23,g.quality.mobile?99:181,g.quality.mobile?153:267,bed,4.63)
 const shallow=[],deep=[],rng=g.seeded(1483)
 for(const sign of signs){
    for(let i=0;i<44;i++){
       const z=29-2.17*i,x=sign*(15+rng()*8)
       const y=bed(x,z)
       const rocks=z< -11?deep:shallow
       rocks.push([x,y,z,2.1+rng()*2.51,3+rng()*9,2.47+rng()*3.18])
       for(let j=0;j<4;j++){
          const r=.25+1.24*rng(),xx=sign*(5.32+rng()*9.13),zz=z+rng()*2.46
          rocks.push([xx,bed(xx,zz)-.16,zz,r,r*rng()+.523,.87*r])
       }
    }
    for(let j=0;j<92;j++){
       const x=sign*rng()*14,z=22-rng()*69,r=.06+rng()*.298
       ;(z< -11?deep:shallow).push([x,bed(x,z),z,r,r*.51,r*1.37])
    }
    for(let j=0;j<6;j++){
       const x=sign*(8.57-j*.529)
       shallow.push([x,-8.3+j*1.164,.16,1.8,2.17,2.12,-sign*.078*j])
    }
    for(let j=0;j<3;j++){
       deep.push([sign*(7.6+j*4.75),-23,-52.6,3.42,10+j*1.69,3.13])
    }
    particles(g,sea,state,0,109,[sign*6.09,-8.47,9.66],[.963,8.28,.847])
 }
 for(let i=-5;i<6;i++)shallow.push([1.213*i,-1.343-.046*i*i,0,1.591,.859+rng()*.457,1.537])
 deep.push([0,-13.714,-55,8.932,7.96,6.88])
 geo.stones(sea,stone,shallow,4);geo.stones(sea,basalt,deep,7)
 waterColumn(g,sea,state);garden(g,sea,state,geo)
 const life=marineLife(g,sea,state),vents=trench(g,sea,state,geo)
 return {life,vents}
}

function crystals(g,hall,state){
 const {mesh,group}=g,rng=g.seeded(720658)
 // Hexagonal prisms keep crisp facets. Opaque absorption and a view-dependent
 // second lobe approximate the light returning from the opposite bevel.
 const shards=new g.Group()
 const mat=new g.ShaderMaterial({uniforms:state,
    vertexShader:`varying vec3 normalV,eyeV,pos;varying float h;
       void main(){
          vec4 local=vec4(position,1.);vec3 n=normal;
          #ifdef USE_INSTANCING
             local=instanceMatrix*local;
             n=mat3(instanceMatrix)*n;
          #endif
          vec4 wp=modelMatrix*local;pos=wp.xyz;
          h=max(.0,position.y);vec4 v=viewMatrix*wp;eyeV=-v.xyz;
          normalV=normalMatrix*n;
          gl_Position=projectionMatrix*v;
       }`,
    fragmentShader:g.field+`
       varying vec3 normalV,eyeV,pos;varying float h;
       uniform float glow,waterTime;
       void main(){
          vec3 n=normalize(normalV),v=normalize(eyeV);
          float fres=pow(1.-clamp(abs(dot(n,v)),.0,1.),3.);
          vec3 ray=refract(-v,n,.65);
          vec3 q=pos+ray*(.127+.086*h);
          float vein=noise3(q*vec3(7.3,1.42,6.9)+.42*noise3(q*3.74));
          float core=1.-smoothstep(.0,.071,abs(vein-.526));
          float cleavage=pow(.5+.5*sin(47.*q.y+8.*q.z+4.27*vein),13.);
          float face=.3+.7*abs(dot(n,normalize(vec3(.521,.456,-.726))));
          float f=noise3(pos*1.71)*.71+noise3(pos*8.61)*.29;
          float r=sin(5.13*pos.y+2.21*f+pos.z*.431-waterTime);
          float spec=pow(max(.0,dot(reflect(-v,n),normalize(vec3(.44,.78,.398)))),28.);
          float phase=.44+.56*smoothstep(-.34,.22,sin(pos.x*.25+.411*pos.z));
          vec3 color=mix(vec3(.403,.051,.921),vec3(.021,.869,1.091),phase);
          color*=.117+(.264+.708*glow)*(.21+.79*f)*(.57+.217*h+.143*r)*(.84+.358*n.y);
          color*=.46+.739*face+.256*vein;
          color+=(.136+glow)*vec3(.174,.329,.454)*(.85*core+.265*cleavage+1.66*fres);
          color+=spec*vec3(1.92,2.37,2.42);
          gl_FragColor=vec4(mix(color,vec3(.003,.02,.05),smoothstep(15.,55.,length(eyeV))),1.);
          #include <tonemapping_fragment>
          #include <colorspace_fragment>
       }`
 })
 for(let j=0;j<11;j++){
    const a=tau*j/11,k=j===0?0:rng()*.714,h=j===0?3.62:.89+2.23*rng(),r=.13+.126*rng()
    const core=group(shards,[k*Math.cos(a),0,k*Math.sin(a)],[.86*k*Math.sin(a),0,-.77*k*Math.cos(a)])
    const stem=new g.CylinderGeometry(r,r*1.06,h,6,1,true).toNonIndexed()
    stem.computeVertexNormals()
    mesh(core,stem,mat,[0,h*.5,0])
    const tip=new g.CylinderGeometry(.002,r,h*.21,6,1,true).toNonIndexed()
    tip.computeVertexNormals()
    mesh(core,tip,mat,[0,h*1.105,0])
 }
 const samples=[]
 for(const side of signs){
    for(let i=0;i<13;i++){
       const z=18.9-i*3.07,x=middle(z)+side*(width(z)+1.376+4.72*rng())
       const k=.43+1.438*rng()
       samples.push([x,-1.594,z,0,tau*rng(),0,k])
       if(i%3===0)g.glint(hall,[x,-.243+1.37*k,z],side<0?0x41e8fb:0x885aff,5.7*k).power.value=.374
    }
 }
 g.stamp(hall,shards,samples)
 const points=[]
 for(const [x,z,color] of [[-6,6,0x1bf9ef],[6,-2,0x9c67ff],[-5,-14,0x60bcff]]){
    points.push(g.place(hall,new g.PointLight(color,76,21),[x,2.61,z]))
 }
 return (t,glow)=>{
    for(let i=0;i<points.length;i++)points[i].intensity=(66+167*glow)*(1+.16*Math.cos(t*2.52-i))
 }
}
function lakes(g,hall,state){
 const {mesh}=g
 const u={...state,live:{value:0},reflected:{value:null},vp:{value:new g.Matrix()}}
 const pool=mesh(hall,new g.PlaneGeometry(72,54),new g.ShaderMaterial({uniforms:u,
    vertexShader:`varying vec3 p;
       void main(){vec4 q=modelMatrix*vec4(position,1.);p=q.xyz;gl_Position=projectionMatrix*viewMatrix*q;}`,
    fragmentShader:g.field+`
       varying vec3 p;uniform float waterTime,live,glow;uniform sampler2D reflected;uniform mat4 vp;
       float ripple(vec2 p){
          float t=waterTime*.68;
          float r=distance(p,vec2(-8.,-8.));
          return .4*noise3(vec3(p*2.23,t))+.451*noise3(vec3(p*.715,-t))+.31*sin(8.*r-7.*t)/(1.+.21*r);
       }
       void main(){
          float h=ripple(p.xz);
          vec2 slope=h-vec2(ripple(p.xz+vec2(.06,0.)),ripple(p.xz+vec2(0.,.06)));
          vec3 view=normalize(cameraPosition-p);
          vec4 q=vp*vec4(p,1.);
          vec2 st=.5+.5*q.xy/max(.001,q.w)+slope*.35;
          vec2 edge=min(st,1.-st);
          vec3 pool=vec3(.006,.112,.174)*(.65+glow);
          vec3 spec=pool*1.8;
          if(live>.5)spec=mix(spec,texture2D(reflected,st).rgb,smoothstep(.0,.053,min(edge.x,edge.y)));
          float fres=.35+.64*pow(1.-clamp(view.y+.96*slope.y,.0,1.),2.);
          float foam=(1.-smoothstep(1.,4.,length((p.xz-vec2(-8.,-8.))*vec2(.61,1.))))*h;
          gl_FragColor=vec4(mix(pool,spec,fres)+vec3(.25,.88,1.)*foam,1.);
          #include <tonemapping_fragment>
          #include <colorspace_fragment>
       }`
 }),[0,-.77,1.6],[-half,0,0])
 const reflect=g.planar(g,pool,-.77,u)
 // Break the fall into rivulets. Carry a separate seed down each sheet
 // so that overlapping streams do not pulse in phase.
 const silk=new g.ShaderMaterial({uniforms:state,transparent:true,depthWrite:false,side:g.DoubleSide,
    vertexShader:`varying vec2 v;varying float seed;
       uniform float waterTime;
       void main(){
          v=uv;vec3 p=position;
          seed=modelMatrix[3].x*4.19;
          float drop=1.-v.y;
          float arc=sqrt(drop);
          float twist=sin(6.11*v.x+seed+2.*arc);
          p.z+=1.82*arc+(.162+.217*drop)*twist;
          p.x+=drop*(.26*sin(seed*2.03+drop*4.)+.077*sin(13.*arc-2.6*waterTime+seed));
          gl_Position=projectionMatrix*modelViewMatrix*vec4(p,1.);
       }`,
    fragmentShader:g.field+`
       varying vec2 v;varying float seed;uniform float waterTime;
       void main(){
          float y=sqrt(max(.0,1.01-v.y));
          float t=waterTime*3.3;
          float base=noise3(vec3(v.x*13.+seed,.77*y,.17*waterTime));
          vec3 a=vec3(25.*v.x+seed+base*.73,9.*y-t,seed);
          float n=noise3(a)*.68+.32*noise3(a*vec3(3.,2.1,1.));
          float w=smoothstep(.022,.197,min(v.x,1.-v.x));
          float spray=smoothstep(.76,1.,y);
          float foam=smoothstep(.32,.85,n+.106*spray);
          vec3 c=mix(vec3(.015,.117,.171),vec3(.642,.963,1.17),foam);
          float opacity=w*(.28+.53*foam)*smoothstep(.12,.74,base+.13*spray);
          gl_FragColor=vec4(c,opacity);
          #include <tonemapping_fragment>
          #include <colorspace_fragment>
       }`})
 for(let j=0;j<5;j++){
    const x=-10.58+j*1.23
    mesh(hall,new g.PlaneGeometry(1.88+.43*(j%2),17.87,17,32),silk,[x,8.03,-10.58+.173*j],[0,.27-.132*j,0])
 }
 particles(g,hall,state,3,703,[-8,-.766,-8.15],[3.39,1.354,1.65])
 particles(g,hall,state,2,701,[0,-.32,3],[14.36,9.216,18])
 g.place(hall,new g.PointLight(0x74efff,276,26),[-8.12,5.16,-7.36])
 return ()=>{
    pool.visible=g.camera.position.z> -34
    if(pool.visible)reflect()
 }
}

function magma(g,hall,state){
 const {mesh,group}=g
 const lava=new g.ShaderMaterial({uniforms:state,side:g.DoubleSide,
    vertexShader:`varying vec3 p;uniform float flare,waterTime;
       void main(){
          vec4 q=modelMatrix*vec4(position,1.);
          q.y+=.056*sin(q.x*1.8+waterTime*3.1)*cos(q.z*2.6+waterTime);
          q.y+=flare*.51;
          p=q.xyz;gl_Position=projectionMatrix*viewMatrix*q;
       }`,
    fragmentShader:g.field+`
       varying vec3 p;uniform float waterTime,flare;
       void main(){
          float a=waterTime*.326;
          vec3 q=vec3(p.x*.353,p.y*.492+a*1.72,p.z*.233-a);
          float n=fbm(q+vec3(noise3(q*1.29)*.972,.0,.0));
          float fine=noise3(q*8.82);
          float width=.061+.032*flare;
          float flow=1.-smoothstep(.0,width,abs(n+.031*fine-.508));
          float crust=smoothstep(.346,.568,n);
          vec3 rock=mix(vec3(.033,.004,.001),vec3(.107,.025,.005),fine);
          vec3 fire=mix(vec3(1.84,.074,.001),vec3(4.,1.1,.058),flow*flow);
          vec3 color=mix(rock,fire,clamp(flow+.023+.227*crust+.146*flare,.0,1.));
          gl_FragColor=vec4(mix(color,vec3(.049,.006,.001),smoothstep(25.,53.,distance(cameraPosition,p))),1.);
          #include <tonemapping_fragment>
          #include <colorspace_fragment>
       }`
 })
 mesh(hall,new g.PlaneGeometry(61,45,124,94),lava,[0,-1.24,-46.84],[-half,0,0])
 const vents=[]
 for(const [x,z,w] of [[-7,-41,1.84],[5.5,-48,2.269],[-4.72,-55,1.18],[6,-33,1.21]]){
    particles(g,hall,state,4,409,[x,-1.074,z],[w,6.856,w])
    vents.push(g.place(hall,new g.PointLight(0xff5b10,97,21),[x,.72,z]))
 }
 for(const side of signs){
    const fall=group(hall,[side*8.6,2.41,-53])
    for(let i=0;i<3;i++){
       const x=.52*i*side
       const curve=new g.Curve([[x,5,-5],[x+.368,4,-1.73],[x,1,-.11],[x,-3.5,0]].map(v=>new g.V(...v)))
       mesh(fall,new g.TubeGeometry(curve,19,.588-.07*i,9),lava)
    }
    g.batch(fall)
 }
 return (t,v)=>{
    for(const [j,light] of vents.entries())light.intensity=(177+v*396)*(.958+.101*Math.sin(11.1*t+j))
 }
}

function caverns(g,hall,state,geo){
 const rng=g.seeded(35617),ground=geo.finish('strata',0xb8ac9f,.754,.963)
 const basalt=geo.finish('basalt',0xb1a7b7,.734,.938)
 const walls=geo.finish('strata',0x938483,.909,.861)
 const ceiling=(x,z)=>18.5+1.68*Math.cos(x*.471-z*.116)+1.73*Math.sin(z*.312)-.231*Math.abs(x)-9.13*bell((z+23)/5.14)
 const shelf=(x,z)=>{
    const diff=Math.abs(x-middle(z))-width(z)
    return ledge(x,z)-4.18*step(diff,-.12,1.36)+step(-z,22.77,23.48)*step(z,-25.5,-24.6)*2.386*step(diff,.78,2.55)
 }
 grid(g,hall,ground,49,96,-19,g.quality.mobile?108:201,g.quality.mobile?195:357,shelf,4.94)
 grid(g,hall,walls,54,99,-19,93,146,ceiling,8.34,true)
 const chunks=[],base=[],teeth=new g.Group(),ceilingPoints=[],floorPoints=[]
 for(const sign of signs){
    for(let i=0;i<40;i++){
       const z=24-i*2.129,x=sign*(18.37+rng()*4.216)
       const h=4.16+rng()*3.179
       chunks.push([x,5.52,z,h,10.76,h*.837,sign*(rng()-.5)*.319])
       base.push([sign*(13+3.14*rng()),0,z,h*.547,h*rng(),h*.656])
       const r=.127+rng()*.275
       base.push([middle(z)+sign*width(z),ledge(middle(z),z)-.22,z,r,.356*rng(),r*1.33])
    }
    for(let j=0;j<13;j++){
       const z=-22.3-2.1*rng(),x=sign*(6.76+rng()*9.32)
       chunks.push([x,4.16,z,2.4,7.72,3.38])
    }
    for(let i=0;i<7;i++){
       const z=-9.46+(rng()-.5)*4
       chunks.push([-12.01-rng()*1.43,6.2,z-1.68,2.48,8.93,2.76])
    }
    for(let j=0;j<5;j++){
       const z=-23.1+rng()*.97,x=sign*j*1.62
       chunks.push([x,9.321,z,2.15,3.52,2.23])
    }
    for(const end of [24.37,-62.71]){
       for(let x=-19;x<22;x+=4.63)chunks.push([x,4.83,end+sign*1.13,4.96,12,4.72])
    }
 }
 // Mineral deposition built along the ceiling contours, with a few matching
 // stalagmites across the lake. Keep a full body width clear along the path.
 for(let j=0;j<6;j++){
    const x=j===0?0:rng()-.5,z=j===0?0:rng()-.5,h=j===0?3.17:.793+rng()*1.948
    const geo=new g.CylinderGeometry(.014,.202+rng()*.264,h,8,5)
    const {position:p,uv}=geo.attributes
    for(let k=0;k<p.count;k++){
       const y=p.getY(k),r=1+.11*Math.cos(y*14.4+j)
       p.setXYZ(k,p.getX(k)*r+.053*y,y,p.getZ(k)*r)
       uv.setXY(k,uv.getX(k),uv.getY(k)*1.83)
    }
    geo.computeVertexNormals()
    g.mesh(teeth,geo,basalt,[x,h*.5,z])
 }
 for(let i=0;i<(g.quality.mobile?96:178);i++){
    const x=(rng()-.5)*32,z=22-rng()*81
    ceilingPoints.push([x,ceiling(x,z)+.43,z,Math.PI,tau*rng(),.19*(rng()-.5),.36+rng()*1.669])
    if(Math.abs(x-middle(z))>width(z)+2.28&&i%2===0)floorPoints.push([x,-1.98,z,0,tau*rng(),.149,.57+2.32*rng()])
 }
 geo.stones(hall,walls,chunks,8);geo.stones(hall,basalt,base,10)
 g.stamp(hall,teeth,ceilingPoints.concat(floorPoints))
 const lights=crystals(g,hall,state),pool=lakes(g,hall,state),lava=magma(g,hall,state)
 // Short edge lamps make the causeway readable even with the torch off.
 const guides=g.group(hall)
 for(let j=0;j<=24;j++){
    const z=19-j*3
    for(const sign of signs){
       const x=middle(z)+sign*(width(z)-.13),y=ledge(x,z)-.14
       g.rod(guides,g.mat.dark,[x,y-.33,z],[x,y+.37,z],.107,.088,8)
       g.rod(guides,j<14?g.mat.mint:g.mat.warm,[x,y+.36,z],[x,y+.52,z],.079,.076,8)
    }
 }
 g.batch(guides)
 return t=>{
    lights(t,state.glow.value);lava(t,state.flare.value);pool()
 }
}

export function build(g){
 const {V,camera,scene,group,look,clamp,s,damp}=g
 const stops=[
    ['cvReefStop',.5,17.4,-.051,-.097,-5.52],
    ['cvVents',-.2,-26.7,.137,-.202,-23.719],
    ['cvCavern',.67,13.16,-.242,.057],
    ['cvLava',.44,-33.86,-.089,.043]
 ]
 const sea=group(scene),hall=group(scene)
 const state={field:{value:g.noise},waterTime:{value:0},pixelScale:{value:700},ocean:{value:1},
    pingOrigin:{value:new V()},pulseRadius:{value:-1},glow:{value:.45},flare:{value:0}}
 const geologyKit=geology(g,state)
 let under=true,reef,cave,guide=null,lamp=true,bright=false,pulse=-6,surge=-13,time=0
 const light=g.place(scene,new g.SpotLight(0xd6f4ff,126,22,.548,.71,1.57))
 scene.add(light.target)
 const fill=scene.children.find(o=>o.isHemisphereLight)
 scene.background=new g.Color(0x145b78);scene.fog=new g.FogExp2(0x145b78,.047)
 g.sky.visible=false;camera.far=355;camera.near=.048
 const sun=new V(-.378,.85,-.281).normalize(),aim=new V(),eye=new V()
 const aqua=new g.Color(0x137092),blue=new g.Color(0x042336),black=new g.Color(0x07142c),rust=new g.Color(0x411405)
 function show(i){
    under=i<2
    sea.visible=under;hall.visible=!under
    state.ocean.value=under?1:0;state.pulseRadius.value=-1;pulse=time-6
    if(under)reef??=ocean(g,sea,state,geologyKit)
    else cave??=caverns(g,hall,state,geologyKit)
    guide=null
 }
 function inside(x,z){
    if(!under)return z<19.12&&z> -55.16&&Math.abs(x-middle(z))<width(z)-.447
    if(z>23.91||z< -67.6)return false
    // Rock buttresses leave a wide channel below the arch. Deep chimneys
    // can be circled, with clearance for their taper and secondary stacks.
    if(Math.abs(x)>11.13-7.99*step(-z,38.5,49.52))return false
    if(Math.abs(z)<3.64&&Math.abs(x)>3.16)return false
    if(reef.vents.some(([a,b,,r])=>Math.hypot(x-a,z-b)<r*1.48+.983))return false
    return true
 }
 function limits(x,z){
    const underArch=step(Math.abs(z),2.36,5.88)
    return [bed(x,z)+(Math.abs(x)>4.24?3.192:1.087),
       -1.154-(1-underArch)*3.17-step(-z,39,50)*23.47]
 }
 function sonar(){
    pulse=time;state.pingOrigin.value.copy(camera.position)
    g.cue('sonar')
 }
 const torch=['cvLight',()=>{lamp=!lamp;g.cue('click');walker.labels()},'KeyF']
 const ping=['cvSonar',sonar,'KeyR']
 const walker=g.roam(g,{stops,inside,floor:ledge,speed:4.28,arrive:show,
    water:{active:i=>i<2,limits},
    zone:(x,z)=>under?(z< -17?1:0):(z< -23.15?3:2),
    hint:i=>g.tr(i<2?(g.quality.mobile?'cvSwimMobile':'cvSwim'):'cvFloor'),
    actions:i=>i<2?[[i?'cvTunnel':'cvDescent',()=>swim(i+1),'KeyE'],ping,torch]:
       i===2?[[bright?'cvGlowOff':'cvResonate',()=>{
          bright=!bright;g.cue('align');walker.labels()
       },'KeyE'],torch,['cvVents',()=>walker.visit(1),'KeyV']]:
       [['cvLavaFlow',()=>{surge=time;g.cue('thunder')},'KeyE'],torch,['cvHarbor',()=>g.start('skyport'),'KeyL']]
 })
 const routes=[
    [[.5,-5.52,17.4],[.34,-5.57,8.3],[0,-5.86,-.5],[-1.79,-8.91,-9.5],
      [-.63,-16.7,-19.4],[-.2,-23.719,-26.7]],
    [[-.2,-23.719,-26.7],[1.21,-24.31,-36.27],[0,-26.29,-44.8],
      [-.6,-27.17,-52.47],[.5,-27.31,-61.34],[0,-26.91,-72.26]]
 ].map(route=>new g.Curve(route.map(p=>new V(...p))))
 function swim(to,end=false){
    const duration=to===1?13.73:12.54
    guide={to,duration,start:time-(end?duration*.882:0)}
    walker.pause();look.home()
    if(!end)g.flash(.59)
    g.cue('sonar')
    g.panel(to===1?'cvDescent':'cvTunnel','cvDrag',[
       ['cvSkip',()=>walker.visit(to),'KeyE'],
       ['cvPilot',()=>{
          if(guide.to===2&&camera.position.z< -66.62){walker.visit(2);return}
          const dir=camera.getWorldDirection(aim)
          look.yaw=Math.atan2(dir.x,-dir.z);look.pitch=Math.asin(clamp(dir.y,-1,1))
          walker.pos.copy(camera.position);guide=null;walker.resume()
       },'KeyC'],ping
    ])
 }
 walker.visit(0,true)
 return {tick(dt,t){
    time=t;state.waterTime.value=t;state.pixelScale.value=(g.renderer?.domElement.height||810)*.67
    state.pulseRadius.value=(t-pulse)*10.8
    state.glow.value=damp(state.glow.value,bright?1:.218,1.219,dt)
    state.flare.value=s(t-surge,0,1.68)*(1-s(t-surge,3.8,7.66))
    if(guide){
       const {to,start,duration}=guide
       const u=clamp((t-start)/duration,0,1),path=routes[to-1]
       path.getPointAt(u,eye);path.getTangentAt(u,aim)
       const a=Math.atan2(aim.x,-aim.z)+look.yaw
       const h=clamp(Math.asin(aim.y)+look.pitch,-1.45,1.45)
       g.view(eye,aim.set(Math.sin(a),Math.tan(h),-Math.cos(a)).add(eye),clamp(68/look.zoom,27,93))
       if(to===2&&u>.919)g.flash(s(u,.919,1),'#91deb9')
       if(u===1){walker.visit(to);g.cue(to===1?'arrival':'splash');walker.tick(0)}
    }else{
       walker.tick(dt)
       if(under&&walker.pos.z<=-66.53&&!walker.reviewing)swim(2,true)
    }
    const p=camera.position,deep=s(-p.y,5,27),hot=s(-p.z,13,36)
    light.position.copy(p)
    light.target.position.copy(camera.getWorldDirection(aim)).add(p)
    light.intensity=lamp?(under?68+116*deep:108):0
    scene.fog.color.copy(under?aqua:black).lerp(under?blue:rust,under?deep:hot)
    scene.fog.density=under?.045+deep*.012:.038
    scene.background.copy(scene.fog.color)
    scene.environmentIntensity=under?.18-.119*deep:.053
    fill.color.setHex(under?0x82ecff:0x9dbbea);fill.groundColor.setHex(under?0x18777b:0x614060)
    fill.intensity=under?1.172-.813*deep:.191
    g.sun.intensity=under?3.81-3.38*deep:.297
    g.sun.color.setHex(under?0xb3f5ff:0x87bee6)
    g.rim.color.setHex(under?0x298bc7:0x7b5ec4);g.rim.intensity=under?.58:.162
    g.light(p,sun,17)
    if(under)reef.life(t)
    else cave(t)
    if(!walker.reviewing)g.meter(under?'↓  '+(-p.y).toFixed(1)+' m'+(t-pulse<3.5?'    ◉ '+Math.round(state.pulseRadius.value)+' m':''):
       g.tr('cvLight')+'   '+(lamp?'●':'○'))
    g.ambience(under?.67:.752,under?.061:.37*(1-hot),under?.017:.027+.126*hot+.47*state.flare.value,under||hot<.25)
 }}
}
