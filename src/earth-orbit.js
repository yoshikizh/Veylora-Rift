// Shade the four registered Earth maps together in linear light. The camera
// and sunlight trace different paths through the weather before tone mapping.
export const earthSurface=`
uniform sampler2D albedo,oceanMask,cloudMap,nightMap;
uniform float phase,weather;

vec3 geographic(vec3 x){
 return spin(tilt(x),.003*time+phase);
}

// Intersect a ray from unit radius with a layer h radii higher. Low sun
// stretches the cloud shadow, while a grazing eye sees cloud tops in front.
vec3 layerPoint(vec3 x,vec3 ray,float h){
 float c=max(0.,dot(x,ray));
 return normalize(x+ray*(sqrt(c*c+h*(2.+h))-c));
}
float cover(vec3 x){
 vec3 p=geographic(x);
 float shear=.018*sin(weather*.024+6.*p.y);
 float a=worldMap(cloudMap,spin(p,.0011*weather+shear),.5+110.5/360.).r;
 return smoothstep(.018,.965,a);
}

// Short spherical air column. Extinction saturates at the horizon, unlike
// a flat 1/cos approximation. Values are tuned for the game's ACES exposure.
float column(float c){
 return inversesqrt(.0021+max(c,0.)*max(c,0.));
}
const vec3 depthRGB=vec3(.045,.092,.198);

float seaLight(vec3 N,vec3 p,vec3 V,float nv,float mu){
 vec3 h=(sun+V)*inversesqrt(max(.00001,dot(sun+V,sun+V)));
 float hn=clamp(dot(N,h),.001,1.);
 float slope=(1.-hn*hn)/(hn*hn);
 // A wind-roughened slope distribution breaks the uniform mirror spot.
 // Resolve broad patches of sea state at distance and finer ones nearby.
 float footprint=length(fwidth(p));
 float breeze=mix(noise3(p*27.),.5,smoothstep(.01,.046,footprint));
 float ripple=mix(noise3(p*vec3(143.,329.,117.)),.5,smoothstep(.001,.007,footprint));
 float width=.016+.041*breeze;
 float f=.021+.979*pow(clamp(1.-dot(V,h),0.,1.),5.);
 float peak=f*exp(-slope/width)*(.029+.05*ripple)/(width*(.18+nv));
 return min(.46,peak)*smoothstep(.0,.14,mu);
}

void main(){
 vec3 N=normalize(n),V=normalize(eye),p=geographic(N);
 float mu=dot(N,sun),nv=clamp(dot(N,V),0.,1.);
 float day=smoothstep(-.04,.115,mu);
 float night=1.-smoothstep(-.26,.045,mu);
 float air=max(1.,column(nv));
 vec3 through=exp(-depthRGB*air);
 vec3 sunshine=exp(-depthRGB*column(mu));

 // Reuse the same seam-safe footprint for coastline, colour and night lights.
 vec2 uv=globeUV(p,.5+110.5/360.);
 vec2 dx=seam(dFdx(uv)),dy=seam(dFdy(uv));
 vec3 terrain=textureGrad(albedo,uv,dx,dy).rgb;
 float water=smoothstep(.13,.87,textureGrad(oceanMask,uv,dx,dy).r);
 vec3 deep=terrain*vec3(.41,.65,.94)+vec3(.0008,.006,.028);
 vec3 ground=mix(terrain*1.45,deep,water);

 vec3 top=layerPoint(N,V,.00136);
 float cmu=dot(top,sun);
 float cloud=cover(top);
 float shadow=cover(layerPoint(N,sun,.00136));
 float upper=cover(layerPoint(top,sun,.00082));
 // The grayscale cloud mosaic records brightness, not linear opacity.
 // Preserve dim filaments without turning thin cirrus into white paint.
 float density=cloud*mix(.24+.735*cloud,1.,night);
 float opacity=1.-pow(1.-density,1.+.24*min(air-1.,2.7));
 float direct=day*max(0.,mu)*(1.-.71*shadow);
 float skylight=smoothstep(-.14,.48,mu);
 vec3 surface=ground*(1.5*direct*sunshine+vec3(.048,.089,.153)*skylight);
 surface+=sunshine*water*seaLight(N,p,V,nv,mu)*(1.-.93*shadow);
 surface+=vec3(.0025,.0045,.008)+vec3(.016,.028,.042)*ground;

 // Preserve the actual city network. A wider mip lights the underside of
 // clouds. Small pools of light merge at a distance instead of sparkling.
 float lamps=textureGrad(nightMap,uv,dx,dy).r;
 float pool=textureGrad(nightMap,uv,dx*3.6,dy*3.6).r;
 vec3 town=mix(vec3(1.,.449,.154),vec3(1.,.79,.52),smoothstep(.06,.72,lamps));
 float lit=night*(1.-.55*water);
 surface+=town*lit*(.46*lamps+.126*pool);

 // Sunward edges catch the last warm light while the cloud base is in shadow.
 float facing=clamp(.88+1.14*(cloud-upper)-.154*upper,.39,1.33);
 vec3 beam=exp(-depthRGB*.46*column(cmu+.015));
 vec3 vapor=beam*(.193+1.27*max(cmu,0.))*facing*smoothstep(-.067,.065,cmu);
 vapor+=vec3(.059,.096,.158)*smoothstep(-.16,.4,cmu);
 vapor+=vec3(.014,.023,.042)*(.72+.56*cloud);
 vapor+=vec3(1.,.51,.225)*lit*(.24*pool+.048*lamps);

 // Resolve the curved sunlit air column above the clouds and the sea.
 float sh=dot(layerPoint(N,V,.00225),sun);
 float cosPhase=dot(V,sun);
 float scatter=.77+.29*cosPhase*cosPhase;
 vec3 sky=vec3(.253,.475,.754)*scatter*(1.-through)
          *(.12+.88*sqrt(.5*(sh+sqrt(sh*sh+.006))))*smoothstep(-.17,.152,sh);
 vec3 dusk=vec3(.069,.027,.009)*exp(-abs(sh+.012)*20.)
          *(.2+.8*(1.-through.g));
 vec3 rgb=mix(through*surface,sqrt(through)*vapor,opacity)
          +sky*(1.-.32*opacity)+dusk;
 gl_FragColor=vec4(rgb,1.);
`

// Only the portion of this shell outside the opaque Earth reaches the
// framebuffer. Project the sun onto the tangent point, not the far wall.
export const airRadius=1.014
export const earthLimb=`
uniform vec3 sun;
varying vec3 n,eye;
void main(){
 vec3 N=normalize(n),V=normalize(eye);
 vec3 tangent=N-V*dot(N,V);
 float height=max(0.,length(tangent)*${airRadius}-1.);
 float mu=dot(normalize(tangent),sun);
 float light=smoothstep(-.16,.32,mu);
 float fading=(.81*exp(-height*528.)+.19*exp(-height*211.))
             *(1.-smoothstep(.009,.014,height));
 vec3 color=mix(vec3(.72,.23,.075),vec3(.127,.38,.89),smoothstep(-.066,.16,mu));
 gl_FragColor=vec4(color,fading*(.081+.82*light)*smoothstep(-.26,.01,mu));
`
