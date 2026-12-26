import * as T from 'three'

// Local metres, +Z faces the visitor. Shared construction details, independent
// plans. Only an interior visit instantiates the fixtures and collision data.
export function hall(g){
 const {PI,cos,sin,loc,grid,stamp,shape,box,cyl,line,arch,panel,pipe,ball}=g
 const {bounds,views}=g.opt
 const [x,,z,X,Y,Z]=views[0]
 g.walk=[x,z,X,Y,Z,...bounds,0]
 const regions=[]
 function exclude(test){regions.push(test)}
 function block(x,z,w,d=w,angle=0){
    const a=cos(angle),b=sin(angle),half=w*.5+.218,depth=d*.5+.218
    exclude((X,Z)=>Math.abs((X-x)*a-(Z-z)*b)<half&&Math.abs((X-x)*b+(Z-z)*a)<depth)
 }
 function round(x,z,r){
    const r2=(r+.228)**2
    exclude((X,Z)=>(X-x)**2+(Z-z)**2<r2)
 }
 const clear=(x,z)=>!regions.some(test=>test(x,z))
 g.constrain=(x,z,px,pz)=>{
    if(clear(x,z))return [x,z]
    if(clear(x,pz))return [x,pz]
    if(clear(px,z))return [px,z]
    return [px,pz]
 }
 function floor(w,d,c=0xddd6c8,k='flagstone',x=0,z=0,y=0){
    box(x,y-.17,z,w,.34,d,c,k)
 }
 function lamp(x,y,z,color,power,range){
    const l=new T.PointLight(color,power,range,2)
    l.name='Local / reflected light';l.position.set(x,y,z);g.scene.add(l)
 }
 // The angled wall is made around the opening. Starting both the arch
 // cheek and spandrel at the very same curve avoids coincident front faces.
 function portal(w,height,r,h,t,d,c,k='limestone',point=0,glazing='',trim=c){
    const key='room/'+[w,height,r,h,t,d,point].join('/')
    const n=g.mobile?22:36
    function contour(u){
       const a=PI*u,p=-cos(a)
       return [p*r,h+r*(sin(a)+point*(1-Math.abs(p)))]
    }
    const piece=(id,fn,finish,color,front=true,count=1)=>{
       const geo=shape(key+id,()=>grid(n,count,fn,front))
       stamp(geo,0,0,0,1,1,1,color,finish)
    }
    for(const s of [-1,1])box(s*(w*.25+r*.5),height*.5,-d*.5,w*.5-r,height,d,c,k)
    for(const b of [0,1])piece('face'+b,(u,v)=>{
       const [X,Y]=contour(u),H=Y+(height-Y)*v
       return [X,H,-b*d,0xffffff,X,H]
    },k,c,!b)
    piece('soffit',(u,v)=>{
       const [X,Y]=contour(u)
       return [X,Y,-d*v,0xffffff,PI*r*u,v*d]
    },k,c,false)
    arch(0,0,.074,r,h,t,.232,trim,k,point)
    if(glazing)piece('light',(u,v)=>{
       const [X,Y]=contour(u)
       return [X,Y*v,-.63*d,0xffffff,(X/r+1)*.5,Y*v/(h+r*(1+point))]
    },'art/'+glazing,0xffffff,true,8)
 }
 function vault(x,z,y,w,d,rise,c,k='limestone',point=.44,stone=c){
    const curve=q=>rise*(Math.sqrt(Math.max(0,1-q*q))+point*(1-Math.abs(q)))/(1+point)
    const id='cross/'+[w,d,rise,point].join('/')
    const n=g.mobile?16:26
    const shell=shape(id,()=>grid(n,n,(u,v)=>{
       const a=u*2-1,b=v*2-1
       return [a*w*.5,curve(Math.min(Math.abs(a),Math.abs(b))),b*d*.5,0xffffff,u*w,v*d]
    },true))
    stamp(shell,x,y,z,1,1,1,c,k)
    const R=Math.min(w,d)*.019
    for(const a of [-1,1]){
       pipe(Array.from({length:23},(_,i)=>{
          const p=sin((i/22-.5)*PI)
          return [x+p*w*.5,y+curve(p)-.03,z+a*p*d*.5]
       }),R,stone,k,false,1)
    }
    ball(x,y+rise-.144,z,1.6*R,1.54*R,1.6*R,stone,k)
 }
 function pendant(x,ceiling,z,len,r=.31){
    const y=ceiling-len
    line([x,y,z],[x,ceiling,z],.054*r,0x7a5b39,'brass')
    cyl(x,y+.52*r,z,.2*r,.87*r,r,0xb89550,'brass',10)
    cyl(x,y-1.47*r,z,.898*r,.36*r,.51*r,0x816144,'brass',10)
    for(let j=0;j<6;j++){
       const a=j*PI/3
       panel('lantern',x+.68*r*sin(a),y-.61*r,z+.68*r*cos(a),.8*r,1.29*r,a)
       cyl(x+.79*r*sin(a+PI/6),y-.59*r,z+.79*r*cos(a+PI/6),r*.054,r*.054,1.31*r,0x7e542f,'brass',6)
    }
 }
 function cornice(x,y,z,w,d,c,k='marble'){
    for(const [h,a,scale] of [[.15,.075,1],[.21,.245,1.094],[.069,.415,1.016],[.108,.503,1.13]])
       g.dressed(x,y+a,z,w*scale,h,d*scale,c,k)
 }
 // Coloured footprints are projected in local metres. The light moves
 // with the sun. The aperture pattern is filtered at grazing incidence.
 function caustic(x,z,w,d,angle=0,glass=false,hue=0xffd496,y=.012){
    const mat=new T.ShaderMaterial({
       uniforms:{...g.u,stained:{value:glass?1:0},hue:{value:new T.Color(hue)}},
       transparent:true,depthWrite:false,blending:T.AdditiveBlending,
       vertexShader:`varying vec2 st;
          void main(){st=uv;gl_Position=projectionMatrix*modelViewMatrix*vec4(position,1.);}`,
       fragmentShader:`varying vec2 st;uniform float stained;uniform vec3 dayDir,hue;
          void main(){
             vec2 p=st*2.-1.-dayDir.xz*.16;
             float a=atan(p.y,p.x+.00001),r=length(p);
             float edge=1.-smoothstep(.73,.963,r);
             vec2 q=(p+vec2(p.y,-p.x))*(stained>.5?3.5:6.);
             vec2 m=abs(fract(q+.5)-.5);
             float lattice=smoothstep(.064,.145+length(fwidth(q))*.27,min(m.x,m.y));
             vec3 light=hue;
             if(stained>.5){
                float rib=min(abs(sin(8.*a))*r*6.,abs(sin(r*12.)));
                light=mix(vec3(.07,.42,1.),vec3(1.,.09,.13),smoothstep(.17,.86,sin(8.*a+7.*r)));
                light=mix(light,vec3(.94,.56,.09),smoothstep(.37,.89,cos(13.*r-a)));
                lattice=mix(.16,1.,smoothstep(.08,.44,rib))*(.4+.6*lattice);
             }
             float sun=smoothstep(-.06,.44,dayDir.y);
             gl_FragColor=vec4(light,edge*sun*lattice*(.33+.14*stained));
             #include <colorspace_fragment>
          }`
    })
    const mesh=new T.Mesh(new T.PlaneGeometry(w,d),mat)
    mesh.name='Filtered window light';mesh.position.set(x,y,z);mesh.rotation.set(-PI*.5,angle,0,'YXZ')
    mesh.renderOrder=2;g.scene.add(mesh)
 }
 if(!g.opt.openAir){
    // Roof opacity is handled by the sun shadow map. Interior contact
    // capture excludes the roof and samples only ground-level furniture.
    const bounce=new T.HemisphereLight(g.opt.ambient||0xffebd2,0xb9a080,g.opt.closed?.43:.54)
    g.scene.add(bounce)
 }
 g.room={block,round,exclude,clear,floor,lamp,portal,vault,pendant,cornice,caustic}
}
