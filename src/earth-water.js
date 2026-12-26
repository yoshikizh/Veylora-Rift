import * as THREE from 'three'
import {Reflector} from 'three/addons/objects/Reflector.js'
import {swellTile,releaseTile} from './surf-field.js'
import {swellBands} from './island.js'

// Fetch, wind and foam differ between a garden pool, a river and a harbour.
// [maximum wave amplitude, bank survey radius, foam response, clarity, current angle]
const profiles={
 agra:[.006,78,0,1.6,0],angkor:[.016,105,.08,.55,.8],ghats:[.078,109,.34,.35,1.6],
 dubai:[.068,278,.12,1.01,.45],liberty:[.42,183,.77,.45,-.65],
 amazon:[.045,72,.25,.37,.025],canyon:[.11,362,.48,.64,1.41],sahara:[.025,31,.11,1.18,.54],
 niagara:[.39,187,1.23,.83,.16],fuji:[.073,128,.29,1.1,-.27],reef:[.19,67,0,1.26,.09],
 antarctica:[.26,147,.84,1.14,.51],fjord:[.168,205,.59,.91,.16]
}
const waves=swellBands.map(([x,z,k,h,s])=>
   '    wave(vec2('+x+','+z+'),'+k+','+h+','+s+',st,t,move,slope);').join('\n')
const vertex=`
 uniform mat4 textureMatrix;
 uniform float amplitude,earthTime;
 uniform vec2 current;
 varying vec4 projected;
 varying vec3 at;
 varying vec2 swellSlope;
 void wave(vec2 dir,float k,float h,float speed,vec2 q,float t,inout vec3 move,inout vec2 slope){
    float a=k*dot(dir,q)-speed*t;
    float cs=cos(a),sn=sin(a);
    move.y+=h*(sn-.085*cos(2.*a));
    move.xz-=.41*dir*h*cs;
    slope+=dir*k*h*(cs+.17*sin(2.*a));
 }
 void main(){
    at=(modelMatrix*vec4(position,1.)).xyz;
    vec2 st=at.xz;
    float t=earthTime;
    st-=current*.35*t;
    vec3 move=vec3(0.);
    vec2 slope=vec2(0.);
${waves}
    at+=move*amplitude;
    swellSlope=amplitude*slope;
    // The local reflector plane is rotated -90 degrees around X.
    vec3 offset=vec3(move.x,-move.z,move.y)*amplitude;
    projected=textureMatrix*vec4(position+offset,1.);
    gl_Position=projectionMatrix*viewMatrix*vec4(at,1.);
 }`
