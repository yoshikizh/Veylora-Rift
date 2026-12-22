import * as T from 'three'
const output=`
 #include <tonemapping_fragment>
 #include <colorspace_fragment>
}`
export const billboard=`
varying vec2 pos;
void main(){
   pos=uv*2.-1.;
   vec4 centre=modelViewMatrix*vec4(0.,0.,0.,1.);
   centre.xy+=position.xy*vec2(length(modelMatrix[0].xyz),length(modelMatrix[1].xyz));
   gl_Position=projectionMatrix*centre;
}`
// Physical sphere for the photosphere. The translucent layer is a view-facing
// optical corona only, so planets and nearby objects can occlude the light.
export function luminary(star,noise,field,clock){
 const root=new T.Group()
 root.position.copy(star.centre);root.name=star.name;root.scale.setScalar(star.r)
 const uniforms={tm:clock,cold:{value:star.cool},field:{value:noise}}
 const surface=new T.Mesh(new T.SphereGeometry(1,128,96),new T.ShaderMaterial({
    uniforms,vertexShader:`
    varying vec3 N;varying vec3 E;
    void main(){
       N=normal;
       vec4 p=modelMatrix*vec4(position,1.);
       E=cameraPosition-p.xyz;
       gl_Position=projectionMatrix*viewMatrix*p;
    }`,
    fragmentShader:field+`
    varying vec3 N;varying vec3 E;uniform float tm;uniform bool cold;
    void main(){
       vec3 p=normalize(N);
       float pix=max(length(dFdx(p)),length(dFdy(p)));
       float mu=clamp(dot(p,normalize(E)),0.,1.);
       float age=tm*.032;
       float ch=filteredFbm(p*4.2+age,pix*5.);
       float flame=filteredFbm(p*13.+vec3(ch*4.,-ch*3.,age*1.4),pix*16.);
       float fine=filteredFbm(p*63.+flame*4.+age,pix*79.);
       float lines=1.-smoothstep(.0,.14,abs(flame+fine*.18-.576));
       float bright=clamp(.08+.42*ch+.56*flame+.28*fine+.15*lines,0.,1.);
       vec3 lo=cold?vec3(.036,.287,1.31):vec3(2.25,.154,.009);
       vec3 hi=cold?vec3(1.33,2.97,5.85):vec3(6.8,2.75,.63);
       vec3 col=mix(lo,hi,smoothstep(.47,1.,bright))*(.42+.65*sqrt(mu));
       col+=vec3(.95,.83,.71)*(.43*lines+1.85*pow(1.-mu,5.));
       gl_FragColor=vec4(col,1.);
    `+output
 }))
 root.add(surface)
 const corona=new T.Mesh(new T.PlaneGeometry(7.8,7.8),new T.ShaderMaterial({
    uniforms,vertexShader:billboard,transparent:true,depthWrite:false,blending:T.AdditiveBlending,
    fragmentShader:field+`
    varying vec2 pos;uniform float tm;uniform bool cold;
    void main(){
       vec2 v=pos*3.9;float r=length(v);
       if(r<.93||r>3.86)discard;
       vec2 d=v/max(.001,r);
       float a=atan(d.y,d.x),s=max(0.,r-1.);
       float ray=noise3(vec3(d*14.,tm*.034))*.64+noise3(vec3(d*71.,3.+tm*.072))*.36;
       float streamer=fbm(vec3(d*6.2+s*.47,s*1.52-tm*.18));
       float corona=exp(-s*(2.9+3.*ray))*(.42+.58*ray+1.37*streamer);
       float jet=pow(ray,4.)*exp(-s*1.71)*1.24;
       float loop=abs(r-1.02-.146*sin(a*8.+tm*.34)-.057*sin(a*16.-tm*.53)-.16*(streamer-.55));
       float arc=exp(-100.*loop)*smoothstep(.32,.77,ray)*exp(-4.4*s);
       float glow=.23*exp(-s*1.74)+.65*corona+.74*jet+arc*1.84+1.6*exp(-s*32.);
       glow*=1.-smoothstep(2.1,3.85,r);
       vec3 tint=cold?vec3(.188,.571,1.):vec3(1.,.322,.06);
       gl_FragColor=vec4(tint*min(glow,1.),min(glow,.87));
    `+output
 }))
 root.add(corona)
 return root
}
