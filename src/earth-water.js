import {Reflector} from 'three/addons/objects/Reflector.js'

// Every location uses at most one mirror. The low tier shades the same
// surface using the sky and sun directly, without rendering a second scene.
const reflection={
  name:'Site water',uniforms:{textureMatrix:{value:null},color:{value:null},tDiffuse:{value:null}},
  vertexShader:`
     uniform mat4 textureMatrix;
     varying vec4 projected;
     varying vec3 at;
     void main(){
       projected=textureMatrix*vec4(position,1.);
       at=(modelMatrix*vec4(position,1.)).xyz;
       gl_Position=projectionMatrix*viewMatrix*vec4(at,1.);
     }`,
  fragmentShader:`
     uniform sampler2D tDiffuse,detailMap;
     uniform vec3 color,dayDir,skyFog;
     uniform float earthTime,chop,drift,strength,immersed;
     varying vec4 projected;
     varying vec3 at;
     void main(){
        float t=earthTime;
        vec3 eye=cameraPosition-at;
        float d=length(eye);
        vec3 v=normalize(eye);
        vec2 p=at.xz+vec2(.05*t,-drift*t);
        vec4 a=texture2D(detailMap,p*.071+vec2(.005,.016)*t);
        vec4 b=texture2D(detailMap,p.yx*vec2(.147,.19)+.129*a.r+vec2(.042,-.023)*t);
        vec4 c=texture2D(detailMap,p*.37+vec2(.159*b.r,.107*a.r)-.053*t);
        vec2 slope=(a.rb-.5)*.31+(b.br-.5)*.29+.11*(c.rb-.5);
        slope+=vec2(.058*cos(dot(p,vec2(.51,-.137))+t),.076*sin(.69*p.y-1.34*t));
        slope*=chop*(.27+.73*exp(-d*.009));
        vec3 n=normalize(vec3(slope.x,1.,slope.y));
        vec3 r=reflect(-v,n);
        float cosV=clamp(dot(v,n),0.,1.);
        float fresnel=.048+.93*pow(1.-cosV,3.7);
        float sun=max(dot(dayDir,r),.0);
        float noon=smoothstep(-.09,.37,dayDir.y);
        vec3 reflected=skyFog*(.72+.33*r.y);
        if(strength>.01){
           vec2 uv=projected.xy/max(.001,projected.w)+slope*.113;
           float margin=min(min(uv.x,uv.y),min(1.-uv.x,1.-uv.y));
           reflected=mix(reflected,texture2D(tDiffuse,uv).rgb,strength*smoothstep(.0,.027,margin));
        }
        vec3 water=color*(.62+.39*a.r+.29*b.r)*(.19+.81*noon);
        water=mix(water,reflected,min(.97,.19+.86*fresnel));
        water+=mix(vec3(1.,.498,.182),vec3(1.,.96,.838),noon)*noon*(pow(sun,67.)*.52+pow(sun,952.)*6.46);
        if(immersed>.5){
           float above=smoothstep(.62,.75,abs(dot(n,v)));
           water=mix(vec3(.018,.202,.247),vec3(.44,1.34,1.43),above*.64+.41*b.r);
           water+=vec3(.42,.9,.95)*pow(abs(dot(dayDir,v)),7.);
        }
        gl_FragColor=vec4(mix(water,skyFog,1.-exp(-d*d*fogDensity*fogDensity)),1.);
        #include <tonemapping_fragment>
        #include <colorspace_fragment>
     }`
}

export function hydrology(g){
 const {T,scene,u,low,mobile,cleanup,grid}=g
 function water(x,y,z,w,d,color=0x126072,chop=1,drift=.32){
    const geo=new T.PlaneGeometry(w,d)
    let plane
    const reflect=!low&&!g.opt.sea
    if(reflect){
       const side=mobile?384:896
       plane=new Reflector(geo,{color,textureWidth:side,textureHeight:side,multisample:0,clipBias:.001,shader:reflection})
       const rt=plane.getRenderTarget()
       // Normalized framebuffer support is sufficient for a reflected image.
       rt.texture.type=T.UnsignedByteType
       cleanup(()=>rt.dispose())
    }else{
       plane=new T.Mesh(geo,new T.ShaderMaterial({...reflection,uniforms:{
         color:{value:new T.Color(color)},textureMatrix:{value:new T.Matrix4()},tDiffuse:{value:null}
       }}))
    }
    const mat=plane.material
    mat.fragmentShader='uniform float fogDensity;\n'+reflection.fragmentShader
    mat.side=T.DoubleSide
    Object.assign(mat.uniforms,u,{drift:{value:drift},chop:{value:chop},strength:{value:reflect?1:0},fogDensity:{value:scene.fog.density}})
    plane.name='Water / '+g.scene.name
    plane.position.set(x,y,z);plane.rotation.x=-Math.PI/2;plane.renderOrder=1
    scene.add(plane)
 }

 // Parametric curtain: the curve controls the brink, the vertical axis
 // follows the trajectory, with ripples accelerating on the way down.
 function waterfall(fn,width=10,height=28,color=0x46c6b8,wide=false){
    const n=wide?(mobile?104:192):18
    const geo=grid(n,36,(a,b)=>[...fn(a,b),new T.Color(a,b,.5)],false)
    const uv=geo.attributes.color
    geo.setAttribute('flow',uv);geo.deleteAttribute('color')
    const shader=new T.ShaderMaterial({
      side:T.DoubleSide,uniforms:{...u,lengthM:{value:height},widthM:{value:width},tint:{value:new T.Color(color)},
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
       uniform float earthTime,lengthM,widthM,density;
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
          gl_FragColor=vec4(mix(rgb,skyFog,1.-exp(-d*d*density*density)),1.);
          #include <tonemapping_fragment>
          #include <colorspace_fragment>
       }`
    })
    const sheet=new T.Mesh(geo,shader);sheet.name='Falling water';scene.add(sheet)
 }
 Object.assign(g,{water,waterfall})
}
