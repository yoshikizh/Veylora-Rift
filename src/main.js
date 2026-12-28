import {initLanguage,tr,onLanguageChange,handheld} from './i18n.js'
import {loadEarth} from './solar-bodies.js'
import {readResources,startModels,modelDetail} from './resources.js'
import {bootProgress} from './streaming.js'
import {destination} from './wonders.js'
import {quality,resolution} from './quality.js'
import {loadCabin} from './avionics.js'
import {loadRock} from './geology.js'
import {drives} from './particles.js'
import {flight} from './flight.js'
import {playAction,startAtZero} from './animation.js'
import * as T from 'three'
import {GLTFLoader} from 'three/addons/loaders/GLTFLoader.js'
import {MeshoptDecoder} from 'meshoptimizer/meshopt_decoder.module.js'
import {RoomEnvironment} from 'three/addons/environments/RoomEnvironment.js'
import {orbit} from './orbit.js'
import {icon} from './icons.js'

const $=id=>document.getElementById(id), V=T.Vector3, clamp=T.MathUtils.clamp, lerp=T.MathUtils.lerp
const views=[...document.querySelectorAll('[data-view]')]
initLanguage()
const titles=[
 ['duoLabel','KITE-','duoSub'],
 ['shipLabel','KITE-','shipSub'],
 ['pilotLabel','PIP-','pilotSub']
]
const choices=['Idle','Wave','Salute','Walk','Run','Flight_check']
const stages=['duo','propulsion','parts','moves','ready']
const canvas=$('space')
const err=e=>{
 console.error(e)
 $('loading').hidden=false;$('loading').style.opacity=1
 $('boot-retry').hidden=false;$('boot-retry').onclick=()=>location.reload()
 const renderError=()=>$('progress').textContent=tr('loadError',e.message||String(e))
 onLanguageChange(renderError);renderError()
}
function visor(shader){
 shader.fragmentShader=shader.fragmentShader.replace('#include <opaque_fragment>',`
    vec3 eyeRay = isOrthographic ? vec3(0.,0.,1.) : normalize(vViewPosition);
    float rim = pow(1. - clamp(dot(normal, eyeRay), 0., 1.), 1.85);
    float brow = smoothstep(.26,.78,normal.y);
    float glint = smoothstep(.63,2.6,max(outgoingLight.g, outgoingLight.b));
    diffuseColor.a = min(.78, diffuseColor.a + .57*rim + .19*brow + .23*glint);
    #include <opaque_fragment>
 `)
}

