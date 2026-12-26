import * as T from 'three'
import {tideField,swellTile} from './surf-field.js'
import {coastalViews} from './coastal-views.js'
import {oceanSurface} from './lagoon-water.js'
import {shoreEffects} from './shore-effects.js'
import {strand} from './strand.js'
import {islandShore} from './island.js'

const pulses=n=>Array.from({length:n},()=>new T.Vector4(0,0,-10,0))
export function lagoon(scene,direction,tidal){
 const tide=tideField(scene),tile=swellTile()
 const u={
    seconds:{value:0},jet:{value:new T.Vector3()},sun:{value:direction},haze:{value:scene.fog.color},
    windTile:{value:tile},tideAtlas:{value:tide.map},
    sheenMap:{value:null},islandView:{value:null},bedView:{value:null},bedDepth:{value:null},viewStrength:{value:0},
    coastVP:{value:new T.Matrix4()},bedRange:{value:new T.Vector2(.06,2200)},
    boot:{value:new T.Vector3()},ripples:{value:pulses(8)},contactY:{value:new Float32Array(8)},
    trail:{value:0},wake:{value:pulses(12)},jetY:{value:new Float32Array(12)}
 }
 // These references are shared with both ground and rock programs, including
 // when the renderer compiles variants for shadowed and offscreen passes.
 Object.assign(tidal,{coastMap:u.tideAtlas,coastTime:u.seconds,coastTile:u.windTile,coastSun:u.sun,
    sheenMap:u.sheenMap,sheenVP:u.coastVP,sheenStrength:u.viewStrength})
 const water=oceanSurface(scene,u)
 const effects=shoreEffects(scene,u),fish=strand(scene,u)
 const views=coastalViews(scene,water,u)
 let surf=0
 function tick(clock,dt,focus,ship,thrust){
    u.seconds.value=clock
    tide.tick(clock)
    const wet=effects.tick(clock,dt,ship,thrust)
    fish(clock,dt,focus)
    const range=Math.abs(57-islandShore(focus.x,focus.z))
    const wave=.67+.21*Math.sin(1.81*clock+.46*57)+.12*Math.sin(1.027*clock)
    surf=wave*(.25+.75*Math.exp(-.047*range))*(1-T.MathUtils.smoothstep(focus.y,6,42))
    return wet
 }
 function dispose(){
    views.release()
    tide.map.dispose();tile.dispose()
 }
 return {tick,step:effects.step,capture:views.capture,release:views.release,get surf(){return surf},dispose}
}
