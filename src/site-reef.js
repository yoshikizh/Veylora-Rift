// https://australian.museum/get-involved/amri/lirs/great-barrier-reef/
export const config={
 sky:0x1683a8,haze:0x086883,clouds:.38,soil:0x245e5e,fog:.031,sea:true,radius:38,focus:[0,0,0],sun:[-.46,.9,-.2],
 views:[[-3,4.76,15,1,1.86,-3,56],[8,2.36,3,1,1.27,-6,59],[-8,8,-7,0,.4,1,61]],
 walk:[0,11,0,2.21,-12,-1.67,1.67,-18,14]
}
export function build(g){
 const {T,PI,TAU,sin,cos,abs,s,fractal,noise,each,blend,tint,rnd,rock,line,ball,water,animate}=g
 const ground=(x,z)=>-.61+fractal(x*.157,z*.168)+s(abs(x),1.91,8.8)*(2.19*fractal(x*.117,z*.33)+1.21*sin(z*.48+x*.37))
 g.ground=ground
 g.surface(167,105,(x,z)=>[ground(x,z),blend(0x67866c,0xddd3a2,1.23*noise(.4*x,.4*z))],'bedrock')
 g.rubble(0,0,15,32,ground,717,[0xc6b594,0x7e764e],'bedrock',.21)
 water(0,13,0,182,182,0x2896ac)
 const fruit=[0xed703b,0xd9a05d,0xf3b189,0xc6538a,0x9773bb,0x4da9a6]
 // Fluted vase sponges and layered plates are shared by all colonies.
 const vase=g.shape('fluted sponge',()=>g.grid(19,11,(u,v)=>{
    const a=TAU*u,mouth=.74,t=Math.min(v/mouth,1-(v-mouth)*2.54)
    const lip=Math.min(1,.068+v*3),w=(.106+.082*t*t+.009*cos(7*a))*(v<=mouth?1:.79)
    return [w*sin(a)+.11*t*t,t*(.74+.04*sin(a*4)),w*cos(a),tint(v<mouth?0xffe4cd:0x9d5c4e,lip)]
 },true,true))
 const shelf=g.shape('scroll coral',()=>g.grid(39,10,(u,v)=>{
    const a=u*TAU,b=sin(6*a+v)+.51*cos(14*a+v*.53)
    const r=(.002+v)*(.92+.084*b+.108*cos(3*a))
    return [r*sin(a),.046*b*v+.25*v*v+.014*sin(a*18)*v,r*cos(a),blend(0x937672,0xffedc8,s(v,.42,1))]
 },false,true))
 const fold=g.shape('brain coral',()=>g.grid(g.mobile?24:46,g.mobile?14:32,(u,v)=>{
    const a=u*TAU,t=(v-.5)*PI,X=cos(t)*sin(a),Z=cos(t)*cos(a),Y=sin(t)
    const maze=.5+.5*sin(18*Y+8*X+3.81*sin(6*Z+2.41*cos(4*X+3*Y)))
    const r=.94+.092*maze+.061*cos(5*X+6*Z)
    return [r*X,r*Y*.82,r*Z,tint(0xffeadc,.48+.57*maze)]
 },true,true))
 function staghorn(x,y,z,a,c){
    const count=g.mobile?6:9
    each(count,(u,i)=>{
       const b=a*(.33+.32*rnd()),q=[x+b*sin(u),y+a*(.52+.26*rnd()),z+b*cos(u)]
       line([x,y,z],q,.103*a,c,'coral',7,.057*a)
       for(let j=0;j<3;j++){
          const v=u+TAU*j/3,m=a*(.22+.27*rnd())
          const tip=[q[0]+m*sin(v)*.59,q[1]+m,q[2]+m*cos(v)*.59]
          line(q,tip,.061*a,tint(c,1.14),'coral',7,.034*a)
          ball(...tip,.041*a,.052*a,.04*a,0xf9d4b4,'coral')
       }
    })
 }
 for(let i=0;i<(g.mobile?157:296);i++){
    const x=(i%2?1:-1)*(2.95+rnd()**1.39*19),z=31*rnd()-17
    const a=.244+1.063*rnd(),y=ground(x,z),c=fruit[Math.floor(rnd()*fruit.length)]
    rock(x,y,z,a*1.31,.49*a,a*.99,tint(0x736c43,.77+.35*rnd()),'coral',TAU*rnd(),2)
    const h=y+.37*a
    if(i%6===0)staghorn(x,h,z,a,c)
    else if(i%3===1){
       for(let j=0;j<6;j++){
          const q=TAU*j/6
          g.stamp(shelf,x+.35*a*sin(q),h+.138*j*a,z+.44*a*cos(q),.74*a,.69*a,.67*a,tint(c,.68+.112*j),'coral',q,.17)
       }
    }else if(i%7===0){
       each(7,u=>g.stamp(vase,x+.447*a*sin(u),h,z+.434*a*cos(u),a,a*(.67+.64*rnd()),a,c,'coral',u,.26))
    }else if(i%4===0){
       g.stamp(fold,x,h+.28*a,z,.76*a,.81*a,.78*a,tint(c,1.14),'coral',rnd()*TAU)
    }else{
       for(let j=0;j<(g.mobile?3:5);j++)rock(x+(rnd()-.5)*a,h+.46*a*rnd(),z+(rnd()-.5)*a,.43*a,.43*a,.46*a,tint(c,.71+.22*rnd()),'coral',j,1)
    }
    if(i%2===1)g.blades(x,y,z+1,1.04*a,0x377641)
 }
 for(const sign of [-1,1])for(let j=0;j<9;j++){
    const x=sign*(2.23+1.07*rnd()),z=11-3.45*j,y=ground(x,z),r=.41+rnd()*.37
    const c=fruit[(j+2)%fruit.length]
    if(j%2)g.stamp(fold,x,y+.14,z,r,r,r,c,'coral',j*.78)
    else{
       // Fans, with a common foot and a forked network of thin rays.
       g.loc(x,y,z,sign*.51,()=>{
          const branch=(x,y,b,len,w,d)=>{
             const tip=[x+len*sin(b),y+len*cos(b),.06*sin(5*b+y)]
             line([x,y,.03*sin(x)],tip,w,c,'coral',6,w*.71)
             if(d>0)for(const a of [-1,1])branch(tip[0],tip[1],.78*b+a*(.27+.34*rnd()),len*(.71+.22*rnd()),w*.71,d-1)
             else ball(...tip,w*1.28,w*1.51,w*1.31,0xffd69d,'coral')
          }
          branch(0,0,0,r*.53,.071*r,g.mobile?3:5)
       })
    }
 }
 // Folds in both valves continue into the reef clam's exposed mantle.
 // Iridescent flecks concentrate on its margin. No flat cards under water.
 for(const [x,z,scale,yaw] of [[1.47,5.83,1.12,.47],[-1.6,2.37,1.34,-.76],[1.15,-2.134,.71,1.77],[-1.58,-6.07,.831,-1.1]]){
    g.loc(x,ground(x,z)-.043,z,yaw,()=>{
       for(const sign of [-1,1]){
          const lip=u=>.5+.5*cos(11*PI*u+sign*.43)
          g.patch(56,14,(u,v)=>{
             const r=.06+.94*sin(PI*u)**.56,q=lip(u)
             const y=.49*r*v+.138*q*v*v,d=r*(.11+.25*sin(v*PI*.88)+q*.123*v)
             return [u*1.36-.68,y,sign*d,blend(0x82735f,0xe8dfc8,q*.54+.417*v)]
          },'coral',sign<0)
          g.patch(96,18,(u,v)=>{
             const q=lip(u),r=.06+.94*sin(PI*u)**.56
             const y=r*(.42+.146*sin(.74*PI*v))+.152*q+.041*cos(11*PI*u+v)
             const spot=noise(76*u,24*v)
             const pigment=blend(0x172141,0x12a9ad,s(spot+.26*sin(6*v),.23,.894))
             return [u*1.36-.68,y,sign*r*(.012+v*(.265+q*.135)),blend(pigment,0x8fffb9,s(spot,.68,.92)*v)]
          },'ice',sign<0)
       }
    },scale)
 }
 // The school shares scales, a forked tail, dorsal and paired rowing fins.
 const n=g.mobile?71:153,ob=new T.Object3D()
 const mat=g.animalMaterial('scales'),fin=g.animalMaterial('fin')
 const skin=g.grid(g.mobile?12:18,g.mobile?22:34,(u,v)=>{
    const a=u*TAU,z=v*1.92-1,r=Math.sin(v*PI)**.63*(1.23-.54*v)+.145*s(v,.78,1)
    const y=cos(a)*r+(v-.55)*.17,band=.5+.5*cos(5.5*PI*v+.62*cos(a))
    const pigment=blend(0x181826,0xfff5db,s(band,.09,.239))
    const eye=Math.hypot((v-.181)*3.92,y-.14)
    const c=eye<.139?0x060d17:eye<.203?0xffedd4:tint(pigment,1.14-.34*y)
    return [sin(a)*r,y,z,c,v*1.63,.49+.464*cos(a)]
 },false,true)
 const body=new T.InstancedMesh(skin,mat,n)
 function fins(label,w,h,shape){
    const mesh=new T.InstancedMesh(g.grid(w,h,shape),fin,n)
    mesh.name='Reef / '+label;mesh.frustumCulled=false;g.scene.add(mesh)
    return mesh
 }
 const tail=fins('caudal fin',5,12,(u,v)=>{
    const k=2*v-1
    const z=.767+u*(.459+.382*k*k)
    const edge=1-.64*s(u,.79,1)
    return [.048*sin(u*PI)*k,k*(.14+.676*u),z,tint(0xffeccb,edge),u,.76*v]
 })
 const finsMesh=fins('dorsal and anal fins',5,10,(u,v)=>{
    const k=2*v-1,t=Math.abs(k),tip=t**1.44
    const y=k*((.81+.58*sin(PI*(u**.62)))*(k>0?1:.862))
    const z=-.57+1.26*u+.293*tip+(k>0?0:.13)
    return [0,y,z,tint(0xfff6dd,1-.65*s(t,.87,1)),t,u]
 })
 const pectorals=fins('pectoral fins',14,6,(u,v)=>{
    const k=2*u-1,a=Math.abs(k),w=.062+.34*sin(PI*a)**.61
    return [1.843*k,-.32*a+w*(v-.5),.91*a+.73*w*(v-.5),tint(0xffe5bd,1-.48*a),a,v*.34]
 })
 body.name='Reef / shoal'
 body.frustumCulled=false;g.scene.add(body)
 const school=Array.from({length:n},(_,i)=>{
    const c=new T.Color([0xf3c340,0x36bbdc,0xe17c28][i%3])
    body.setColorAt(i,c);tail.setColorAt(i,c.clone().multiplyScalar(.92));finsMesh.setColorAt(i,c)
    pectorals.setColorAt(i,c)
    return [rnd()*TAU,1.51+6.12*rnd(),1+14*rnd(),.13+rnd()*.218]
 })
 animate(t=>{
    for(let i=0;i<n;i++){
       const [a,y,z,r]=school[i],u=a+t*.086,i3=i%3
       const x=(4+z*.44)*cos(u)+.61*i3,Z=z*sin(u)*.54-5.7+3.16*i3
       const height=Math.max(ground(x,Z)+.37+.95*r,y+.46*sin(2*u+t))
       ob.position.set(x,height,Z)
       const yaw=Math.atan2((4+z*.44)*sin(u),-z*.54*cos(u))+.079*sin(7.31*t+i)
       const pitch=.12*cos(2*u+t),roll=.091*sin(7*t+i)
       ob.rotation.set(pitch,yaw,roll,'YXZ')
       ob.scale.set(.264*r,.494*r,r);ob.updateMatrix();body.setMatrixAt(i,ob.matrix);finsMesh.setMatrixAt(i,ob.matrix)
       ob.translateZ(.77*r);ob.rotation.y+=.437*sin(9.1*t+i);ob.translateZ(-.77*r)
       ob.updateMatrix();tail.setMatrixAt(i,ob.matrix)
       const stroke=sin(5.6*t+i)
       ob.rotation.set(pitch,yaw,roll,'YXZ')
       ob.position.set(x,height,Z);ob.translateZ(-.462*r)
       ob.scale.set((.246+.044*stroke)*r,.62*r,(.641-.173*stroke)*r)
       ob.rotateX(.283*cos(5.6*t+i))
       ob.updateMatrix();pectorals.setMatrixAt(i,ob.matrix)
    }
    pectorals.instanceMatrix.needsUpdate=true
    body.instanceMatrix.needsUpdate=finsMesh.instanceMatrix.needsUpdate=tail.instanceMatrix.needsUpdate=true
 })
 g.plume(()=>[rnd()*46-23,.45,21-rnd()*48],{count:1627,size:.035,flow:[.21,.89,-.06],alpha:.61,span:16,spread:.39,soft:false,color:0xbeffee})
 // A tapered shaft with a soft view-dependent edge, lit by moving wavelets.
 const light=new T.ShaderMaterial({
    uniforms:g.u,transparent:true,depthWrite:false,blending:T.AdditiveBlending,
    vertexShader:`varying vec3 p,n;void main(){
       p=(modelMatrix*vec4(position,1.)).xyz;n=mat3(modelMatrix)*normal;
       gl_Position=projectionMatrix*modelViewMatrix*vec4(position,1.);
    }`,
    fragmentShader:`varying vec3 p,n;uniform vec3 dayDir;uniform sampler2D detailMap;uniform float earthTime;
       void main(){
          vec3 view=cameraPosition-p;
          float edge=abs(dot(normalize(n),normalize(view)));
          float glint=texture2D(detailMap,(p.xz-dayDir.xz*p.y)*.064+.019*earthTime).r;
          float beam=edge*edge*smoothstep(-.12,.72,dayDir.y)*smoothstep(-.13,12.5,p.y);
          gl_FragColor=vec4(.34,.84,.89,beam*(.029+.32*glint*glint)*exp(-.051*length(view)));
          #include <tonemapping_fragment>
          #include <colorspace_fragment>
       }`
 })
 const shaft=new T.CylinderGeometry(.32,2.17,24,19,1,true),axis=new T.Vector3(0,1,0),sun=new T.Vector3()
 for(let j=0;j<(g.mobile?12:26);j++){
    const r=.32+1.61*rnd(),mesh=new T.Mesh(shaft,light)
    mesh.scale.set(r,1,r);mesh.renderOrder=3
    mesh.position.set(rnd()*38-21,6,-24+32*rnd());g.scene.add(mesh)
    animate(()=>{sun.copy(g.u.dayDir.value);sun.y=Math.max(.62,sun.y);mesh.quaternion.setFromUnitVectors(axis,sun.normalize())})
 }
}
