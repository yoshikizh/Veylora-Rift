// Seven speculative views, one beach mesh, tide clock and walking surface.
// Each overlay is built on its first visit. The modern coast is the original
// Jiajing scene, including the receiver used at the end of Homecoming.
export const requires=['earthfuture']
export const finishes=['timber','bough','lichen','slab','steel']
const half=Math.PI/2,tau=Math.PI*2,sides=[-1,1]
function materials(g){
 const {mat:m}=g
 function scan(key,color,rough=.9,metal=.036,strength=.68){
    const [map,normalMap]=g.atlas?.get(key)||[]
    return m.alloy(color,metal,rough,{map:map||null,normalMap:normalMap||null,normalScale:new g.Vector2(strength,strength)})
 }
 const wood=scan('timber',0xb98a61),iron=scan('steel',0x894431,.85,.43)
 const stone=scan('slab',0xb6b1a2),moss=scan('lichen',0xb1b58b)
 const leaf=m.alloy(0x3b632e,0,.91,{side:g.DoubleSide,map:g.atlas?.get('bough')?.[0]||null,
    alphaTest:.374,alphaToCoverage:!g.quality.modest,envMapIntensity:.38})
 leaf.onBeforeCompile=shader=>{
    shader.fragmentShader=shader.fragmentShader.replace('#include <normal_fragment_begin>',`
       #include <normal_fragment_begin>
       normal*=faceDirection;
    `)
 }
 const green=m.alloy(0x70913a,.026,.67,{side:g.DoubleSide})
 const reed=m.alloy(0xae9c47,.019,.86,{map:wood.map,normalMap:wood.normalMap,side:g.DoubleSide})
 const beam=scan('timber',0x71543a)
 return {wood,iron,stone,moss,leaf,green,reed,beam}
}
// The atlas stores grayscale sprays for tinting. Use a bent crown and
// two-sided light so the sun cannot light up a whole card as a white sheet.
function canopy(g){
 const geo=new g.PlaneGeometry(1.74,1.79,5,5)
 const {position:p,normal:n}=geo.attributes
 for(let j=0;j<p.count;j++){
    const x=p.getX(j),y=p.getY(j)
    p.setZ(j,.291*(1-x*x-.67*y*y)+.074*Math.sin(8*x+y*3))
    const tilt=new g.V(.79*x,1.14*y+.53,.69).normalize()
    n.setXYZ(j,tilt.x,tilt.y,tilt.z)
 }
 return geo
}
function fernLeaves(g){
 const leaf=g.paint(256,512,(c,w,h)=>{
    c.fillStyle='#6d8739';c.fillRect(122,0,12,h)
    const rand=g.seeded(31760)
    for(let j=0;j<31;j++)for(const d of sides){
       const x=w*.5,y=h-27-j*15.23+rand()*4
       const dx=d*(81+39*rand()),rise=31+26*rand()
       const gradient=c.createLinearGradient(x,y,x+dx,y-rise)
       gradient.addColorStop(0,'#394a20');gradient.addColorStop(.49,j%3?'#799348':'#55762d')
       gradient.addColorStop(1,'#a2b965')
       c.fillStyle=gradient
       c.beginPath();c.moveTo(x,y-4)
       c.quadraticCurveTo(x+.52*dx,y-.276*rise-22,x+dx,y-rise)
       c.quadraticCurveTo(x+.61*dx,y-.18*rise+1,x,y+7)
       c.fill()
       c.strokeStyle='#c7dd7975';c.lineWidth=1
       c.beginPath();c.moveTo(x,y)
       c.quadraticCurveTo(x+.53*dx,y-.221*rise-11,x+dx,y-rise);c.stroke()
    }
 })
 return g.mat.alloy(0xebf8cd,.014,.91,{side:g.DoubleSide,map:leaf,alphaTest:.43,
    bumpMap:leaf,bumpScale:.015,alphaToCoverage:!g.quality.modest})
}
// A crown of fern fronds and a separate spray of smaller canopy leaves.
// The same plants take root in the cracked terraces of the last era.
function forest(g,parent,land,mat,sites,seed){
 const fern=fernLeaves(g)
 const rng=g.seeded(seed),frond=new g.Group(),spray=new g.Group(),trunk=new g.Group()
 for(let j=0;j<16;j++){
    const a=j*2.39996,len=1.15+1.25*rng()
    const geo=new g.PlaneGeometry(1,1,4,16),{position:p,uv}=geo.attributes
    for(let k=0;k<p.count;k++){
       const u=uv.getX(k)-.5,v=uv.getY(k)
       const cut=.956+.037*Math.sin(v*4*tau+j*.37)
       const w=.536*Math.sin(Math.PI*v)**.69
       p.setXYZ(k,w*u*cut,len*v*(1.384-v*(.79+.053*j))-.35*Math.abs(u)*v+.026*Math.sin(18*v),len*v)
    }
    geo.computeVertexNormals()
    g.mesh(frond,geo,fern,[0,0,0],[0,a,0])
    const rib=Array.from({length:6},(_,i)=>{
       const t=i/6;return new g.V(len*t*Math.sin(a),len*t*(1.384-t*(.79+.053*j)),len*t*Math.cos(a))
    })
    g.mesh(frond,new g.TubeGeometry(new g.Curve(rib),5,.009,4,false),mat.reed)
 }
 for(let i=0;i<16;i++){
    const a=i*2.4,d=.613+rng()*.688,y=1.33+rng()*1.75
    const x=Math.sin(a)*d,z=Math.cos(a)*d
    g.rod(trunk,mat.beam,[0,y*.57,0],[x,y,z],.068,.019,6)
    for(let j=0;j<2;j++)g.mesh(spray,canopy(g),mat.leaf,[x,y,z],[j?-.73:.11,a+j*1.17,rng()-.5])
 }
 g.rod(trunk,mat.wood,[0,-.39,0],[0,2.77,0],.167,.061,9)
 const ferns=[],trees=[]
 for(const [x,z,size,high] of sites){
    const at=land(x,z)
    if(high)trees.push([x,at,z,0,tau*rng(),.095*(rng()-.5),size])
    for(let k=0;k<(high||g.quality.mobile?1:2);k++)ferns.push([x+.89*(rng()-.5),at,z+.86*(rng()-.5),0,tau*rng(),0,size*(high?.36:.61)*(.53+.56*rng())])
 }
 if(trees.length){
    g.stamp(parent,trunk,trees,true)
    g.stamp(parent,spray,trees,false)
 }
 if(ferns.length)g.stamp(parent,frond,ferns,false)
}
// The body, tail and neck share the same cross-sections, then the
// spine flexes with the gait. Joint positions are solved from planted feet.
function grazer(g,parent,skin,under,scale){
 const {group,rod,ball,mat:m}=g
 const root=group(parent),torso=group(root),body=group(torso),legs=[]
 root.scale.setScalar(scale)
 const shape=[
   [-6.14,5.96,.131,.147],[-5.61,5.79,.298,.336],[-4.98,5.32,.284,.324],
   [-4.38,4.47,.327,.37],[-3.57,3.411,.398,.472],[-2.26,2.702,.647,.74],
   [-1.44,2.49,.834,.947],[-.31,2.37,1.08,1.182],[.78,2.33,1.129,1.257],
   [1.81,2.47,.913,.973],[2.79,2.424,.609,.63],[3.99,2.146,.389,.404],
   [5.03,1.827,.233,.265],[6.571,1.791,.136,.174],[8.49,2.398,.012,.023]]
 const ring=22,curve=new g.Curve(shape.map(([z,y])=>new g.V(0,y,z)))
 const pos=[],uv=[],tri=[]
 for(let i=0;i<=(shape.length-1)*5;i++){
    const a=Math.min(Math.floor(i/5),shape.length-2),v=i/5-a,p=curve.getPoint(i/5/(shape.length-1))
    const h=g.lerp(shape[a][2],shape[a+1][2],v),w=g.lerp(shape[a][3],shape[a+1][3],v)
    const tangent=curve.getTangent(i/5/(shape.length-1))
    for(let j=0;j<=ring;j++){
       const phi=tau*j/ring
       pos.push(h*Math.sin(phi),p.y-w*Math.cos(phi)*tangent.z,p.z+w*Math.cos(phi)*tangent.y)
       uv.push(i/20,j/ring)
       if(j<ring&&i>0){
          const q=i*(ring+1)+j,b=q-ring-1
          tri.push(b,q,b+1,b+1,q,q+1)
       }
    }
 }
 const geo=new g.BufferGeometry()
 geo.setAttribute('position',new g.Attribute(pos,3));geo.setAttribute('uv',new g.Attribute(uv,2))
 geo.setIndex(tri);geo.computeVertexNormals()
 g.mesh(body,geo,skin)
 const head=group(torso,[0,5.961,-6.103])
 ball(head,skin,[0,.01,-.11],1,[.294,.272,.541])
 ball(head,under,[0,-.14,-.34],1,[.255,.12,.366])
 for(const side of sides){
    ball(head,m.black,[side*.254,.068,-.207],.065)
    ball(head,m.warm,[side*.304,.092,-.218],.019)
    ball(head,m.black,[side*.135,.094,-.534],.036)
    for(const fore of [true,false]){
       const pivot=group(root),joint=group(root),foot=group(root)
       const thickness=fore?.282:.384
       rod(pivot,skin,[0,0,0],[0,1,0],thickness*.81,thickness*1.19,14)
       rod(joint,skin,[0,0,0],[0,1,0],thickness*.87,thickness*.719,14)
       ball(joint,skin,[0,1,0],thickness*.83)
       ball(foot,under,[0,.107,-.093],thickness,[.946,.706,1.26])
       for(let j=-1;j<=1;j++)ball(foot,m.heat,[j*.113,.075,-.112-thickness],.087,[1,.812,1.03])
       legs.push({pivot,joint,foot,fore,side})
    }
 }
 g.pack(head)
 const v1=new g.V(),up=new g.V(0,1,0)
 function limb(o,x,y,z,x1,y1,z1){
    o.position.set(x,y,z)
    v1.set(x1-x,y1-y,z1-z)
    o.scale.y=v1.length();o.quaternion.setFromUnitVectors(up,v1.normalize())
 }
 return {root,move(t){
    const pace=2.04*t,bob=.073*Math.sin(2*pace)
    torso.position.y=bob
    torso.rotation.x=.027*Math.sin(pace)
    head.rotation.x=.114*Math.cos(t*.873)
    head.rotation.y=.27*Math.sin(t*.626)
    for(const {pivot,joint,foot,fore,side} of legs){
       const a=pace+(fore?0:Math.PI*.719)+(side===1?Math.PI:0)
       const x=side*(fore?.625:.684),z=fore?-1.258:1.332
       const cycle=(a/tau)%1
       const footZ=z+.987*(cycle<.62?(cycle/.62-.5):.5-g.s(cycle,.62,1))
       const y=cycle>.62?.34*Math.sin(Math.PI*(cycle-.62)/.38):0
       const h=1.21+bob*.46+y*.291
       const knee=z+(footZ-z)*.43+(fore?.228:-.316)
       limb(pivot,x,h,knee,x,2.391+bob,z)
       limb(joint,x,y+.141,footZ,x,h,knee)
       foot.position.set(x,y,footZ)
    }
 }}
}
function primeval(g,parent,land,mat,obstacles){
 const rng=g.seeded(85202),sites=[]
 for(let i=0;i<(g.quality.mobile?39:77);i++){
    const x=(i%2?1:-1)*(7.3+19*rng()),z=-28+53*rng()
    sites.push([x,z,1.07+(Math.abs(x)<11?1.2:2.23)*rng(),true])
 }
 for(let i=0;i<42;i++)sites.push([(i%2?1:-1)*(4.42+10*rng()),-25+16*rng(),.47+.91*rng(),false])
 for(const [x,z,k,tree] of sites)if(tree)obstacles.push([x,z,.167*k+.38])
 forest(g,parent,land.ground,mat,sites,13124)
 const scales=g.paint(512,512,(c,w,h)=>{
    c.fillStyle='#998658';c.fillRect(0,0,w,h)
    for(let j=0;j<14;j++){
       c.fillStyle=j%2?'#8a5b33':'#54432b'
       c.beginPath();c.moveTo(37*j,0)
       c.quadraticCurveTo(37*j-1,90,37*j+28,162+67*rng());c.lineTo(j*37+14,0);c.fill()
    }
    for(let i=0;i<12032;i++){
       const x=rng()*w,y=rng()*h
       c.fillStyle=rng()>.63?'#cfa97494':'#36251c6b'
       c.beginPath();c.arc(x,y,1.26+rng()*2.11,0,tau);c.fill()
    }
    const underside=c.createLinearGradient(0,0,0,h)
    for(const [y,s] of [[0,'#e8d597c7'],[.31,'#dcb6700a'],[.52,'#1b17105a'],[.69,'#9a542000'],[1,'#e8d597c7']])underside.addColorStop(y,s)
    c.fillStyle=underside;c.fillRect(0,0,w,h)
 })
 if(scales)scales.wrapS=scales.wrapT=g.RepeatWrapping
 const skin=g.mat.alloy(0xfff2d5,.011,.84,{map:scales,bumpMap:scales,bumpScale:.026,side:g.DoubleSide})
 skin.onBeforeCompile=sh=>{
    sh.uniforms.breath={value:0};skin.userData.breath=sh.uniforms.breath
    sh.vertexShader='uniform float breath;\n'+sh.vertexShader.replace('#include <begin_vertex>',`
       vec3 transformed=vec3(position);
       transformed.x+=.721*smoothstep(2.,8.,position.z)*sin(1.33*breath-.57*position.z);
    `)
 }
 const under=g.mat.alloy(0xb89b69,.019,.92,{map:scales})
 const herd=[grazer(g,parent,skin,under,1.22),grazer(g,parent,skin,under,.65)]
 // Membranous wings hinge at the shoulder, while the head banks on turns.
 const wingSkin=g.mat.alloy(0xc78555,.014,.826,{map:scales,side:g.DoubleSide})
 const birds=Array.from({length:g.quality.mobile?3:6},(_,i)=>{
    const root=g.group(parent)
    g.ball(root,under,[0,0,0],1,[.137,.144,.462])
    g.rod(root,skin,[0,.12,-.25],[0,.11,-1.04],.137,.009,9)
    g.rod(root,wingSkin,[0,.13,-.356],[0,.416,.042],.137,.01,8)
    const wings=sides.map(sign=>{
       const geom=new g.PlaneGeometry(1,1,11,6),{position:p,uv}=geom.attributes
       for(let j=0;j<p.count;j++){
          const a=uv.getX(j),b=uv.getY(j)
          p.setXYZ(j,sign*(a*1.79+.036),.147*Math.sin(Math.PI*a)-.107*b,.26*a*a-.15-.361*Math.sin(Math.PI*a)+b*(.681-.351*a)*(1-a*a))
       }
       geom.computeVertexNormals()
       return g.mesh(root,geom,wingSkin)
    })
    root.scale.setScalar(.537+.128*i)
    return {root,wings}
 })
 return t=>{
    if(skin.userData.breath)skin.userData.breath.value=t
    for(const [i,o] of herd.entries()){
       const a=.055*t+.118+i*.54
       const x=-3.1+13.2*Math.sin(a),z=-35.22+3.17*Math.cos(a)+4.58*i
       o.root.position.set(x,land.ground(x,z)-.049,z)
       o.root.rotation.y=Math.atan2(-13.2*Math.cos(a),3.17*Math.sin(a))
       o.move(t+i)
    }
    for(const [i,{root,wings}] of birds.entries()){
       const a=.162*t+i*.39
       root.position.set(18*Math.sin(a),6.73+i*.85+1.846*Math.sin(t*.35+i),-23-13*Math.cos(a))
       root.rotation.set(.113*Math.sin(2*a),Math.atan2(-18*Math.cos(a),-13*Math.sin(a)),.16*Math.cos(a),'YXZ')
       wings[0].rotation.z=-(wings[1].rotation.z=.33*Math.cos(t*3.12+i)+.126)
    }
 }
}

