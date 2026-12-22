import * as T from 'three';
// Distant atmosphere computed once at display resolution. The ships stay live.
export function orbit(renderer,scene){
 const view=new T.Scene(),cam=new T.OrthographicCamera(-1,1,1,-1,0,2);
 const map=new Uint8Array(512*512);let seed=7167;
 for(let i=0;i<map.length;i++){seed=Math.imul(seed,1664525)+1013904223|0;map[i]=seed>>>24}
 const noise=new T.DataTexture(map,512,512,T.RedFormat);noise.minFilter=noise.magFilter=T.LinearFilter;noise.wrapS=noise.wrapT=T.RepeatWrapping;noise.needsUpdate=true
 const sky=new T.ShaderMaterial({uniforms:{tex:{value:noise},res:{value:new T.Vector2()}},
 vertexShader:'varying vec2 st; void main(){st=uv;gl_Position=vec4(position.xy,0.,1.);}',
 fragmentShader:`
 varying vec2 st;
 uniform sampler2D tex;
 uniform vec2 res;
 float n(vec2 p){return texture2D(tex,(p+.5)/512.).r;}
 float fb(vec2 p){
   float a=.5,f=0.;
   for(int i=0;i<8;i++){f+=n(p)*a;p=mat2(1.66,-1.26,1.26,1.66)*p+41.3;a*=.53;}
   return f;
 }
 float hash(vec2 p){vec3 q=fract(vec3(p.xyx)*vec3(.1031,.1030,.0973));q+=dot(q,q.yzx+33.33);return fract((q.x+q.y)*q.z);}
 vec3 stars(vec2 p,float zoom,float bright){
   p*=zoom;
   vec2 a=floor(p);vec2 b=fract(p)-.15-.7*vec2(hash(a),hash(a+64.));
   float id=hash(a+117.23),c=hash(a+3.);
   float r=length(b)*res.y/zoom;
   float k=exp(-r*r/(.36+id*id*.7))*1.3+.09*exp(-r*.59);
   k+=.065*exp(-abs(b.x*b.y)*2300.)*exp(-r*.49);
   return mix(vec3(.4,.67,1.),vec3(1.,.92,.8),c)*bright*k*pow(id,10.);
 }
 void main(){
    vec2 uv=vec2(st.x,1.-st.y);float ar=res.x/res.y;
    vec2 p=vec2(uv.x*ar,uv.y);
    float x=uv.x;
    float h=.715-.88*x+.39*x*x;
    float d=(uv.y-h)/length(vec2(1.,(.88-.85*x)/ar));
    float m=fb(p*4.6+2.7);
    float dust=fb(p*vec2(4.,10.)+4.*m);
    vec3 sky=mix(vec3(.009,.022,.055),vec3(.039,.104,.194),smoothstep(-.64,0.,d));
    sky+=vec3(.07,.16,.29)*pow(max(0.,dust-.25),1.7)*smoothstep(.1,1.,uv.x);
    sky+=stars(p,79.,.65)+stars(p,26.,1.28)+stars(p,132.,.27);
    float sun=exp(-pow(abs((x-.734)*ar)*2.63,1.55));
    float f=max(d,0.);
    vec2 land=vec2((x-.68)*ar*(1.+.23*f),sqrt(f+.006)*1.36);
    float t=fb(land*9.+23.);
    vec2 q=land+vec2(.085*t,.042*fb(land*9.+5.*t));
    float mass=fb(q*19.7-16.);
    float clouds=fb(q*56.+mass*.75);
    float detail=fb(q*182.+clouds*.7);
    float weather=smoothstep(.32,.79,.58*mass+.37*clouds+.19*detail)*(.52+.65*detail);
    vec3 sea=mix(vec3(.018,.067,.139),vec3(.145,.319,.515),smoothstep(.36,.74,t));
    vec3 planet=mix(sea,vec3(.7,.86,1.),weather*.88);
    planet*=.12+(.43+sun*.52)*exp(-f*4.);
    planet*=.68+.32*smoothstep(.1,.88,x);
    vec3 col=mix(sky,planet,smoothstep(-.0012,.0012,d));
    col+=vec3(.044,.202,.443)*exp(-abs(d)*15.);
    col+=vec3(.08,.39,.84)*exp(-abs(d)*105.);
    col+=vec3(.46,.7,1.)*exp(-abs(d)*480.);
    col+=vec3(.28,.52,.88)*sun*exp(-abs(d)*25.);
    col+=vec3(1.,.97,.84)*exp(-length(vec2((x-.734)*ar,d))*22.);
    col*=1.-.74*smoothstep(.56,1.02,uv.y);
    col*=.54+.46*smoothstep(.05,.67,uv.x);
    col*=1.-.46*smoothstep(.53,.78,length(uv-.5));
    col=mix(col,vec3(.008,.02,.047),smoothstep(.76,1.03,uv.y)*.6);
    col+=vec3(.019,.036,.065); col+=.022*(hash(gl_FragCoord.xy)-.5);
    gl_FragColor=vec4(pow(max(col,vec3(.0)),vec3(2.2)),1.);
 }`})
 view.add(new T.Mesh(new T.PlaneGeometry(2,2),sky))
 const target=new T.WebGLRenderTarget(1,1,{depthBuffer:false,type:renderer.extensions.has('EXT_color_buffer_float')?T.HalfFloatType:T.UnsignedByteType})
 return ()=>{
    let w=renderer.domElement.width,h=renderer.domElement.height
    const s=Math.min(1,2700/w,2000/h);w=Math.round(s*w);h=Math.round(s*h)
    target.setSize(w,h);sky.uniforms.res.value.set(w,h)
    renderer.setRenderTarget(target);renderer.render(view,cam);renderer.setRenderTarget(null)
    scene.background=target.texture
 }
}
