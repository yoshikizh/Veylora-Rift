import * as T from 'three'
import {quality} from './quality.js'
import {seaLevel} from './island.js'

// Refraction sees the real sea floor, stones, shells and wading pilot. A
// reflected camera looks back up at the island through an oblique near plane.
// Keep the two views separate so the water never samples its own render target.
export function coastalViews(scene,water,u){
 const mirror=new T.PerspectiveCamera(),below=new T.PerspectiveCamera()
 const up=new T.Vector3(0,1,0),look=new T.Vector3(),plane=new T.Plane(),clip=new T.Vector4(),far=new T.Vector4()
 const size=new T.Vector2(),bottomLayer=23
 let floor,sky,ready=false
 const hidden=[]
 scene.traverse(o=>{
    if(o.isLight||o.parent?.name==='Jiajing / tide logger'||o.parent?.name?.startsWith('Field station')||
       /^(Survey terrain|Talus |Scree |Fringing reef|Loose sediment|Tidal shells|Lagoon shoals|Glacial crystals |Weathered cliffs |Sea arch|Reef life|Driftwood)/.test(o.name))o.layers.enable(bottomLayer)
    if(/^(Dune grasses|Pandanus|Meadow tufts|Coastal bromeliads|Shore mist|Foot spray|Beach prints|Ground spray|Spindrift|Loose sediment \/ grit|Driftwood \/ copper|Scree fine)/.test(o.name))hidden.push(o)
 })
 function target(renderer,scale,limit,depth){
    renderer.getDrawingBufferSize(size)
    const factor=Math.min(scale,limit/Math.max(size.x,size.y))
    const w=Math.max(2,Math.round(size.x*factor)),h=Math.max(2,Math.round(size.y*factor))
    const type=renderer.extensions.has('EXT_color_buffer_float')?T.HalfFloatType:T.UnsignedByteType
    const rt=new T.WebGLRenderTarget(w,h,{type,depthBuffer:true})
    if(depth)rt.depthTexture=new T.DepthTexture(w,h,T.UnsignedIntType)
    rt.texture.name=depth?'Refracted bed':'Reflected coast'
    return rt
 }
 function reflect(camera){
    mirror.copy(camera,false)
    mirror.position.y=2*seaLevel-camera.position.y
    mirror.up.set(0,1,0).applyQuaternion(camera.quaternion).reflect(up)
    camera.getWorldDirection(look).reflect(up).add(mirror.position)
    mirror.lookAt(look)
    mirror.updateMatrixWorld()
    const proj=mirror.projectionMatrix,e=proj.elements
    // Map the plane to z = -w in clip space. Select the opposite far
    // corner in camera space so that the horizontal waterline stays fixed.
    plane.set(up,-seaLevel+.025).applyMatrix4(mirror.matrixWorldInverse)
    clip.set(plane.normal.x,plane.normal.y,plane.normal.z,plane.constant)
    far.set(Math.sign(clip.x),Math.sign(clip.y),1,1).applyMatrix4(mirror.projectionMatrixInverse)
    clip.multiplyScalar(2/Math.max(.0001,clip.dot(far)))
    e[2]=clip.x;e[6]=clip.y;e[10]=clip.z+1;e[14]=clip.w
    mirror.projectionMatrixInverse.copy(proj).invert()
    u.coastVP.value.multiplyMatrices(proj,mirror.matrixWorldInverse)
 }
 function release(){
    sky?.dispose();floor?.dispose();floor=sky=null;ready=false
    u.sheenMap.value=u.islandView.value=u.bedView.value=u.bedDepth.value=null
    u.viewStrength.value=0
 }
 function capture(renderer,camera,actor){
    const height=camera.position.y
    const elevation=camera.getWorldDirection(look).y
    const coverage=(1-T.MathUtils.smoothstep(height,24,68))*(1-T.MathUtils.smoothstep(elevation,.49,.76))
    // Unbind the wet-sand sampler while drawing into the same mirror.
    u.sheenMap.value=null
    u.viewStrength.value=0
    if(quality.modest||!coverage)return
    if(!ready){ready=true;return} // Populate the sun's shadow map first.
    if(floor&&Math.abs(floor.width/floor.height-camera.aspect)>.04)release()
    if(!floor){
       floor=target(renderer,quality.mobile?.57:.78,quality.mobile?678:1440,true)
       sky=target(renderer,quality.mobile?.32:.52,quality.mobile?384:896,false)
       u.islandView.value=sky.texture;u.bedView.value=floor.texture;u.bedDepth.value=floor.depthTexture
    }
    const prior=renderer.getRenderTarget(),auto=renderer.shadowMap.autoUpdate
    const visible=hidden.map(o=>o.visible)
    const enabled=[]
    try{
       water.visible=false
       renderer.shadowMap.autoUpdate=false
       below.copy(camera,false)
       below.layers.set(bottomLayer)
       if(actor?.parent===scene)actor.traverseVisible(o=>{
          if((o.isMesh||o.isLight)&&!o.layers.isEnabled(bottomLayer)){
             o.layers.enable(bottomLayer);enabled.push(o)
          }
       })
       renderer.setRenderTarget(floor)
       renderer.render(scene,below)
       u.bedRange.value.set(camera.near,camera.far)
       reflect(camera)
       for(const o of hidden)o.visible=false
       renderer.setRenderTarget(sky)
       renderer.render(scene,mirror)
       u.sheenMap.value=sky.texture
       u.viewStrength.value=coverage
    }finally{
       for(const o of enabled)o.layers.disable(bottomLayer)
       hidden.forEach((o,i)=>o.visible=visible[i])
       renderer.setRenderTarget(prior)
       renderer.shadowMap.autoUpdate=auto
       water.visible=true
    }
 }
 return {capture,release}
}