function archipelago(g,parent,mat){
 const {box,mesh,group,rod,beam,hoop,wire}=g
 const rng=g.seeded(349064),settlement=group(parent),boats=[]
 const weave=g.paint(256,512,(c,w,h)=>{
    c.fillStyle='#b48f60';c.fillRect(0,0,w,h)
    for(let i=0;i<770;i++){
       c.fillStyle=i%3?'#f8dea756':'#6140226c'
       c.fillRect(w*rng(),h*rng()-109,.38+2.03*rng(),136+178*rng())
    }
    for(let i=0;i<8;i++){
       c.fillStyle='#56391dba';c.fillRect(0,37+i*64,w,3)
       c.fillStyle='#eee1bb6e';c.fillRect(0,40+i*64,w,1)
    }
 })
 if(weave)weave.wrapS=weave.wrapT=g.RepeatWrapping
 const straw=g.mat.alloy(0xffdf9b,.013,.951,{map:weave,bumpMap:weave,bumpScale:.048,side:g.DoubleSide})
 const linen=g.mat.alloy(0xffecd0,.014,.869,{map:weave,bumpMap:weave,bumpScale:.013,side:g.DoubleSide})
 const ember=g.mat.flat(0xffb25a),canvas=g.mat.alloy(0x984628,.016,.852,{map:weave,side:g.DoubleSide})
 function pier(root,x,z,count,step=.294){
    for(let i=0;i<count;i++){
       box(root,mat.wood,[x,.654,z-step*i],[1.84,.116,step-.013],[0,.008*(rng()-.5),0])
       if(i%7===0)for(const d of sides){
          rod(root,mat.beam,[x+d*.853,-2.8,z-step*i],[x+d*.853,1.351,z-step*i],.106,.081,9)
          for(let j=0;j<3;j++)hoop(root,mat.reed,[x+d*.853,.78+.05*j,z-step*i],.104,.021,[half,0,0],tau,11)
       }
    }
 }
 function lodge(x,z,angle,k){
    const root=group(settlement,[x,0,z],[0,angle,0]);root.scale.setScalar(k)
    for(const u of [-2,0,2])for(const v of [-2,0,2]){
       rod(root,mat.beam,[u,-2.72,v],[u,1.41,v],.19,.128,9)
    }
    for(let j=0;j<17;j++){
       box(root,mat.wood,[0,1.414,-2.26+.305*j],[5.44,.201,.292])
    }
    for(const sign of sides){
       for(let i=0;i<17;i++){
          const dx=sign*(2.32-i*.139)
          if(i<11)box(root,mat.wood,[dx,2.671,1.57],[.132,2.38,.092])
          box(root,i%4?mat.wood:mat.beam,[sign*2.26,2.681,-2.14+i*.231],[.13,2.392,.221])
       }
       for(const y of [1.7,3.46]){
          box(root,mat.beam,[sign*1.52,y,1.646],[1.661,.118,.121])
          box(root,mat.beam,[sign*2.376,y,-.266],[.124,.138,3.97])
       }
       box(root,mat.beam,[sign*.758,2.71,1.664],[.164,2.34,.162])
       for(const zz of [-2.72,2.36]){
          beam(root,mat.beam,[sign*2.86,3.41,zz],[0,5.803,zz],.195,.166)
          beam(root,mat.beam,[sign*2.212,3.34,zz*.767],[sign*2.21,1.42,zz*.767],.159)
       }
       g.mesh(root,new g.PlaneGeometry(3.98,5.92),straw,[sign*1.454,4.625,-.238],[0,0,-.686*sign]).rotateX(-half)
       for(let i=0;i<43;i++){
          const at=-3.143+i*.1384
          rod(root,i%3?mat.reed:mat.beam,[0,5.879,at],[sign*(2.91+.146*rng()),3.47-.174*rng(),at],.082,.044,6)
       }
       for(let j=0;j<3;j++){
          rod(root,mat.beam,[sign*2.386,1.43,-2.56+j*2.51],[sign*2.386,2.251,-2.56+j*2.51],.071)
       }
       rod(root,mat.reed,[sign*2.386,2.251,-2.65],[sign*2.386,2.251,2.49],.049)
    }
    for(let j=0;j<13;j++){
       const y=3.826+.147*j
       for(const z of [1.586,-2.194])box(root,mat.wood,[0,y,z],[4.55-.336*j,.139,.09])
    }
    box(root,mat.beam,[0,2.77,-2.17],[4.512,2.68,.096])
    rod(root,mat.beam,[0,5.861,-3.41],[0,5.861,2.9],.136)
    for(let j=0;j<5;j++)box(root,mat.wood,[0,.696+.157*j,3.754-.23*j],[1.28,.128,.246])
    for(let j=0;j<3;j++){
       const x=1.23+j*.348
       rod(root,straw,[x,1.47,1.985],[x,1.91,1.985],.138,.186)
       hoop(root,mat.beam,[x,1.899,1.985],.22,.023,[0,0,.23])
    }
    box(root,ember,[-.847,3.306,1.851],[.213,.288,.23])
    for(const y of [3.47,3.136])box(root,mat.beam,[-.847,y,1.851],[.29,.06,.29])
 }
 for(const p of [[-8.31,-31.826,.36,1.147],[7.66,-33.26,-.342,.94],[-13.36,-41.2,.37,.884],[13.21,-41.5,-.61,1.128],
    [-21.3,-34.1,.724,.71],[-1.8,-47.12,.064,1.08]])lodge(...p)
 pier(settlement,5.92,-26.21,24)
 pier(settlement,-6.83,-26.19,21)
 for(const i of [-1,1]){
    const p=group(settlement,[i*6.18,0,-34],[0,-i*.51,0]);pier(p,0,0,30)
 }
 // Curved bilge planks, gunwales, paired outriggers, woven sails and rigging.
 for(let i=0;i<4;i++){
    const boat=group(parent),hull=group(boat)
    for(const d of sides){
       for(let j=0;j<7;j++){
          const a=(j-3.5)*.93,A=a+.93
          const ledge=z=>[d*(1.036-.067*z*z),.476+.046*z*z,z]
          beam(hull,mat.beam,ledge(a),ledge(A),.115,.098)
          if(j%2===1)box(hull,mat.wood,[0,.372,a],[1.739-.084*a*a,.129,.38])
       }
       rod(hull,mat.wood,[d*.681,.519,-1.368],[d*1.598,-.021,-1.44],.069)
       rod(hull,mat.wood,[d*.681,.519,1.451],[d*1.598,-.021,1.523],.069)
       rod(hull,mat.beam,[d*1.598,-.021,-1.904],[d*1.598,-.021,1.861],.113)
    }
    g.loft(hull,mat.wood,[[-3.47,.063,.21,.711],[-2.563,.61,.434,.289],[0,1.036,.488,-.034],
       [2.44,.621,.437,.306],[3.64,.073,.267,.701]],undefined,undefined,2)
    if(i!==1){
       rod(hull,mat.beam,[0,.13,0],[0,5.87,0],.083,.052)
       for(const d of sides)wire(hull,mat.beam,[[0,5.817,0],[0,3.026,d*1.311],[0,.752,d*2.906]],.019)
       const sail=new g.PlaneGeometry(1,1,18,16),{uv,position:p}=sail.attributes
       for(let j=0;j<p.count;j++){
          const x=uv.getX(j),y=uv.getY(j),z=(x-.49)*(4.01-1.84*y)-.21*y
          p.setXYZ(j,.051+.651*Math.sin(x*Math.PI)*Math.sin(y*Math.PI),1.351+y*4.029+z*.211,z)
       }
       sail.computeVertexNormals()
       mesh(hull,sail,i===2?canvas:linen)
       for(const v of [0,1]){
          const a=(-.49)*(4.01-1.84*v)-.21*v,b=.51*(4.01-1.84*v)-.21*v
          rod(hull,mat.beam,[.051,1.351+v*4.029+a*.211,a],[.051,1.351+v*4.029+b*.211,b],.053)
       }
    }
    boat.scale.setScalar([.876,.63,1.31,.94][i])
    g.pack(hull);boats.push(boat)
 }
 g.pack(settlement)
 const beacon=g.place(parent,new g.PointLight(0xffa751,29,8),[-7.56,3.02,-29.7])
 return (t,homeward=null)=>{
    for(const [j,boat] of boats.entries()){
       const a=t*.046+j*2
       const x=[-.37,3.633,-9.5+24*Math.sin(a),32*Math.sin(a)][j]
       const z=[-35.83,-30.46,-54.77,-65.88][j]
       // In the epilogue, the red sail turns to follow the signal home.
       const answer=j===2&&homeward!=null,q=answer?homeward:0
       boat.position.set(answer?11.6-8.53*q:x,-.217+.093*Math.sin(1.72*t+j),g.lerp(z,-41.25,q))
       const bearing=answer?-.56+.24*q:[1.16,-.58,1.441,1.221][j]
       boat.rotation.set(.029*Math.sin(1.07*t),bearing+.116*Math.sin(a),.052*Math.cos(t*1.76+j),'YXZ')
    }
    beacon.intensity=23+4*Math.sin(t*5.1)
 }
}

