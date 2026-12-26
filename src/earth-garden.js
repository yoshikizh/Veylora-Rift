// Branching silhouettes in the foreground, rough crown volumes at distance.
export function wildlife(g){
 const {T,C,s,PI,TAU,noise,fractal,rnd,sin,cos,blend,tint,each,stamp,shape,grid,low,mobile,scene,u,animate,line,cyl,ball}=g

 // Each spray is a set of folded, pointed leaves oriented around the
 // crown. Reuse a few silhouettes instead of spawning a mesh per leaf.
 function spray(i){
    const n=mobile?16:28,xyz=[],rgb=[],idx=[]
    for(let k=0;k<n;k++){
       const a=k*2.39996+i*1.82,b=Math.asin(1-2*(k+.5)/n)
       const dx=cos(a),dz=sin(a),dy=sin(b),r=cos(b)*(.78+.27*noise(i,k))
       const x=dx*r,z=dz*r,t=.063+.102*noise(k*.79,73)
       const seed=.75+.32*noise(i*71,k*18)+.15*dy
       xyz.push(x-.15*dx,dy-.03,z-.15*dz,x+dz*t,dy+t*.35,z-dx*t,
          x+.63*t*dx,dy+.91*t,z+.63*t*dz,x-dz*t,dy+.23*t,z+dx*t,
          x+1.65*t*dx,dy+t*(.36+.58*sin(a)),z+1.65*t*dz)
       for(const f of [.5,.74,1.18,.96,1.42])rgb.push(f*seed,f*seed,f*seed)
       const m=k*5
       idx.push(m,m+1,m+2,m+2,m+1,m+4,m+2,m+4,m+3,m,m+2,m+3)
    }
    const geo=new T.BufferGeometry()
    geo.setAttribute('position',new T.Float32BufferAttribute(xyz,3))
    geo.setAttribute('color',new T.Float32BufferAttribute(rgb,3))
    geo.setIndex(idx);geo.computeVertexNormals()
    return geo
 }
 function crown(x,y,z,w,h,d,c,az=rnd()*TAU,rough=true){
    const i=Math.floor(rnd()*4),n=rough&&!low?(mobile?9:12):(mobile?6:8)
    const geo=shape('crown/'+n+'/'+i,()=>grid(n,n-3,(u,v,j,k)=>{
       const a=TAU*u,b=PI*(v-.5)
       const dx=cos(a)*cos(b),dz=sin(a)*cos(b),dy=sin(b)
       const tuft=noise(4*dx+dy*5+i*13,4*dz+dy),r=.63+.54*tuft
       const gain=.145+.57*v+.62*tuft
       return [dx*r,dy*r,dz*r,new C().setScalar(gain)]
    },false,true))
    stamp(geo,x,y,z,w,h,d,c,'leaf',az)
    if(rough&&!low)stamp(shape('sprig/'+i,()=>spray(i)),x,y,z,w,h,d,tint(c,1.18),'leaf',az)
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
      crown(x,y+h*.56,z,.489*h,h*.56,h*.47,c,rnd()*TAU,false);return
   }
   cyl(x,y+.34*h,z,.017*h,.047*h,.712*h,bark,'timber',9)
   if(pine||cypress){
      for(let i=0;i<(cypress?4:6);i++){
         const q=1-i*(cypress?.137:.144),a=cypress?.321+i*.158:.28+i*.115
         if(cypress)crown(x,y+h*a,z,w*q,.245*h,w*q,tint(c,.72+.094*i))
         else{
            const geom=shape('pine/'+i,()=>grid(15,5,(u,v,j,k)=>{
               const a=u*TAU,r=(1-v)*(.56+.42*noise(i+j,5*k))*(j%2?.79:1.14)
               return [r*cos(a),v+.086*sin(j*8+i)*(1-v),r*sin(a),new C().setScalar(.37+v*.77+.28*noise(j,k))]
            },false,true))
            stamp(geom,x,y+h*(a-.091),z,q*w,.28*h,q*w,tint(c,.75+.097*i),'leaf',TAU*rnd())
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
