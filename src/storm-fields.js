// Local cloud heights are arbitrary scene units. A single world-space
// flow is used for the distant deck and the front-to-back volume. The
// cyclone footprint must stay in place as the camera levels out.
export const cloudFields=`
float bell(float x){return exp(-x*x);}
float ellipse(vec2 q,vec2 centre,vec2 width){
   vec2 d=(q-centre)/width;
   return exp(-dot(d,d));
}
struct Air{
   vec2 uv;
   float floorY;
   float roof;
   float shelf;
   float tint;
   float rough;
};
Air shapeAir(vec2 p){
   Air f;
   f.uv=p;f.floorY=-1.32;f.roof=4.35;f.shelf=0.;f.tint=.41;f.rough=1.;
   if(kind==0){
      if(eventMode==0){
         // https://www.hq.eso.org/public/news/eso1010/
         // https://science.nasa.gov/photojournal/the-great-red-spot/
         // Jovian anticyclone. Differential rotation wrings filaments from
         // an elliptical, rust-coloured dome enclosed by a fast jet.
         vec2 q=p*vec2(.751,1.197);
         float r=length(q),rim=bell((r-5.81)*.817);
         float inside=1.-smoothstep(5.19,6.46,r);
         // Advect the pattern in a bounded co-rotating frame. A speed
         // gradient multiplied by absolute time eventually aliases to static.
         float spin=.105*t+.47*sin(1.11*r-.51*t)+.27*rim*sin(.87*t);
         vec2 v=turn(1.94-.54*r+spin)*q;
         float phase=atan(v.y,v.x+.00001)*3.+2.39*r;
         float festoon=sin(phase+1.33*sin(.641*v.y)+1.06*sin(.7*v.x));
         float braid=sin(6.42*r+.97*festoon+.61*v.x+.387*t);
         float roll=sin(1.23*q.x-.51*t+2.3*sin(q.y));
         vec2 belts=vec2(q.x*.39-tanh(q.y*.53)*sin(t*.423)*1.73,1.31*q.y+.57*roll);
         // Short-lived eddies and a scalloped downwelling lane. The
         // reddish core is covered by clouds even at its quietest point.
         float calm=bell(r*.46);
         float lane=bell((r-6.91-.29*roll-.13*festoon)*2.34);
         float eddy=bell((r-3.083+.42*festoon)*.914);
         vec2 flow=v+vec2(.21*festoon,.176*braid)+.247*eddy*vec2(roll,festoon);
         f.uv=mix(belts,flow,1.-smoothstep(6.11,10.77,r));
         float breaker=sin(.82*v.x+.66*t+1.61*sin(v.y-.21*t));
         f.floorY=-1.246+.61*inside+rim*(2.496+.93*festoon+.53*breaker)+.243*braid+.5*roll*(1.-inside);
         f.floorY+=.42*calm+eddy*(.61+.66*festoon)-1.11*lane;
         f.tint=.78-.66*inside+.143*braid+.117*festoon+.16*rim+.109*breaker-.35*calm-.71*lane;
         f.rough=.77+.63*rim+.13*(1.-inside);
         f.shelf=.24*rim+.63*smoothstep(6.76,10.,r);
         f.roof=3.26+.42*festoon+.36*braid;
      }else{
         // Vertical plumes in a different Jovian weather belt loft
         // water ice into the ammonia-rich layer.
         vec2 q=p+vec2(.61*sin(.6*p.y+t*.3),.35*sin(.71*p.x));
         float plume=ellipse(q,vec2(-2.4,1.8),vec2(1.4,2.6))+
              ellipse(q,vec2(2.96,-1.77),vec2(1.58,1.94))+
              ellipse(q,vec2(-1.26,-6.),vec2(1.83,2.67));
         f.uv=vec2(.89*q.x+.33*t,.76*q.y-.21*t);
         f.floorY=-2.06+6.39*plume+.56*sin(q.x*.88);
         f.roof=3.999-1.06*plume+.38*sin(q.y*.989);
         f.shelf=.97;f.tint=.51+.39*plume;f.rough=1.12;
      }
   }else if(kind==1){
      if(eventMode==0){
         vec2 q=turn(.024*t)*p;
         float h=hexagon(q),r=length(q);
         float polygon=bell((h-6.18)*1.89);
         float core=bell((r-1.39)*3.03);
         float angle=atan(q.y,q.x+.00001);
         float edge=cos(5.*angle-3.*h+.72*t);
         vec2 hurricane=turn(-.61*t+1.04*r)*q;
         f.uv=mix(1.23*hurricane,vec2(h*.97+.129*edge,cos(angle*3.+t*.397)*2.33),smoothstep(2.,4.27,r));
         f.floorY=-1.17+polygon*2.68+core*2.93+.36*edge-3.729*bell(r*1.27);
         f.tint=.443+.25*sin(8.48*h+.63*edge)+.41*polygon+.43*core-.485*bell(1.11*r);
         f.shelf=.35*smoothstep(4.,6.,h);
         f.rough=.48+.53*polygon+.489*core;
      }else{
         float z=p.y+1.66*sin(.471*p.x+.134*t)+.83;
         float head=ellipse(p,vec2(0.,-1.822),vec2(3.9,3.376));
         float trail=bell(.383*z)*smoothstep(-2.91,4.,p.x);
         float roll=sin(1.16*p.x+.85*z-.671*t);
         f.uv=vec2(p.x*.39-t*(.69+.12*roll),z*1.2+.88*roll);
         f.floorY=-1.773+4.48*head+trail*(2.536+1.67*roll);
         f.tint=.221+.68*head+.673*trail;f.rough=.54+.933*min(1.,trail+head);
         f.roof=4.38+.34*roll;f.shelf=min(1.,head+.51*trail);
      }
   }else if(kind==2){
      // A seasonally illuminated cap, smooth haze waves and small knots
      // of convection on its boundary. No dark circular eye.
      vec2 q=turn(-.267)*p;
      float edge=q.y+.029*q.x*q.x-.28;
      float cap=1.-smoothstep(.41,4.711,edge);
      float wave=sin(2.96*edge+.497*sin(q.x*.8-t*.1)+.141*t);
      float tops=ellipse(q,vec2(1.51,3.06),vec2(2.94,.713))+
          ellipse(q,vec2(6.63,1.149),vec2(1.289,1.039))+
          ellipse(q,vec2(-3.26,2.609),vec2(1.671,.849));
      float conv=eventMode==0?.24:1.;
      f.uv=vec2(q.x*.214+.331*t,edge*1.313+.17*wave);
      f.floorY=-1.849+1.372*cap+.24*wave+6.344*tops*conv;
      f.tint=.173+.549*cap+.082*wave+tops*.999;
      f.roof=2.958+.417*sin(edge-.08*t);
      f.shelf=.544*cap+.26*tops;
      f.rough=.228+.713*tops*conv;
   }else if(kind==3){
      vec2 q=p*vec2(.706,1.19);
      float r=length(q);
      float core=1.-smoothstep(3.61,5.93,r);
      float streak=.16*p.x+.34*cos(.423*p.x+2.27*p.y)+.73*sin(.17*t+.413*p.x);
      float filament=p.y-streak;
      float waves=cos(2.76*filament+.6*sin(.38*p.x-t*.46));
      float companion=ellipse(q,vec2(3.151,2.636),vec2(2.23,.991))+
         ellipse(q,vec2(4.62,-.457),vec2(2.28,.681))+.38*ellipse(q,vec2(-3.16,-4.63),vec2(3.121,1.11));
      if(eventMode==0){
         f.uv=mix(vec2(p.x*.43+sin(.37*t)*2.57,p.y*1.59+.24*waves),turn(.42*r-.14*t)*q,smoothstep(.01,.92,core));
         f.floorY=-1.31-1.64*core+.22*waves+companion*4.61;
         f.tint=.389-.52*core+.119*waves+companion*1.31;
         f.rough=.733-.377*core+.68*companion;
         f.roof=3.23+.68*sin(.78*q.y);f.shelf=.19+.79*companion;
      }else{
         float bands=pow(max(.0,.5+.5*waves),2.75);
         f.uv=vec2(.18*p.x+1.712*t,filament*2.37);
         f.floorY=-1.64+.16*p.y+bands*2.384;
         f.tint=.19+.81*bands;f.shelf=.68*bands;
         f.rough=.49+.238*waves;f.roof=3.32+.46*sin(1.61*filament);
      }
   }else if(kind==4){
      // Imaginary interacting pair. Charged condensation is swept up
      // along a bridge between the two opposing circulations.
      float r;
      vec2 q=twins(p,r);
      float wall=bell((r-3.266)*.82);
      float span=bell(.73*p.y+.326*sin(p.x+t*.39))*bell(.21*p.x);
      float arm=sin(2.27*r+3.*atan(q.x,q.y+.00001)-.29*t);
      f.uv=q+.23*arm;
      f.floorY=-1.839+2.976*wall+.77*arm-1.36*bell(.47*r);
      f.tint=.338+.348*wall+.213*arm+.759*span;
      f.shelf=eventMode==0?.36:.49+.51*span;
      f.roof=3.25+.43*arm-(eventMode==1?1.31:0.)*span;
   }else{
      float lane;
      f.uv=shear(p,lane);
      float curl=sin(.99*p.x-1.14*t+lane);
      float fold=bell(.814*(mod(lane+2.7,5.4)-2.7));
      f.floorY=-1.72+3.36*fold+.71*curl;
      f.roof=3.15-.71*curl-1.16*(1.-fold);
      f.tint=.21+.46*fold+.19*curl;f.shelf=eventMode==1?1.:.53;
      f.rough=eventMode==1?1.13:.71;
   }
   return f;
}
vec3 pigment(float k,vec3 shade,vec3 light){
   if(kind==0&&eventMode==0){
      vec3 rust=mix(vec3(.283,.031,.012),vec3(1.11,.281,.065),smoothstep(-.21,.63,k));
      return mix(rust,vec3(1.23,1.011,.739),smoothstep(.49,.982,k));
   }
   if(kind==1&&eventMode==0){
      return mix(mix(vec3(.024,.062,.071),vec3(.257,.508,.443),smoothstep(-.12,.56,k)),vec3(1.2,.902,.446),smoothstep(.597,.916,k));
   }
   if(kind==2)return mix(vec3(.04,.341,.477),vec3(.859,1.17,1.21),smoothstep(.13,.88,k));
   if(kind==3)return mix(mix(vec3(.007,.02,.12),vec3(.102,.261,.728),smoothstep(-.08,.63,k)),vec3(.791,.968,1.48),smoothstep(.563,.954,k));
   return mix(shade,light,smoothstep(-.29,1.,k));
}
vec3 deck(vec2 p,vec3 soot,vec3 sunlit){
   Air f=shapeAir(p);
   float bands=fractal(vec3(f.uv*.847,.047*t));
   float high=fractal(vec3(f.uv*2.718+2.631*bands,1.474*bands+.082*t));
   return pigment(f.tint+.641*(bands-.51)+.41*(high-.487),soot,sunlit)*(.51+.803*high);
}
float cloud(vec3 p,float lid,Air f){
   vec3 a=vec3(f.uv.x,p.y,f.uv.y);
   a.x+=.37*sin(p.y*2.1+t*.191);
   if(eventMode==1&&kind<2)a.y-=.618*t;
   // Retain world-space cumulus relief at flight level. Horizontal wind
   // shear forms streaks above it without flattening an entire storm wall.
   vec3 local=p+vec3(.117*t,0.,-.054*t);
   float detail=noise(local*.73+vec3(1.,0.,2.)*seed);
   float broad=mix(noise(a*.457+seed),detail,kind==0?.266:.16);
   float fine=noise(a*1.24+2.417*broad+.081*t);
   float billow=.617*broad+.383*fine;
   float bank=f.floorY+f.rough*4.923*(billow-.457)-p.y;
   float lid2=lid*f.shelf;
   float top=p.y-f.roof+2.694*(broad-.46)-12.*(1.-smoothstep(.083,.69,lid2));
   // Methane ice on Neptune appears in long, thin detached shelves.
   if(kind==3||kind==2){
      top=min(top,f.roof+.398+fine-p.y);
      float veil=.092-abs(p.y-.29*sin(2.14*f.uv.y)-1.747);
      top=max(top,veil-.21+.287*fine-(1.-lid)*2.67);
   }
   if(kind==0&&eventMode==0){
      // The platform passes beneath detached wisps at the top of the
      // dome. Negative space separates the filaments from the lower deck.
      float radius=length(p.xz*vec2(.751,1.197));
      float cap=1.-smoothstep(3.1,5.31,radius);
      float streamer=.39-abs(p.y-f.roof-.397*fine);
      float fill=smoothstep(.29,.69,.57*detail+.7*fine);
      top=max(top,streamer+.73*(fill-.56)-3.*(1.-cap*lid));
   }
   float inside=max(bank,top);
   if(inside<-.69)return 0.;
   float erosion=noise(a*2.18+fine*1.51)+.427*noise(local.zxy*5.64+detail);
   float feather=kind==2?.58:.87;
   return smoothstep(-.56,1.17,inside+feather*(erosion-.689));
}
`