const fragment=`
 uniform sampler2D tDiffuse,bankDepth,bankTint,windTile;
 uniform vec3 color,dayDir,skyFog,zenith,bankArea;
 uniform vec2 current;
 uniform float earthTime,chop,strength,immersed,fogDensity,spume,clarity,amplitude,bankHeight;
 uniform vec4 boils[8];
 uniform int boilCount;
 varying vec4 projected;
 varying vec3 at;
 varying vec2 swellSlope;
 float sounding(vec2 q){
    vec2 p=(q-bankArea.xy)*vec2(1.,-1.)/bankArea.z;
    float falloff=smoothstep(.89,1.,max(abs(p.x),abs(p.y)));
    float depth=texture2D(bankDepth,p*.5+.5).r*12.-1.24;
    return mix(depth,9.,falloff);
 }
 void main(){
    float t=earthTime;
    vec3 eye=cameraPosition-at;
    float d=length(eye);
    vec3 v=normalize(eye);
    vec2 q=at.xz;
    vec2 slip=q-current*t;
    vec4 a=texture2D(windTile,slip*vec2(.048,.081)+vec2(.005,-.016)*t);
    vec4 b=texture2D(windTile,vec2(.094*slip.x-.039*slip.y,.051*slip.x+.126*slip.y)+vec2(-.037,-.046)*t+.064*a.r);
    vec2 roll=vec2(.189*slip.x+.112*slip.y,.258*slip.y-.092*slip.x);
    vec4 c=texture2D(windTile,roll+vec2(-.041,.062)*t+.137*vec2(b.r,a.r));
    vec4 fine=texture2D(windTile,.74*q+vec2(.022,-.034)*t+.073*c.r);
    vec2 slope=(a.gb-.5)*.28+(b.bg-.5)*.23+(c.gb-.5)*.155+.069*(fine.gb-.5);
    slope=chop*slope*(.37+.63*exp(-d*.007))-swellSlope;
    float pool=1.-smoothstep(.009,.015,amplitude);
    float boil=0.;
    float rings=0.;
    for(int i=0;i<8;i++){
       if(i>=boilCount)break;
       vec4 region=boils[i];
       vec2 dr=q-region.xy;
       float r=length(dr/region.zw);
       float impact=1.-smoothstep(.34,1.5,r+.49*(a.r-.5));
       float rip=cos(13.*r-3.7*t+2.1*b.r);
       slope+=dr/max(.1,length(dr))*.119*rip*impact;
       boil=max(boil,impact);
       rings+=max(0.,rip)*impact;
    }
    vec3 n=normalize(vec3(slope.x,1.,slope.y));
    vec3 r=reflect(-v,n);
    float cosV=clamp(dot(v,n),0.,1.);
    float fresnel=.023+.964*pow(1.-cosV,4.81);
    float sun=max(dot(dayDir,r),.0);
    float noon=smoothstep(-.09,.37,dayDir.y);
    vec3 sunlight=mix(vec3(1.,.418,.137),vec3(1.,.956,.838),smoothstep(.05,.64,dayDir.y));
    vec3 reflected=mix(skyFog,zenith*(.18+.82*noon),smoothstep(.0,.73,r.y));
    if(strength>.01){
       vec2 uv=projected.xy/max(.001,projected.w)+slope*vec2(.072,.119);
       float margin=min(min(uv.x,uv.y),min(1.-uv.x,1.-uv.y));
       reflected=mix(reflected,texture2D(tDiffuse,uv).rgb,strength*smoothstep(.0,.027,margin));
    }
    float height=at.y-bankHeight;
    float raw=sounding(q);
    // Snell displacement is bounded by the measured thickness. The bank
    // pass holds the actual vertex colours of steps, boulders and riverbed.
    vec3 dive=refract(-v,n,.75188);
    vec2 bent=q+clamp(raw,0.,3.)*(dive.xz/max(.39,-dive.y)+v.xz*.81)*.61;
    vec2 groundUV=(bent-bankArea.xy)*vec2(.5,-.5)/bankArea.z+.5;
    vec3 bottom=texture2D(bankTint,groundUV).rgb;
    float confidence=1.-smoothstep(.42,.49,max(abs(groundUV.x-.5),abs(groundUV.y-.5)));
    float depth=max(0.,min(raw+.27,sounding(bent))+height);
    vec3 trans=exp(-vec3(.78,.46,.29)*depth/(clarity*max(.39,cosV)));
    vec4 ground=texture2D(windTile,bent*.36);
    float laces=texture2D(windTile,.17*bent+.079*vec2(b.r,c.r)+.014*t).a;
    vec3 bed=mix(vec3(.19,.195,.132),vec3(.46,.393,.249),ground.r);
    vec2 edge=abs(fract(bent*1.8)-.5);
    float grout=1.-.37*smoothstep(.452,.496,max(edge.x,edge.y));
    bed=mix(bed,bottom*(.84+.43*ground.r),confidence*.86*(1.-smoothstep(3.,6.,depth))*(1.-immersed));
    bed=mix(bed,grout*vec3(.052,.398,.371),pool);
    bed*=.81+.39*ground.r+.73*laces*(.31+.69*a.a);
    vec3 deep=color*(.51+.41*a.r+.38*b.r)+vec3(.018,.054,.052)*clarity;
    vec3 water=mix(deep,bed,trans)*(.09+.91*noon);
    water+=vec3(.021,.12,.084)*noon*smoothstep(.014,.33,height)*pow(max(0.,dot(-v,dayDir)),3.);
    float reflectance=mix(.125,.47,pool);
    water=mix(water,reflected,reflectance+(1.-reflectance)*fresnel);
    float lip=1.-smoothstep(.03,.29+.67*amplitude,max(0.,depth-.107*a.a));
    float breaker=smoothstep(.18,.52,height+.29*(b.r-.36));
    float wake=lip+breaker*.8+boil*(1.28+.23*rings);
    float foam=smoothstep(.32,1.13,wake+1.02*(c.r-.48)+.48*(fine.a-.31)+.36*(b.a-.5));
    foam*=clamp(wake*spume*1.71,0.,1.);
    vec3 bubbles=mix(vec3(.29,.59,.61),vec3(1.23,1.39,1.41),smoothstep(.2,.81,fine.r+.16*c.a));
    water=mix(water,bubbles*(.06+.94*noon),foam);
    float energy=pow(sun,73.)*.49+pow(sun,531.)*3.65;
    water+=sunlight*noon*energy*(1.-foam*.78);
    if(immersed>.5){
       float above=smoothstep(.62,.75,abs(dot(n,v)));
       water=mix(vec3(.018,.16,.21),vec3(.44,1.2,1.41),above*.54+.38*b.r+.09*c.a);
       water+=vec3(.42,.9,.95)*pow(abs(dot(dayDir,v)),7.);
    }
    gl_FragColor=vec4(mix(water,skyFog,1.-exp(-d*d*fogDensity*fogDensity)),1.);
    #include <tonemapping_fragment>
    #include <colorspace_fragment>
 }`
