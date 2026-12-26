import * as T from 'three'
import {seeded} from './dynamics.js'

const output=`
 #include <tonemapping_fragment>
 #include <colorspace_fragment>
}`

// One indexed mesh for all magnetic loops. Each bundle consists of a diffuse
// sheath and finer filaments rooted at the same two photospheric footpoints.
function prominences(uniforms,field){
 const rnd=seeded(34821),geo=new T.BufferGeometry()
 const positions=[],axes=[],params=[],coords=[],indices=[]
 const steps=54,up=new T.Vector3(),across=new T.Vector3()
 for(let i=0;i<72;i++){
    const a=2.399963*i,y=(i+.5)/36-1,r=Math.sqrt(1-y*y)
    up.set(r*Math.cos(a),y,r*Math.sin(a))
    across.set(-Math.sin(a),0,Math.cos(a)).applyAxisAngle(up,6.28*rnd())
    const height=.047+.203*rnd()**2,spread=height*(.51+.87*rnd()),phase=rnd()*63
    for(let j=0;j<8;j++){
       const strand=j===0?0:(rnd()*2-1)*.8
       for(let k=0;k<=steps;k++){
          const index=positions.length/3
          for(const edge of [-1,1]){
             up.toArray(positions,positions.length);across.toArray(axes,axes.length)
             coords.push(k/steps,edge)
             params.push(height,spread,phase,j===0?2:strand)
          }
          if(k<steps)indices.push(index,index+1,index+2,index+2,index+1,index+3)
       }
    }
 }
 for(const [attr,v,n] of [['position',positions,3],['across',axes,3],['arch',params,4],['uv',coords,2]]){
    geo.setAttribute(attr,new T.Float32BufferAttribute(v,n))
 }
 geo.setIndex(indices)
 const mat=new T.ShaderMaterial({
    uniforms,side:T.DoubleSide,forceSinglePass:true,transparent:true,depthWrite:false,blending:T.AdditiveBlending,
    vertexShader:`
    uniform float tm;
    attribute vec3 across;attribute vec4 arch;
    varying vec4 strand;
    varying vec3 local;
    void main(){
       float phase=arch.z,age=tm*(1.06+.41*sin(phase))+phase;
       float activity=smoothstep(.12,.92,.5+.5*sin(age+.38*sin(age)));
       float s=arch.w>1.?0.:arch.w;
       float u=uv.x*3.141593,h=max(0.,sin(u)),x=-cos(u);
       vec3 binormal=cross(position,across);
       float twist=u*4.-age*2.3+s*3.;
       float kink=.058*sin(twist)+.024*sin(11.*u+phase-age*4.+s)+.011*cos(23.*u-age*3.+s);
       float lean=.22*sin(phase+age*.36)+.19*s;
       float arcHeight=arch.x*(.24+.94*activity);
       vec3 axis=position+across*arch.y*(x*(1.+s*.14)+h*(lean+kink))
                        +binormal*arch.x*h*(.34*sin(u*2.+phase)+s*.21+kink);
       vec3 p=normalize(axis)*(.992+arcHeight*h*(1.+s*.21+kink+.11*sin(twist*.43)));
       vec3 tangent=across*arch.y*h-position*arcHeight*x;
       vec4 mv=modelViewMatrix*vec4(p,1.);
       vec3 widthDir=normalize(cross(mat3(modelViewMatrix)*tangent,mv.xyz));
       float width=arch.w>1.?.32:.065+.029*sin(phase+s*7.);
       width*=.86+.31*sin(9.*u+age+s*4.)+.2*sin(24.*u-age);
       vec3 offset=widthDir*uv.y*width*arch.x;
       mv.xyz+=offset*length(modelMatrix[0].xyz);
       local=p+(offset*mat3(modelViewMatrix))/length(modelMatrix[0].xyz);
       strand=vec4(uv,activity,arch.w);
       gl_Position=projectionMatrix*mv;
    }`,
    fragmentShader:field+`
    uniform float tm;uniform bool cold;
    varying vec4 strand;
    varying vec3 local;
    void main(){
       float s=strand.w,u=strand.x;
       float pulse=.5+.5*sin(28.*u+4.7*s-7.2*tm+2.*sin(8.*u+tm));
       float gas=noise3(local*74.+tm*.39);
       float wisp=noise3(local*191.+gas*3.-tm*.71);
       float edge=strand.y+.46*(wisp-.5);
       float a=exp(-edge*edge*5.)*(.13+.87*strand.z);
       a*=(s>1.?.24:.23+.33*pulse)*(.13+1.07*smoothstep(.2,.78,.52*gas+.48*wisp));
       vec3 edgeLight=cold?vec3(.057,.46,2.14):vec3(1.64,.041,.002);
       vec3 arcLight=cold?vec3(1.47,3.23,6.7):vec3(4.8,1.18,.17);
       gl_FragColor=vec4(mix(edgeLight,arcLight,wisp*pulse*strand.z),a*(1.+.68*pulse));
    `+output
 })
 const arcs=new T.Mesh(geo,mat)
 geo.boundingSphere=new T.Sphere(new T.Vector3(),1.4)
 arcs.name='日珥 · 磁环';return arcs
}

