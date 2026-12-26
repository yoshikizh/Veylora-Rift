export const config={
 sky:0x1683a8,haze:0x086883,clouds:.38,soil:0x245e5e,fog:.031,sea:true,radius:38,focus:[0,0,0],sun:[-.46,.9,-.2],
 views:[[-3,4.76,15,1,1.86,-3,56],[8,2.36,3,1,1.27,-6,59],[-8,8,-7,0,.4,1,61]],
 walk:[0,11,0,2.21,-12,-1.67,1.67,-18,14]
}
export function build(g){
 const {T,PI,TAU,sin,cos,abs,s,fractal,noise,each,blend,tint,rnd,rock,line,ball,water,animate}=g
 const ground=(x,z)=>-.61+fractal(x*.157,z*.168)+s(abs(x),1.91,8.8)*(2.19*fractal(x*.117,z*.33)+1.21*sin(z*.48+x*.37))
 g.ground=ground
 g.surface(167,105,(x,z)=>[ground(x,z),blend(0x67866c,0xddd3a2,1.23*noise(.4*x,.4*z))],'sand')
 water(0,13,0,182,182,0x2896ac)
 const fruit=[0xed703b,0xd9a05d,0xf3b189,0xc6538a,0x9773bb,0x4da9a6]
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
          ball(x+.35*a*sin(q),h+.138*j*a,z+.44*a*cos(q),.69*a,.088*a,.669*a,tint(c,.58+.112*j),'coral',q,.17)
       }
    }else if(i%7===0){
       each(7,u=>g.lathe(x+.447*a*sin(u),h,z+.434*a*cos(u),[[.07*a,0],[.108*a,.541*a],[.169*a,.63*a],[.13*a,.63*a],[.042*a,.13*a]],c,'coral',10))
    }else{
       for(let j=0;j<(g.mobile?3:5);j++)rock(x+(rnd()-.5)*a,h+.46*a*rnd(),z+(rnd()-.5)*a,.43*a,.43*a,.46*a,tint(c,.71+.22*rnd()),'coral',j,1)
    }
    if(i%2===1)g.blades(x,y,z+1,1.04*a,0x377641)
 }
 // Body and forked tail are separate instanced meshes sharing the same swim phase.
 const n=g.mobile?80:177,ob=new T.Object3D(),mat=new T.MeshStandardMaterial({roughness:.34,metalness:.24,side:T.DoubleSide})
 const body=new T.InstancedMesh(new T.SphereGeometry(1,10,6),mat,n)
 const fin=new T.BufferGeometry()
 fin.setAttribute('position',new T.Float32BufferAttribute([0,0,.67,0,.77,1.79,0,0,1.44,0,0,.67,0,-.77,1.79,0,0,1.44],3));fin.computeVertexNormals()
 const tail=new T.InstancedMesh(fin,mat,n)
 body.frustumCulled=tail.frustumCulled=false;g.scene.add(body,tail)
 const school=Array.from({length:n},(_,i)=>{
    const c=new T.Color([0xf3c340,0x36bbdc,0xe17c28][i%3])
    body.setColorAt(i,c);tail.setColorAt(i,c.clone().multiplyScalar(.92))
    return [rnd()*TAU,1.51+6.12*rnd(),1+14*rnd(),.13+rnd()*.218]
 })
 animate(t=>{
    for(let i=0;i<n;i++){
       const [a,y,z,r]=school[i],u=a+t*.086,i3=i%3
       ob.position.set((4+z*.44)*cos(u)+.61*i3,y+.46*sin(2*u+t),z*sin(u)*.54-5.7+3.16*i3)
       ob.rotation.set(0,-u+.38*sin(t*.91+i),.116*sin(7*t+i))
       ob.scale.set(.264*r,.494*r,r);ob.updateMatrix();body.setMatrixAt(i,ob.matrix)
       ob.rotation.y+=.431*sin(9.1*t+i);ob.updateMatrix();tail.setMatrixAt(i,ob.matrix)
    }
    body.instanceMatrix.needsUpdate=tail.instanceMatrix.needsUpdate=true
 })
 g.plume(()=>[rnd()*46-23,.45,21-rnd()*48],{count:1627,size:.035,flow:[.21,.89,-.06],alpha:.61,span:16,spread:.39,soft:false,color:0xbeffee})
 // Diffuse shafts of light are strongest near the surface.
 for(let j=0;j<18;j++){
    const r=.32+1.61*rnd()
    const geo=new T.CylinderGeometry(.3*r,2.1*r,20,13,1,true)
    const mesh=new T.Mesh(geo,new T.MeshBasicMaterial({color:0x6fcdda,transparent:true,opacity:.025,depthWrite:false,blending:T.AdditiveBlending}))
    mesh.position.set(rnd()*38-21,6,-24+32*rnd());mesh.rotation.z=.47;mesh.renderOrder=3
    g.scene.add(mesh)
 }
}