// The telescope enlarges the same angular patch of sky as the naked-eye
// view. A separate solar disc is drawn over the daylight dome, behind all
// local silhouettes. The lanes are a magnified, fictional Dyson transit.
function transit(g,parent,land){
 const state={field:{value:g.noise},sunward:{value:land.sunDirection},tm:{value:0}}
 const panel=g.mesh(parent,new g.PlaneGeometry(1,1),new g.ShaderMaterial({
    uniforms:state,transparent:true,depthWrite:false,side:g.DoubleSide,
    vertexShader:`
    varying vec2 q;uniform vec3 sunward;
    void main(){
       q=position.xy*2.;
       vec3 X=normalize(cross(sunward,vec3(0.,1.,0.)));
       vec3 Y=cross(X,sunward);
       vec3 ray=sunward+.294*(q.x*X+q.y*Y);
       gl_Position=projectionMatrix*viewMatrix*vec4(cameraPosition+ray*776.,1.);
    }`,
    fragmentShader:g.field+`
    varying vec2 q;uniform float tm;
    void main(){
       vec2 p=q*2.93;
       float r=length(p),z=sqrt(max(.0,1.-r*r));
       float limb=1.-smoothstep(.994,1.009,r);
       vec3 N=vec3(p,z);
       float flow=noise3(3.79*N+vec3(.0,.0,tm*.046));
       float g1=fbm(N*16.3+flow+.155*tm);
       float g2=fbm(N*68.23+g1*2.84+.282*tm);
       vec3 sky=mix(vec3(2.26,.274,.016),vec3(5.33,2.64,.728),.66*g1+.43*g2);
       sky*=.396+.604*z;
       sky*=.31+.69*smoothstep(.316,.53,g1);
       float h=max(.0,r-1.);
       vec3 col=mix(vec3(1.71,.402,.093)*(.44+.56*g1),sky,limb);
       float alpha=max(limb,.42*exp(-7.71*h)+.31*exp(-43.*h));
       for(int j=0;j<6;j++){
          float a=float(j),tilt=.319+.054*a;
          vec2 b=mat2(cos(tilt),sin(tilt),-sin(tilt),cos(tilt))*p;
          float drift=tm*(.063+.027*mod(a,3.));
          vec2 uv=vec2(b.x+drift+.237*a,b.y+.741-a*.287-.081*b.x*b.x);
          float rate=3.47+mod(a,2.)*1.42;
          float count=floor(uv.x*rate);
          vec2 local=vec2(fract(uv.x*rate)-.5,uv.y*rate);
          float random=noise3(vec3(count,a,8.15));
          vec2 edge=abs(local)-vec2(.297,.144)*(.614+.57*random);
          float w=max(.003,.72*fwidth(uv.x)*rate);
          float unit=1.-smoothstep(-w,w,max(edge.x,edge.y));
          float bridge=1.-smoothstep(.034,.034+w,abs(local.y));
          float cover=max(unit,.657*bridge)*smoothstep(.093,.217,random)*(1.-smoothstep(1.54,2.244,r));
          vec3 tile=mix(vec3(.004,.014,.023),vec3(.037,.067,.13),smoothstep(.87,1.51,r));
          tile+=vec3(.86,.42,.113)*pow(max(.0,1.-abs(edge.y)*46.),3.)*.467;
          col=mix(col,tile,cover);
          alpha=max(alpha,cover);
       }
       gl_FragColor=vec4(col,alpha*(1.-smoothstep(2.15,2.92,r)));
       #include <tonemapping_fragment>
       #include <colorspace_fragment>
    }`
 }))
 panel.frustumCulled=false;panel.renderOrder=-73
 return t=>{state.tm.value=t}
}
function habitats(g,parent){
 const {group,rod,hoop,mesh,mat:m,box}=g
 const base=group(parent),islands=[]
 const glass=m.alloy(0x558398,.67,.188,{map:m.cells,envMapIntensity:1.29})
 const docks=[[-33,-66,7.27],[-47,-89,5.11],[42,-96,8.441],[57,-71,6.63]]
 for(const [x,z,r] of docks){
    const pod=group(base,[x,0,z])
    rod(pod,m.gunmetal,[0,-9.1,0],[0,1.66,0],r*.728,r,20)
    for(const [y,k,material] of [[1.26,1,m.white],[1.69,.97,m.mint],[1.941,.92,m.titanium],[3.36,.81,m.white],[4.94,.664,m.white]]){
       rod(pod,material,[0,y,0],[0,y+(material===m.mint?.13:.28),0],k*r,k*r*.967,40)
    }
    rod(pod,glass,[0,1.977,0],[0,5.12,0],r*.931,r*.594,44)
    const crown=mesh(pod,new g.SphereGeometry(1,32,12,0,tau,0,half),glass,[0,5.1,0])
    crown.scale.set(r*.56,r*.466,r*.56)
    for(let j=0;j<16;j++){
       const a=tau*j/16
       rod(pod,m.steel,[r*.928*Math.cos(a),2.01,r*.928*Math.sin(a)],[r*.068*Math.cos(a),5.22+r*.47,r*.068*Math.sin(a)],.117,.079)
       box(pod,m.warm,[Math.sin(a)*r*.994,1.62,Math.cos(a)*r*.994],[.36,.17,.18],[0,a,0])
    }
    hoop(pod,m.ceramic,[0,2.317,0],r*1.027,.152,[half,0,0],tau,54)
    for(let j=0;j<3;j++)rod(pod,m.armor,[.3*j,5.13,0],[.3*j,r*1.3+1.64+j,0],.124,.061)
    islands.push([x,1.86,z])
 }
 for(const [i,n] of [[0,1],[2,3]]){
    g.beam(base,m.steel,islands[i],islands[n],1.98,.663)
    g.beam(base,m.windows,islands[i].map((q,j)=>j===1?q+.69:q),islands[n].map((q,j)=>j===1?q+.69:q),1.58,.806)
 }
 g.pack(base)
}
function relay(g,parent){
 // The orbital torus is genuinely tilted relative to the horizon. The spokes
 // stop at a separate hub and the traffic flows on two independent routes.
 const {group,mat:m,stamp,rod,hoop,box,beam,loft}=g
 const hub=group(parent,[-63.2,103,-238],[.287,.331,-.596])
 const rim=group(hub),engine=group(hub),template=new g.Group(),spokes=group(rim)
 for(const [r,t,material] of [[109,.71,m.steel],[105,1.42,m.white],[99,.46,m.mint],[91,.51,m.titanium],[27,2.45,m.gunmetal],[24,.72,m.warm]])
    hoop(rim,material,[0,0,0],r,t,null,tau,154)
 for(let i=0;i<14;i++){
    const a=tau*i/14
    const point=(r,b=0,z=0)=>[Math.cos(a+b)*r,Math.sin(a+b)*r,z]
    for(const d of sides){
       beam(spokes,m.steel,point(24,d*.077),point(107,d*.028),1.04,2.63)
       for(let k=0;k<7;k++){
          const r=26+k*10.3
          rod(spokes,m.armor,point(r,d*.049),point(r+10.31,-d*.049),.414)
       }
    }
    beam(spokes,m.gunmetal,point(2),point(26),2.94,3.64)
    beam(spokes,m.mint,point(5,0,1.9),point(25,0,1.9),.61,.43)
 }
 box(template,m.armor,[0,0,0],[8.526,6.94,12.73],null,.621)
 box(template,m.blue,[0,.75,6.43],[7.8,4.26,.42])
 box(template,m.windows,[0,-2.34,6.43],[7.89,1.56,.36])
 box(template,m.steel,[2.59,-3.63,.35],[1.41,2.34,7.56])
 for(const sign of sides)box(template,m.warm,[sign*3.21,1.811,6.85],[.45,1.36,.26])
 const mounts=[]
 for(let j=0;j<68;j++){
    const a=tau*j/68
    mounts.push([104*Math.sin(a),104*Math.cos(a),0,0,0,-a,j%4?.91:1])
 }
 g.pack(rim);stamp(rim,template,mounts)
 rod(engine,m.titanium,[0,0,-34],[0,0,28],16.9,11.36,32)
 for(let j=0;j<9;j++){
    const z=j*7.71-34
    hoop(engine,j===8?m.mint:j%3===0?m.warm:m.dark,[0,0,z],17.444-j*.62,1.12)
 }
 g.pack(engine)
 const vessel=new g.Group()
 loft(vessel,m.white,[[-8,.31,.38],[-4,1.66,1.43],[4,2.58,1.84],[6.91,1.57,1.66]])
 loft(vessel,m.lens,[[-5,.36,.06,1.12],[-2,1.26,.87,1.32],[1,1.4,.5,1.6]])
 for(const sign of sides){
    beam(vessel,m.titanium,[0,-.112,-1.76],[sign*5.33,0,4.48],1.83,.49)
    rod(vessel,m.steel,[sign*2,.04,1.32],[sign*2,.04,7.24],.87,1.04)
    rod(vessel,m.mint,[sign*2,.04,7.24],[sign*2,.04,7.44],.823)
    rod(vessel,m.mint,[sign*2,.04,7.293],[sign*2,.04,25.83],.279,.014,7)
 }
 const fleet=stamp(parent,vessel,Array.from({length:23},()=>[0,0,0]))
 for(const o of fleet.children)o.frustumCulled=false
 const pose=new g.Object3D()
 return t=>{
    rim.rotation.z=t*.039
    engine.rotation.z=-t*.066
    for(let j=0;j<23;j++){
       const side=j%2?1:-1
       const x=((j*92.52+t*(13.46+3.11*(j%6)))%691)-345
       pose.position.set(x*side,49+j%7*10.151+(x*side)*.094+4*Math.sin(.032*x+j),-119-j%5*30)
       pose.rotation.set(.017*Math.cos(x*.07),-half*side,-side*.096,'YXZ')
       pose.scale.setScalar(j===0?1.682:.197+.117*(j%4));pose.updateMatrix()
       for(const o of fleet.children)o.setMatrixAt(j,pose.matrix)
    }
    for(const o of fleet.children)o.instanceMatrix.needsUpdate=true
 }
}