// Link the hangar's physical shader variants during model transfer. The
// empty meshes are never drawn. Keep programs alive until the real materials
// have acquired them, including the skinned suit and custom visor.
function warmHangar(renderer,scene,camera){
 const samples=new T.Group(),geo=new T.BufferGeometry(),map=new T.Texture()
 const coated={clearcoat:1},cloth={sheen:1}
 const metal={normalMap:map,roughnessMap:map,metalnessMap:map}
 for(const skinned of [false,true]){
    const variants=skinned
       ?[{},coated,{...metal,map},{...cloth,...metal,map},{...cloth,...metal},{map},
          {...coated,transparent:true,side:T.FrontSide}]
       :[{},coated,{...coated,...metal,map}]
    for(const options of variants){
       const material=new T.MeshPhysicalMaterial({side:T.DoubleSide,...options})
       if(options.transparent)material.onBeforeCompile=visor
       samples.add(skinned?new T.SkinnedMesh(geo,material):new T.Mesh(geo,material))
    }
 }
 const compiled=renderer.compileAsync(samples,camera,scene)
 return async()=>{
    await compiled
    samples.children.forEach(o=>o.material.dispose())
    geo.dispose();map.dispose()
 }
}
main().catch(err)
async function main(){
 const {models,rocks:ROCKS,cabin:CABIN,infallSound,earth,solarMaps}=readResources()
 const loader=new GLTFLoader().setMeshoptDecoder(MeshoptDecoder)
 const renderer=new T.WebGLRenderer({canvas,antialias:!quality.modest,powerPreference:'high-performance',alpha:false})
 const modelsReady=startModels(models,loader)
 const meter=new URLSearchParams(location.search).get('perf')==='1'?document.createElement('output'):null
 if(meter){
    meter.style.cssText='position:fixed;top:32%;left:0;z-index:100;background:#07111cde;color:#bcf5ff;font:11px monospace;padding:5px;pointer-events:none'
    document.body.append(meter)
 }
 const budget=resolution(renderer,meter)
 renderer.outputColorSpace=T.SRGBColorSpace
 renderer.toneMapping=T.ACESFilmicToneMapping
 renderer.toneMappingExposure=1.015
 renderer.shadowMap.enabled=true;renderer.shadowMap.type=T.PCFSoftShadowMap
 const scene=new T.Scene(),camera=new T.OrthographicCamera(-8,8,5,-5,.1,200)
 camera.position.z=60
 const redraw=orbit(renderer,scene)
 const env=new T.PMREMGenerator(renderer),room=new RoomEnvironment()
 scene.environment=env.fromScene(room,.04).texture
 scene.environmentIntensity=.76
 room.dispose();env.dispose()
 scene.add(new T.HemisphereLight(0xe6f4ff,0x7590b8,.72))
 const light=(c,power,x,y,z)=>{let o=new T.DirectionalLight(c,power);o.position.set(x,y,z);scene.add(o);return o}
 const keyLight=light(0xfff2df,2.85,-18,30,23);keyLight.castShadow=true;keyLight.shadow.mapSize.setScalar(quality.shadow)
 Object.assign(keyLight.shadow.camera,{left:-13,right:13,top:14,bottom:-15,near:2,far:85});keyLight.shadow.camera.updateProjectionMatrix();keyLight.shadow.bias=-.00016;keyLight.shadow.normalBias=.014
 light(0x8bcfff,3.7,1,4,-5);light(0x9abbff,.84,6,0,2)
 let W,H,aspect,mobile,viewerBounds
 function resize(){
    W=innerWidth;H=innerHeight;aspect=W/H
    viewerBounds=null
    mobile=matchMedia('(max-width:800px),(max-aspect-ratio:4/5)').matches && !matchMedia('(max-height:560px) and (orientation:landscape)').matches
    budget.resize(W,H)
    renderer.setSize(W,H,false)
    camera.left=-5*aspect;camera.right=5*aspect;camera.updateProjectionMatrix()
    redraw()
 }
 resize();window.addEventListener('resize',resize)
 const releaseWarmup=warmHangar(renderer,scene,camera)
 const [craft,character]=await modelsReady
 const details=[modelDetail(craft,0),modelDetail(character,1)]
 const surface=loadRock(ROCKS),deck=loadCabin(CABIN)
 loadEarth(earth,solarMaps)
 models.length=0
 const ship=craft.scene,pilot=character.scene
 const hull=new T.Group(),person=new T.Group()
 hull.add(ship);person.add(pilot);scene.add(person,hull)
 pilot.position.y=-3.13
 const mats=new Set()
 scene.traverse(o=>{
    if(!o.isMesh)return
    o.frustumCulled=false;o.castShadow=true;o.receiveShadow=true
    const m=o.material
    if(m.name.includes('Pressure glass')){
       m.transparent=true;m.opacity=.065;m.depthWrite=false;m.side=T.FrontSide
       m.roughness=.14;m.metalness=.23;m.envMapIntensity=1.18
       // Preserve the view of the eyes through the centre of the pane.
       // Reflections build up at a grazing angle and along the curved brow.
       m.onBeforeCompile=visor
       o.castShadow=false;o.renderOrder=1
    }
    if(m.name.includes('Skin / commander')){
       m.color.set(0xffe1ca);m.envMapIntensity=.54;m.roughness=.54
    }
    if(mats.has(m))return
    mats.add(m)
    if(m.name.startsWith('Pressure /')){
       m.color.set(0xe9e5dd);m.envMapIntensity=.66
       m.normalScale.multiplyScalar(1.19)
    }
    if(/sapphire|Cobalt/i.test(m.name)){m.metalness=.58;m.roughness=.16;m.envMapIntensity=1.05}
    if(m.map){
      const samples=Math.min(quality.anisotropy,renderer.capabilities.getMaxAnisotropy())
      for(const tex of [m.map,m.normalMap,m.roughnessMap])if(tex)tex.anisotropy=samples
      if(m.name.includes('Flight alloy'))m.envMapIntensity=1.36
      if(m.name.includes('worn plating'))m.envMapIntensity=1.19
    }
    if(/tungsten|alloy|titanium/i.test(m.name))m.envMapIntensity=1.3
 })
 const separated=[]
 for(const o of ship.children){
   if(o.name==='KITE_Hatch')continue
   let key=o.name.replace('KITE_','')
   const s=key.endsWith('_L')?-1:1
   const v=key.startsWith('Wing')?new V(s*3,-.25,.8):key.startsWith('Fin')?new V(s*1.58,2.15,-.45):
     key=='Drive_centre'?new V(0,-.55,-2.85):key.startsWith('Drive')?new V(s*1.56,.43,-.64):
     key=='Canopy'?new V(0,2,1):new V()
   const pts=[]
   o.traverse(m=>{
     if(!m.isMesh)return
     const p=m.geometry.attributes.position
     for(let i=0;i<p.count;i+=Math.max(1,Math.floor(p.count/110)))pts.push(new V().fromBufferAttribute(p,i))
   })
   separated.push({o,v,pts})
 }
 const mixer=new T.AnimationMixer(pilot)
 const clips={}
 character.animations.forEach(clip=>{
    clips[clip.name]=mixer.clipAction(startAtZero(clip))
 })
 for(const gesture of [clips.Wave,clips.Salute]){
    gesture.setLoop(T.LoopOnce,1)
    gesture.clampWhenFinished=true
 }
 let active,mode=0,spin=false,wire=false,tags=false,power=false,split=false,tour=false,tourAt=0,stage=-1,phase=0
 let shipScale,personScale,shipPos=new V(),personPos=new V()
 let rotX=0,rotY=0,zoom=1,tx=0,ty=0,tz=1,thrust=0,dist=0,time=0,drag=null
 let actionId='Idle',detail=false,focus=0
 function detailTitle(){
    $('wonder-open').hidden=mode!==0||tour
    $('detail').hidden=mode===0||tour
    $('detail').innerHTML=icon(detail?'home':'zoom')+tr(detail?'wide':mode===1?'finishDetail':'face')
    pressed('detail',detail)
 }
 function act(name,fade=.28){
    const next=clips[name];if(!next)return
    playAction(active,next,fade,name==='Wave'?.88:name==='Salute'?.94:1)
    active=next
    actionId=name
 }

 const exhaust=drives(ship)
 const sim=flight({renderer,showcase:scene,ship,pilot,hull,person,mixer,clips,exhaust,infallSound,surface,deck,launch,exit:()=>{
    active=null
    view(0)
    thrust=dist=rotX=rotY=0
    paint(.001,true)
 }})
 mixer.addEventListener('finished',({action})=>{
    if(!sim.active&&action===active&&(action===clips.Wave||action===clips.Salute)){
       act('Idle',.24)
       actions()
    }
 })
 function launch(explore=false,linked=false){
    if(sim.active)return
    reset();showTags(false);wireMode(false)
    spin=power=split=false;dist=0
    for(const part of separated)part.o.position.setScalar(0)
    focus=0
    const startup=sim.start(explore,linked)
    return linked?startup:startup.catch(err)
 }
 const pressed=(id,value)=>{const o=$(id);o.classList.toggle('on',value);o.setAttribute('aria-pressed',String(value))}
 for(const id of ['full','spin','mesh','tags','minus','plus','home'])$(id).innerHTML=icon(id)
 function hints(){ $('hint').innerHTML=icon('mouse')+tr('rotate')+'<i></i>'+icon('zoom')+tr('zoom') }
 hints()
 const annotations=[]
 let skeleton
 pilot.traverse(obj=>{if(obj.isSkinnedMesh)skeleton=obj.skeleton})
 function tag(label,object,x,y,z){
    let el=document.createElement('div');el.className='tag';el.dataset.t=label;el.textContent=tr(label)
    $('overlay').append(el)
    const point=new V(x,y,z),role=object===pilot
    if(role&&skeleton){
       const boneName=y>5?'Head':y>2?'Thorax':'BootL'
       const i=skeleton.bones.findIndex(b=>b.name.replace('.','')===boneName)
       if(i>=0){object=skeleton.bones[i];point.applyMatrix4(skeleton.boneInverses[i])}
    }
    annotations.push({el,object,point,role})
 }
 tag('cockpit',ship.getObjectByName('KITE_Canopy')||ship,0,1.72,1.95)
 tag('drive',ship.getObjectByName('KITE_Drive_R')||ship,2.53,.28,-5)
 tag('wing',ship.getObjectByName('KITE_Wing_R')||ship,5.72,.29,-3.82)
 tag('hinge',pilot,-.36,5.481,.04)
 tag('pack',pilot,-.22,4.28,-.58)
 tag('boots',pilot,.3,.23,.34)
 function actions(){
   const pane=$('actions')
   pane.innerHTML=''
   function btn(label,img,on,fn,selected=on){
     const b=document.createElement('button')
     b.className=on?'main':'shade';b.innerHTML=(img?icon(img):'')+tr(label)
     b.setAttribute('aria-pressed',String(selected))
     b.onclick=()=>{fn();if(sim.active)return;actions();pane.children[idx]?.focus({preventScroll:true})}
     const idx=pane.children.length;pane.append(b)
   }
   if(mode!==2){
      btn('start','engine',true,launch,false)
      btn('explore','planet',false,()=>launch(true))
      if(mode===0)btn(actionId==='Wave'?'idleAgain':'wave','wave',false,()=>act(actionId==='Wave'?'Idle':'Wave'),actionId==='Wave')
      else btn(split?'assemble':'split','parts',false,()=>{split=!split;if(split)power=false},split)
   }else for(const id of choices)btn(id,'',actionId===id,()=>act(id))
 }
 function showTags(v){tags=v;pressed('tags',v)}
 function spinMode(v){spin=v;pressed('spin',v)}
 function wireMode(v){wire=v;pressed('mesh',v);for(let m of mats){m.wireframe=v;m.needsUpdate=true}}
 function reset(){detail=false;detailTitle();tx=ty=0;tz=1;spinMode(false);rotY=T.MathUtils.euclideanModulo(rotY+Math.PI,Math.PI*2)-Math.PI}
 function viewTitle(){
   const [cat,first,sub]=titles[mode]
   $('category').textContent='0'+(mode+1)+'  /  '+tr(cat)
   $('title').innerHTML=first+'<span>07</span>'
   $('subtitle').innerHTML=tr(sub).replace(/ (×|\/) /,' <i>$1</i> ')
 }
 function demoTitle(){
   $('demo').innerHTML=icon(tour?'stop':'play')+tr(tour?'endDemo':'demo')
   $('demo').setAttribute('aria-label',tr(tour?'endDemo':'demo'))
   $('demo').title=tr(tour?'endDemo':'demo')+' (D)'
   if(stage>=0)$('tourtext').textContent='0'+(stage+1)+'   /   '+tr(stages[stage])
 }
 onLanguageChange(()=>{viewerBounds=null;viewTitle();detailTitle();actions();demoTitle();hints()})
 function view(n){
   viewerBounds=null
   mode=n;document.body.dataset.mode=n
   views.forEach((v,i)=>{v.classList.toggle('on',n===i);v.setAttribute('aria-pressed',String(n===i))})
   viewTitle()
   power=split=false;reset();showTags(false);wireMode(false)
   act('Idle');actions()
 }
 function demo(v){
    tour=v;stage=-1;tourAt=0
    document.body.classList.toggle('tour',v);$('tourbar').hidden=!v
    demoTitle();pressed('demo',v)
    if(!v)view(0)
 }
 function tourStep(dt){
    tourAt+=dt
    const t=tourAt
    if(t>=32){demo(false);return}
    let k=t<5?0:t<9?1:t<14?2:t<28?3:4
    if(k!==stage){
       stage=k
       view([0,1,1,2,0][k])
       if(k===0)act('Wave')
       if(k===1||k===4)power=true
       if(k===2)split=true
       if(k===3)act('Flight_check',.1)
       if(k===4)act('Salute')
       demoTitle()
    }
    if(k===0)ty=.25*Math.sin(t*.8)
    if(k===1){ty=-2.12*Math.sin((t-5)*Math.PI/4);tx=-.21*Math.sin((t-5)*Math.PI/4)}
    if(k===2){ty=.39*Math.sin((t-9)*1.1);tx=.11}
    if(k===3){ty=t<19?-.12:.9*Math.sin(Math.PI*(t-19)/9)}
    $('tourbar').querySelector('i').style.width=t/32*100+'%'
 }
 function manual(fn){return (...args)=>{if(tour)demo(false);fn(...args)}}
 views.forEach((v,i)=>v.onclick=manual(()=>view(i)))
 $('demo').onclick=()=>demo(!tour)
 $('spin').onclick=manual(()=>spinMode(!spin))
 $('mesh').onclick=manual(()=>wireMode(!wire))
 $('tags').onclick=manual(()=>showTags(!tags))
 $('home').onclick=manual(reset)
 $('detail').onclick=manual(()=>{
    if(detail){reset();return}
    reset();detail=true;detailTitle()
    tz=mode===2?2.54:2.07
    if(mode===1){split=false;actions();tx=.095;ty=.14}
    $('detail').blur()
 })
 const scale=f=>tz=clamp(tz*f,.48,3.4)
 $('plus').onclick=manual(()=>scale(1.2));$('minus').onclick=manual(()=>scale(1/1.2))
 $('full').hidden=!document.fullscreenEnabled
 $('full').onclick=async()=>{try{if(document.fullscreenElement)await document.exitFullscreen();else await document.documentElement.requestFullscreen()}catch{$('full').title=tr('fullFallback')}}
 document.addEventListener('fullscreenchange',()=>{$('full').innerHTML=icon(document.fullscreenElement?'exit':'full')})
 const down=new Map()
 window.addEventListener('resize',()=>{down.clear();drag=null})
 function startDrag(){
    let [a,b]=down.values()
    drag=b?{distance:a.distanceTo(b),z:tz}:a?{pt:a,x:tx,y:ty}:null
 }
 canvas.onpointerdown=e=>{if(tour||sim.active)return;canvas.setPointerCapture(e.pointerId);spinMode(false);down.set(e.pointerId,new T.Vector2(e.clientX,e.clientY));startDrag()}
 canvas.onpointermove=e=>{
    if(!down.has(e.pointerId)||!drag)return
    down.set(e.pointerId,new T.Vector2(e.clientX,e.clientY))
    let [a,b]=down.values()
    if(b)tz=clamp(drag.z*a.distanceTo(b)/Math.max(1,drag.distance),.48,3.4)
    else{ty=drag.y+(a.x-drag.pt.x)*.008;tx=clamp(drag.x+(a.y-drag.pt.y)*.007,-1.96,1.1)}
 }
 canvas.onlostpointercapture=canvas.onpointerup=canvas.onpointercancel=e=>{down.delete(e.pointerId);startDrag()}
 canvas.addEventListener('wheel',e=>{e.preventDefault();if(!tour&&!sim.active)scale(Math.exp(-clamp(e.deltaY,-150,150)*.00145))},{passive:false})
 window.addEventListener('keydown',e=>{
   if(document.querySelector('dialog[open]')||sim.active||e.altKey||e.ctrlKey||e.metaKey||e.repeat)return
   if(e.key==='Escape'&&tour)demo(false)
   const key=e.key.toLowerCase()
   const ids={r:'spin',w:'mesh',h:'tags',f:'full','0':'home','+':'plus','=':'plus','-':'minus',d:'demo'}
   if(ids[key])$(ids[key]).click()
   if(['1','2','3'].includes(key))views[+key-1].click()
   if(key==='arrowright'||key==='arrowleft')views[(mode+(key==='arrowright'?1:2))%3].click()
   if(key===' '&&document.activeElement.tagName!=='BUTTON'){e.preventDefault();$('demo').click()}
 })
 demo(false)
 const pos=(x,y,z=0)=>new V((x-.5)*10*aspect,(.5-y)*10,z)
 // Sample visible surfaces, including moving wingtips, to fit the presentation area.
 let savedFit,fitID
 const temp=new V(),offset=new V(),fitBox=new T.Box3(),attitude=new T.Quaternion()
 function frameCraft(yaw,pitch,roll,area){
    const id=[aspect,pitch,yaw,roll,...area,dist.toFixed(4)].join('|')
    if(id===fitID)return [savedFit[0],savedFit[1].clone()]
    fitID=id
    fitBox.makeEmpty()
    attitude.setFromEuler(new T.Euler(pitch,yaw,roll,'ZXY'))
    for(const {v,pts} of separated){
      offset.copy(v).multiplyScalar(dist)
      for(const pt of pts)fitBox.expandByPoint(temp.copy(pt).add(offset).applyQuaternion(attitude))
    }
    const [left,top,right,bottom]=area
    const bounds=fitBox.getSize(temp)
    const scale=Math.min((right-left)*aspect*10/bounds.x,(bottom-top)*10/bounds.y)
    const center=fitBox.getCenter(temp)
    const dest=pos((left+right)*.5,(top+bottom)*.5)
    dest.x-=center.x*scale
    dest.y-=center.y*scale
    savedFit=[scale,dest.clone()];return [scale,dest]
 }
 function paint(dt,instant){
    if(sim.active){sim.tick(dt);return}
    if(tour)tourStep(dt)
    const ease=instant?1:1-Math.exp(-dt*5.7),fast=instant?1:1-Math.exp(-dt*12)
    if(spin)ty+=dt*.38
    time+=dt;phase+=dt*(power?2:1)
    zoom=lerp(zoom,tz,fast);rotX=lerp(rotX,tx,fast);rotY=lerp(rotY,ty,fast)
    thrust=lerp(thrust,+power,ease);dist=lerp(dist,+split,ease)
    let duo=mode===0
    const narrow=mobile&&aspect<.74
    let area=duo?[.078,.192,.681,.811]:[.207,.16,.925,.844]
    let px=duo?.812:.516,py=duo?.518:.503
    let ps=duo?Math.min(.792,.505*aspect):1.102
    if(handheld.matches&&H>=W){
       // Measure the space between localized titles and the action deck only
       // when the layout changes. The pilot's six actions occupy two rows.
       if(!viewerBounds){
          const top=($('copy').getBoundingClientRect().bottom+9)/H
          const end=($(tour?'tourbar':'actions').getBoundingClientRect().top-12)/H
          viewerBounds={top,room:Math.max(.1,end-top)}
       }
       const {top,room}=viewerBounds
       const stack=duo&&narrow
       area=[.048,top,duo&&!stack?.68:.952,top+room*(stack?.56:1)]
       px=duo&&!stack?.826:.5
       py=top+room*(stack?.79:.5)
       ps=Math.min(room*(stack?.62:duo?1.1:1.55),aspect*(duo&&!stack?.5:1.56))
    }else if(mobile){
       area=duo?[.037,.335,.663,.762]:[.052,.333,.948,.783]
       px=duo?.813:.5;py=duo?.554:.557
       ps=duo?Math.min(.495,.48*aspect):Math.min(.78,1.58*aspect)
    }else if(aspect<1.31){
       area[1]=duo?.31:.265;py=duo?.545:.514
    }
    if(H<=560&&aspect>1){area[1]=.215;area[3]=.793;ps*=.87}
    const pitch=.388+(tour||spin?rotX:0),yaw=-.954+(tour||spin?rotY:0)
    let [sx,shipTarget]=frameCraft(yaw,pitch,.133,area)
    focus=lerp(focus,+(detail&&mode===2),ease)
    pilot.position.y=-3.13-2.06*focus
    const personTarget=pos(px,py,14)
    if(mode===2){sx=0;shipTarget.x=-7*aspect}
    if(mode===1){ps=0;personTarget.x=7*aspect}
    shipScale=lerp(shipScale??sx,sx*zoom,ease)
    personScale=lerp(personScale??ps,ps*zoom,ease)
    shipPos.lerp(shipTarget,ease);personPos.lerp(personTarget,ease)
    hull.visible=shipScale>.002;person.visible=personScale>.002
    hull.position.copy(shipPos);hull.position.y+=Math.sin(time*.81)*.063;hull.position.x-=thrust*.24
    person.position.copy(personPos)
    hull.rotation.set(.388+rotX,-.954+rotY,.133+.012*Math.sin(time*.61),'ZXY')
    hull.scale.setScalar(shipScale)
    person.rotation.set(.029+rotX,(duo?-.29:-.2)+rotY,0,'ZXY')
    person.scale.setScalar(personScale)
    for(const c of separated)c.o.position.copy(c.v).multiplyScalar(dist)
    exhaust(phase,thrust)
    mixer.update(dt)
    renderer.render(scene,camera)
    function project(obj,p){
       const point=p.clone().applyMatrix4(obj.matrixWorld).project(camera)
       return [(point.x+1)*W/2,(1-point.y)*H/2]
    }
    const pin=$('pin')
    pin.hidden=mobile||!duo||tags||tour||zoom>1.15
    if(!pin.hidden){
       const [x,y]=project(person,new V(0,-3.72,0))
       pin.style.transform='translate('+Math.round(x-pin.offsetWidth*.5)+'px,'+Math.round(y)+'px)'
    }
    for(let a of annotations){
       const role=a.role
       a.el.hidden=!tags||(role?mode===1:mode===2)||(duo&&!role&&a.point.x>5)
       if(!a.el.hidden){
          const [x,y]=project(a.object,a.point)
          a.el.style.left=clamp(x,8,W-a.el.offsetWidth-8)+'px';a.el.style.top=clamp(y,70,H-80)+'px'
       }
    }
 }
 const route=destination(location.search)
 if(route)await launch(route,true)
 bootProgress(92)
 paint(.01,true)
 releaseWarmup()
 bootProgress(98)
 requestAnimationFrame(()=>{
    $('loading').style.opacity='0'
    setTimeout(()=>{
       $('loading').hidden=true
       bootProgress(100)
       performance.mark('veylora-interactive')
       for(const load of details)load()
    },180)
 })
 let last=performance.now()
 renderer.setAnimationLoop(now=>{const dt=(now-last)*.001;last=now;budget.sample(dt);paint(clamp(dt,0,.1),false)})
}
