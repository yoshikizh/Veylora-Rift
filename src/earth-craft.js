// Reusable building techniques. Front is +Z, up is +Y.
export function builders(g){
 const {PI,TAU,cos,sin,abs,max,min,s,lerp,rnd,box,cyl,line,beam,ring,lathe,each,grid,patch,stamp,shape,loc,blend,tint,mobile,low}=g

 function arch(x,y,z,r,spring,t,d,c,k='ashlar',point=0,closed=false){
   if(spring>0)for(const sign of [-1,1]){
      box(x+sign*(r+t*.5),y+spring*.5,z,t,spring,d,c,k)
      box(x+sign*(r+t*.5),y+spring,z,t*1.18,.39*t,d+.19*t,c,k)
   }
   const key='arch/'+r+'/'+t+'/'+d+'/'+point
   const curve=(a,h)=>[h*cos(a),h*(sin(a)+point*(1-abs(cos(a))))]
   const geom=shape(key,()=>grid(point?28:22,8,(u,v,i,j)=>{
      const sec=[[0,-.5],[.91,-.5],[1,-.43],[1,.43],[.91,.5],[.09,.5],[0,.43],[0,-.43],[0,-.5]][j]
      const [a,b]=curve(PI*u,r+t*sec[0])
      return [a,b,sec[1]*d]
   }))
   stamp(geom,x,y+spring,z,1,1,1,c,k)
   if(closed){
      const inner=shape(key+'/door/'+spring,()=>grid(22,1,(u,v)=>{
         const [a,b]=curve(PI*u,r+.012)
         return [a,(b+spring)*v,0]
      }))
      stamp(inner,x,y,z-.37*d,1,1,1,closed===true?0x261e19:closed,'timber')
   }
 }
 function steps(x,y,z,w,run,height,n,c,k='ashlar',edge=0){
    const rise=height/n,depth=run/n
    for(let i=0;i<n;i++)box(x,y+rise*(i+1)*.5,z-(i+.5)*depth,w,rise*(i+1)+.016,depth*1.007,tint(c,.88+.16*rnd()),k)
    if(edge)for(const sign of [-1,1]){
       const a=x+sign*(w*.5+edge*.38)
       beam([a,y,z],[a,y+height,z-run],edge,edge*1.6,c,k)
    }
 }
 function rail(a,b,h,c,k='marble',gap=1.8){
    const n=Math.ceil(Math.hypot(a[0]-b[0],a[2]-b[2])/gap)
    const lift=(p,r)=>[p[0],p[1]+h*r,p[2]]
    for(const v of [.15,.71])beam(lift(a,v),lift(b,v),.182*h,.13*h,c,k)
    for(let i=0;i<=n;i++){
       const [x,y,z]=a.map((v,j)=>lerp(v,b[j],i/n))
       box(x,y+h*.47,z,.232*h,.94*h,.232*h,c,k)
       cyl(x,y+h,z,.079*h,.167*h,.19*h,c,k,8)
       if(i<n){
          const p=a.map((v,j)=>lerp(v,b[j],(i+.5)/n))
          beam(lift(p,.17),lift(p,.7),h*.111,h*.122,c,k)
       }
    }
 }
 function wall(x,y,z,width,height,d,c,k='ashlar'){
    box(x,y+height/2,z,width,height,d,c,k)
    for(const [v,h,r] of [[.033,.066,.11],[.89,.046,.07],[.99,.045,.21]]){
       box(x,y+height*v,z,width+r*d,h*height,d*(1+r),tint(c,1.09),k)
    }
 }
 function column(x,y,z,h,r,c,k='marble',flutes=false){
    const prof=[[1.34,0],[1.34,.049],[1.04,.059],[1.04,.084],[.97,.095],[.884,.778],[.847,.871],
       [.972,.882],[.986,.907],[1.24,.941],[1.25,.961],[1.41,.969],[1.41,1]]
    lathe(x,y,z,prof.map(([a,b])=>[r*a,h*b]),c,k,flutes?(mobile?40:80):14,flutes?20:0)
    box(x,y+h*.984,z,r*2.89,h*.047,r*2.89,c,k)
 }
 function cupola(x,y,z,r,high,c,k='marble',onion=false,tip=true){
    const shape=onion?[[.84,0],[.95,.03],[.848,.07],[.967,.2],[1,.34],[.97,.449],[.82,.61],[.62,.74],[.349,.839],[.152,.921],[.066,1]]:
       Array.from({length:16},(_,i)=>[cos(i*PI/30),sin(i*PI/30)])
    lathe(x,y,z,shape.map(([a,b])=>[r*a,high*b]),c,k,mobile?32:56)
    ring(x,y+.026*high,z,r*(onion?.941:.998),.022*high,c,k)
    if(tip){
       const g=0xe4af4e
       lathe(x,y+high*.986,z,[[r*.124,0],[r*.14,.03*high],[r*.039,.061*high],[r*.077,.096*high],[r*.025,.121*high],[.001,.285*high]],g,'gold',14)
    }
 }
 function minaret(x,y,z,h,r,c,ottoman=false,rings=3){
    const k='marble'
    cyl(x,y+h*.415,z,r*.69,r,h*.83,c,k,20)
    cyl(x,y+h*.089,z,r*1.18,1.47*r,h*.178,tint(c,.82),k,8)
    for(let i=0;i<rings;i++){
       const f=.79-(rings-i-1)*(ottoman?.123:.273),q=r*(1.42-.27*f)
       cyl(x,y+h*f,z,q,q*.578,h*.043,c,k,16)
       cyl(x,y+h*(f+.024),z,q*1.08,q*1.08,h*.009,c,k,20)
       ring(x,y+h*(f+.054),z,q,h*.0039,c,k,0,PI/2,24)
       each(12,a=>cyl(x+q*sin(a),y+h*(f+.04),z+q*cos(a),h*.0037,h*.0049,h*.025,c,k,6))
    }
    if(ottoman){
       cyl(x,y+h*.838,z,.69*r,.715*r,h*.074,c,k,16)
       cyl(x,y+h*.931,z,.027*r,r*.91,h*.119,0x486372,'steel',24)
       cyl(x,y+h,z,.012*r,.19*r,h*.054,0xd69c33,'gold')
    }else{
       each(8,a=>cyl(x+.82*r*sin(a),y+.865*h,z+.82*r*cos(a),.082*r,.116*r,.112*h,c,k,8))
       cyl(x,y+.91*h,z,1.13*r,r*1.29,.018*h,c,k,12)
       cupola(x,y+h*.921,z,r,.062*h,c,k,true)
    }
 }
 // Curved, flaring hipped roof with four tile skirts and rolled ridges.
 function eaves(x,y,z,w,d,h,c=0xc78529,wood=0x903321,peak=.46){
    const half=w*.5,depth=d*.5,ridge=half*peak,lip=h*.295
    for(let f=0;f<4;f++){
       const side=f%2,sign=f<2?1:-1,W=side?depth:half
       function roof(u,v){
          const a=2*u-1,k=v*v
          const flare=lip*(abs(a)**4)*(1-v)**1.78
          const b=y+h*(.53*v+.47*k)+flare
          return side?[x+sign*lerp(half,ridge,v),b,z+(1-v)*a*depth]:
             [x+a*lerp(half,ridge,v),b,z+sign*depth*(1-v)]
       }
       patch(24,8,(a,b)=>[...roof(a,b),tint(c,.82+.19*cos(48*PI*a)+.139*b)],'tile',false)
       for(let j=0;j<14;j++)beam(roof(j/14,0),roof((j+1)/14,0),h*.104,h*.091,wood,'timber')
       const n=min(mobile?12:32,Math.round(W*1.78))
       for(let i=0;i<n;i++){
          const a=(i+.5)/n
          const p=roof(a,0),q=roof(a,.16)
          line(p,q,h*.024,tint(c,1.38),'tile',7)
       }
       if(side)continue
       for(const l of [0,1]){
          for(let j=0;j<8;j++)line(roof(l,j/8),roof(l,(j+1)/8),h*.051,tint(c,1.34),'tile',8)
          const p=roof(l,0)
          line(p,[p[0]+(l-.5)*h*.24,p[1]+h*.22,p[2]+sign*h*.12],h*.08,c,'tile',7,h*.014)
       }
    }
    box(x,y+h,z,2*ridge+.2*h,.124*h,.161*h,c,'tile')
 }

 function houses(n,inner,outer,height,style='town',keep=()=>true,ground=()=>0){
    const tall=style==='city',oriental=style==='palace'
    for(let i=0;i<n*(mobile?.62:1);i++){
       const a=TAU*rnd(),r=lerp(inner,outer,Math.sqrt(rnd())),x=r*sin(a),z=r*cos(a)
       if(!keep(x,z))continue
       const h=height*(.193+.88*rnd()**(tall?2.1:1)),w=h*(tall?.2+.37*rnd():.88+1.39*rnd())
       const c=tall?blend(0x526473,0xc7d7df,rnd()):blend(0xa48867,0xf5e3c1,rnd())
       const y=ground(x,z),az=Math.round(a*4)/4
       loc(x,y,z,az,()=>{
          box(0,h*.419,0,w,1.16*h,w*.78,c,tall?'glass':oriental?'plaster':'frontage')
          if(tall){
             box(0,h*.865,0,w*1.04,.062*h,w*.81,0x8f989e,'steel')
             box(0,h*1.03,0,w*.67,.09*h,w*.64,tint(c,.68),'steel')
             if(i%3===0)cyl(0,h*1.106,0,.024*w,.039*w,h*.244,0x7b8688,'steel',6)
          }else{
             const col=oriental?0x984629:blend(0x824d39,0x9c8981,rnd())
             if(!oriental&&i%3!==0){
                box(0,h*.964,0,w*1.036,.042*h,.81*w,tint(c,.74),'ashlar')
                box(w*.271,h*1.154,0,w*.107,h*.341,w*.074,tint(c,.87),'ashlar')
             }
             for(const t of [-1,1])box(0,h*1.045,t*w*.202,w*1.101,w*.061,w*.497,col,'tile',0,t*.355)
          }
       })
    }
 }
 Object.assign(g,{arch,steps,rail,wall,column,cupola,minaret,eaves,houses})
}
