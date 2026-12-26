// Reusable building techniques. Front is +Z, up is +Y.
export function builders(g){
 const {PI,TAU,cos,sin,abs,max,min,s,lerp,rnd,box,cyl,line,beam,ring,lathe,each,grid,patch,stamp,shape,loc,blend,tint,mobile,low}=g

 function arch(x,y,z,r,spring,t,d,c,k='ashlar',point=0,closed=false,wallZ=-Infinity){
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
      // On a solid facade the recess cannot be deeper than the clearance
      // to its supporting wall. Leave room for the glazing in front.
      const reveal=max(z-.37*d,wallZ+.116)
      stamp(inner,x,y,reveal,1,1,1,closed===true?0x261e19:closed,'timber')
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
       if(k==='marble'){
          cyl(x,y+.083*h,z,.14*h,.207*h,.166*h,c,k,8)
          lathe(x,y+h*1.03,z,[[.092*h,0],[.17*h,.073*h],[.116*h,.193*h],[.025*h,.251*h]],c,k,10,5)
          box(x,y+.853*h,z,.249*h,.073*h,.249*h,tint(c,.87),k)
       }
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
    if(flutes){
       for(const [a,b] of [[.1,1.02],[.875,.96],[.902,1.02],[.956,1.22]])ring(x,y+h*a,z,b*r,.036*r,tint(c,.84),k)
    }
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
       const ribs=min(mobile?56:108,Math.max(16,Math.round(W*4.1)))
       const long=side?half-ridge:depth
       patch(ribs*2,mobile?9:15,(a,b,i)=>{
          const [X,Y,Z]=roof(a,b)
          const edge=1-s(b,.78,1)
          const lip=i%2?.048*edge:0
          return [X,Y+lip,Z,tint(c,(i%2?1.04:.85)+.088*b),2*W*a,b*Math.hypot(long,h)]
       },'tile',side?sign>0:sign<0)
       if(h>3.1){
          for(let j=0;j<ribs;j++){
             const p=roof((j+.5)/ribs,0),q=roof((j+.5)/ribs,.081)
             line(p,q,.124,tint(c,1.18),'tile',mobile?6:9)
             g.ball(p[0],p[1]-.034,p[2],.137,.155,.137,tint(c,.84),'tile')
          }
       }
       for(let j=0;j<14;j++)beam(roof(j/14,0),roof((j+1)/14,0),h*.104,h*.091,wood,'timber')
       const n=h>3.1?0:min(mobile?14:32,Math.round(W*2.16))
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
    for(const q of [-1,1]){
       line([x+q*(ridge+.068*h),y+h,z],[x+q*(ridge+.107*h),y+1.194*h,z],h*.103,c,'tile',9,h*.053)
       g.ball(x+q*(ridge+.059*h),y+1.117*h,z,.075*h,.107*h,.079*h,tint(c,1.12),'tile')
    }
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
          if(tall){
             // Change the silhouette as well as the glazing. A podium, a
             // setback and a crown give the skyline depth from harbour level.
             const band=i%6,drum=band===1,steps=band===2||band===4
             const frame=0x98a4af
             box(0,h*.033,0,w*1.26,h*.25,w*1.08,tint(c,.73),'frontage')
             if(drum){
                cyl(0,h*.542,0,w*.442,w*.442,h*.92,c,'glass',20)
                for(const y of [.294,.632,.813,.99])cyl(0,y*h,0,.454*w,.454*w,h*.014,frame,'steel',20)
             }else{
                box(0,h*(steps?.422:.534),0,w,h*(steps?.629:.932),w*.78,c,'glass')
                if(steps)for(let j=0;j<3;j++){
                   const b=1-.11*j
                   box((j-1)*w*.063,(.776+.091*j)*h,0,w*b*.91,h*.094,w*b*.74,tint(c,.77+j*.114),'glass')
                   box((j-1)*w*.063,(.821+.091*j)*h,0,.93*w*b,h*.016,.76*w*b,frame,'steel')
                }
                if(band===3||band===5)for(const a of [-1,1])for(const b of [-1,1]){
                   box(w*a*.45,.575*h,b*w*.393,.037*w,.921*h,.036*w,frame,'steel')
                }
                if(!steps)box(0,h*.865,0,w*1.04,.032*h,w*.81,frame,'steel')
             }
             box(0,h*1.024,0,w*.582,.069*h,w*.476,tint(c,.68),'steel')
             if(i%3===0)cyl(0,h*1.106,0,.017*w,.023*w,h*.244,0x7b8688,'steel',6)
          }else{
             box(0,h*.419,0,w,1.16*h,w*.78,c,oriental?'plaster':'frontage')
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
