import * as T from 'three'
import {quality} from './quality.js'
import {shoreDistance,tigerLine,moonHeight} from './moon-sites.js'

// Both liquids intersect the actual shore mesh. A distance field carried by
// the vertices follows islands and coves, even at the margins of the lake.
function lake(scene,w,sun,clock){
 const lava=w.feature==='loki'
 const geo=new T.PlaneGeometry(lava?82:204,lava?88:231,lava?144:100,lava?144:116)
 geo.rotateX(-Math.PI/2).translate(lava?14:34,-.86,lava?-42:-96)
 const p=geo.attributes.position,bank=new Float32Array(p.count)
 for(let i=0;i<p.count;i++)bank[i]=-shoreDistance(w,p.getX(i),p.getZ(i))
 geo.setAttribute('bank',new T.BufferAttribute(bank,1))
 const mat=new T.ShaderMaterial({
    defines:lava?{LOKI:1}:{},
    uniforms:{clock,sun:{value:sun},haze:{value:new T.Color(w.mist)},weather:w.weather,tile:{value:w.tile}},
    vertexShader:`
       attribute float bank;
       varying float margin;
       varying vec3 P;
       void main(){
          P=position; margin=bank;
          gl_Position=projectionMatrix*modelViewMatrix*vec4(position,1.);
       }`,
    fragmentShader:`
       varying float margin;
       varying vec3 P;
       uniform float clock;
       uniform vec3 sun,haze;
       uniform sampler2D tile;uniform vec4 weather;
       void main(){
          if(margin<-.28)discard;
          vec3 view=normalize(cameraPosition-P);
          vec2 q=P.xz;
          vec3 col;
          #ifdef LOKI
             vec2 drift=vec2(.003,-.002)*clock;
             vec4 crust=texture2D(tile,.024*q+drift);
             vec4 flow=texture2D(tile,.103*q+vec2(-.004,.008)*clock+.13*crust.r);
             vec4 slag=texture2D(tile,.43*q-.34*drift);
             float heat=flow.r*.64+slag.r*.36;
             float shore=1.-smoothstep(.37,1.95,margin+.93*(heat-.5));
             float split=(1.-smoothstep(.004,.061,crust.g))*smoothstep(.32,.64,heat);
             float ember=split+.38*(1.-smoothstep(.009,.088,flow.g))*smoothstep(.48,.79,heat);
             float molten=clamp(shore+ember,0.,1.);
             col=mix(vec3(.006,.004,.009),vec3(.079,.054,.066),crust.r*heat);
             col+=vec3(.081,.046,.03)*pow(1.-abs(view.y),4.)*slag.b;
             float hot=clamp((1.25*heat+.29*molten)*(.88+.12*sin(clock*1.24+q.x*.63+q.y*.41)),0.,1.);
             col+=molten*mix(vec3(1.18,.042,.001),vec3(7.3,1.73,.051),hot*hot);
             col+=vec3(.64,.042,.003)*exp(-max(.0,margin)*.79);
          #else
             // A sheltered hydrocarbon inlet under Titan's diffuse amber sky.
             vec4 swell=texture2D(tile,q*vec2(.073,.28)+vec2(.015,-.026)*clock);
             vec4 fine=texture2D(tile,q*vec2(.34,.86)+vec2(.03,.036)*clock+.13*swell.r);
             float d=length(P-cameraPosition);
             float wave=.011*swell.r+.003*fine.r+.002*sin(q.x*3.74+q.y*12.+clock*1.53+swell.r*5.);
             if(weather.x>.001&&d<84.){
                vec2 uv=q*2.912,cell=floor(uv);
                float seed=texture2D(tile,(cell+.5)/256.).r;
                float life=fract(seed*21.4+.869*clock);
                float ring=length(fract(uv)-.5)-life*.396;
                wave+=weather.x*.0097*(1.-life)*exp(-82.*abs(ring))*sin(88.*ring);
             }
             vec3 waveP=P+vec3(0.,wave,0.);
             vec3 N=normalize(cross(dFdx(waveP),dFdy(waveP)));
             N=normalize(mix(N,vec3(0.,1.,0.),smoothstep(14.,105.,d)*.94));
             vec3 ray=reflect(-view,N);
             float sparkle=clamp(dot(ray,sun),0.,1.);
             float edge=pow(1.-max(0.,dot(view,N)),4.);
             vec3 sky=mix(haze,vec3(.24,.076,.012),smoothstep(.0,.61,ray.y));
             col=mix(vec3(.012,.011,.008),sky,.038+.77*edge);
             col+=vec3(1.,.62,.23)*(.42*pow(sparkle,42.)+.84*pow(sparkle,330.));
             col+=vec3(.051,.032,.008)*exp(-max(.0,margin)*1.73)*swell.r;
             col=mix(col,haze,1.-exp(-.00013225*d*d));
          #endif
          gl_FragColor=vec4(col,1.);
          #include <tonemapping_fragment>
          #include <colorspace_fragment>
       }`
 })
 const mesh=new T.Mesh(geo,mat)
 mesh.name=lava?'Loki / moving crust':'Ligeia / tidal inlet'
 scene.add(mesh)
}

