// https://www.som.com/projects/burj-khalifa/
// https://www.burjkhalifa.ae/experiences/observation-decks/
export const config={
 sky:0x376cb4,haze:0xf8cf9e,clouds:.165,fog:.000579,soil:0xb09a7a,
 radius:413,focus:[0,276,0],sun:[.86,.235,.17],
 views:[[473,383,893,0,361,0,51],[-192,631,229,0,498,-10,53],[24,26,399,0,198,0,57]],
 walk:[16,367,0,221,0,-137,137,351,384,2.12]
}
export function build(g){
 const {PI,TAU,sin,cos,rnd,loc,box,cyl,water,tree,tint,houses}=g
 const steel=0xbac7c6,glass=0x608eac
 box(0,-5.64,0,4110,9.6,3840,0xb6a893,'limestone')
 water(0,0,212,908,264,0x047189,.62,.12)
 box(0,.84,365,1246,2.46,57,0xdabe9f,'flagstone')
 box(0,.82,-8,450,3.61,217,0xc8b597,'limestone')
 // A stepped Y plan with alternating setbacks and curved curtain walls.
 for(let k=0;k<19;k++){
    const y=2+k*32.24,r=16.41-.646*k
    cyl(0,y+16.15,0,r*1.38,r*1.38,32.3,glass,'glass',44)
    for(let j=0;j<3;j++){
       const q=k+(k+3-j)%3
       const length=90-4.42*q
       if(length<r)continue
       loc(0,y,0,j*TAU/3+.419,()=>{
          box(0,16.19,length*.5,r*2.22,32.33,length,glass,'glass')
          cyl(0,16.14,length,r*1.106,r*1.106,32.31,tint(glass,.8+.29*j),'glass',42)
          for(const a of [-1,1])for(let i=0;i<3;i++){
             box(a*r*1.12,16.19,length*(i+1)/3,.41,32.4,.71,steel,'steel')
          }
          for(let i=0;i<=8;i++){
             const b=i*PI/8
             cyl(r*1.119*cos(b),16.19,length+r*1.12*sin(b),.28,.28,32.42,steel,'steel',6)
          }
          for(let floor=1;floor<=7;floor++){
             if(floor===4)continue
             const level=floor*4.03
             cyl(0,level,length,r*1.122,r*1.122,.29,steel,'steel',44)
             for(const side of [-1,1])box(side*r*1.118,level,length*.5,.27,.26,length,steel,'steel')
          }
          for(const h of [1,16.23,31.38]){
             box(0,h,length*.5,2.28*r,1.03,length,steel,'steel')
             cyl(0,h,length,r*1.14,r*1.14,1.03,steel,'steel',20)
          }
          if(k===13&&j===0){
             // Exposed observation terrace on the setback.
             const deck=30.91,R=r*1.431
             cyl(0,deck,length,R,R*.987,.737,steel,'steel',52)
             for(let m=-11;m<=11;m++)loc(0,0,length,m*.136,()=>{
                box(0,deck+2.137,R,1.8,3.78,.151,0xc0d6d9,'glass')
                cyl(-.845,deck+2.018,R+.127,.086,.089,3.914,steel,'steel',8)
                for(const h of [1.41,4.053])box(0,deck+h,R+.071,1.87,.092,.161,steel,'steel')
             })
          }
          if(k%3===2)for(const side of [-1,1]){
             const W=r*.921
             box(side*W*.487,32.42,length-r,W,.497,r*1.29,0x657588,'steel')
             for(let n=-2;n<=2;n++)box(side*W*.5,32.719,length-r+n*r*.209,.771*W,.107,.421,0x323e42,'steel')
          }
       })
    }
 }
 cyl(0,657,0,4.09,9.96,92,steel,'steel',16)
 for(let j=0;j<9;j++)cyl(0,617.68+j*9.8,0,9.88-.57*j,9.91-.57*j,2.59,glass,'glass',16)
 cyl(0,764,0,.41,4.51,128,steel,'steel',14)
 houses(387,184,990,216,'city',(x,z)=>Math.abs(x)>181+.31*z||z<-152||z>633)
 for(let j=0;j<5;j++){
    const z=106+j*69
    box(-275,2,z,82,12,66,0xbaad99)
    box(-275,9,z,66,4,54,glass,'glass')
 }
 // Stepped waterfront and arcaded mall frame the lake below the tower.
 for(const a of [-1,1])for(let j=0;j<9;j++){
    const x=a*(151+j*24),z=78+18*cos(j*.74)
    box(x,6.63,z,24.01,14.7,25,0xc0a788,'limestone')
    box(x,14.34,z,24.62,.82,26,0xe6caa8,'sandstone')
    box(x,16.32,z,22.64,3.41,22,0x729398,'glass')
    for(let k=-2;k<=2;k++)g.arch(x+4.79*k,1.36,z+12.88,1.77,7.86,.41,.943,0xf3e0bd,'limestone',.21,0x384957,z+12.5)
    tree(x+5,2.07,z+16.291,11+rnd()*4,'palm')
    g.lamp(x-5.12,2.07,z+14.32,5.96,0x484959)
    box(x,1,z+15.85,25,2.31,11.4,0xd1bf9f,'limestone')
 }
 for(let j=0;j<67;j++)if(Math.abs(j-33)>6)tree((j-33)*8.45,2.03,348,8+3*rnd(),'palm')
 for(let j=-8;j<=8;j++){
    const x=16*j
    g.railings(x,2.07,338.91,15.96,1.142,0,0x4a544d)
    g.dressed(x,2.04,338.92,15.97,.32,.852,0xd8bd96,'limestone')
    if(Math.abs(j)>2){
       g.lamp(x,2.11,354.1,5.19,0x424444)
       g.dressed(x,2.397,348.86,12.73,.712,2.921,0xb39675,'sandstone')
       g.shrubs(x,348.91,11.78,2.49,()=>2.71,42,1.13,0xd77351)
    }
    g.lamp(x,2.11,379.4,4.72,0x464543)
 }
 // Each nozzle follows a ballistic arc. Staggered pressure waves travel
 // round the three rings, with a translucent mist over the high jets.
 const T=g.T,units=g.mobile?20:36
 const jets=new T.InstancedMesh(new T.CylinderGeometry(.034,.18,1,6),
    new T.MeshStandardMaterial({color:0xd4f3ff,transparent:true,opacity:.69,roughness:.25,depthWrite:false}),units*3*9)
 jets.frustumCulled=false
 const o=new T.Object3D(),up=new T.Vector3(0,1,0),delta=new T.Vector3(),last=new T.Vector3(),pt=new T.Vector3()
 g.scene.add(jets)
 g.animate(t=>{
    let index=0
    for(let r=-1;r<=1;r++)for(let i=0;i<units;i++){
       const a=i*TAU/units,x=90*r+42*sin(a),z=191+19*cos(a)
       const lift=3+21*(.5+.5*sin(3*a+2.44*t+r))**2+9*(.5+.5*cos(1.62*t+r))
       const spread=3.2+.237*lift
       last.set(x,.041,z)
       for(let k=1;k<=9;k++){
          const v=k/9
          pt.set(x-spread*sin(a)*v,4*lift*v*(1-v)+.14,z-spread*cos(a)*v)
          delta.subVectors(pt,last)
          o.position.lerpVectors(last,pt,.5);o.scale.set(1,delta.length()+.2,1)
          o.quaternion.setFromUnitVectors(up,delta.normalize())
          o.updateMatrix();jets.setMatrixAt(index++,o.matrix);last.copy(pt)
       }
    }
    jets.instanceMatrix.needsUpdate=true
 })
 for(let j=0;j<3;j++){
    g.splash(90*(j-1),191,39,17)
    g.plume(()=>{
       const a=rnd()*TAU
       return [90*(j-1)+42*sin(a),.42,191+19*cos(a)]
    },{count:349,alpha:.41,flow:[.26,18.71,0],span:4.2,gravity:9.81,size:1.41,spread:1.98})
 }
}
