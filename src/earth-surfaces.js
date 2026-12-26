// Material calibration in metres. Photographs are stored in sRGB, their
// reference reflectance is linear. Normal and mask data are never gamma corrected.
function scan(id,span,key,amount,strength,rough=.86,metal=0,wrap=true){
 const [x,y]=Array.isArray(span)?span:[span,span]
 return {id,layer:[1/x,1/y,key,amount],strength,rough,metal,wrap}
}
export const surfaces={
 sand:scan('dune',3.47,.122,.72,.23,.93),
 limestone:scan('limestone',[5.67,4.36],.405,.98,.56,.84,0,false),
 sandstone:scan('sandrock',4.12,.417,.88,.39),
 oldstone:scan('ancient',[5.83,4.25],.16,.88,.54,.9,0,false),
 mosswall:scan('mosswall',[4.43,3.1],.141,.98,.59,.9,0,false),
 lichen:scan('lichen',3.43,.161,.87,.33),
 mossfloor:scan('litter',2.18,.124,.68,0),
 flagstone:scan('flagstone',4.74,.199,.93,.58,.84,0,false),
 plasterRed:scan('stucco',5.8,.172,.68,0,.79,0,false),
 shingle:scan('shingle',[4.6,4.07],.246,.84,.5,.61,.09,false),
 strata:scan('strata',10.38,.162,.65,.42),
 basalt:scan('basalt',5.8,.038,.78,.45),
 snow:scan('snow',3.74,.384,.7,.23,.7),
 ice:scan('snow',6.74,.384,.5,.19,.29,.04),
 glacier:scan('snow',23.4,.384,.69,.28,.57),
 alpine:scan('snow',17.43,.384,.49,.25,.73),
 lava:scan('basalt',3.4,.038,.68,.52),
 coral:scan('reefstone',1.14,.224,.69,.35,.78),
 bedrock:scan('reefstone',4.78,.224,.94,.44),
 bronze:scan('metal',2.31,.071,.39,0,.45,.57),
 steel:scan('metal',3.4,.071,.29,0,.39,.68),
 copper:scan('metal',5.7,.071,.63,0,.53,.47),
 brass:scan('metal',1.23,.071,.31,0,.32,.71),
 lacquer:scan('wood',[1.04,3.7],.134,.43,.13,.36,.065,false),
 timberDeck:scan('wood',[1.76,3.9],.134,.87,.44,.58,0,false)
}

// Layer long-range mineral structure and surface grain at different scales.
// Blended projections preserve the shape of cliff textures across overhangs.
export const photoLayer=type=>`
 if(scaleKey.x>0.){
    vec3 sampleRGB;
    vec3 detailSlope=vec3(0.);
    vec2 meter=scaleKey.xy;
    if(projectStone){
       vec2 uvX=p.zy*meter,uvY=p.xz*meter,uvZ=p.xy*meter;
       sampleRGB=texture2D(surfaceColor,uvX).rgb*w.x+
          texture2D(surfaceColor,uvY).rgb*w.y+texture2D(surfaceColor,uvZ).rgb*w.z;
       if(mapRelief>.001){
          vec2 sx=texture2D(surfaceNormal,uvX).rg*2.-1.;
          vec2 sy=texture2D(surfaceNormal,uvY).rg*2.-1.;
          vec2 sz=texture2D(surfaceNormal,uvZ).rg*2.-1.;
          detailSlope=vec3(0.,sx.yx)*w.x+vec3(sy.x,0.,sy.y)*w.y+vec3(sz,0.)*w.z;
          detailSlope-=N*dot(N,detailSlope);
          mineralSlope+=mapRelief*detailSlope;
       }
    }else{
       normalUV=uv*meter;
       sampleRGB=texture2D(surfaceColor,normalUV).rgb;
       if(mapRelief>.001)normalSlope=(texture2D(surfaceNormal,normalUV).xy*2.-1.)*mapRelief;
    }
    float lum=dot(sampleRGB,vec3(.228,.688,.084));
    vec3 variation=mix(vec3(lum),sampleRGB,.24)/scaleKey.z;
    albedo*=clamp(mix(vec3(1.),variation,scaleKey.w),vec3(.23),vec3(1.93));
    float dampMask=smoothstep(.26,.74,weather.r);
    tint*=.89+.19*dampMask;
    shine+=.074*clamp(1.-lum/scaleKey.z,-1.,1.);
    if(finish==${type.snow}||finish==${type.glacier}||finish==12){
       float crust=clamp(.96*lum/scaleKey.z,.22,1.);
       float lightThrough=pow(max(0.,dot(dayDir,normalize(p-cameraPosition))),4.);
       albedo*=mix(vec3(.61,.82,.98),vec3(1.),crust);
       localGlow+=vec3(.062,.116,.147)*lightThrough*max(0.,N.y)*smoothstep(-.1,.3,dayDir.y);
       if(finish==${type.glacier}){
          vec2 cut=vec2(p.x+.6*p.z,p.y*.57+p.z*.061);
          vec4 sheet=texture2D(detailMap,cut*.024+vec2(.17,.01)*weather.r);
          float fissure=(1.-smoothstep(.022,.097,sheet.g))*(1.-smoothstep(.35,.83,abs(N.y)));
          albedo=mix(albedo,vec3(.036,.247,.361),.74*fissure);
          tint*=.93+.12*sin(cut.y*1.9+sheet.r*7.);
       }
    }
    if(finish==${type.alpine}){
       vec3 m=p*.023;
       vec3 stone=texture2D(quarry,m.zy).rgb*w.x+texture2D(quarry,m.xz).rgb*w.y+texture2D(quarry,m.xy).rgb*w.z;
       float cover=dot(albedo,vec3(.25,.55,.2));
       float firn=smoothstep(.21,.68,cover+.29*(weather.r-.5)+.36*(abs(N.y)-.57));
       float rill=smoothstep(.32,.77,weather.r+.21*sand.r);
       vec3 shadowed=mix(vec3(.31,.44,.56),vec3(.98),rill);
       albedo=mix(albedo*(.51+.91*stone),mix(albedo,shadowed,.43),firn);
       float forward=pow(max(0.,dot(dayDir,normalize(p-cameraPosition))),6.);
       localGlow+=vec3(.14,.18,.23)*forward*firn*(.74+.42*weather.r);
       shine+=.077*firn;
    }
    if(finish==${type.strata}||finish==${type.sandstone}){
       float beds=p.y*.71+.18*weather.r+.34*sin(p.x*.048+p.z*.03);
       float grain=sin(6.28318*beds)*.078+sin(14.6*beds)*.037;
       tint+=grain*(1.-smoothstep(.08,.43,fwidth(beds)))*(1.-abs(N.y));
    }
    if(finish==${type.copper}){
       float patina=smoothstep(.24,.74,.54*weather.r+.24*sand.r+.22*lum/scaleKey.z);
       albedo*=mix(vec3(.68,.74,.81),vec3(1.14,1.31,1.17),patina);
       shine+=.137*(1.-patina);
    }
    if(finish==${type.mosswall}||finish==${type.lichen}){
       vec3 moss=vec3(.39,.55,.21);
       float humid=smoothstep(.42,.77,.27*sand.r+.73*weather.r+N.y*.19);
       albedo*=mix(vec3(1.),moss,humid*.8);
    }
 }
`