function aftermath(g,parent,land,mat,obstacles){
 const rng=g.seeded(38162),{box,rod,beam,group,hoop}=g
 const skeleton=group(parent)
 const weathered=g.paint(256,512,(c,w,h)=>{
    c.fillStyle='#4c6462';c.fillRect(0,0,w,h)
    for(let j=0;j<620;j++){
       const x=rng()*w,y=rng()*h
       const rust=c.createLinearGradient(x,y,x,y+76)
       rust.addColorStop(0,j%3?'#a9582bbe':'#4b2014d9');rust.addColorStop(1,'#c4773100')
       c.fillStyle=rust;c.fillRect(x,y,1+rng()*12,53+rng()*47)
    }
    for(let i=0;i<18;i++){
       c.fillStyle='#292c28ca';c.fillRect(0,i*29,256,2)
       for(let k=0;k<9;k++)c.fillRect(4+k*29,i*29+5,3,3)
    }
 })
 const rust=g.mat.alloy(0xdfaf90,.561,.761,{map:weathered,bumpMap:weathered,bumpScale:.042})
 function tower(at,tilt,length,broken){
    const frame=group(skeleton,at,tilt)
    for(const d of sides)for(const sign of sides){
       const p=(y,c=1)=>[d*c*(4.08-y*.026),y,sign*(3.66-y*.023)]
       const cap=length+(broken?rng()*6.08:0)
       beam(frame,rust,p(-1),p(cap),.81,.911)
       for(let j=0;j<length-4;j+=5){
          beam(frame,j%2?mat.iron:rust,p(j),p(j+5,-1),.358,.37)
          beam(frame,mat.iron,p(j),p(j,-1),.387,.441)
          if(j%15===0&&d===1&&sign===1)box(frame,mat.moss,[0,j,0],[9.863,.399,9.203])
       }
       if(broken){
          const start=p(cap)
          g.wire(frame,mat.iron,[start,[start[0]+d*2.06,cap-.85,start[2]],[start[0]+d*3.33,cap-12.39,start[2]+sign*3.4]],.117)
       }
    }
    for(let i=0;i<length-6;i+=9)hoop(frame,mat.iron,[0,i,0],5.8-.036*i,.452,[half,0,0])
 }
 tower([17,-2.47,-81],[0,.011,-.126],51,true)
 tower([12.7,.723,-78],[1.1,-.49,.26],48,false)
 tower([-26,1.33,-48],[1.526,-.92,.61],28,true)
 // The left-hand residential blocks show collapsed slabs, exposed stairs
 // and vines running down the abandoned lift machinery to the water.
 const growth=[]
 for(let i=0;i<19;i++){
    const x=(i<10?-1:1)*(7.46+rng()*57),z=-38-rng()*58
    const high=2+Math.floor(rng()*6)
    const home=group(skeleton,[x,0,z],[(rng()-.5)*.22,.223*i,(rng()-.5)*.41])
    for(let j=0;j<high;j++){
       const y=j*3.971
       box(home,mat.moss,[0,y-.04,0],[8.344,.534,6.779])
       for(const a of sides)for(const b of sides){
          box(home,rng()>.58?mat.stone:mat.moss,[a*3.174,y+1.763,b*2.527],[.628,4.212,.687])
          if(j===0)box(home,mat.moss,[a*3.17,-4.69,b*2.54],[.94,9.71,.96])
          if(rng()<.42)box(home,rust,[a*1.642,y+1.817,b*2.556],[2.69,3.322,.16])
       }
       if(j!==high-1)beam(home,mat.stone,[-3,y,0],[3,y+3.971,0],1.184,.628)
       if(rng()<.81){
          const x=rng()*5-2.5
          for(let n=0;n<5;n++){
             const dx=x+(rng()-.5)*2
             g.wire(home,mat.green,[[dx,y+.26,1.23],[dx,y+.42,3.493],[dx+.19,y-2.11,3.693],[dx+.36,y-3.09*rng()-2.16,3.666]],.061)
             g.mesh(home,new g.PlaneGeometry(2.44,3.073),mat.leaf,[dx,y-1.14,3.673],[0,0,.39*(rng()-.5)])
          }
       }
    }
    home.updateMatrixWorld(true)
    const p=home.localToWorld(new g.V(0,(high-1)*3.971+.16,0))
    growth.push([p.x,p.z,1.19+.627*rng(),true,p.y])
 }
 const flotsam=[]
 for(let i=0;i<36;i++){
    const x=(i%2?1:-1)*(5.37+rng()*15.46),z=-14-rng()*14.62
    box(skeleton,i%3?mat.moss:mat.iron,[x,land.ground(x,z)+.165,z],[.546+rng(),.42+.81*rng(),.54+1.53*rng()],[.28*rng(),tau*rng(),.81*rng()])
    obstacles.push([x,z,1.05])
    flotsam.push([x,z,.52+.768*rng(),i%5===1])
 }
 g.pack(skeleton)
 forest(g,parent,(x,z)=>growth.find(p=>p[0]===x&&p[1]===z)?.[4]??land.ground(x,z),mat,growth.concat(flotsam),76168)
}