const reflection={
 name:'Site water',uniforms:{textureMatrix:{value:null},color:{value:null},tDiffuse:{value:null}},
 vertexShader:vertex,fragmentShader:fragment
}

// One quiet orthographic depth pass at arrival. The original meshes define
// the shallows, wet margins, islands, quays, icebergs and riverbanks.
function surveyBanks(g,renderer,level,area){
 const [x,z,r]=area.toArray()
 const size=g.low?256:g.mobile?512:1024
 const depth=new THREE.DepthTexture(size,size,THREE.UnsignedIntType)
 const target=new THREE.WebGLRenderTarget(size,size,{depthTexture:depth})
 const top=new THREE.OrthographicCamera(-r,r,r,-r,.01,12.01)
 top.position.set(x,level+1.25,z);top.up.set(0,0,-1);top.lookAt(x,level,z)
 const surface=new THREE.MeshBasicMaterial({vertexColors:true,fog:false,side:THREE.DoubleSide})
 const hidden=g.scene.children.filter(o=>o.visible&&(!o.castShadow||o.material?.alphaTest>0))
 const original=g.scene.overrideMaterial,shadows=renderer.shadowMap.enabled,prior=renderer.getRenderTarget()
 try{
    for(const node of hidden)node.visible=false
    renderer.shadowMap.enabled=false
    renderer.setRenderTarget(target)
    g.scene.overrideMaterial=surface
    renderer.clear();renderer.render(g.scene,top)
 }finally{
    g.scene.overrideMaterial=original
    renderer.setRenderTarget(prior)
    renderer.shadowMap.enabled=shadows
    for(const node of hidden)node.visible=true
    surface.dispose()
 }
 g.cleanup(()=>target.dispose())
 return target
}
export function hydrology(g){
 const {T,scene,u,low,mobile,cleanup,grid}=g
 const boils=Array.from({length:8},()=>new T.Vector4()),boilCount={value:0}
 const splash=(x,z,w,d)=>{if(boilCount.value<8)boils[boilCount.value++].set(x,z,w,d)}
 function water(x,y,z,w,d,color=0x126072,chop=1,drift=.32,centre=null){
    const id=scene.name.split(' / ')[1]
    const [amp,r,spume,clarity,angle]=profiles[id]||[.069,99,.33,.82,.2]
    const long=low?75:mobile?119:198
    const segments=v=>Math.max(6,Math.min(long,Math.ceil(v*.87)))
    const geo=new T.PlaneGeometry(w,d,segments(w),segments(d))
    // Concentrate displaced vertices near the viewing area on long seas.
    const pos=geo.attributes.position
    const warp=(v,span)=>{
       const k=2*v/span
       return span<400?v:v*(.32+.68*k*k)
    }
    for(let i=0;i<pos.count;i++){
       const X=warp(pos.getX(i),w)
       // After the -90 degree rotation plane Y points towards world -Z.
       pos.setXY(i,X,warp(pos.getY(i),d)+(centre?z-centre(x+X):0))
    }
    const reflect=!low&&!g.opt.sea
    let plane
    if(reflect){
       const side=mobile?448:1024
       plane=new Reflector(geo,{color,textureWidth:side,textureHeight:side,multisample:0,clipBias:.001,shader:reflection})
       const rt=plane.getRenderTarget()
       rt.texture.type=T.UnsignedByteType
       cleanup(()=>rt.dispose())
    }else{
       plane=new T.Mesh(geo,new T.ShaderMaterial({...reflection,uniforms:{
         color:{value:new T.Color(color)},textureMatrix:{value:new T.Matrix4()},tDiffuse:{value:null}
       }}))
    }
    const mat=plane.material
    mat.side=T.DoubleSide
    const [cx,,cz]=g.opt.focus||[0,0,0]
    const bankArea=new T.Vector3(w<r*2?x:cx,d<r*2?z:cz,r)
    const bankDepth={value:u.detailMap.value},bankTint={value:u.detailMap.value}
    if(!g.opt.sea){
       u.bankHeight.value=y
       g.captureBanks=renderer=>{
          const survey=surveyBanks(g,renderer,y,bankArea)
          bankDepth.value=survey.depthTexture;bankTint.value=survey.texture
       }
    }
    Object.assign(mat.uniforms,u,{windTile:{value:swellTile()},bankDepth,bankTint,bankArea:{value:bankArea},
       current:{value:new THREE.Vector2(Math.sin(angle)*drift,Math.cos(angle)*drift)},
       amplitude:{value:amp},chop:{value:chop},strength:{value:reflect?1:0},fogDensity:{value:scene.fog.density},
       clarity:{value:clarity},spume:{value:spume},boils:{value:boils},boilCount})
    cleanup(releaseTile)
    plane.name='Water / '+g.scene.name
    plane.position.set(x,y,z);plane.rotation.x=-Math.PI/2;plane.renderOrder=1
    scene.add(plane)
 }

 // Parametric curtain: the curve controls the brink, the vertical axis
 // follows the trajectory, with ripples accelerating on the way down.
 function waterfall(fn,width=10,height=28,color=0x46c6b8,wide=false){
    const n=wide?(mobile?146:274):mobile?16:32
    const mouths=wide?7:1
    for(let i=0;i<mouths;i++){
       const [x,,z]=fn((i+.5)/mouths,1.)
       splash(x,z,wide?width*.137:width*1.44,wide?18:Math.max(2,width*1.24))
    }
    const geo=grid(n,36,(a,b)=>[...fn(a,b),new T.Color(a,b,.5)],false)
    const uv=geo.attributes.color
    geo.setAttribute('flow',uv);geo.deleteAttribute('color')
    const shader=new T.ShaderMaterial({
      side:T.DoubleSide,transparent:!wide,depthWrite:wide,uniforms:{...u,broad:{value:wide?1:0},lengthM:{value:height},widthM:{value:width},tint:{value:new T.Color(color)},
         density:{value:scene.fog.density}},
      vertexShader:`
       attribute vec3 flow;
       varying vec2 st;
       varying vec3 at;
       uniform float earthTime;
       uniform float widthM;
       void main(){
          st=flow.xy;at=position;
          float a=sin(1.84*st.x*widthM+1.81*earthTime+3.43*st.y);
          at.x+=.157*st.y*a;
          at.z+=.43*st.y*sin(8.2*st.y+.57*widthM*st.x-2.67*earthTime);
          gl_Position=projectionMatrix*modelViewMatrix*vec4(at,1.);
       }`,
      fragmentShader:`
       uniform sampler2D detailMap;
       uniform vec3 tint,skyFog,dayDir;
       uniform float earthTime,lengthM,widthM,density,broad;
       varying vec2 st;
       varying vec3 at;
       void main(){
          float fall=sqrt(st.y+.053);
          vec2 p=vec2(st.x*widthM*.083,fall*lengthM*.031-earthTime*.42);
          vec4 veil=texture2D(detailMap,p*vec2(.38,.69));
          vec4 rill=texture2D(detailMap,p*vec2(1.2,.54)+.091*veil.r);
          float stripes=texture2D(detailMap,vec2(p.x*.71,earthTime*.039)).r;
          float edge=texture2D(detailMap,vec2(.133*widthM*st.x,.144*earthTime)).r;
          float spray=smoothstep(.42,.89,.38*st.y+.29*stripes+.27*rill.r+.22*veil.b+.18*edge);
          float glint=smoothstep(.57,.81,.46*edge+.38*rill.r+.19*veil.r);
          vec3 rgb=mix(tint*(.61+.91*veil.r),vec3(1.06,1.31,1.36),spray)+.26*glint;
          rgb*=(.52+.62*rill.r+.24*veil.b)*(.32+.72*smoothstep(-.09,.46,dayDir.y));
          float d=length(at-cameraPosition);
          float foam=smoothstep(.53,.86,rill.r*.39+stripes*.32+edge*.17+st.y*.31);
          vec4 thread=texture2D(detailMap,vec2(p.x*4.8+veil.r*.27,p.y*1.46));
          rgb=mix(rgb,vec3(1.37,1.42,1.4),foam*thread.r*.81);
          float edgeFade=smoothstep(.0,.174,min(st.x,1.-st.x)-.061*veil.r);
          float coverage=clamp(broad+edgeFade*(.45+.84*thread.r),0.,1.);
          if(broad<.5){
             // Thin tributaries begin as intermittent rivulets and fan out
             // into drifting droplets before they reach the plunge pool.
             coverage*=smoothstep(.0,.143,st.y+.04*(veil.g-.54));
             coverage*=mix(1.,.43+.57*thread.b,smoothstep(.61,.98,st.y));
             rgb*=.62+.39*rill.r+.145*thread.g;
          }
          gl_FragColor=vec4(mix(rgb,skyFog,1.-exp(-d*d*density*density)),coverage);
          #include <tonemapping_fragment>
          #include <colorspace_fragment>
       }`
    })
    const sheet=new T.Mesh(geo,shader);sheet.name='Falling water';scene.add(sheet)
 }
 Object.assign(g,{water,waterfall,splash})
}
