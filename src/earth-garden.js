// Wood and layered, photo-cut foliage. The same few meshes dress the whole grove.
export function wildlife(g){
 const {T,C,PI,TAU,noise,rnd,sin,cos,blend,tint,each,stamp,shape,grid,low,mobile,scene,u,animate,line,cyl,ball}=g

 // Stagger and cant the sprays so an overhead observer can still see
 // foliage. Shared round normals keep illumination continuous across folds.
 function canopy(tree,full){
    const key=tree?'forest':full?'bough':'twig'
    return shape(key,()=>{
       const xyz=[],rgb=[],normals=[],uv=[],ix=[]
       const n=tree?(mobile?2:3):(full?4:2)
       const overhead=full||!mobile
       for(let j=0;j<n+Number(overhead);j++){
          const top=j===n,a=PI*j/n+.07*sin(j*37)
          const dx=cos(a),dz=sin(a),r=top?(tree?.34:.15):0
          const start=xyz.length/3
          for(let row=0;row<3;row++)for(let col=0;col<3;col++){
             const t=col-1,f=row-1
             const w=t*(top?.91:1.09+.108*cos(j*53))
             const b=top?f*(tree?.89:1.04):(.17*f+.14*(1-t*t))*(j%2?1:-1)
             const x=w*dx-b*dz,z=w*dz+b*dx
             const y=top?r+.27*(.71-w*w-b*b):f*(1-.036*j)
             const normal=new g.V(x,.56+.79*y,z).normalize()
             xyz.push(x,y,z);normals.push(normal.x,normal.y,normal.z)
             uv.push(j%2?1-col*.5:col*.5,row*.5)
             const gain=(.92+.38*y)*(.93+.13*noise(j+col,row*1.71))
             rgb.push(gain,gain,gain*.96)
             if(row&&col){
                const l=start+3*row+col
                ix.push(l-4,l-3,l,l,l-1,l-4)
             }
          }
       }
       const geo=new T.BufferGeometry()
       for(const [id,data,k] of [['position',xyz,3],['normal',normals,3],['color',rgb,3],['uv',uv,2]]){
          geo.setAttribute(id,new T.Float32BufferAttribute(data,k))
       }
       geo.setIndex(ix)
       return geo
    })
 }
 function crown(x,y,z,w,h,d,c,az=rnd()*TAU,rough=true){
    stamp(canopy(false,rough&&!low),x,y,z,w*1.16,h*1.22,d*1.16,c,'bough',az)
 }
 function palm(x,y,z,h,c=0x4a781e){
   const a=TAU*rnd(),r=.152*h
   const p=v=>[x+cos(a)*r*v*v,y+v*h,z+sin(a)*r*v*v]
   for(let i=0;i<7;i++)line(p(i/7),p((i+1)/7),h*(.029-.0016*i),0x765235,'timber',9,h*(.024-.0014*i))
   const [px,py,pz]=p(1)
   const leaf=shape('frond',()=>grid(4,17,(u,v,i,j)=>{
      const rip=(u-.5)*2,span=sin(PI*v)**.65
      const green=.44+.54*v+.24*noise(i,j)
      return [.233*rip*span*(j%2?.76:1),v*.61-v*v*.97-.117*Math.abs(rip)*span,v,new C().setScalar(green)]
   }))
   each(mobile?10:16,(a,i)=>{
      const q=(.32+.296*rnd())*h
      stamp(leaf,px,py,pz,q,q,q,tint(c,.67+.75*rnd()),'leaf',a,i%3===0?-.96:rnd()*.45-.31)
      if(i<4)ball(px+.045*h*cos(a),py-.04*h,pz+.045*h*sin(a),.028*h,.034*h,.027*h,0x6f6a2d,'timber')
   })
 }
 function tree(x,y,z,h,kind='oak',leaf){
   if(kind==='palm'){palm(x,y,z,h,leaf);return}
   const bark=kind==='birch'?0xa79679:0x5c4030
   const pine=kind==='pine'||kind==='cedar',pink=kind==='sakura',cypress=kind==='cypress'
   const c=leaf??(pine?blend(0x1a3c2e,0x4f6735,rnd()):pink?blend(0xdb7186,0xffdbdc,rnd()):cypress?0x26492b:blend(0x254425,0x76953e,rnd()))
   const w=(cypress?.104:pine?.214:kind==='jungle'?.386:.32)*h
   if(kind==='forest'){
      stamp(canopy(true,false),x,y+h*.47,z,.542*h,.577*h,.5*h,c,'forest',rnd()*TAU);return
   }
   cyl(x,y+.34*h,z,.017*h,.047*h,.712*h,bark,'timber',9)
   if(pine||cypress){
      for(let i=0;i<(cypress?4:6);i++){
         const q=1-i*(cypress?.137:.144),a=cypress?.321+i*.158:.28+i*.115
         if(cypress)crown(x,y+h*a,z,w*q,.245*h,w*q,tint(c,.72+.094*i))
         else{
            // Successively narrower, drooping whorls around a solid trunk.
            const b=i*2.39996+1.3*rnd()
            const cloud=canopy(false,!low)
            stamp(cloud,x,y+h*a,z,w*q*1.13,.124*h,w*q*1.12,tint(c,.78+.091*i),'bough',b)
            if(!low)for(let j=0;j<4;j++){
               const t=b+j*PI*.5,reach=w*q*.65
               stamp(canopy(false,false),x+reach*sin(t),y+h*(a-.038),z+reach*cos(t),
                  w*q*.41,.061*h,w*q*.64,tint(c,.83+.075*i),'bough',t,.48)
            }
         }
      }
      return
   }
   if(kind==='jungle')each(5,a=>line([x+sin(a)*h*.116,y-.26,z+cos(a)*h*.116],[x,y+h*.31,z],h*.043,bark,'timber',6,h*.011))
   const n=mobile?5:pink?10:7
   each(n,(a,i)=>{
      const b=a+rnd()*.71
      const q=w*(.36+.62*rnd()),mx=x+q*cos(b)*.53,mz=z+q*sin(b)*.53
      const dx=x+q*cos(b),dz=z+q*sin(b),v=.58+.25*rnd()
      const base=[x,y+.341*h,z],elbow=[mx,y+h*(v-.21),mz],tip=[dx,y+h*v,dz]
      line(base,elbow,.026*h,bark,'timber',7,.017*h)
      line(elbow,tip,.017*h,bark,'timber',6,.006*h)
      crown(dx,y+h*v,dz,.62*w,h*.166,w*.55,tint(c,.75+.43*rnd()))
      if((pink||kind==='jungle')&&!low){
         for(let j=0;j<(mobile?2:3);j++){
            const X=dx+(rnd()-.5)*w,Z=dz+(rnd()-.5)*w
            crown(X,y+h*(v+.071+rnd()*.098),Z,w*.28,h*.087,w*.29,tint(c,.92+.5*rnd()),b+j,false)
         }
      }
   })
   crown(x,y+h*.824,z,.78*w,.219*h,.81*w,c)
 }
 function grove(count,rx,rz,base,options={}){
   const {kind='oak',min=3,max=11,x=0,z=0,keep=()=>true,color}=options
   for(let i=0;i<count*(low?.38:mobile?.64:1);i++){
      const a=x+(rnd()-.5)*2*rx,b=z+(rnd()-.5)*2*rz
      if(!keep(a,b))continue
      tree(a,base(a,b),b,min+(max-min)*rnd(),kind,color)
   }
 }
 function blades(x,y,z,h,c,count=9){
    const leaf=shape('blade',()=>grid(2,5,(a,b)=>[(a-.5)*.34*sin(PI*b),b-.46*b*b,.64*b*b-.056*Math.abs(a-.5),new C().setScalar(.42+.84*b)]))
    each(count,a=>stamp(leaf,x,y,z,h,h*(.61+.71*rnd()),h,tint(c,.58+.82*rnd()),'leaf',a,rnd()*.97-.55))
 }

 // Particle origins follow a caller supplied curve or area, not the camera.
 // Advect droplets, blossom, fumaroles and drifting snow in metres per second.
 function plume(origin,{count=500,span=4,size=.67,flow=[1,2,.36],gravity=0,color=0xf7faff,alpha=.36,spread=1,soft=true,grow=1}={}){
    const pts=[],life=[]
    for(let i=0;i<count*(low?.36:mobile?.62:1);i++){
       pts.push(...origin(i/count,i))
       life.push(rnd(),rnd(),rnd(),rnd())
    }
    const geo=new T.BufferGeometry()
    geo.setAttribute('position',new T.Float32BufferAttribute(pts,3))
    geo.setAttribute('seed',new T.Float32BufferAttribute(life,4))
    const mat=new T.ShaderMaterial({
       transparent:true,depthWrite:false,
       uniforms:{time:u.earthTime,duration:{value:span},radius:{value:size},wind:{value:new T.Vector3(...flow)},
          fall:{value:gravity},dust:{value:new C(color)},alpha:{value:alpha},spread:{value:spread},
          plumeSoft:{value:soft},grow:{value:grow},pixelHeight:{value:720},swirl:u.detailMap},
       vertexShader:`
          uniform float time,duration,radius,fall,spread,grow,pixelHeight;
          uniform vec3 wind;
          attribute vec4 seed;
          varying float fade; varying vec3 eddy;
          void main(){
             float a=fract(time*(.78+.41*seed.z)/duration+seed.x);
             float t=a*duration;
             vec3 v=wind*(.66+.69*seed.y)+spread*(seed.yzw-.5);
             vec3 p=position+v*t;
             p.y-=t*t*.5*fall;
             p.x+=.27*spread*sin(2.3*t+seed.w*61.)*t;
             vec4 d=modelViewMatrix*vec4(p,1.);
             gl_Position=projectionMatrix*d;
             float scale=.5*pixelHeight*projectionMatrix[1][1];
             gl_PointSize=clamp(radius*(.67+.78*seed.z+grow*a)*scale/max(1.,-d.z),1.,137.);
             eddy=vec3(seed.yz+vec2(.07,-.13)*t,seed.w);
             fade=smoothstep(.0,.147,a)*(1.-smoothstep(.61,1.,a))*smoothstep(.28,2.5,-d.z);
          }`,
       fragmentShader:`
          uniform vec3 dust; uniform sampler2D swirl;
          uniform float alpha;
          uniform bool plumeSoft;
          varying float fade; varying vec3 eddy;
          void main(){
             vec2 p=2.*gl_PointCoord-1.;
             float a=max(.0,1.-dot(p,p));
             float vapour=smoothstep(.04,.39,a);
             if(plumeSoft){
                vec2 st=p*(.19+.19*eddy.z)+eddy.xy;
                float curl=texture2D(swirl,st).r;
                float puff=texture2D(swirl,st*2.46+.16*curl).r;
                vapour=a*a*smoothstep(.24,.81,.56*curl+.44*puff);
             }
             gl_FragColor=vec4(dust,alpha*fade*vapour);
             #include <tonemapping_fragment>
             #include <colorspace_fragment>
          }`
    })
    const particles=new T.Points(geo,mat)
    const viewport=new T.Vector4()
    particles.onBeforeRender=renderer=>{mat.uniforms.pixelHeight.value=renderer.getCurrentViewport(viewport).w}
    particles.name='Weather / spray';particles.frustumCulled=false;particles.renderOrder=4
    scene.add(particles)
 }
 function birds(x,y,z,span,n=10,c=0x232326){
    const geo=new T.BufferGeometry(),points=[0,0,.27,.19,.105,-.16,.82,.29,.19,0,0,.27,0,0,-.2,.19,.105,-.16]
    geo.setAttribute('position',new T.Float32BufferAttribute([...points,...points.map((v,i)=>i%3?v:-v)],3))
    const mesh=new T.InstancedMesh(geo,new T.MeshBasicMaterial({side:T.DoubleSide,color:c}),n),o=new T.Object3D()
    mesh.frustumCulled=false;mesh.name='Soaring flock';scene.add(mesh)
    animate(t=>{
       for(let i=0;i<n;i++){
          const a=t*(.057+i*.0017)+i*1.737
          const r=span*(.71+.26*sin(i*43))
          o.position.set(x+r*sin(a),y+span*.17*cos(i*3.87-a*.55)+.44*sin(1.2*t+i),z+.67*r*cos(a))
          o.rotation.set(0,a+PI*.5,.24*sin(a+i*2.3),'YXZ')
          o.scale.setScalar(.69+span*.009);o.scale.y*=.27+.74*sin(5.4*t+i)
          o.updateMatrix();mesh.setMatrixAt(i,o.matrix)
       }
       mesh.instanceMatrix.needsUpdate=true
    })
 }
 Object.assign(g,{tree,grove,blades,palm,crown,plume,birds})
}
