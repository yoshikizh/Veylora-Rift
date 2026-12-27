// A reversible, speculative time study. No buildings are added to the
// normal island, and historical destinations keep their original terrain.
const liftX=17,liftZ=-81
const liftFloor=17.6,portHeight=531
// Kept separate from the transport rail: both cars use the same drive
// spacing and window height below the clouds and in the orbital scene.
function car(g,parent){
 const {group,box,rod,hoop,mesh,mark,pack,mat:m,loft,beam,wire,consolePanel,tau}=g
 const pod=group(parent),shell=group(pod),half=Math.PI/2
 pod.name='Pelican 03 / climber'
 // A tapered pressure vessel, split across the observation deck. The
 // octagonal shoulders carry the loads past the forward windows.
 for(const sign of [-1,1]){
    const end=sign<0?-1:1
    const drum=group(shell,[0,0,0],[-end*half,0,0])
    loft(drum,m.gunmetal,[[1.62,3.04,3.56],[2.15,3.5,3.9],[6.47,3.61,3.72],[8.5,3,3.21],[10.5,2.46,2.441]])
    loft(drum,m.armor,[[2.13,3.44,3.95],[2.73,3.86,4.12],[4.61,3.84,4.1],[5.08,3.536,3.95]])
    loft(drum,m.titanium,[[5.59,3.73,3.92],[7.47,3.733,3.76],[9.685,2.651,2.78]])
    loft(drum,m.orange,[[5.09,3.61,3.899],[5.465,3.689,3.911]])
    for(let j=0;j<6;j++){
       const a=(j-2.5)*.48,x=Math.sin(a),z=Math.cos(a)
       const housing=group(shell,[x*3.73,sign*7.19,z*3.76],[sign*-.16,a,0,'YXZ'])
       box(housing,m.dark,[0,0,0],[1.28,3.04,.53],null,.12)
       for(let n=0;n<7;n++)box(housing,n%3?m.steel:m.black,[0,n*.359-1.14,.31],[1.12,.173,.19],[sign*.29,0,0])
       box(housing,m.white,[0,1.48,.24],[1.57,.23,.39])
    }
    rod(shell,m.black,[0,sign*9.91,0],[0,sign*10.63,0],2.65,2.433,32)
    hoop(shell,m.steel,[0,sign*10.52,0],2.42,.165,[half,0,0])
    rod(shell,m.titanium,[0,sign*10.51,0],[0,sign*10.88,0],1.986,1.63,32)
    rod(shell,m.dark,[0,sign*10.876,0],[0,sign*10.99,0],1.312,1.27,32)
    const y=sign*1.89
    rod(shell,m.dark,[0,y-.202,0],[0,y+.202,0],3.823,3.823,24)
    hoop(shell,m.steel,[0,y*.843,0],3.55,.109,[half,0,0])
    hoop(shell,m.black,[0,y*.795,0],3.747,.092,[half,0,0])
 }
 // Motor bogies bridge to the two linear induction rails at z = -5.55.
 for(const sign of [-1,1]){
    const x=sign*2.59
    beam(shell,m.gunmetal,[x,-10.74,-4.12],[x,10.71,-4.12],1.648,1.37)
    for(const y of [-8.78,-4.23,3.77,8.28]){
       box(shell,m.steel,[x,y,-4.81],[2.039,3.4,1.09],null,.127)
       for(const d of [-1,1]){
          rod(shell,m.dark,[x-.882,y+d,-4.762],[x+.88,y+d,-4.762],.548,.548,16)
          rod(shell,m.orange,[x+sign*.86,y+d,-4.762],[x+sign*1.094,y+d,-4.762],.373,.321,16)
          rod(shell,m.steel,[x+sign*1.06,y+d,-4.762],[x+sign*1.186,y+d,-4.762],.19,.181)
       }
       beam(shell,m.steel,[x,y,-4.33],[sign*4.31,y+.56,-.91],.72,.59)
    }
    const s=sign*4.015
    box(shell,m.gunmetal,[s,0,-1.246],[1.3,17.91,2.47],null,.182)
    box(shell,m.armor,[s,0,.042],[1.03,13.103,.294],null,.123)
    for(const x of [s-.25,s+.25]){
       rod(shell,m.titanium,[x,-6.47,.139],[x,6.38,.139],.113,.112,8)
       for(const y of [-5,-1,1,5])rod(shell,m.dark,[x,y,.139],[x,y+.19,.139],.146,.146,8)
    }
    for(let i=0;i<12;i++){
       const y=i*1.342-7.4
       box(shell,i%5===0?m.safety:m.titanium,[sign*4.721,y,-1.354],[.26,1.152,2.19],[.085,0,0],.045)
       for(const z of [-.644,-1.146,-1.649,-2.149])box(shell,m.dark,[sign*4.871,y,z],[.118,.761,.191],[.149,0,0])
    }
    for(const height of [-9.2,7.55])box(shell,m.safety,[s,height,-1.28],[1.396,1.19,2.69],null,.109)
    for(let j=0;j<3;j++){
       const u=s+sign*(j-1)*.253
       wire(shell,j===1?m.copper:m.black,[[u,-8,-2],[u+sign*.757,-6.93,-2.363],[u+sign*.837,4.211,-2.66],[u,6.301,-1.87]],.103)
    }
    for(const y of [-2.68,2.62]){
       rod(shell,m.dark,[sign*3.94,y,.18],[sign*3.94,y,.67],.369,.29,20)
       rod(shell,m.ice,[sign*3.94,y,.65],[sign*3.94,y,.751],.246,.243,16)
    }
    for(const y of [-6,5.91])beam(shell,m.orange,[sign*3.21,y,-3],[sign*4.51,y+1.226,-2.36],.359,.492)
 }
 const panes=m.alloy(0x396c7f,.38,.12,{transparent:true,opacity:.152,depthWrite:false,side:g.DoubleSide})
 mesh(shell,new g.CylinderGeometry(3.668,3.668,3.426,10,1,true,Math.PI/10),panes)
 for(let i=0;i<10;i++){
    const a=(i+.5)*tau/10,x=Math.sin(a),z=Math.cos(a)
    box(shell,m.black,[x*3.57,0,z*3.57],[.274,3.513,.524],[0,a,0],.049)
    box(shell,m.steel,[x*3.842,0,z*3.842],[.181,3.512,.161],[0,a,0])
    for(const y of [-1.28,1.28])box(shell,m.orange,[x*3.931,y,z*3.931],[.203,.222,.063],[0,a,0])
 }
 // A continuous interior deck, restraint rail and bank of inset instruments.
 rod(shell,m.gunmetal,[0,-1.719,0],[0,-1.591,0],3.511,3.511,24)
 for(let j=0;j<3;j++)hoop(shell,j===1?m.warm:m.dark,[0,1.651,0],2.9-j*.116,.036,[half,0,0])
 hoop(shell,m.steel,[0,-.754,0],3.12,.038,[half,0,0])
 for(const sign of [-1,1]){
    const desk=group(shell,[sign*1.149,-.91,2.31],[-.044,Math.PI+sign*.472,0,'YXZ'])
    box(desk,m.black,[0,-.25,0],[1.28,.813,.555],null,.051)
    consolePanel(desk,[0,.209,.18],1.112,.512,[-.49,0,0],sign>0?'ASCENT   03':'MAG / TENSION')
    for(let j=-3;j<=3;j++)box(desk,j===1?m.orange:m.steel,[j*.135,-.074,.345],[.079,.122,.142],null,.011)
    box(shell,m.steel,[sign*1.49,-.08,-2.315],[.9,3.28,.973],null,.096)
    for(const y of [-.79,0,.79])box(shell,m.black,[sign*1.468,y,-1.816],[.77,.663,.068])
    rod(shell,m.orange,[sign*.846,-1.331,-1.676],[sign*.846,1.484,-1.676],.038)
 }
 mark(shell,'ASCENT  03',[0,-3.84,4.126],3.424,.781)
 mark(shell,'A / 03',[0,3.44,4.127],2.774,.61)
 pack(shell)
 g.place(pod,new g.PointLight(0xc4e3ff,9.41,7.1),[0,1.42,.27])
 return pod
}
function fusion(g,parent){
 const {group,box,rod,ball,mesh,hoop,glint,wire,mark,mat:m,tau,batch}=g
 const center=group(parent,[-12.7,0,-74]),rotor=group(center,[0,6.7,0])
 const half=Math.PI*.5
 rod(center,m.dark,[0,.563,0],[0,2.12,0],10.17,9.39,48)
 rod(center,m.white,[0,1.31,0],[0,2.23,0],10.05,9.63,48)
 for(const y of [1.34,2.274,3.46,12.29,13.03])hoop(center,y===1.34?m.orange:m.steel,[0,y,0],y<3?9.83:y<5?7.6:1.66,.155,[half,0,0],tau,80)
 for(let j=0;j<12;j++){
    const a=tau*j/12,z=Math.cos(a),x=Math.sin(a)
    const foot=group(center,[8.16*x,0,8.16*z],[0,a,0])
    rod(foot,m.steel,[0,-12,0],[0,.86,0],.635,.799)
    box(foot,m.white,[0,2.92,0],[2.274,1.36,1.54],null,.16)
    for(let l=0;l<6;l++)box(foot,m.dark,[-.861+.335*l,2.98,.781],[.197,.77,.086],[.11,0,0])
    box(foot,m.orange,[0,3.66,.16],[1.95,.142,.66],null,.047)
    if(!(j%2)){
       rod(foot,m.white,[0,3.44,0],[0,10.22,-2.25],.66,.343,8)
       rod(foot,m.steel,[0,3.44,-3.09],[0,10.22,-2.25],.24)
       rod(foot,m.steel,[0,10.22,-2.25],[0,12.41,-6.83],.21)
       ball(foot,m.mint,[0,10.23,-2.25],.191)
       wire(foot,m.black,[[.32,3.66,.61],[.43,6.47,-.33],[.2,8.06,-1.17],[.12,10.06,-2.18]],.079)
    }
    // Each bay has a separate feed line, shielding and a service catwalk.
    box(foot,m.gunmetal,[0,3.876,-.891],[3.27,.182,1.375])
    for(const d of [-1,1]){
       rod(foot,m.steel,[d*1.239,3.96,-.312],[d*1.239,4.628,-.312],.042)
       g.beam(foot,m.steel,[d*1.361,3.723,-.291],[d*1.07,5.14,-2.261],.098)
       wire(foot,d<0?m.copper:m.titanium,[[d*1.21,2.3,.316],[d*1.391,3.22,.323],[d*1.091,4.07,-.427],[d*.938,4.138,-2.839],[d*.811,5.496,-3.614]],.129)
    }
    rod(foot,m.orange,[-1.254,4.628,-.312],[1.254,4.628,-.312],.055)
    if(!(j%2))for(let k=0;k<5;k++){
       const y=4.62+1.017*k,z=-.355-k*.351
       box(foot,k===3?m.orange:m.titanium,[0,y,z],[1.156,.581,1.34],[.33,0,0],.067)
       box(foot,m.dark,[0,y+.242,z+.601],[.794,.236,.241])
    }
    // Each toroidal field coil surrounds a separate vacuum vessel.
    hoop(rotor,j%3?m.gold:m.orange,[4.54*x,0,4.54*z],1.488,.243,[0,a+half,0])
    hoop(rotor,m.dark,[4.54*x,0,4.54*z],1.78,.145,[0,a+half,0])
 }
 rod(center,m.dark,[0,2.25,0],[0,14.18,0],1.86,1.21,24)
 rod(center,m.white,[0,11.83,0],[0,13.7,0],1.86,1.46,24)
 for(let j=0;j<9;j++)hoop(center,j%3?m.steel:m.mint,[0,4.18+j*.63,0],1.861,.134,[half,0,0])
 hoop(center,m.dark,[0,6.76,0],4.54,.876,[half,0,0],tau,90)
 const plasma=g.own(new g.ShaderMaterial({uniforms:{time:{value:0},energy:{value:0}},
    vertexShader:`varying vec2 p;void main(){p=uv;gl_Position=projectionMatrix*modelViewMatrix*vec4(position,1.);}`,
    fragmentShader:`varying vec2 p;uniform float time,energy;
    void main(){
       float wave=6.283185*p.x*11.-time*6.;
       float a=sin(wave+sin(8.*wave+time*3.)*.16+4.*cos(p.y*6.283185-time*2.));
       gl_FragColor=vec4(mix(vec3(.011,.07,.087),mix(vec3(.06,.45,.99),vec3(.79,1.,1.),a*.5+.5),energy),1.);
    }`}))
 hoop(center,plasma,[0,6.76,0],4.54,.942,[half,0,0],tau,136)
 mark(center,'H / 01',[0,1.861,9.958],2.28,.603)
 for(const y of [11.42,13.73,14.11])hoop(center,m.titanium,[0,y,0],2.032,.163,[half,0,0])
 for(let j=0;j<16;j++){
    const a=tau*j/16
    box(center,m.titanium,[1.764*Math.sin(a),12.422,1.764*Math.cos(a)],[.519,2.471,.587],[0,a,0])
 }
 batch(rotor)
 center.remove(rotor);g.pack(center);center.add(rotor)
 const spark=glint(center,[0,6.89,4.98],0x32caff,16)
 const light=g.place(center,new g.PointLight(0x39dfff,0,16),[0,6.65,3.15])
 return (t,f)=>{
    plasma.uniforms.energy.value=f;plasma.uniforms.time.value=t
    rotor.rotation.y=t*.016
    spark.power.value=f*(.42+.06*Math.sin(4*t))
    light.intensity=f*(48+8*Math.sin(t*6))
 }
}
function tower(g,parent,low,high){
 const {group,rod,box,hoop,mark,beam,mat:m,pack,stamp,tau}=g
 const pillar=group(parent,[liftX,0,liftZ]),half=Math.PI/2
 const brace=new g.Group(),spans=[],tracks=group(pillar)
 const surface=low<0
 const end=surface?high:2860
 const run=(a,b,x,z,w,d,mat)=>box(tracks,mat,[x,.5*(a+b),z],[w,b-a,d])
 // Paired linear motors, tension ribbons and an isolated down track.
 for(const side of [-1,1]){
    const x=2.59*side
    for(const z of [-5.55,-10.25]){
       run(low,end,x,z,1.29,.631,m.steel)
       run(low,end,x,z+.335,.52,.06,m.dark)
       run(low,end,x-.509,z+.332,.127,.079,m.white)
       run(low,end,x+.509,z+.332,.127,.079,m.white)
    }
    run(low,end,side*4.327,-7.948,.989,3.822,m.gunmetal)
    for(let j=0;j<3;j++)run(low,end,side*(5.08+j*.321),-7.67,.187,1.422,m.steel)
    run(low,end,side*7.702,-7.71,.71,.914,m.dark)
    run(low,end,side*8.097,-7.71,.21,.282,m.white)
    for(let k=0;k<2;k++)rod(tracks,m.steel,[side*(12+k*.81),0,-7.72],[side*(12+k*.81),end,-7.72],.097,.097,8)
    box(brace,m.titanium,[x,9,-6.52],[1.822,17.68,1.152])
    box(brace,m.dark,[x,9,-9.24],[1.67,17.74,.948])
    for(const z of [-7.17,-8.63]){
       beam(brace,m.steel,[side*4.36,.9,z],[side*7.68,9,z],.28,.32)
       beam(brace,m.steel,[side*7.68,9,z],[side*4.36,17.1,z],.28,.32)
       beam(brace,m.dark,[0,0,z],[side*3.732,9,z],.532,.56)
       beam(brace,m.dark,[side*3.732,9,z],[0,18,z],.532,.56)
    }
    box(brace,m.titanium,[side*6.21,9,-7.75],[3.87,.789,2.76])
    box(brace,m.warm,[side*8.2,9,-7.75],[.15,.382,1.796])
    for(const y of [2,6,10,14]){
       box(brace,m.black,[side*4.35,y,-5.81],[.974,2.491,.73])
       box(brace,m.steel,[side*4.35,y,-5.392],[.751,2.39,.123])
       box(brace,y===2?m.ice:m.orange,[side*4.35,y-.88,-5.322],[.664,.309,.055])
    }
 }
 box(brace,m.gunmetal,[0,.39,-7.731],[16.7,.78,4.06])
 box(brace,m.titanium,[0,1.067,-7.771],[24.81,.671,1.78])
 for(let j=0;j<high;j+=18)spans.push([0,j,0])
 stamp(pillar,brace,spans)
 pack(tracks)
 // The descending car has an independent running gear on the rear
 // guideway. Its tanks and ballast are enclosed by a load-bearing cage.
 const weight=group(pillar,[0,0,-13.86])
 if(!surface){
    weight.name='Return / ballast carriage'
    const trunk=group(weight,[0,0,0],[-half,0,0])
    g.loft(trunk,m.gunmetal,[[-12.72,2.33,2.47],[-10.3,3.78,3.03],[-8.9,3.21,2.981],[9.3,3.21,2.981],[10.9,3.68,3.13],[12.18,2.46,2.328]],undefined,null,3)
    for(const d of [-1,1]){
       g.loft(trunk,m.armor,[[-10.78,.611,2.12,0,2.898*d],[-8.61,.873,2.674,0,3.434*d],[8.91,.789,2.61,0,3.434*d],[11.12,.571,1.94,0,2.884*d]],undefined,null,2)
       rod(weight,m.titanium,[d*3.634,-9.8,0],[d*3.634,9.81,0],1.387,1.366,16)
       for(const y of [-9.56,-4.89,4.89,9.56]){
          rod(weight,Math.abs(y)>9?m.safety:m.gunmetal,[d*3.63,y-.274,0],[d*3.63,y+.274,0],1.483,1.483,16)
       }
       for(const sign of [-1,1]){
          const y=sign*8.67
          box(weight,m.gunmetal,[d*2.592,y,2.731],[1.97,4.61,1.031],null,.18)
          for(const a of [-1,1]){
             const x=d*3.71,h=y+1.135*a
             rod(weight,m.black,[x-d*1.88,h,2.736],[x,h,2.736],.513,.61,16)
             rod(weight,m.steel,[x,h,2.736],[x+d*.29,h,2.736],.473,.397,12)
          }
          for(let i=0;i<8;i++)beam(weight,i===1?m.copper:m.steel,[d*4.211,y+i*.326-1.09,-2.149],[d*4.314,y+i*.326-.93,-.747],.229,.171)
          beam(weight,m.titanium,[d*3.513,sign*10.21,2.396],[d*3.381,sign*7.62,-2.389],.37,.74)
          rod(weight,m.gunmetal,[d*1.44,sign*12,-.691],[d*1.44,sign*12.77,-.69],.782,.586,16)
       }
       for(const z of [-1.755,1.755]){
          beam(weight,m.dark,[d*4.64,-8.87,z],[d*4.64,9.02,z],.395,.328)
          beam(weight,z>0?m.copper:m.steel,[d*4.673,-8.87,z+.361],[d*4.673,9.19,z+.365],.172,.164)
          for(const y of [-7,-3,1,5,8]){
             beam(weight,m.steel,[d*4.64,y,z],[d*3.741,y+.56,z*.5],.309)
          }
       }
       for(let i=0;i<5;i++){
          const y=i*2.512-6.27
          beam(weight,m.titanium,[d*4.96,y,1.866],[d*4.96,y+2.47,-1.729],.208,.305)
          beam(weight,i===1?m.safety:m.steel,[d*4.96,y+2.47,-1.729],[d*4.96,y+2.47,1.866],.27,.413)
       }
       box(weight,m.safety,[0,d*7.28,-3],[4.79,1.18,.163],null,.07)
       for(let i=0;i<6;i++)box(weight,m.black,[(i-2.5)*.67,d*7.28,-3.096],[.332,1.18,.097],[0,0,-.38])
       beam(weight,m.copper,[d*1.827,-8.35,-3.012],[d*1.827,8.39,-3.012],.24)
    }
    for(let j=0;j<15;j++)box(weight,m.steel,[0,j*.586-4.22,-3.123],[2.87,.313,.537],[.39,0,0])
    mark(weight,'R T   /   02',[0,5.47,-3.135],3.01,.82,[0,Math.PI,0])
    pack(weight)
 }
 const clamps=[]
 let bridge
 if(surface){
    const base=group(pillar)
    base.name='Jiajing / tension head'
    rod(base,m.gunmetal,[0,-13,0],[0,2.916,0],12.18,15.96,24)
    rod(base,m.titanium,[0,2.71,0],[0,5.334,0],16.19,15.757,48)
    rod(base,m.dark,[0,5.318,0],[0,5.873,0],15.754,15.301,48)
    rod(base,m.steel,[0,5.89,0],[0,6.11,0],7.836,7.521,40)
    for(const y of [3.12,5.18,6.45])hoop(base,y<6?m.steel:m.orange,[0,y,0],y<6?16.102:14.98,y<6?.139:.046,[half,0,0],tau,96)
    for(let i=0;i<40;i++){
       const a=i*tau/40,x=Math.sin(a),z=Math.cos(a)
       rod(base,m.dark,[14.98*x,5.64,14.98*z],[14.98*x,6.48,14.98*z],.054,.055,6)
       box(base,i%4?m.ice:m.warm,[15.974*x,4.36,15.974*z],[1.377,.192,.43],[0,a,0])
       if(i%2)continue
       const bay=group(base,[14.416*x,0,14.416*z],[0,a,0])
       box(bay,m.gunmetal,[0,2.3,.54],[1.96,3.97,2.91],null,.136)
       rod(bay,m.steel,[0,-11,1.63],[0,4,1.03],.674,.515)
       box(bay,m.orange,[0,3.92,1.981],[2.056,.612,.716])
    }
    for(const sign of [-1,1]){
       // Twin launch pylons taper into the suspended line. The front stays
       // open so that the departure and the sea remain visible from inside.
       for(const d of [-1,1]){
          const lane=(y)=>[sign*(13.6-y*.114),y,(d===1?5.41:-10.83)-(d===1?.165:-.04)*y]
          for(const x of [-1.165,1.165]){
             const a=lane(1),b=lane(62)
             a[0]+=x;b[0]+=.51*x
             beam(base,m.titanium,a,b,1.037,1.847)
          }
          for(let k=0;k<8;k++){
             const h=5+k*7,a=lane(h),b=lane(h+7),p=lane(h+3.52)
             const q=1.22-k*.066
             a[0]+=q;b[0]-=q
             beam(base,m.steel,a,b,.563,.664)
             box(base,k===5||!k?m.safety:m.titanium,p,[3.981-k*.17,2.753,2.876],[d===1?-.164:.04,0,sign*.114],.158)
             for(const e of [-1,1]){
                const u=p[0]+e*(1.592-.076*k)
                box(base,m.gunmetal,[u,p[1],p[2]+1.076],[.43,3.25,.87],[d===1?-.164:.04,0,sign*.114],.043)
                rod(base,m.steel,[u,p[1]-.94,p[2]+1.51],[u,p[1]-.94,p[2]+1.769],.164,.143,8)
             }
             box(base,m.dark,[p[0],p[1],p[2]+1.42],[2.273-k*.103,1.131,.49])
             box(base,m.ice,[p[0],p[1]+.351,p[2]+1.676],[1.779-k*.101,.19,.116])
          }
          for(const x of [-1,1]){
             const q=lane(54.5)
             rod(base,m.dark,[q[0]+x*.44,q[1],q[2]],[sign*4.418,112+x*3,-7.708],.239,.113)
          }
          const foot=lane(5)
          for(const f of [0,1,2]){
             const x=foot[0]+sign*(10+f*.74),z=foot[2]+d*9
             const top=lane(32+f*5)
             rod(base,m.steel,[x,1.09,z],top,.087,.119,8)
             rod(base,m.dark,[x,-9,z],[x,.876,z],.528,.497)
             rod(base,m.safety,[x,.79,z],[x,1.01,z],.48,.43)
             rod(base,m.titanium,[x,.97,z],[x,1.61,z],.358,.209)
             beam(base,m.gunmetal,[sign*11,2.923,foot[2]+d*2],[x,.62,z],.458,.69)
          }
       }
       for(let n=0;n<9;n++){
          const y=8+n*5.78,x=sign*(13.55-y*.114)
          beam(base,m.dark,[x,y,-10.39+y*.04],[x,y,5.41-y*.165],.71,.619)
          beam(base,m.steel,[x,y,-10.47+y*.04],[x-sign*.65,y+5.78,4.47-y*.165],.36,.318)
       }
       for(let n=0;n<2;n++){
          const clamp=group(pillar,[sign*11.8,11.35+n*10.72,-.54])
          rod(clamp,m.dark,[0,-1.357,0],[0,1.36,0],1.074,1.074,16)
       rod(clamp,m.steel,[0,1.363,0],[0,1.74,0],.861,.61,16)
       for(let i=0;i<4;i++)box(clamp,i===3?m.safety:m.titanium,[-sign*(1.732+i*1.149),0,1.71],[.823,1.418,.179],[0,0,.172])
       box(clamp,m.gunmetal,[-sign*3.18,0,0],[6.87,1.731,3.41],null,.14)
          for(const z of [-1.39,1.389]){
             beam(clamp,m.orange,[0,-2,z],[-sign*6.62,-.275,z],.466,.42)
             rod(clamp,m.steel,[-sign*4,0,z],[-sign*7.031,0,z],.301,.301)
          }
          box(clamp,m.white,[-sign*6.751,0,0],[.816,2.84,3.67],null,.125)
          clamps.push({clamp:pack(clamp),sign})
       }
    }
    for(const y of [27,46,59]){
       beam(base,m.gunmetal,[-12,y,-8.2],[12,y,-8.2],1.692,1.659)
       box(base,m.titanium,[0,y,-9.29],[17.33,2.87,2.17],null,.145)
       for(const sign of [-1,1]){
          beam(base,m.steel,[sign*10,y,-9.41],[sign*3.64,y+9.87,-7.9],.731,.52)
          box(base,m.orange,[sign*8.15,y,-7.61],[1.673,2.984,2.893])
       }
    }
    // Pressure-walkway from the service mast to a window-height side lock.
    // It slides clear of the car before the suspension arms swing away.
    const mast=group(base,[0,0,0],[0,-tau/10,0])
    const floor=liftFloor-1.594
    for(const d of [-1,1]){
       for(const z of [10.91,13.67]){
          beam(mast,m.titanium,[d*1.81,5.6,z],[d*1.61,floor+6,z],.42,.578)
          if(d===1)for(let j=0;j<5;j++){
             const h=6.07+j*3.115
             beam(mast,m.steel,[-1.531,h,z],[1.531,h+3.115,z],.128)
             beam(mast,m.steel,[1.531,h,z],[-1.531,h+3.115,z],.128)
          }
       }
       for(let j=0;j<7;j++)box(mast,m.titanium,[d*1.781,6.315+j*2.215,12.27],[.443,.238,3.218])
       rod(mast,m.copper,[d*2.015,6.039,12.817],[d*2.016,21.419,12.817],.108)
    }
    box(mast,m.gunmetal,[0,19.68,12.3],[4.69,1.51,4.12],null,.137)
    box(mast,m.armor,[0,20.68,12.3],[4.33,.627,3.973],null,.142)
    box(mast,m.windows,[0,19.72,14.381],[4.04,.81,.11])
    for(let j=0;j<3;j++)box(mast,m.steel,[0,21.226,11.34+j*.941],[3.74,.622,.659],[.23,0,0])
    for(const d of [-1,1]){
       rod(mast,m.dark,[d*1.747,20.463,13.27],[d*1.747,23.21,13.26],.094,.067)
       rod(mast,m.warm,[d*1.747,23.21,13.27],[d*1.747,23.59,13.26],.108)
    }
    box(mast,m.titanium,[0,floor-.568,12.294],[4.941,.567,4.214])
    const slide=group(pillar,[0,floor,0],[0,-tau/10,0])
    bridge=group(slide)
    box(bridge,m.gunmetal,[0,-.182,7.144],[2.387,.322,6.919])
    box(bridge,m.steel,[0,2.316,7.144],[2.391,.217,6.92])
    for(const d of [-1,1]){
       box(bridge,m.safety,[d*1.093,.934,7.144],[.065,.081,6.971])
       for(let j=0;j<6;j++){
          const z=3.727+j*1.36
          rod(bridge,m.steel,[d*1.095,0,z],[d*1.095,2.367,z],.059,.058,6)
          if(j!==5)beam(bridge,m.titanium,[d*1.08,.21,z],[d*1.08,2.13,z+1.356],.093)
       }
    }
    pack(bridge)
    box(base,m.gunmetal,[0,4.14,16.358],[8.13,1.899,1.025],null,.147)
    mark(base,'TETHER   /   03',[0,4.15,16.882],7.58,1.416)
    pack(base)
 }
 return (height,release)=>{
    if(bridge)bridge.position.z=g.s(release,0,.68)*5.19
    for(const {clamp,sign} of clamps)clamp.rotation.y=-sign*g.s(release,.31,1)*1.23
    weight.position.y=portHeight+liftFloor-height
    weight.visible=!surface&&weight.position.y<high-12
 }
}
function energyHub(g,plant){
 const {group,rod,box,loft,mat:m,batch,tau}=g
 const core=fusion(g,plant),fans=[]
 // Blades are twisted airfoils with a thick root and a swept tip.
 for(let j=0;j<9;j++){
    const x=(j<4?-1:1)*(53+(j%5)*19.8),z=-96+(j%3)*16,h=15+(j%3)*1.21
    rod(plant,m.armor,[x,-12,z],[x,h,z],.632,.257)
    rod(plant,m.safety,[x,-.1,z],[x,1.641,z],1.08,.861)
    rod(plant,m.steel,[x,1.633,z],[x,1.871,z],1.23,1.21)
    const hub=group(plant,[x,h,z],[0,-.494+.071*(j%3),0])
    loft(hub,m.armor,[[-2.267,.413,.337],[-1.829,.544,.698],[.542,.511,.579],[.856,.342,.314]])
    box(hub,m.safety,[0,.71,-1.561],[.716,.057,.547])
    const wheel=group(hub,[0,0,.817])
    rod(wheel,m.dark,[0,0,-.223],[0,0,.194],.624,.56,16)
    rod(wheel,m.white,[0,0,.194],[0,0,.961],.54,.11,16)
    for(let k=0;k<3;k++){
       const a=k*tau/3
       const vane=group(wheel,[0,0,0],[-Math.PI/2,0,a,'ZXY'])
       loft(vane,m.armor,[[.33,.161,.129],[1.773,.411,.137,0,-.047],[3.22,.48,.093,0,-.19],[6.19,.32,.051,0,-.321],[8.47,.145,.048,0,-.367]])
       loft(vane,m.safety,[[8.47,.145,.048,0,-.367],[9.25,.064,.026,0,-.458]])
    }
    fans.push(g.pack(wheel))
 }
 batch(plant)
 return (t,power)=>{
    for(const [i,o] of fans.entries())o.rotation.z=.56*t+i*.76
    core(t,power)
 }
}
function launchSite(g,city){
 const {group,rod,box,mat:m,loft,beam}=g
 const rail=tower(g,city,-4,450)
 const coach=car(g,city);coach.position.set(liftX,liftFloor,liftZ)
 const port=group(city),rng=g.seeded(4411)
 // A curtain wall spans several storeys. Reflections come from the same
 // daylit environment as the water. Only a few rooms are lit during the day.
 const glazing=g.paint(512,512,c=>{
    c.fillStyle='#8493a1';c.fillRect(0,0,512,512)
    for(let i=0;i<16;i++)for(let j=0;j<24;j++){
       const y=j*512/24,n=22+rng()*14
       c.fillStyle=rng()<.039?'#dcb87a':'hsl('+(201+rng()*12)+' 28% '+n+'%)'
       c.fillRect(i*32+1,y+2,30,16)
       c.fillStyle='#1a2d3d';c.fillRect(i*32,y+18.1,32,2.23)
    }
 })
 const glass=m.alloy(0xcee7f8,.54,.189,{map:glazing,envMapIntensity:1.44})
 for(const d of [-1,1]){
    let previous
    for(let j=0;j<9;j++){
       const x=d*(29+j*11.81),z=-159+34*rng(),h=7.1+24*rng(),w=2.1+1.81*rng()
       const tower=group(port,[x,0,z],[0,rng()*.93,0])
       rod(tower,m.gunmetal,[0,-12,0],[0,1.413,0],w+2.02,w+2.19,12)
       rod(tower,m.titanium,[0,1.4,0],[0,2.02,0],w+2.207,w+1.569,12)
       const top=group(tower,[0,0,0],[-Math.PI/2,0,0])
       const lean=(j%3-1)*1.09
       loft(top,glass,[[2,w,w],[h*.73,w*.894,w*.848,0,lean*.7],[h,w*.757,w*.704,0,lean]])
       loft(top,m.armor,[[h-.09,w*.796,w*.751,0,lean],[h+.551,w*.79,w*.744,0,lean],[h+1.31,w*.632,w*.637,0,lean]])
       for(const sign of [-1,1]){
          beam(tower,m.armor,[sign*w*.843,1.768,w*.716],[sign*w*.568+lean,h+.328,w*.502],.46,.358)
          if(j%3!==1)beam(tower,m.steel,[sign*(w+.86),2.021,0],[sign*w*.768+lean,h+1.089,0],.57,.71)
          if(j%2===1)rod(tower,m.steel,[lean+sign*.91,h+.763,0],[lean+sign*.91,h+3.09+sign,0],.097,.056,8)
       }
       if(j%3!==0){
          rod(tower,m.titanium,[lean,h+1.24,0],[lean,h+2.46,0],1.067,.851,10)
          rod(tower,m.dark,[lean,h+2.46,0],[lean,h+4.23,0],.153,.041,6)
          box(tower,m.warm,[lean,h+4.29,0],[.135,.21,.138])
       }
       if(previous&&j%4!==1){
          beam(port,m.titanium,previous,[x,3.21,z],2.466,.79)
          beam(port,m.lens,previous.map((p,i)=>i===1?p+.836:p),[x,4.046,z],1.982,.886)
       }
       previous=[x,3.21,z]
    }
 }
 g.pack(port)
 // Marine bounce under the overhangs and work lights over the loading deck.
 city.add(new g.HemisphereLight(0xd3e5ff,0x97c7c1,.612))
 g.place(city,new g.PointLight(0xffd5ae,143,23),[liftX+3,9.22,liftZ+7.39])
 return (height,release)=>{
    coach.position.y=height
    rail(height,release)
    return coach.position
 }
}
export function coastFuture(g,land){
 const plant=g.group(land.layer),city=g.group(land.layer)
 let energy,elevator
 return {show(era,t,power=1,height=liftFloor,release=0){
    plant.visible=era>0;city.visible=era>1
    if(plant.visible){
       energy??=energyHub(g,plant)
       energy(t,power)
    }
    if(city.visible){
       elevator??=launchSite(g,city)
       return elevator(height,release)
    }
 }}
}