// A single instanced draw for curved, tapering plasma trails. Neighbouring
// particles share a magnetic footpoint. Their positions and lifetimes run on the GPU.
function plasmaJets(uniforms){
 const rnd=seeded(6391),count=480,fan=16
 const geo=new T.InstancedBufferGeometry()
 const strip=new T.PlaneGeometry(1,1,5,1)
 geo.setIndex(strip.index)
 geo.setAttribute('position',strip.attributes.position)
 geo.setAttribute('uv',strip.attributes.uv)
 const roots=[],paths=[],up=new T.Vector3(),tangent=new T.Vector3(),p=new T.Vector3()
 for(let i=0;i<count;i++){
   const y=2*(i+.5)/count-1,r=Math.sqrt(1-y*y),a=i*2.399963
   up.set(r*Math.cos(a),y,r*Math.sin(a))
   tangent.set(-Math.sin(a),0,Math.cos(a)).applyAxisAngle(up,6.283*rnd())
   const height=.014+.152*rnd()**3
   for(let j=0;j<fan;j++){
     p.copy(up).addScaledVector(tangent,(rnd()-.5)*.046).normalize()
     roots.push(p.x,p.y,p.z,height*(.46+.64*rnd()))
     p.copy(tangent).applyAxisAngle(up,rnd()-.5)
     paths.push(p.x,p.y,p.z,rnd()*97)
   }
 }
 geo.setAttribute('vent',new T.InstancedBufferAttribute(new Float32Array(roots),4))
 geo.setAttribute('path',new T.InstancedBufferAttribute(new Float32Array(paths),4))
 geo.instanceCount=count*fan
 geo.boundingSphere=new T.Sphere(new T.Vector3(),1.3)
 const mat=new T.ShaderMaterial({
   uniforms,transparent:true,depthWrite:false,side:T.DoubleSide,forceSinglePass:true,blending:T.AdditiveBlending,
   vertexShader:`
   uniform float tm;
   attribute vec4 vent,path;
   varying vec3 trail;
   void main(){
      float seed=path.w;
      float age=fract(seed+tm*(.45+.18*sin(seed)));
      float t=max(0.,age-(1.-uv.x)*(.19+.09*cos(seed*3.)));
      float activity=.5+.5*sin(dot(vent.xyz,vec3(41.,52.,27.))+tm*2.6);
      float h=vent.w*(.44+.68*activity);
      float arc=4.*t*(1.-t);
      vec3 dir=normalize(vent.xyz+path.xyz*(h*.78*t*t));
      vec3 p=dir*(.997+h*arc);
      vec3 v=dir*(4.-8.*t)+path.xyz*(1.56*t);
      vec4 mv=modelViewMatrix*vec4(p,1.);
      vec3 side=normalize(cross(mat3(modelViewMatrix)*v,mv.xyz));
      float width=.00074+.00135*fract(seed*13.);
      mv.xyz+=side*(uv.y*2.-1.)*width*length(modelMatrix[0].xyz);
      float fade=smoothstep(0.,.14,age)*(1.-smoothstep(.61,1.,age));
      trail=vec3(uv,fade*(.33+.67*activity));
      gl_Position=projectionMatrix*mv;
   }`,
   fragmentShader:`
   varying vec3 trail;uniform bool cold;
   void main(){
      float core=1.-abs(2.*trail.y-1.);
      float tail=smoothstep(0.,.77,trail.x)*(1.-smoothstep(.78,1.,trail.x));
      vec3 fire=cold?mix(vec3(.058,.37,1.7),vec3(1.5,2.7,4.7),core*tail):
                      mix(vec3(1.,.036,.002),vec3(3.,.83,.13),core*tail);
      gl_FragColor=vec4(fire,core*tail*trail.z*.86);
   `+output
 })
 const jets=new T.Mesh(geo,mat)
 jets.name='Spicules'
 return jets
}