// Vents are embedded in the south polar fractures. Fine ice grains follow
// ballistic arcs through a second, broader and slower fading spray.
function vents(scene,w,rnd,clock){
 const geo=new T.BufferGeometry(),xyz=[],paths=[],drift=[]
 const jets=[[-31,0,14],[-18,0,23],[-14.8,0,15],[5,0,12],[12,0,27],[16,0,18],[24,0,10],[-8,23,24],[28,23,36],[-39,46,33]]
 const count=quality.mobile?164:344
 for(const [cx,offset,height] of jets){
    for(let i=0;i<count;i++){
       const x=cx+(rnd()-.5)*1.22,z=tigerLine(x)-offset+(rnd()-.5)*.32
       const y=moonHeight(w,x,z,Math.hypot(x,z))
       const a=rnd()*Math.PI*2,grain=+(i%3!==0)
       const speed=(.031+.156*rnd()**1.6)*height
       xyz.push(x,y+.07,z)
       drift.push(Math.cos(a)*speed+.052*height,Math.sin(a)*speed)
       paths.push(height*(.4+.6*rnd()),rnd(),(.083+.11*rnd())*(grain?1.37:1),grain)
    }
 }
 geo.setAttribute('position',new T.Float32BufferAttribute(xyz,3))
 geo.setAttribute('path',new T.Float32BufferAttribute(paths,4))
 geo.setAttribute('biasXY',new T.Float32BufferAttribute(drift,2))
 const mat=new T.ShaderMaterial({
    uniforms:{clock},transparent:true,blending:T.AdditiveBlending,depthWrite:false,
    vertexShader:`
       attribute vec4 path;
       attribute vec2 biasXY;
       uniform float clock;
       varying float opacity,grain;
       void main(){
          float age=fract(clock*path.z+path.y);
          grain=path.w;
          vec3 p=position;
          p.y+=path.x*age*(2.-age*mix(1.03,1.56,grain));
          p.xz+=biasXY*age*mix(1.38,2.46,grain);
          vec4 view=modelViewMatrix*vec4(p,1.);
          gl_Position=projectionMatrix*view;
          float f=600./max(3.,-view.z);
          gl_PointSize=clamp(mix(.63+age*3.9,.096,grain)*f,1.,89.);
          opacity=mix(.084,.54,grain)*(1.-smoothstep(.09,1.,age))*smoothstep(0.,.05,age);
          opacity*=smoothstep(.01,2.3,-view.z)*min(1.,.21*f);
       }`,
    fragmentShader:`
       varying float opacity,grain;
       void main(){
          vec2 d=gl_PointCoord-.5;
          float a=max(0.,1.-4.*dot(d,d));
          gl_FragColor=vec4(mix(vec3(.42,.69,.97),vec3(.92,.98,1.),grain),opacity*a*a);
          #include <tonemapping_fragment>
          #include <colorspace_fragment>
       }`
 })
 const points=new T.Points(geo,mat)
 points.name='South polar ice jets';points.frustumCulled=false
 scene.add(points)
}

export function moonEffects(scene,w,direction,rnd){
 const clock={value:0}
 if(w.pools)lake(scene,w,direction,clock)
 else if(w.feature==='tiger')vents(scene,w,rnd,clock)
 else return null
 return t=>{clock.value=t}
}
