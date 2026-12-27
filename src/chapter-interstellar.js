// Only the hardware is local to this chapter. The portal, relativistic
// transit, destination sky and lensed accretion disc use normal flight.
// Dimensions in the same units as the borrowed KITE hull (~14.1 long).
// -Z is forward. The open hangar deck lies between two armoured chines.
export function convoy(g,escortsOnly=false){
 const {group,scene,box,rod,wire,glint,mark,mat:m,hoop,pack,loft,turned,beam,stamp,tau}=g
 const squad=group(scene),ships=[],wings=[]
 squad.name='Expedition fleet'
 const half=Math.PI/2
 const drive=g.own(new g.ShaderMaterial({
    transparent:true,blending:g.AdditiveBlending,depthWrite:false,side:g.DoubleSide,
    uniforms:{time:{value:0},thrust:{value:.3}},
    vertexShader:`varying vec2 v;
    uniform float thrust;
    void main(){
       v=uv;
       vec3 p=position;p.y*=.86+thrust*.83;
       gl_Position=projectionMatrix*modelViewMatrix*vec4(p,1.);
    }`,
    fragmentShader:`varying vec2 v;uniform float time,thrust;
    void main(){
       float x=v.y;
       float phase=6.283185*v.x;
       float wave=.8+.12*cos(phase*13.+x*10.-time*2.)+.07*cos(phase*31.);
       float pulse=.77+.23*cos(27.*x-time*9.);
       float brightness=(.328+thrust*.39)*pow(1.-x,2.35)*wave*pulse;
       gl_FragColor=vec4(mix(vec3(.42,.87,1.),vec3(.064,.21,.97),smoothstep(.0,.64,x)),brightness);
    }`
 }))
 const hot=g.own(new g.ShaderMaterial({
    uniforms:drive.uniforms,
    vertexShader:`varying vec2 p;
    void main(){p=uv*2.-1.;gl_Position=projectionMatrix*modelViewMatrix*vec4(position,1.);}`,
    fragmentShader:`varying vec2 p;uniform float time,thrust;
    void main(){
       float r=length(p);
       if(r>1.)discard;
       float a=atan(p.y,p.x);
       float jet=smoothstep(.37,.93,.5+.5*cos(a*18.+sin(time*2.7+a)*.4));
       float ring=exp(-84.*abs(r-.842))+.54*exp(-64.*abs(r-.982));
       float core=exp(-5.*r*r)*(1.1+.09*cos(time*11.-4.*r));
       vec3 col=vec3(.009,.035,.08)+core*vec3(.89,1.71,2.04);
       col+=vec3(.068,.52,.91)*(ring+jet*smoothstep(.412,.57,r)*(1.-smoothstep(.67,.81,r)));
       gl_FragColor=vec4(col*(.87+thrust*.36),1.);
    }`
 }))
 function bell(parent,r,k,detailed){
    const o=group(parent)
    o.scale.setScalar(r)
    const profile=[[.68,-.9],[.86,-.71],[.87,-.32],[1.076,-.08],[1.092,.055],[.97,.082],
       [.91,.017],[.691,-.481],[.56,-.59]]
    turned(o,m.gunmetal,profile,undefined,detailed?40:20)
    if(detailed){
       for(const [i,z] of [-.62,-.41,-.23,-.072,.031].entries()){
          const radius=[.89,.91,.947,1.077,1.082][i]
          hoop(o,i===2?m.copper:m.steel,[0,0,z],radius,.039,null,tau,28)
       }
       for(let j=0;j<k;j++){
          const a=j*tau/k,x=Math.sin(a),y=Math.cos(a)
          beam(o,j%4?m.titanium:m.white,[.827*x,.827*y,-.69],[1.078*x,1.078*y,-.038],.077,.081)
          beam(o,m.copper,[.632*x,.632*y,-.456],[.927*x,.927*y,.028],.041,.054)
       }
       hoop(o,m.mint,[0,0,-.19],.806,.014,null,tau,32)
    }
    g.mesh(o,new g.PlaneGeometry(1.492,1.492),hot,[0,0,-.363])
    hoop(o,m.steel,[0,0,.062],1.01,.041,null,tau,detailed?30:16)
    return o
 }
 function wake(parent,x,y,z,r){
    const jet=group(parent,[x,y,z])
    const plume=new g.CylinderGeometry(.052*r,.76*r,4.98*r,18,1,true)
    plume.translate(0,2.49*r,0)
    g.mesh(jet,plume,drive,undefined,[half,0,0]).frustumCulled=false
    return glint(parent,[x,y,z+.096*r],0x57bcff,4.87*r)
 }
 function flagship(detailed){
    const body=new g.Group()
    // Continuous keel with a recessed sensor bow and a flared thrust block.
    loft(body,m.gunmetal,[[-249,4,3],[-206,13,10],[-137,25,15],[-80,23,18],[77,26,19],[134,35,21],[189,31,18],[209,23,17]],undefined,null,6)
    loft(body,m.titanium,[[-254,1.4,1.3,1],[-236,8,3.1,1],[-169,22,7.2,3],[-77,28,9.1,6],[52,26,7.8,7],[183,32,9,9]],undefined,null,5)
    loft(body,m.armor,[[-238,4,1.2,4],[-169,21,6.8,9],[-86,23,7.1,15],[-35,16,3,17]],undefined,null,3)
    loft(body,m.gunmetal,[[-141,16,1.2,-14],[-80,19,7,-15],[72,24,9,-18],[168,21,4,-13]],undefined,null,3)
    // Staggered bridge decks with a recessed band of illuminated portholes.
    for(let i=0;i<5;i++){
       const y=19+i*3.04,z=22+i*6.35,w=19-1.98*i
       loft(body,i===1?m.titanium:m.armor,[[z,w*.66,.8,y],[z+9,w,1.54,y],[69,w,1.54,y],[83-i*3,w*.61,.99,y]])
       for(const sign of [-1,1])box(body,m.windows,[sign*(w+.02),y+.03,(z+78)*.5],[.141,1.64,59-z])
       box(body,m.dark,[0,y,82.9-i*3],[w,1.488,.35])
    }
    for(let j=0;j<3;j++){
       const z=48+10*j,y=35+(j===1?17:7)
       rod(body,m.gunmetal,[0,28,z],[0,y,z],1.63,.47,8)
       rod(body,m.steel,[0,y,z],[0,y+4,z],.28,.105,8)
       box(body,j===1?m.warm:m.ice,[0,y+4,z],[.441,.57,.44])
       for(let k=0;k<3;k++)box(body,m.steel,[0,y-k*2.13,z],[8.3+k,.56,1.1])
    }
    for(const sign of [-1,1]){
       // Shoulder armour, maintenance galleries and heat pipes.
       const pts=(rows)=>rows.map(([z,w,h,y,x])=>[z,w,h,y,x*sign])
       loft(body,m.armor,pts([[-221,1.8,1.4,1,10],[-162,8,5.5,3,18],[-101,9.1,6.3,5,25],[-80,6.5,3.8,5,24]]),undefined,null,2.8)
       loft(body,m.titanium,pts([[-184,3,1.4,-5,14],[-108,9,5,-8,23],[84,8,5,-9,27],[151,4,3,-6,28]]),undefined,null,4.2)
       loft(body,m.dark,pts([[-99,3,3,3,26],[-74,7,12,3,25],[105,6,12,3,27],[147,4,4,3,29]]))
       for(let j=0;j<8;j++){
          const z=-86+24*j
          loft(body,j===6?m.titanium:m.armor,pts([[z,8.7,4.2,10,24],[z+4,11.3,5.1,10,24],[z+23.2,11.1,5.3,10,24]]))
          beam(body,m.steel,[sign*34,-10,z],[sign*35,8,z+9],1.596,1.88)
          box(body,m.windows,[32.52*sign,2.45,z+12],[.24,2.39,21.8])
          box(body,m.heat,[33*sign,-4.22,z+11],[.94,1.01,21.6])
          for(let q=0;q<5;q++)box(body,m.black,[sign*34.88,9.31,z+5+q*3.05],[.674,4.289,1.591],[.27,0,0])
       }
       for(const y of [-2.1,4.17])rod(body,y<0?m.copper:m.steel,[sign*33.13,y,-96],[sign*33.96,y,112],.456,.456,8)
       beam(body,m.orange,[sign*30,8,-116],[sign*31,8,-92],.61,3.09)
       // Open launch trench. The deck, roof and blast doors have real depth.
       const gallery=group(body,[sign*34,-.08,-11],[0,sign*half,0])
       box(gallery,m.black,[0,0,0],[65,13.52,5])
       for(const y of [-6.69,6.69]){
          box(gallery,m.titanium,[0,y,4],[68,1.16,13.6])
          box(gallery,m.armor,[0,y,10.64],[65,.868,1.65])
          for(let j=0;j<20;j++)box(gallery,j%5?m.ice:m.warm,[-30.4+j*3.2,y*.93,10.99],[1.19,.19,.221])
       }
       for(let i=-2;i<=2;i++){
          const x=i*13.03
          box(gallery,m.dark,[x,0,2.667],[11.78,9.58,.353])
          for(let j=0;j<7;j++)box(gallery,m.steel,[x,-3.4+j*1.119,2.94],[10.692,.19,.27])
          box(gallery,m.warm,[x,5.084,3],[8.417,.31,.169])
          for(const d of [-1,1])beam(gallery,m.orange,[x+5.74*d,-5.76,2.6],[x+5.74*d,5.91,8.734],.413,.62)
       }
       // Canted bow spars expose the inner service deck through a long slot.
       // The tapered upper and lower edges stay readable in silhouette.
       loft(body,m.gunmetal,pts([[-203,1,.78,1,17],[-148,3.6,3.2,3.74,33],[-111,3.8,4.4,4,39],[-64,2.5,2.08,5,37]]),undefined,null,4)
       loft(body,m.armor,pts([[-205,.48,.41,2,16.3],[-146,2.8,1.821,7.811,33.6],[-104,3.71,1.295,9.41,39.38],[-84,.68,.445,8.112,38]]),undefined,null,4)
       for(let i=0;i<5;i++){
          const z=-177+i*18,x=sign*(22+i*3.348)
          beam(body,m.steel,[x*.71,2,z-7],[x,4,z+4.008],1.868,2.54)
          if(detailed)beam(body,m.copper,[x*.81,.34,z-7],[x,2.69,z+4],.628)
       }
       beam(body,m.black,[sign*25,1.041,-158],[sign*40.3,3.15,-107],.968)
       beam(body,m.ice,[sign*36.8,4.116,-137],[sign*39.05,4.521,-124],.256,.276)
       if(detailed)for(let i=0;i<5;i++){
          const z=-191+19*i,x=sign*(12.58+1.29*i)
          const y=12.85+i*1.69
          loft(body,i===1?m.safety:m.titanium,pts([[z,1.34,.796,y-1.86,Math.abs(x)],[z+5,2.27,1.216,y-.74,Math.abs(x)+.4],[z+17.95,2.2,1.15,y,Math.abs(x)+1.01]]))
          beam(body,m.gunmetal,[x,y-5.341,z+3],[x,y,z+8],1.94,1.82)
          beam(body,m.steel,[x,y-2.641,z],[x+sign*2.112,y-.629,z+17],.641,.781)
       }
       // Twin propellant spines, insulated service looms and radiator gills.
       loft(body,m.gunmetal,pts([[58,2,2,8,46],[111,5,6.7,9,59],[162,6,6.6,9,60],[186,2,2,7,53]]),undefined,null,3)
       for(let j=0;j<5;j++){
          const z=99+j*12.94,x=56.76+Math.min(j,2)*1.33
          loft(body,j===1?m.safety:m.armor,pts([[z,3.4,.94,13,x],[z+2.5,5.063,1.15,15.43,x],[z+12,4.71,1.189,15.58,x]]))
          if(detailed)for(let q=0;q<3;q++){
             beam(body,m.black,[sign*(x+4.1),3.541,z+q*3],[sign*(x+6.14),12.37,z+5.63+q*3],.78,1.848)
          }
       }
       for(const d of [-1,1])beam(body,m.copper,[sign*(60+d*1.53),3,111],[sign*(57+d*1.53),3,164],.624)
       // Small-scale details stop the hangar wall reading like a single slab.
       if(detailed){
          for(let i=0;i<13;i++){
             const z=-82+i*14.235
             beam(body,m.dark,[sign*22,14.71,z],[sign*32,13.748,z+4.381],.864,3.32)
             beam(body,m.steel,[sign*22,15.32,z],[sign*32.4,14.39,z+4.381],.679,1.061)
             box(body,m.gunmetal,[sign*32.59,-10.15,z],[3.84,5.482,13.83],[0,0,sign*.454])
             box(body,m.titanium,[sign*34.31,-9.437,z],[.816,4.563,12.89],[0,0,sign*.454])
             for(let j=-2;j<=2;j++)box(body,j===-2&&i%3===1?m.safety:m.steel,[sign*34.173,-8.261,z+j*2.427],[1.581,.587,1.916])
             if(i%3===0)box(body,m.warm,[sign*35.47,-9,z],[.28,.514,4.61])
          }
          for(const x of [25,28,31]){
             rod(body,x===28?m.copper:m.steel,[sign*x,15.5,-76],[sign*x,15.738,61],.421,.328,7)
          }
          for(const y of [-5.66,5.66]){
             box(gallery,m.black,[0,y,9.17],[63.24,.419,2.341])
             for(let k=0;k<32;k++){
                const x=k*1.962-30.41
                box(gallery,k%4?m.titanium:m.safety,[x,y,10.37],[1.55,.456,.367],[0,0,-.17])
                box(gallery,k%3?m.ice:m.warm,[x,y*.958,10.46],[.68,.085,.181])
             }
          }
          for(const i of [-1,1]){
             const x=i*13.03
             box(gallery,m.black,[x,-.51,3.35],[10.78,9.15,.66])
             box(gallery,m.windows,[x,2.26,3.72],[9.68,.967,.125])
             for(let j=0;j<3;j++){
                box(gallery,m.gunmetal,[x+.17,-2.47+j*1.93,4.343],[9.489,.784,1.751])
                box(gallery,m.steel,[x,-2.47+j*1.931,5.125],[8.67,.411,.387])
                box(gallery,m.ice,[x+2.91,-2.414+j*1.931,5.34],[.79,.14,.095])
             }
             beam(gallery,m.titanium,[x-4.94,-4.31,5.42],[x-4.06,4.73,7.79],.654,.559)
          }
       }
       // A swept twin boom carries an outboard drive and radiator blades.
       loft(body,m.gunmetal,pts([[46,6,1,0,28],[93,17,5,2,40],[174,16,8,1,41],[193,9,4,0,39]]),undefined,null,2)
       loft(body,m.titanium,pts([[59,2,2,5,35],[109,12.2,11,7,45],[169,12.9,13,7,46],[198,11,10,6,46]]),undefined,null,2.6)
       loft(body,m.armor,pts([[71,2,1,8,38],[114,9,4,16,45],[163,10,4,17,46],[180,8,1.8,14,46]]),undefined,null,2.4)
       for(let j=0;j<13;j++){
          const z=108+j*5.31
          beam(body,j%4?m.gunmetal:m.copper,[sign*52,1,z],[sign*68,-9,z+9],1.127,3.96)
       }
       for(const x of [11,19,26,33]){
          rod(body,m.black,[x*sign,15,103],[x*sign,15,186],1.72,1.41,8)
          rod(body,m.steel,[x*sign,16.8,103],[x*sign,16.8,186],.628,.528,8)
       }
       for(let j=0;j<8;j++){
          const z=96+j*11
          beam(body,j===6?m.orange:m.titanium,[sign*2,20,z],[sign*41,18,z+18],1.785,2.88)
       }
       for(const y of [-12,12]){
          rod(body,m.dark,[sign*16,y,178],[sign*16,y,207],12.7,12.08,16)
          for(let i=0;i<5;i++)hoop(body,i===1?m.copper:m.steel,[sign*16,y,186+i*4.37],12.46-i*.12,.745,null,tau,24)
          bell(body,11.2,16,detailed).position.set(sign*16,y,216)
       }
       bell(body,9.94,16,detailed).position.set(sign*46,6,205)
       bell(body,5.5,12,detailed).position.set(sign*39,-10,194)
       beam(body,m.dark,[sign*13,8,186],[sign*43,-9,188],6,7)
       rod(body,m.steel,[sign*46,6,176],[sign*46,6,197],12.3,10.81,18)
       rod(body,m.dark,[sign*39,-10,170],[sign*39,-10,190],6.4,5.72,16)
       box(body,m.orange,[sign*46,21.05,144],[10.7,.41,5.362])
       // Forward optical outriggers and ventral sensor blades.
       for(const y of [1,5]){
          beam(body,m.steel,[sign*14,y,-163],[sign*10,y,-233-y*2],.628,.583)
          box(body,m.ice,[sign*10,y,-233-y*2],[.79,.69,1.296])
       }
       loft(body,m.gunmetal,pts([[86,2,2,-13,14],[115,3,11,-20,16],[173,1.52,19,-24,19],[188,1,4,-17,17]]),undefined,null,3)
       beam(body,m.titanium,[sign*16,-29,115],[sign*19,-42,173],2.189,2.37)
       for(let k=0;k<8;k++){
          const z=118+k*6.63,x=sign*(18+k*.31)
          beam(body,k===5?m.safety:m.titanium,[x,-27-k*1.46,z],[x,-19,z+6.119],.954,3.144)
       }
    }
    bell(body,5.93,10,detailed).position.z=216
    rod(body,m.steel,[0,0,197],[0,0,211],6.6,6.41,20)
    return pack(body)
 }
 const hull=!escortsOnly&&flagship(true),cruiser=!escortsOnly&&flagship(false)
 // Smaller line ships are still at least four pilot hulls long. Two
 // staggered squadrons use shared geometry at every range.
 function escort(long){
    const o=new g.Group(),dy=long?1:-1
    loft(o,m.titanium,[[-42,.37,.42],[-29,3.7,2.2],[-2,5.26,3.33],[26,6.35,4.31],[34,5.85,3.74]])
    loft(o,m.armor,[[-33,2.2,.55,1.5],[-11,4.197,1.737,3.59],[9,3.74,1.14,4.28],[18,2.7,.92,3.27]])
    for(const side of [-1,1]){
       const x=side*(long?9.4:6.35)
       beam(o,m.dark,[0,0,-18],[x,dy*2.9,22],2.77,2.34)
       beam(o,m.armor,[x*.45,0,-4],[x*1.48,dy*2.91,26],3.6,1.51)
       rod(o,m.steel,[x,dy*2.6,9],[x,dy*2.6,32],1.49,2.91,8)
       rod(o,m.dark,[x,dy*2.6,30],[x,dy*2.6,33.4],3.37,3.022,10)
       rod(o,m.mint,[x,dy*2.6,33.47],[x,dy*2.6,34.18],2.15,1.7,10)
       box(o,m.warm,[x*1.45,dy*2.99,26],[.45,.61,.86])
       if(long)beam(o,m.copper,[x*.56,-2,1],[x,-9,29],1.03,2.61)
    }
    rod(o,m.steel,[0,0,27],[0,0,36],4.94,3.76,12)
    rod(o,m.ice,[0,0,36],[0,0,37],3.136,2.431,12)
    return o
 }
 for(const side of [-1,1]){
    const formation=group(squad)
    for(const type of [0,1]){
       const poses=[]
       for(let j=0;j<8;j++){
          const rank=j>>1,col=(j%2)+type*2
          const z=386+rank*218+col*68
          const x=side*(46+rank*61+col*92),y=(col%2?1:-1)*(73+rank*35+type*19)
          poses.push([x,y,z*-1,0,-side*.053,side*.096,.78+.077*col+.039*rank])
       }
       stamp(formation,escort(type),poses)
    }
    wings.push(formation)
 }
 const layout=escortsOnly?[]:[[-106,5,-329,1],[114,-21,-407,.741],[-185,84,-856,.573],[208,70,-795,.61]]
 for(const [j,[x,y,z,k]] of layout.entries()){
    const ship=group(squad),main=(j?cruiser:hull).clone(),jets=[]
    main.scale.setScalar(k);ship.add(main)
    ship.name='Meridian 0'+(j+1)
    for(const side of [-1,1]){
       for(const [ox,oy,oz,r] of [[16,-12,216,11.2],[16,12,216,11.2],[46,6,205,9.94],[39,-10,194,5.5]]){
          jets.push(wake(ship,side*ox*k,oy*k,oz*k,r*k))
       }
       mark(main,'M R   /   0'+(j+1),[side*35.5,11.3,-55],25.8,5.72,[0,side*half,0],'#333a41','#c3c6c4')
       if(j%2){
          // Pick up the cruisers by their two canted dorsal radiators.
          loft(main,m.gunmetal,[[26,1.67,3,14,side*24],[89,2.41,21,26,side*32],[138,1.11,4,19,side*37]])
          beam(main,m.armor,[side*24,15,26],[side*32,46,89],3.15,2.48)
       }
    }
    jets.push(wake(ship,0,0,216*k,5.93*k))
    ships.push({ship,jets,x,y,z})
 }
 return {squad,lead:ships[0]?.ship,move(t,f,thrust,run,gate=false){
    drive.uniforms.time.value=t;drive.uniforms.thrust.value=thrust
    const shift=gate?280:0
    for(const [j,{ship,jets,x,y,z}] of ships.entries()){
       const sign=Math.sign(x),i=j>>1
       const ahead=g.s(run,.052*j,.81+.052*j)
       const distance=gate?6300:1860
       ship.position.set(x+sign*(i?124:29)*f+sign*shift*.27,
          y+f*(i?28:-5)+1.74*Math.sin(t*.216+j),z-shift-ahead*distance)
       ship.rotation.set(.009*Math.cos(.19*t+j),sign*.029,sign*(.044-.061*f))
       for(const jet of jets)jet.power.value=.49+thrust*.98+.051*Math.sin(23*t+j)
       ship.visible=true
    }
    for(const [j,wing] of wings.entries()){
       wing.position.set((j?1:-1)*(43*f+shift*.21),4*Math.cos(t*.174+j),-shift-run*(gate?5430:2400))
       wing.rotation.z=(j?1:-1)*f*.217
    }
 }}
}
function gateRig(g){
 const {group,box,rod,hoop,batch,mat:m,tau,glint}=g
 const gate=group(g.scene),rows=[]
 for(let i=0;i<3;i++){
    const pivot=group(gate,[0,0,(i-1)*2.5]),wheel=group(pivot)
    const r=66+i*5.72
    hoop(wheel,m.dark,[0,0,0],r,1.494,null,tau,164)
    hoop(wheel,m.steel,[0,0,1.22],r,1.04,null,tau,164)
    hoop(wheel,m.mint,[0,0,2.18],r,.267,null,tau,164)
    const sparks=[]
    const sled=new g.Group(),clamps=[]
    // One collimator with coolant manifolds and aperture vanes per sector.
    g.loft(sled,m.titanium,[[-3.24,2.63,1.83],[-1.22,4.42,2.217],[1.23,4.321,2.16],[2.92,3.173,1.69]])
    box(sled,m.black,[0,0,2.957],[5.871,2.553,.156])
    for(let j=-3;j<=3;j++){
       box(sled,j===0?m.mint:m.ice,[j*.697,0,3.173],[.204,1.68,.169])
       box(sled,m.steel,[j*.697+.32,0,3.156],[.31,2.371,.383])
    }
    for(const d of [-1,1]){
       g.beam(sled,m.armor,[d*2.911,1.91,2.73],[d*4.611,1.087,-1.638],.437,.683)
       rod(sled,m.copper,[d*3.53,0,-2.173],[d*3.53,0,2.723],.437,.319)
       for(const side of [-1,1]){
          g.beam(sled,m.steel,[d*3.68,side*1.71,1.541],[d*9.61,-.654,-1.72],.312)
          g.beam(sled,m.gunmetal,[d*3.68,side*1.71,-1.541],[d*9.61,-.654,1.72],.347)
       }
       box(sled,m.orange,[d*2.441,1.926,.136],[1.098,.715,3.726])
    }
    for(let k=0;k<24;k++){
       const a=tau*k/24,u=Math.sin(a),v=Math.cos(a)
       clamps.push([r*u,r*v,0,0,0,-a])
       if(k%3===0){
          rod(wheel,m.titanium,[r*u,r*v,0],[(r-5.67)*u,(r-5.67)*v,1.09],1.247,.521)
          sparks.push(glint(wheel,[(r-3)*u,(r-3)*v,4.122],0x6acfff,10.4*g.systems[0].gate.r/66))
       }
    }
    g.stamp(wheel,sled,clamps)
    batch(wheel)
    rows.push({pivot,wheel,sparks})
 }
 // A segmented energy curtain lines the mouth. No flat opaque portal.
 const rays=group(gate)
 for(let j=0;j<16;j++){
    const a=tau*j/16
    const points=[]
    for(let i=0;i<12;i++){
       const v=i/11,r=63-14*Math.sin(v*Math.PI)
       points.push([r*Math.sin(a+v*.81),r*Math.cos(a+v*.81),7.61*Math.sin(v*Math.PI)])
    }
    g.wire(rays,j%2?m.mint:m.ice,points,.124)
 }
 batch(rays)
 return {gate,move(t,aligned,energy){
    for(const [j,{pivot,wheel,sparks}] of rows.entries()){
       pivot.rotation.set((j-1)*(1-aligned)*.736,(j===1?.561:-.134)*(1-aligned),0)
       wheel.rotation.z=(j===1?-.136:.079)*t
       for(const [i,glow] of sparks.entries())glow.power.value=energy*(.97+.42*Math.sin(5*t+i))
    }
    rays.visible=energy>.075
    rays.rotation.z=-t*.42
    rays.scale.setScalar(1-.28*(1-energy))
 }}
}
function extractors(g){
 const {group,box,hoop,rod,mesh,mat:m,batch,tau,nadir}=g
 const root=group(g.scene),sets=[],rnd=g.seeded(724)
 root.quaternion.setFromUnitVectors(g.up,nadir.normal)
 for(const sign of [-1,1]){
    const wheel=group(root,[0,sign*294,0])
    const y=sign*296
    for(const k of [-1,1]){
       hoop(wheel,k<0?m.steel:m.orange,[0,k*11,0],129,3.28,[Math.PI/2,0,0],tau,108)
       hoop(wheel,m.mint,[0,13.9*k,0],129,1.223,[Math.PI/2,0,0],tau,108)
    }
    const arm=new g.Group(),positions=[]
    g.loft(arm,m.titanium,[[-34,3.21,5.17],[-7.81,9.6,14.8],[6.88,10.23,16.4],[12.37,6.96,12.96]])
    box(arm,m.black,[0,0,12.33],[12.49,22.713,1.306])
    for(let j=0;j<9;j++)box(arm,j%4?m.steel:m.mint,[0,j*2.344-9.427,13.417],[11.96,1.173,1.893],[.292,0,0])
    for(const d of [-1,1]){
       rod(arm,m.copper,[d*10,0,-7.97],[d*10,0,8.413],3.65,3.29,16)
       g.beam(arm,m.armor,[d*7,10,0],[d*12,-11,-22],2.58)
       rod(arm,m.steel,[0,d*10.94,0],[0,0,-73],1.21)
       for(let j=0;j<5;j++){
          const z=-22-j*9
          g.beam(arm,m.titanium,[0,d*8+j*.04,z],[0,-d*6,z-11],1.109)
       }
       rod(arm,m.gunmetal,[d*2,0,-54],[d*2,0,-88],3.16,2.19)
    }
    rod(arm,m.gunmetal,[0,0,-79],[0,0,-86],5.27,6.38)
    for(let i=0;i<4;i++)hoop(arm,i%2?m.copper:m.steel,[0,0,-68-i*4],5.736,.87,null,tau,16)
    rod(arm,m.warm,[0,0,-86],[0,0,-86.77],5.56)
    for(let n=0;n<18;n++){
       const a=n*tau/18
       positions.push([129*Math.sin(a),0,129*Math.cos(a),0,a])
    }
    g.stamp(wheel,arm,positions)
    batch(wheel)
    // Photons are already traced by the native sky pass. The speculative
    // engineering starts outside the shadow and collects two particle beams.
    const plume=group(root,[0,0,0],[sign===1?0:Math.PI,0,0])
    const amount=Math.floor(7900*g.quality.particles),pos=[]
    for(let i=0;i<amount;i++)pos.push(rnd(),rnd()*tau,rnd())
    const geo=new g.BufferGeometry()
    geo.setAttribute('position',new g.Attribute(pos,3))
    const uniforms={tm:{value:0},load:{value:0}}
    const mat=new g.ShaderMaterial({uniforms,transparent:true,depthWrite:false,blending:g.AdditiveBlending,
       vertexShader:`uniform float tm,load;varying float f;varying float q;
       void main(){
          q=fract(position.x+tm*(.62+.15*position.z));
          float a=position.y+5.2*q+tm*1.7;
          float width=(3.+23.*q+6.*sin(9.*q))*position.z;
          width+=load*smoothstep(.61,.93,q)*(50.-width);
          vec3 p=vec3(cos(a)*width,mix(13.,168.,q),sin(a)*width);
          p.y+=141.;
          gl_Position=projectionMatrix*modelViewMatrix*vec4(p,1.);
          gl_PointSize=1.2+2.1*(1.-position.z);
          f=(.38+.62*load)*smoothstep(.0,.18,q)*(1.-smoothstep(.82,1.,q));
       }`,
       fragmentShader:`varying float f,q;
       void main(){float d=length(gl_PointCoord-.5);
          gl_FragColor=vec4(mix(vec3(.88,.44,.28),vec3(.19,.87,1.),q),f*(1.-smoothstep(.04,.5,d))*.49);}`})
    const beam=new g.Points(geo,mat);beam.frustumCulled=false;plume.add(beam)
    const glow=g.glint(root,[0,y,0],0x89ddff,141)
    const pulses=[]
    for(let j=0;j<3;j++)pulses.push(hoop(plume,m.mint,[0,244,0],23,.557,[Math.PI/2,0,0]))
    sets.push({wheel,sign,uniforms,glow,pulses})
 }
 return {root,move(t,load){
    for(const {wheel,sign,uniforms,glow,pulses} of sets){
       wheel.rotation.y=sign*t*(.033+load*.074)
       uniforms.tm.value=t;uniforms.load.value=load
       glow.power.value=.37+.68*load+.091*Math.sin(t*13)
       for(let i=0;i<pulses.length;i++){
          const u=(i/3+t*.5)%1
          pulses[i].visible=load>.16;pulses[i].position.y=191+u*100
          pulses[i].scale.setScalar(.15+u*u*1.912)
       }
    }
 }}
}
export function build(g){
 const {V,FlightDynamics,Jump,systems,nadir,s,clamp,panel,look,cue,flash,view,orbit,ambience}=g
 const sim=new FlightDynamics(),gate=systems[0].gate,craft=g.kite()
 const fleet=convoy(g),rig=gateRig(g),harvest=extractors(g)
 const world=g.earth(3720,[-1550,-3080,-5120]),glow=new V(-.62,.76,.13)
 const dir=new V(),camera=g.camera,focus=new V(),eye=new V()
 // The artificial rings frame the full-size optical mouth. The pilot, the
 // flotilla and the engineering now all use the same depth scale.
 rig.gate.scale.setScalar(gate.r/66)
 let skim=false,elapsed=0
 const toggleView=()=>{skim=!skim;elapsed=0;look.home();flash(.34);labels()}
 const hullView=()=>[skim?'cvFleetView':'cvAlongside',toggleView,'KeyC']
 const start=gate.centre.clone().add(new V(0,0,gate.r*3.69))
 const origin=new V(),entry=new V(),orientation=new g.Quat(),course=new V()
 let mode,age=0,open=0,sync=0,delta=false,formation=1,jump=null,phase='',active=false,charge=0,rotate=true,angle=0
 const skip=f=>['cvSkip',f],free=['cvCruise',()=>g.go('free-sirius')]
 const returnTrip=['cvJumpBack',()=>g.go('solar')]
 const command=[ 'cvTransitNow',()=>set('passage') ]
 function formationKey(){return [delta?'cvFormB':'cvFormA',()=>{delta=!delta;labels()},'KeyG']}
 function labels(){
    if(mode==='earth')panel('cvFleet','cvDrag',[['cvCast',()=>set('depart')],['cvEmbark',()=>g.start('carrier'),'KeyE'],formationKey(),hullView(),['cvFrame',look.home,'KeyR']])
    if(mode==='depart')panel('cvStarsSub','cvScale',[skip(()=>set('gate'))])
    if(mode==='gate')panel('cvRing','cvScale',[['cvAlign',()=>set('sync')],formationKey()])
    if(mode==='sync')panel('cvStep','cvScale',[skip(()=>set('aligned'))])
    if(mode==='aligned')panel('cvRing','cvStarsSub',[['cvOpen',()=>set('charge')],formationKey()])
    if(mode==='charge')panel('cvOpen','cvRing',[skip(()=>set('ready'))])
    if(mode==='ready')panel('cvStarsSub','cvDrag',[command,formationKey(),['cvFrame',look.home,'KeyR']])
    if(mode==='passage')panel(phase,'cvStarsSub',[skip(()=>set('arrival'))])
    if(mode==='arrival')panel('cvArrive','cvDrag',[
       ['cvSeekBH',()=>set('coast')],hullView(),free,returnTrip,g.next])
    if(mode==='coast')panel('cvPlantBH','cvScale',[skip(()=>set('collect'))])
    if(mode==='collect')panel('cvPlantBH',active?'cvEnergized':'cvScale',[
       [active?'cvStandby':'cvConnect',()=>{active=!active;cue(active?'align':'click');labels()}],
       [rotate?'cvStop':'cvOrbitBH',()=>{rotate=!rotate;labels()},'KeyX'],
       ['cvDiveBH',()=>g.go('blackhole')],free,returnTrip,g.next])
 }
 function set(next){
    if(skim)flash(.45)
    skim=false;elapsed=0;age=0;mode=next;look.home()
    craft.root.position.set(0,0,0)
    camera.near=.36
    if(mode==='earth'){sim.system=0;ambience(.58,0,.14)}
    if(mode==='depart'){cue('ignition');ambience(.94,0,.85)}
    if(mode==='gate'){
       flash(.9);sim.system=0;sim.pos.copy(start);sim.vel.setScalar(0)
       sync=0;open=0;ambience(.63,0,.24)
    }
    if(mode==='sync')cue('align')
    if(mode==='aligned'){sync=1;cue('click')}
    if(mode==='charge')cue('fold')
    if(mode==='ready'){open=1;cue('arrival')}
    if(mode==='passage'){jump=new Jump(sim);phase=jump.phase;cue('ignition')}
    if(mode==='arrival'){
       if(!jump?.done)flash(.92,'#b3d1ef')
       sim.system=1;sim.pos.copy(g.exitPoint(systems[1]));sim.vel.setScalar(0)
       sim.renderQ.identity();craft.root.quaternion.identity();jump=null
       cue('arrival');ambience(.49,0,.11)
    }
    if(mode==='coast'){entry.copy(sim.pos);cue('align')}
    if(mode==='collect'){cue('arrival');ambience(.64,0,.13)}
    labels()
 }
 function formationCamera(t,run=0){
    const width=clamp(1.38/camera.aspect,1,2.95)
    const yaw=look.yaw,pitch=look.pitch
    if(skim){
       // Pilot passes the drive collars, the open hangar and finally the
       // sensor bow. Hold station relative to the leader as formation changes.
       const lead=fleet.lead,along=.5-.5*Math.cos(elapsed*.19)
       const p=craft.root.position
       p.set(88-27*s(along,.49,.97),8.7+8.2*Math.sin(.26*elapsed),273-along*565)
       p.applyQuaternion(lead.quaternion).add(lead.position).add(fleet.squad.position)
       craft.root.quaternion.copy(lead.quaternion)
       const a=.882+yaw,h=clamp(.313+pitch,-1.15,1.25)
       const r=clamp(36*width/look.zoom,22,67)
       eye.set(Math.sin(a)*r*Math.cos(h),Math.sin(h)*r+3,Math.cos(a)*r).add(p)
       // Keep the orbit camera on the outside of the flight deck.
       eye.x=Math.max(eye.x,lead.position.x+75-29*s(along,.55,.68))
       focus.set(-7,3,-9).add(p)
       view(eye,focus,54,-.052)
       g.light(p,glow,92)
       return
    }
    craft.root.position.setScalar(0);craft.root.quaternion.identity()
    // On a phone the two near ships otherwise fall off opposite edges.
    // Bank the whole formation as one unit, retaining real hull sizes and
    // escort separations. Only the wide shot needs this staging.
    const narrow=s(1.75-camera.aspect,0,1.2)
    fleet.squad.rotation.z=-1.11*narrow*(1-run)
    fleet.squad.position.z-=clamp((1.77-camera.aspect)*210,0,260)*(1-run)
    const z=clamp(look.zoom,.54,1.72)
    const dist=(99-54*run)*width/z
    const aim=Math.min(1,dist/85)
    orbit([-3*aim,6.15*aim,-25*aim],yaw+(.154+.016*Math.sin(.146*t+.25))*(1-run)*(1-narrow),
       clamp(.178-.166*Math.sqrt(narrow)+pitch,-1.17,1.26),dist,51+17*run,-.039*(1-run))
    g.light(fleet.lead.getWorldPosition(focus),glow,169)
 }
 function local(t,dt){
    const r=mode==='depart'?s(age,0,9.8):0
    if(mode==='depart'&&age>=9.8){set('gate');return false}
    world.update(t,glow)
    fleet.move(t,formation,.15+r,r)
    formationCamera(t,r)
    craft.power(1.26+r*2,t)
    return true
 }
 function overGate(t){
    if(mode==='sync'){
       sync=s(age,0,6.65)
       if(sync===1)set('aligned')
    }
    if(mode==='charge'){
       open=s(age,.01,7.41)
       if(open>=.5&&open<.54)flash(.71,'#b8f0ff')
       if(open===1)set('ready')
    }
    if(mode==='sync'||mode==='charge')g.meter('SOL   ⇄   SIRIUS     '+Math.round(100*(mode==='sync'?sync:open))+' %')
    fleet.move(t,formation,.4,0,true)
    rig.move(t,sync,open)
    rig.gate.position.subVectors(gate.centre,sim.pos)
    const width=clamp(.91/camera.aspect,1,1.51)
    orbit([0,2.95,-5.24],clamp(look.yaw,-1.43,1.43),clamp(.145+look.pitch,-.89,1.11),29*width/Math.min(look.zoom,1.61),52)
    craft.power(.83+open*.33,t)
 }
 function crossing(t,dt){
    const before=jump.mode,prev=jump.light?.t??-100
    jump.step(sim,dt)
    if(before==='approach'&&jump.inTransit)cue('transit')
    if(jump.light&&prev<3.25&&jump.light.t>=3.25)cue('fold')
    if(jump.light&&prev<7.45&&jump.light.t>=7.45)cue('release')
    if(phase!==jump.phase){phase=jump.phase;labels()}
    if(jump.done){set('arrival');return}
    g.meter('SOL   ⇄   SIRIUS     '+Math.round(jump.progress*100)+' %')
    jump.camera(camera,craft.root,sim)
    const flow=jump.inTransit?1:jump.u
    craft.power(1+flow*2,t);ambience(.88,0,.51+.45*flow)
    fleet.move(t,formation,1,clamp(flow*2.06,0,1),true)
    fleet.squad.visible=!jump.inTransit&&flow<.56
    rig.gate.visible=!jump.inTransit
    rig.gate.position.subVectors(gate.centre,sim.pos)
    rig.move(t,1,1)
 }
 function rendezvous(t){
    craft.power(.81,t)
    const u=s(age,0,6.5)
    fleet.move(t,formation,.57,0)
    fleet.squad.position.z=-(1-u)*372
    formationCamera(t)
 }
 function polar(t,dt){
    const coast=mode==='coast'
    const u=coast?s(age,0,12):1
    if(!coast&&rotate)angle+=.042*dt
    const yaw=angle-.18+look.yaw,el=clamp(.109+look.pitch*.56,-.56,.56)
    const range=clamp(21.7*clamp(.95/camera.aspect,1,1.58)/look.zoom,14.51,53)
    course.setFromSphericalCoords(nadir.r*range,Math.PI/2-el,yaw).add(nadir.centre)
    sim.pos.lerpVectors(entry,course,u)
    const to=dir.subVectors(nadir.centre,sim.pos)
    harvest.root.position.copy(to)
    charge=g.damp(charge,active?1:0,1.24,dt)
    harvest.move(t,charge)
    const target=to.normalize()
    orientation.setFromUnitVectors(focus.set(0,0,-1),target)
    if(coast)orientation.slerp(new g.Quat(),1-s(age,0,2.63))
    craft.root.quaternion.copy(orientation);craft.power(coast?1.4:.61,t)
    const a=clamp(.94/camera.aspect,1,1.73)
    const side=Math.min(1,camera.aspect/1.4)*u
    eye.set(7.2*side,6.64,25).multiplyScalar(a).applyQuaternion(orientation)
    focus.set(3.5*side,3.18,-3.3).applyQuaternion(orientation)
    view(eye,focus,55)
    g.light(origin,target)
    g.sun.color.set(0xffb57b);g.sun.intensity=4.76
    if(coast){
       ambience(.77,0,.83-.69*u)
       if(u===1)set('collect')
    }else g.meter('NADIR   /   '+Math.round(100*charge)+' %')
 }
 set(g.entry==='arrival'?'arrival':'earth')
 return {get mode(){return mode},get space(){
    return g.sky.visible?null:{sim,jump,shutter:open<.5&&sim.system===0}
 },tick(dt,t){
    age+=dt;elapsed+=dt
    formation=g.damp(formation,delta?0:1,1.47,dt)
    fleet.squad.visible=true;fleet.squad.position.z=0;fleet.squad.rotation.z=0
    harvest.root.visible=rig.gate.visible=false
    if(['earth','depart'].includes(mode)&&local(t,dt))return g.scene
    g.sky.visible=world.obj.visible=false;camera.far=g.spaceFar
    if(mode==='passage')crossing(t,dt)
    if(mode==='arrival')rendezvous(t)
    else if(mode==='coast'||mode==='collect'){
       harvest.root.visible=true;fleet.squad.visible=false
       polar(t,dt)
    }else if(mode!=='passage'){
       rig.gate.visible=true;overGate(t)
    }
    if(mode!=='coast'&&mode!=='collect'){
       const arrived=mode==='arrival'
       const here=arrived?(skim?craft.root.position:fleet.lead.getWorldPosition(focus)):origin
       g.light(here,dir.subVectors(systems[sim.system].star.centre,sim.pos),arrived?(skim?92:169):21)
       g.sun.color.set(sim.system?0x8cbeff:0xffdfba)
    }
    return g.scene
 }}
}