// A lens response in display space, after the ship and before the DOM HUD.
// The star's apparent disc controls glare even as it moves off screen.
export function solarGlare(starPosition,radius){
 const material=new T.ShaderMaterial({
   transparent:true,premultipliedAlpha:true,toneMapped:false,depthWrite:false,depthTest:false,
   uniforms:{starPosition:{value:starPosition},radius:{value:radius},heat:{value:0},cold:{value:false}},
   vertexShader:`
     uniform vec3 starPosition;
     uniform float radius;
     varying vec3 ray,sun;
     varying float limb;
     void main(){
       gl_Position=vec4(position.xy,0.,1.);
       ray=vec3(position.x/projectionMatrix[0][0],position.y/projectionMatrix[1][1],-1.);
       vec3 centre=(viewMatrix*vec4(starPosition,1.)).xyz;
       sun=normalize(centre);
       limb=sqrt(max(0.,1.-radius*radius/dot(centre,centre)));
     }`,
   fragmentShader:`
     uniform float heat;uniform bool cold;
     varying vec3 ray,sun;
     varying float limb;
     void main(){
       vec3 d=normalize(ray);
       float alignment=dot(d,sun);
       float forwardLight=smoothstep(-.15,.96,-sun.z);
       float bloom=exp(-max(0.,limb-alignment)*13.);
       float glare=heat*forwardLight*(.052+.105*bloom+.066*pow(max(0.,alignment),14.));
       float red=heat*(.07+.1*forwardLight+.15*smoothstep(.05,.43,1.+d.z));
       vec3 light=cold?red*vec3(.035,.225,1.)+glare*vec3(.54,.86,1.18):
                       red*vec3(1.,.114,.023)+glare*vec3(1.,.78,.39);
       gl_FragColor=vec4(light,red*.87+glare*.22);
     }`
 })
 const lens=new T.Mesh(new T.PlaneGeometry(2,2),material)
 lens.frustumCulled=false
 lens.renderOrder=1000
 return lens
}