// Depth-tested vapour sheets let the car and exterior camera pass
// through the same cloud bank on both sides of the scale handoff.
function cloudDeck(g,root){
 const clouds=g.group(root,[liftX,0,liftZ])
 const time={value:0}
 for(let i=0;i<4;i++){
    const material=new g.ShaderMaterial({transparent:true,depthWrite:false,side:g.DoubleSide,
       uniforms:{field:{value:g.noise},time,seed:{value:i*.927}},
       vertexShader:`varying vec2 q;void main(){q=position.xy;
          gl_Position=projectionMatrix*modelViewMatrix*vec4(position,1.);}`,
       fragmentShader:g.field+`
       varying vec2 q;uniform float time,seed;
       void main(){
          vec3 p=vec3(q*.037+vec2(time*.071,seed),seed+2.);
          float b=filteredFbm(p,.011);
          float d=filteredFbm(p*3.11+b,.034);
          float billow=smoothstep(.32,.72,b*.67+d*.33);
          vec3 col=mix(vec3(.34,.49,.68),vec3(1.32,1.42,1.56),.51*b+.51*billow);
          gl_FragColor=vec4(col,(1.-smoothstep(81.,177.,length(q)))*(.1+.8*billow));
          #include <tonemapping_fragment>
          #include <colorspace_fragment>
       }`})
    g.mesh(clouds,new g.PlaneGeometry(362,362),material,[0,73+i*12,0],[Math.PI/2,0,0])
 }
 return (active,t)=>{clouds.visible=active;time.value=t}
}
function terminal(g,root){
 const {mat:m,group,box,hoop,rod,beam,tau,stamp,loft}=g
 const center=group(root,[liftX,portHeight,liftZ])
 center.name='Apogee / crown port'
 const platform=group(center),half=Math.PI/2
 const bays=new g.Group(),docks=new g.Group(),bridges=new g.Group()
 // A stationary transfer drum inside an independently rotating habitation
 // wheel. The 40-unit aperture clears the down car and the tension ribbons.
 for(const sign of [-1,1]){
    const y=sign*13.7
    hoop(center,m.gunmetal,[0,y,0],22.41,1.85,[half,0,0],tau,88)
    hoop(center,m.steel,[0,y-sign*1.74,0],22.46,.461,[half,0,0],tau,88)
    hoop(center,m.warm,[0,y+sign*.77,0],24.191,.122,[half,0,0],tau,88)
    for(let i=0;i<8;i++){
       const a=tau*(i+.5)/8,x=Math.sin(a),z=Math.cos(a)
       rod(center,m.steel,[x*21,y,z*21],[Math.sign(x)*7.43,y+sign*22,-7.61],.418,.662)
    }
    hoop(platform,m.titanium,[0,sign*4.77,0],62.5,.762,[half,0,0],tau,124)
    hoop(platform,m.dark,[0,sign*3.19,0],58.98,1.047,[half,0,0],tau,124)
    hoop(platform,m.steel,[0,sign*6.109,0],66.74,.362,[half,0,0],tau,128)
    hoop(platform,m.gunmetal,[0,sign*2.38,0],44.6,.772,[half,0,0],tau,110)
    hoop(platform,m.steel,[0,sign*4.237,0],27.177,.893,[half,0,0],tau,105)
 }
 const poses=(n,r,offset=0)=>Array.from({length:n},(_,i)=>{
    const a=tau*i/n+offset
    return [Math.sin(a)*r,0,Math.cos(a)*r,0,a]
 })
 const ribs=new g.Group()
 box(ribs,m.titanium,[0,0,0],[2.81,28,3.12])
 for(let j=-3;j<=3;j++)box(ribs,j%3?m.dark:m.orange,[0,j*4.1,0],[3.82,2.78,4.162])
 for(const sign of [-1,1])beam(ribs,m.steel,[0,sign*11,0],[sign*8,-sign*11,-1.41],.577,.501)
 stamp(center,ribs,poses(16,22.7,.17),true)
 // Continuous rail of docking collars, cargo shutters and folded radiators.
 loft(bays,m.armor,[[-5,3.91,3.33],[-3.9,4.82,4.6],[3.82,4.93,4.62],[5.11,3.87,3.51]])
 box(bays,m.black,[0,0,5.12],[7.86,6.723,.38])
 for(let k=0;k<3;k++)box(bays,m.windows,[0,k*1.88-1.88,5.336],[7.434,.996,.094])
 for(const sign of [-1,1]){
    box(bays,m.titanium,[0,sign*4.609,0],[8.83,.967,8.36],null,.112)
    box(bays,m.gunmetal,[0,sign*5.12,-.26],[7.89,.321,5.16])
    for(let k=-3;k<=3;k++)box(bays,k===1?m.orange:m.steel,[k,sign*5.32,-.26],[.561,.512,4.31])
    box(bays,m.ice,[0,sign*4.11,4.332],[5.46,.112,.58])
    beam(bays,m.steel,[sign*4.46,4.61,3.237],[sign*5.92,6.083,4.132],.39)
 }
 stamp(platform,bays,poses(36,62.5),true)
 for(const d of [-1,1]){
    beam(bridges,m.white,[d*2.84,-2,24],[d*1.76,-3.6,60],1.048)
    beam(bridges,m.steel,[d*2.84,2,24],[d*1.76,3.6,60],1.216)
    for(let j=0;j<6;j++){
       const x=d*(2.78-j*.165),z=25+j*5.41
       beam(bridges,m.steel,[x,-2.41,z],[x,2.523,z+5.5],.36)
       beam(bridges,m.copper,[x,2.53,z],[x,-2.41,z+5.5],.269)
    }
 }
 rod(bridges,m.dark,[0,0,23],[0,0,60],1.648,2.315,12)
 for(let j=0;j<6;j++)rod(bridges,j===2?m.orange:m.armor,[0,0,29+j*4.61],[0,0,32.85+j*4.61],1.963,1.96,12)
 stamp(platform,bridges,poses(12,0),true)
 loft(docks,m.titanium,[[61,4,4],[71,2.71,3.861],[84,1.62,1.96],[92,1.71,1.91]])
 for(const d of [-1,1]){
    const wing=group(docks,[d*4,0,78],[0,0,.164])
    for(let j=0;j<4;j++){
       box(wing,m.blue,[d*(.24+j*3.81),0,0],[3.67,.21,14.34])
       box(wing,m.steel,[d*(-1.644+j*3.81),0,0],[.097,.364,14.44])
    }
    for(const z of [-7.17,0,7.17])box(wing,m.steel,[d*6,0,z],[15.98,.424,.192])
    beam(docks,m.white,[0,0,65],[d*11,1.69*d,78],.241,.38)
 }
 hoop(docks,m.steel,[0,0,92.2],2.544,.471)
 hoop(docks,m.orange,[0,0,92.57],2.715,.169)
 stamp(platform,docks,poses(8,0,.07))
 g.batch(center);g.batch(platform)
 const shuttle=group(center),ferry=new g.Group()
 loft(ferry,m.armor,[[-5.8,.53,.56],[-3.35,1.54,1.016],[2.885,1.73,1.22],[4.33,1.24,.859]])
 loft(ferry,m.lens,[[-4.15,.57,.24,.762],[-2.15,1.23,.456,1.073],[-1,1.21,.29,1.076]])
 for(const x of [-1,1]){
    beam(ferry,m.titanium,[x*.88,0,-1.71],[x*4.24,.71,3],1.644,.416)
    rod(ferry,m.dark,[x*.921,0,3.5],[x*.921,0,4.71],.75,.654)
    rod(ferry,m.mint,[x*.921,0,4.694],[x*.921,0,4.79],.553,.46)
 }
 stamp(shuttle,ferry,poses(4,99.6).map(([x,y,z,rx,ry],i)=>[x,6.92*i-10,z,rx,ry+half,.23]))
 return t=>{platform.rotation.y=t*.012;shuttle.rotation.y=-t*.092}
}
function cityGrid(g,root){
 const {V,group,mesh,wire,mat:m,ball,clamp,s,batch}=g
 const grid=group(root)
 // Longitudes share the meridian in solar-bodies.js. The rotating Earth
 // and links use the same angle, including crossings of the date line.
 const nodes=[[110.5,19],[121,31],[116,40],[139,36],[126,37],[103,1],[151,-34],
    [77,28],[72,19],[55,25],[31,30],[18,-34],[0,51],[2,49],[37,55],
    [-74,41],[-118,34],[-99,19],[-46,-23],[-58,-35],[174,-37],[-157,21],[100,13],
    [13,52],[37,-1],[-3,40],[-79,44],[90,24],[106,-6],[10,60]]
 const points=nodes.map(([lon,lat])=>new V().setFromSphericalCoords(102.94,(90-lat)*Math.PI/180,(lon-110.5)*Math.PI/180))
 const hubs=group(grid),routes=[]
 for(const [i,p] of points.entries()){
    ball(hubs,i===0?m.warm:m.ice,p,i===0?.93:.416)
    const endpoints=points.map((q,k)=>[p.distanceTo(q),k]).sort((a,b)=>a[0]-b[0]).slice(1,4)
    for(const [distance,k] of endpoints){
       if(routes.some(r=>r.i===k&&r.k===i))continue
       const way=[]
       for(let j=0;j<=10;j++)way.push(p.clone().lerp(points[k],j/10).setLength(102.94+distance*.106*Math.sin(Math.PI*j/10)))
       const curve=new g.Curve(way)
       const route=mesh(grid,new g.TubeGeometry(curve,32,distance>60?.16:.085,5,false),i%6?m.mint:m.warm)
       const packet=ball(grid,m.ice,p,.293);packet.name='Transfer'
       routes.push({i,k,curve,route,packet})
    }
 }
 batch(hubs)
 return (t,power)=>{
    grid.visible=power>0;grid.rotation.y=.003*t
    for(const [j,{curve,route,packet}] of routes.entries()){
       const progress=s(power,j/routes.length*.78,j/routes.length*.78+.22)
       route.geometry.setDrawRange(0,Math.floor(32*progress)*30)
       packet.visible=progress>.035
       curve.getPointAt((t*.147+j*.148)%1*progress,packet.position)
    }
 }
}
export function build(g){
 const {V,group,scene,look,panel,cue,flash,ambience,view,orbit,clamp,lerp,s}=g
 const land=g.terrain(),future=coastFuture(g,land)
 const skyPort=group(scene),night=group(scene)
 const stages=['cvEra0','cvEra1','cvEra2']
 const mist=cloudDeck(g,land.layer),cirrus=cloudDeck(g,skyPort)
 let port,rail,network,coach,orb,planet,mode='shore',era=0,age=0,power=0,on=false,glass=true,live=true,links=0
 const feed=new V(-.71,.38,.88).normalize()
 const gridDir=new V(-.93,.14,-.59).normalize()
 const skyCenter=new V(liftX,0,liftZ),eye=new V(),target=new V()
 const reset=['cvFrame',look.home,'KeyR'],coast=['cvShore',()=>select(2,true)]
 const ride=['cvBoard',()=>start('lift')]
 const grid=['cvNetwork',()=>start('grid')]
 const period=n=>[stages[n],()=>select(n),'Digit'+(n+1)]
 const hand=()=>{glass=!glass;look.home();labels()}
 function select(n,reset=false){
    if(mode!=='shore'||reset)look.home()
    era=n;age=0;mode='shore';flash(.24)
    if(era===2)on=true
    if(era===1&&!on)power=0
    labels()
 }
 function start(next){
    flash(.56);look.home();mode=next;age=0
    if(next==='core'){cue('ignition');on=true;power=0}
    if(next==='lift'){cue('align');glass=false;on=true;era=2}
    if(next==='port')cue('arrival')
    if(next==='grid'){links=0;live=true;cue('align')}
    labels()
 }
 function labels(){
    if(mode==='shore')panel(stages[era],'cvEraHint',[
       era===0?period(1):era===1?['cvPower',()=>start('core')]:ride,
       ...[0,1,2].map(n=>n!==era&&!(era===0&&n===1)&&period(n)),era===2&&['cvPlatform',()=>start('tower')],era===2&&grid,['cvEras',()=>g.start('eras',era===2?'harbor':'present'),'KeyT'],reset])
    if(mode==='core')panel('cvPlant','cvScale',[['cvEra2',()=>select(2,true)],['cvShore',()=>select(1,true)],ride])
    if(mode==='tower')panel('cvPlatform','cvDrag',[ride,coast,reset])
    if(mode==='lift')panel('cvLift','cvScale',[[glass?'cvOutside':'cvGlass',hand,'KeyC'],['cvSkip',()=>start('port')],coast])
    if(mode==='port')panel('cvPort','cvDrag',[grid,['cvHarbor',()=>g.start('skyport','pad'),'KeyE'],['cvRideAgain',()=>start('lift')],coast,g.next])
    if(mode==='grid')panel('cvNetwork','cvDrag',[
       [live?'cvOffline':'cvOnline',()=>{live=!live;cue('align');labels()}],
       ['cvPort',()=>start('port')],coast,reset,g.next])
 }
 function openPort(){
    if(port)return
    rail=tower(g,skyPort,0,882)
    port=terminal(g,skyPort)
    coach=car(g,skyPort)
    orb=g.earth(980,[liftX,-980,liftZ],-1.24);skyPort.add(orb.obj)
 }
 function openGrid(){
    if(network)return
    planet=g.earth(102,[0,0,0],0);night.add(planet.obj)
    network=cityGrid(g,night)
 }
 function cabin(pos,h,t){
    if(glass){
       eye.copy(pos);eye.y+=.096
       const yaw=look.yaw+.154*s(h,96,450)
       target.set(-Math.sin(yaw),Math.tan(clamp(look.pitch-.087-.27*s(h,0,445),-1.44,1.34)),Math.cos(yaw)).add(eye)
       view(eye,target,76/look.zoom)
    }else{
       // Climb beside the counterweight, then tuck into the transfer drum.
       const pass=Math.exp(-(((h-272)/108)**2))
       const high=s(h,425,527),rise=s(h,18,99)
       const yaw=.245+.177*Math.sin(t*.33)+pass*1.52
       const pitch=-.22+.59*rise-.353*high
       const span=clamp(1/g.camera.aspect,1,1.77)
       const r=lerp(32.8,21.4,high)*span
       orbit(pos,yaw+look.yaw,clamp(pitch+look.pitch,h<25?-.27:-1.36,1.365),
          clamp(r/look.zoom,14.6,lerp(76,18.24,high)),lerp(53,77,high))
    }
 }
 if(g.entry==='port')start('port')
 else select(0)
 return {get mode(){return mode},tick(dt,t){
    age+=dt
    const lift=mode==='lift'
    if(lift&&age>=30)start('port')
    const u=clamp((age-2.6)/27.4,0,1)
    const h=lerp(liftFloor,portHeight,s(u,0,1))
    const surface=mode==='shore'||mode==='tower'||mode==='core'||mode==='lift'&&h<92
    // Keep centimetre-scale gaps between panels resolvable on wide shots.
    g.camera.near=mode==='lift'&&glass ? .053 : (mode==='port'||mode==='grid' ? .69 : .216)
    mist(mode==='lift'&&h>22,t);cirrus(mode==='lift'&&h<243,t)
    if(surface){
       power=g.damp(power,on?1:0,1.18,dt)
       const position=future.show(era,t,power,mode==='lift'?h:liftFloor,mode==='lift'?s(age,.3,2.48):0)
       land.celestial.value.x=era===2?.42:0
       if(mode==='lift')cabin(position,h,t)
       else if(mode==='tower'){
          const r=clamp(73*clamp(1/g.camera.aspect,1,1.94)/look.zoom,24,147)
          const pitch=clamp(-.326+look.pitch,-Math.asin(Math.min(.88,26/r)),1.27)
          orbit([liftX,29,liftZ],.327+look.yaw+.193*Math.sin(.23*age),pitch,r,59)
       }else if(mode==='core'){
          orbit([-12.7,6.8,-74],.29+.094*age+look.yaw,clamp(.34+look.pitch,.04,1.36),clamp(30/look.zoom,15,73),49)
          g.meter('H–01   /   '+Math.round(power*100)+' %')
          if(age-dt<3.6&&age>=3.6){cue('arrival');labels();panel('cvEnergized','cvScale',[period(2),ride,coast])}
       }else{
          const a=look.yaw-.028
          eye.set(-.42,3.039,-19.82)
          target.set(Math.sin(a),Math.tan(clamp(look.pitch+.101,-.83,1.47)),-Math.cos(a)).add(eye)
          view(eye,target,(g.camera.aspect<.91?77:49)/look.zoom)
       }
       ambience(.81,lift?1-s(h,9,79):mode==='shore'?.95:.31,lift?.47:.19,!lift)
       if(mode==='lift'){
          g.meter('↑   '+Math.round(100*u)+' %')
          if(h>76)flash(s(h,76,92),'#b9d8ea')
       }
       return land.draw(t,dt,mode==='core'?[-12.7,6.8,-74]:mode==='tower'?[liftX,26,liftZ]:eye)
    }
    skyPort.visible=mode!=='grid';night.visible=!skyPort.visible
    if(night.visible){
       openGrid();ambience(.26,0,0,true)
       links=clamp(links+(live?dt*.248:-dt*.71),0,1)
       planet.update(t,gridDir);network(t,links)
       const width=clamp(.96/g.camera.aspect,1,1.92)
       return orbit([0,0,0],look.yaw+.25*Math.sin(.117*t),clamp(look.pitch+.334,-1.46,1.46),
          clamp(286*width/look.zoom,116,1100),49)
    }
    openPort();port(t);orb.update(t,feed)
    coach.position.set(liftX,mode==='lift'?h:portHeight,liftZ)
    rail(coach.position.y,1)
    g.light(coach.position,feed,mode==='lift'?27:101)
    if(mode==='lift'){
       cabin(coach.position,h,t)
       g.meter('↑   '+Math.round(100*u)+' %')
       ambience(.73,0,.59*(1-u))
    }else{
       ambience(.44,0,0,true)
       skyCenter.y=portHeight
       orbit(skyCenter,.27+.068*age+look.yaw,clamp(.83+.103*s(age,0,15)+look.pitch,-1.39,1.43),
          Math.max(81,211*clamp(.98/g.camera.aspect,1,2.3)/look.zoom),54)
    }
    return scene
 }}
}