// The last scene of the finale looks back at this very same harbour.
export function firstSettlement(g,land){
 return archipelago(g,g.group(land.layer),materials(g))
}
const periods=['cvPrimeval','cvWoodSail','cvCoastNow','cvOceanI','cvTransitII','cvOrbitIII','cvRewild']
export function build(g){
 const {camera,look,group}=g,land=g.terrain(),mat=materials(g)
 const future=g.library.earthfuture.coastFuture(g,land)
 const logger=land.scene.getObjectByName('Jiajing / tide logger')
 const stops=periods.map(name=>[name,-.42,-19.74,-.028,.115])
 const overlays=[],obstacles=periods.map(()=>[])
 obstacles[1].push([-6.83,-26.2,1.29],[5.92,-26.2,1.29],[3.64,-30.46,2.91])
 let city,index=0,cinema=false,cycling=false,automatic=false,elapsed=0,age=0,remaining=0
 const layers=[
    root=>primeval(g,root,land,mat,obstacles[0]),
    root=>archipelago(g,root,mat),
    null,null,
    root=>transit(g,root,land),
    root=>relay(g,root),
    root=>aftermath(g,root,land,mat,obstacles[6])
 ]
 camera.near=.082
 function prepare(i){
    if(!overlays[i]&&layers[i]){
       const root=group(land.layer)
       overlays[i]={root,animate:layers[i](root)}
       root.visible=false
    }
 }
 function inside(x,z,i=index){
    if(Math.hypot(x,z)>37||z< -27.62||land.ground(x,z)<-.82)return false
    prepare(i)
    for(const [a,b,r] of land.solids)if(Math.hypot(x-a,z-b)<r+.24)return false
    for(const [a,b,r] of obstacles[i])if(Math.hypot(x-a,z-b)<r)return false
    return true
 }
 const saved={}
 function lens(enable){
    if(cinema===enable)return
    if(enable){
       Object.assign(saved,{yaw:look.yaw,pitch:look.pitch,zoom:look.zoom})
       look.home()
    }else Object.assign(look,saved)
    cinema=enable
 }
 function arrive(i){
    index=i;age=0;remaining=12
    if(!automatic)cycling=false
    prepare(i)
    for(const [j,layer] of overlays.entries())if(layer)layer.root.visible=i===j
    const inhabited=i>=3&&i<=5
    if(!city&&inhabited){city=group(land.layer);habitats(g,city)}
    if(city)city.visible=inhabited
    if(logger)logger.visible=i>=2&&i!==6
    if(land.scene.fog)land.scene.fog.density=i===5?.00143:.0032
    land.celestial.value.x=[.168,.44,0,.396,.793,.869,.532][i]
    g.ambience(.48,1,i===5?.47:inhabited?.156:0)
 }
 function reset(){
    lens(false);walker.visit(index,false,true)
 }
 function toggle(){
    cycling=!cycling;remaining=12
    if(cycling)lens(true)
    walker.labels(false)
 }
 function feature(){
    cycling=false;lens(!cinema);walker.labels(false)
 }
 const walker=g.roam(g,{stops,eras:true,inside,floor:land.ground,zone:(x,z,i)=>i,arrive,
    hint:i=>g.tr(periods[i]+'Note'),
    actions:i=>[[cinema?'cvBack':'cvFocusEra',feature,'KeyE'],
       [cycling?'cvStopTour':'cvAutoEra',toggle,'KeyT'],['cvFrame',reset,'KeyR'],i===6&&g.next]
 })
 // Store the walking camera independently of the panoramic insert so that
 // a player can compare two eras, inspect the sky and return to the same spot.
 const eye=new g.V(),aim=new g.V()
 function observe(i,t){
    const yaw=-look.yaw,tilt=-look.pitch
    const fov=v=>g.clamp((v+g.clamp(1-camera.aspect,0,1)*33)/look.zoom,5,97)
    function track(target,a,p,d,f){
       g.orbit(target,a+yaw,g.clamp(p+tilt,-Math.asin(Math.min(.99,(target[1]-.72)/d)),1.36),d,fov(f))
    }
    if(i===0){
       const a=.055*t+.118
       track([-3.1+13.2*Math.sin(a),3.36,-35.22+3.17*Math.cos(a)],.31*Math.cos(.119*t),.068,16.8,42)
    }else if(i===1)track([-.53,1.97,-37.77],-.48+.54*Math.sin(.087*t),.238,15.81,56)
    else if(i===2)track([-.36,1.74,-7.18],2.62+.59*Math.sin(.067*t),.245,44.43,52)
    else if(i===3)track([15,22.2,-81],.553+.466*Math.sin(t*.073),.099,72.2,56)
    else if(i===4){
       eye.set(-.4,2.63,-20.1)
       aim.copy(land.sunDirection).applyAxisAngle(g.up,yaw)
       aim.y+=look.pitch*.41;aim.add(eye)
       g.view(eye,aim,fov(19))
    }else if(i===5)track([-63.2,103,-238],.329+.261*Math.sin(t*.07),-.391,222,66)
    else track([5,11.64,-65.1],.099+.5*Math.sin(t*.083),.141,54,53)
 }
 walker.visit(g.entry==='present'?2:g.entry==='harbor'?3:0,true)
 return {tick(dt,clock,wall=dt){
    if(!walker.reviewing){
       elapsed+=wall;age+=wall
       if(cinema&&(look.x||look.y)){cycling=false;lens(false);walker.labels()}
       if(cycling&&(remaining-=wall)<=0){
          automatic=true;walker.visit((index+1)%stops.length);automatic=false
          look.home()
       }
       walker.tick(dt)
       overlays[index]?.animate?.(age)
       future.show(index>=3&&index<=5?2:0,elapsed,1,17.6+46.7*(1-Math.cos(age*.266)))
       if(cinema)observe(index,age)
       g.meter('0'+(index+1)+' / 07'+(cycling?'    ·    '+Math.ceil(remaining)+' s':''))
    }
    return land.draw(elapsed,walker.reviewing?0:dt,camera.position,0)
 }}
}