export function luminary(star,noise,field,clock){
 const root=new T.Group()
 root.position.copy(star.centre);root.name=star.name;root.scale.setScalar(star.r)
 const uniforms={tm:clock,cold:{value:star.cool},field:{value:noise}}
 const surface=new T.Mesh(new T.SphereGeometry(1,192,128),new T.ShaderMaterial({
    uniforms,vertexShader:`
    varying vec3 N;varying vec3 E;varying float range;
    void main(){
       N=normal;
       vec4 p=modelMatrix*vec4(position,1.);
       // Keep the eye and normal in the same rotating, unit-radius frame.
       vec3 axis=modelMatrix[0].xyz;
       vec3 viewer=(cameraPosition-modelMatrix[3].xyz)*mat3(modelMatrix)/dot(axis,axis);
       E=viewer-position;
       range=length(viewer);
       gl_Position=projectionMatrix*viewMatrix*p;
    }`,
    fragmentShader:field+`
    varying vec3 N;varying vec3 E;varying float range;uniform float tm;uniform bool cold;
    void main(){
       vec3 p=normalize(N);
       float pix=max(length(dFdx(p)),length(dFdy(p)));
       float mu=clamp(dot(p,normalize(E)),0.,1.);
       // Differential rotation and advection shear the cells along latitudes.
       float age=tm*(cold?.173:.143),angle=.043*sin(4.*p.y+age*.41);
       p.xz=mat2(cos(angle),sin(angle),-sin(angle),cos(angle))*p.xz;
       float region=filteredFbm(p*4.5+vec3(0.,age*.26,3.),pix*4.5);
       vec3 flow=vec3(noise3(p*12.+age),noise3(p.yzx*10.-age),noise3(p.zxy*9.+age*.83))-.5;
       vec3 q=p+.029*flow+.038*(region-.5);
       float cell=filteredFbm(q*22.+flow*.78+age,pix*29.);
       float fine=filteredFbm(q*107.+cell*3.+age*1.83,pix*136.);
       float grain=filteredFbm(q*361.+fine*2.+vec3(age*4.,0.,3.),pix*438.);
       float ridges=1.-smoothstep(.008,.096,abs(cell+.28*fine-.61));
       float hot=smoothstep(.28,.76,.43*region+.43*cell+.37*fine+.35*grain-.29);
       float spots=1.-smoothstep(.205,.345,.66*region+.34*cell+.12*(fine-.5));
       // Hot, fast ribbons trace the edges of slower magnetic regions.
       float peak=.5+.5*sin(tm*3.67+region*25.+dot(p,vec3(9.,16.,7.)));
       float eruption=smoothstep(.51,.74,region+.26*(cell-.45))*peak*peak;
       float ribbon=1.-smoothstep(.012,.068+pix*2.,abs(cell+.23*fine-.62+.055*sin(tm*3.+region*26.)));
       float flare=eruption*(.32+1.94*ribbon+.6*fine);
       vec3 ember=cold?vec3(.016,.079,.47):vec3(.54,.024,.001);
       vec3 gold=cold?vec3(.59,1.68,4.1):vec3(4.35,1.07,.072);
       vec3 plasma=cold?vec3(2.34,3.55,5.82):vec3(4.9,2.42,.64);
       vec3 col=mix(ember,gold,hot*hot);
       col+=plasma*(.46*ridges*hot+.83*flare+1.28*pow(hot,8.));
       col*=(1.-.87*spots)*(.78+.39*grain);
       col*=.47+.59*sqrt(mu);
       col+=gold*(.19+.33*fine)*pow(1.-mu,8.);
       col*=1.+(cold?.24:.33)*(1.-smoothstep(1.48,4.5,range));
       gl_FragColor=vec4(col,1.);
    `+output
 }))
 root.add(surface)
 root.add(prominences(uniforms,field),plasmaJets(uniforms))
 // Impact parameter in stellar radii. Unlike a camera-facing quad this
 // projects the corona onto the true silhouette even inside the outer halo.
 const corona=new T.Mesh(new T.SphereGeometry(3.6,72,48),new T.ShaderMaterial({
    uniforms,transparent:true,depthWrite:false,side:T.BackSide,blending:T.AdditiveBlending,
    vertexShader:`
      varying vec3 ray,axis;
      void main(){
         vec4 p=modelMatrix*vec4(position,1.);
         mat3 toLocal=mat3(modelMatrix)/length(modelMatrix[0].xyz);
         ray=(p.xyz-cameraPosition)*toLocal;
         axis=(modelMatrix[3].xyz-cameraPosition)*toLocal/length(modelMatrix[0].xyz);
         gl_Position=projectionMatrix*viewMatrix*p;
      }`,
    fragmentShader:field+`
    varying vec3 ray,axis;uniform float tm;uniform bool cold;
    void main(){
       vec3 d=normalize(ray);
       float along=dot(d,axis);
       vec3 radial=along*d-axis;
       float b=length(radial);
       if(along<0.||b<.998||b>2.6)discard;
       // Project each ray back to the tangent circle. Fine streams follow
       // the limb outwards, without magnifying 3D noise into opaque clouds.
       float invR=1./length(axis);
       vec3 viewAxis=axis*invR;
       vec3 polar=normalize(d-viewAxis*dot(d,viewAxis));
       vec3 n=polar*sqrt(1.-invR*invR)-viewAxis*invR;
       float s=max(0.,b-1.);
       float px=max(length(dFdx(n)),length(dFdy(n)));
       float fieldLine=noise3(n*14.+tm*.12);
       n+=cross(viewAxis,n)*s*(.19*(fieldLine-.5)+.016*sin(tm*1.2-4.*s));
       float wind=noise3(n*64.+vec3(0.,s*1.4-tm*.42,0.));
       float strand=noise3(n*343.+wind*1.2+vec3(s*3.7-tm*.66,0.,0.));
       float fibre=1.-smoothstep(.018,.147,abs(strand-.52));
       fibre=mix(fibre,.25,smoothstep(.26,1.,px*343.));
       float stream=smoothstep(.36,.82,wind)*(.16+.84*fibre);
       float glow=.94*exp(-s*112.)+.28*exp(-s*24.)+.078*exp(-s*4.7);
       glow+=stream*(.8*exp(-s*18.)+.29*exp(-s*(4.8-2.6*fieldLine)));
       vec3 tint=cold?mix(vec3(.065,.37,1.7),vec3(.71,1.76,3.3),exp(-s*47.)):mix(vec3(1.65,.17,.018),vec3(3.,1.16,.36),exp(-s*47.));
       gl_FragColor=vec4(tint,min(.98,glow)*smoothstep(0.,.31,along*invR)*(1.-smoothstep(.78,1.55,s)));
    `+output
 }))
 root.add(corona)
 return root
}
