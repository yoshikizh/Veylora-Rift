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
       float phase=arch.z,age=tm*(.51+.22*sin(phase))+phase;
       float activity=smoothstep(.04,.94,.5+.5*sin(age));
       float s=arch.w>1.?0.:arch.w;
       float u=uv.x*3.141593,h=max(0.,sin(u)),x=-cos(u);
       vec3 binormal=cross(position,across);
       float twist=u*4.-age*2.3+s*3.;
       float kink=.058*sin(twist)+.024*sin(11.*u+phase-age*4.+s)+.011*cos(23.*u-age*3.+s);
       float lean=.22*sin(phase+age*.36)+.19*s;
       float arcHeight=arch.x*(.31+.69*activity);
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
    uniform float tm;
    varying vec4 strand;
    varying vec3 local;
    void main(){
       float s=strand.w,u=strand.x;
       float pulse=.5+.5*sin(28.*u+4.7*s-3.4*tm+2.*sin(8.*u+tm));
       float gas=noise3(local*74.+tm*.39);
       float wisp=noise3(local*191.+gas*3.-tm*.71);
       float edge=strand.y+.46*(wisp-.5);
       float a=exp(-edge*edge*5.)*(.13+.87*strand.z);
       a*=(s>1.?.24:.23+.33*pulse)*(.13+1.07*smoothstep(.2,.78,.52*gas+.48*wisp));
       gl_FragColor=vec4(mix(vec3(1.64,.041,.002),vec3(3.3,.6,.052),wisp*pulse*strand.z),a);
    `+output
 })
 const arcs=new T.Mesh(geo,mat)
 geo.boundingSphere=new T.Sphere(new T.Vector3(),1.4)
 arcs.name='日珥 · 磁环';return arcs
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
       E=cameraPosition-p.xyz;
       range=length(cameraPosition-modelMatrix[3].xyz)/length(modelMatrix[0].xyz);
       gl_Position=projectionMatrix*viewMatrix*p;
    }`,
    fragmentShader:field+`
    varying vec3 N;varying vec3 E;varying float range;uniform float tm;uniform bool cold;
    void main(){
       vec3 p=normalize(N);
       float pix=max(length(dFdx(p)),length(dFdy(p)));
       float mu=clamp(dot(p,normalize(E)),0.,1.);
       // Differential rotation and advection shear the cells along latitudes.
       float age=tm*.057,angle=.043*sin(4.*p.y+age*.41);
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
       float flare=smoothstep(.59,.78,region+.26*(cell-.45))*(.52+.48*sin(tm*1.97+24.*cell));
       vec3 ember=cold?vec3(.018,.17,.84):vec3(.54,.024,.001);
       vec3 gold=cold?vec3(.92,2.37,5.9):vec3(4.35,1.07,.072);
       vec3 plasma=cold?vec3(1.9,3.1,6.):vec3(4.9,2.42,.64);
       vec3 col=mix(ember,gold,hot*hot);
       col+=plasma*(.46*ridges*hot+.83*flare+1.28*pow(hot,8.));
       col*=(1.-.87*spots)*(.78+.39*grain);
       col*=.4+.67*sqrt(mu);
       col+=gold*(.42+fine)*pow(1.-mu,6.);
       // Adapt the exposure near the star so the granular structure survives.
       if(!cold)col*=mix(.62,1.,smoothstep(1.5,4.5,range));
       gl_FragColor=vec4(col,1.);
    `+output
 }))
 root.add(surface)
 if(!star.cool)root.add(prominences(uniforms,field))
 // Impact parameter in stellar radii. Unlike a camera-facing quad this
 // projects the corona onto the true silhouette even inside the outer halo.
 const corona=new T.Mesh(new T.SphereGeometry(3.6,72,48),new T.ShaderMaterial({
    uniforms,transparent:true,depthWrite:false,side:T.BackSide,blending:T.AdditiveBlending,
    vertexShader:`
      varying vec3 ray,axis;
      void main(){
         vec4 p=modelMatrix*vec4(position,1.);
         ray=p.xyz-cameraPosition;
         axis=(modelMatrix[3].xyz-cameraPosition)/length(modelMatrix[0].xyz);
         gl_Position=projectionMatrix*viewMatrix*p;
      }`,
    fragmentShader:field+`
    varying vec3 ray,axis;uniform float tm;uniform bool cold;
    void main(){
       vec3 d=normalize(ray);
       float along=dot(d,axis);
       vec3 radial=along*d-axis;
       float b=length(radial);
       if(along<0.||b<.998||b>3.5)discard;
       vec3 n=radial/b;
       float s=max(0.,b-1.);
       float plume=noise3(n*8.+vec3(1.,-tm*.096,s*2.));
       float wind=noise3(n*35.+2.*plume+vec3(s,-tm*.23,0.));
       float thread=noise3(n*128.+wind+s*4.-tm*.37);
       float jet=pow(.48*plume+.31*wind+.21*thread,3.);
       float glow=exp(-s*3.7)*(.13+.64*jet)+jet*exp(-s*1.97)*1.46;
       glow+=exp(-s*(23.+17.*wind))*(.39+.92*thread)+.48*exp(-s*135.);
       vec3 tint=cold?vec3(.12,.52,1.32):vec3(1.31,.246,.027);
       gl_FragColor=vec4(tint*min(1.3,glow*2.),min(.97,glow)*(1.-smoothstep(1.75,2.49,s)));
    `+output
 }))
 root.add(corona)
 return root
}
