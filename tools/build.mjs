import assert from 'node:assert/strict'
import {readFileSync, writeFileSync, renameSync, mkdirSync} from 'node:fs'
import {createHash} from 'node:crypto'
import {execFileSync} from 'node:child_process'
import {gzipSync,gunzipSync} from 'node:zlib'
import {readModel,packModel} from './models.mjs'
import {join, resolve} from 'node:path'
import {fileURLToPath} from 'node:url'
import {Script} from 'node:vm'
import {build} from 'esbuild'
import {root, restore, prepareResources, embed, verifyResources, resources} from './assets.mjs'
import {destinations} from '../src/earth-catalog.js'
import {chapters} from '../src/chapters.js'
import {elevations} from '../src/earth-elevations.js'
// Local file users import inert modules. The web build delivers a separate
// file for each interior so an exterior visit does not fetch its geometry.
const recipes=destinations.flatMap(({id,category})=>[
 {id,file:'site-'+id},
 ...category==='heritage'?[{id:'inside'+id,file:'room-'+id}]:[]
]).concat(chapters.map(([id])=>({id:'civ'+id,file:'chapter-'+id})))

const read = file => readFileSync(join(root, file), 'utf8').replace(/^\uFEFF/, '').replaceAll('\r\n', '\n')
const project = 'https://github.com/yoshikizh/Veylora-Rift'
const threeLicense = read('node_modules/three/LICENSE').trim()
const meshoptLicense = read('node_modules/meshoptimizer/LICENSE.md').trim()
export const license = 'MIT License\n\nCopyright (c) 2026 yoshikizh\n\n' +
  threeLicense.slice(threeLicense.indexOf('Permission is hereby granted')) + '\n'
assert(license.includes('THE SOFTWARE IS PROVIDED'))

function credits(version) {
  return [
    'Veylora Rift v' + version + ' (development) | ' + project,
    'Original artwork, models, textures and animation by yoshikizh. CC BY 4.0',
    'Dromedary coat and penguin plumage textures by yoshikizh with OpenAI ImageGen. CC BY 4.0',
    'Nadir spacecraft sound effects by yoshikizh with OpenAI Sound. CC BY 4.0',
    'https://creativecommons.org/licenses/by/4.0/',
    'Rock Face 03, photography Dario Barresi, processing Rico Cilliers. CC0.',
    'https://polyhaven.com/a/rock_face_03',
    'Relief grids adapted from Mapzen Terrain Tiles. Cropped, rotated and resampled.',
    'SRTM and 3DEP courtesy of the US Geological Survey. Norway © Kartverket, CC BY 4.0.',
    'https://creativecommons.org/licenses/by/4.0/ https://registry.opendata.aws/terrain-tiles/',
    'https://github.com/tilezen/joerd/blob/master/docs/attribution.md',
    'Earth atlas scans and leaf masks, Poly Haven, CC0. https://polyhaven.com/license',
    'Amal Kumar: https://polyhaven.com/a/brick_wall_08',
    'Dimitrios Savva, Rico Cilliers: https://polyhaven.com/a/stone_brick_wall_001',
    'Rob Tuytel: https://polyhaven.com/a/cobblestone_floor_08 https://polyhaven.com/a/aerial_grass_rock',
    'Rob Tuytel: https://polyhaven.com/a/concrete_floor_02 https://polyhaven.com/a/rough_wood',
    'Dario Barresi: https://polyhaven.com/a/white_marble',
    'Charlotte Baglioni: https://polyhaven.com/a/leafy_grass',
    'Rico Cilliers: https://polyhaven.com/a/tree_small_02',
    'Rob Tuytel — https://polyhaven.com/a/snow_02',
    'Amal Kumar — https://polyhaven.com/a/dark_rock_02',
    'Rob Tuytel — https://polyhaven.com/a/sandstone_cracks',
    'Charlotte Baglioni — https://polyhaven.com/a/sand_03',
    'Dimitrios Savva — https://polyhaven.com/a/old_sandstone_02',
    'Rob Tuytel — https://polyhaven.com/a/sandstone_blocks_04',
    'Dimitrios Savva — https://polyhaven.com/a/mossy_sandstone',
    'Rob Tuytel — https://polyhaven.com/a/mossy_rock',
    'Dario Barresi, Dimitrios Savva — https://polyhaven.com/a/leaves_forest_ground',
    'Rob Tuytel — https://polyhaven.com/a/coral_ground_02',
    'Charlotte Baglioni — https://polyhaven.com/a/stone_tiles_02',
    'Rob Tuytel — https://polyhaven.com/a/roof_slates_02',
    'Amal Kumar — https://polyhaven.com/a/red_plaster_weathered',
    'Rob Tuytel — https://polyhaven.com/a/metal_plate_02',
    'Rob Tuytel — https://polyhaven.com/a/rock_06',
    'Statue of Liberty 3D Scan by Metron3D, CC BY 4.0, https://creativecommons.org/licenses/by/4.0/',
    'https://sketchfab.com/3d-models/statue-of-liberty-3d-scan-8e808365b5a6453497826b114b02f155',
    'https://zenodo.org/records/10355435 — cropped, aligned, smoothed, decimated, retextured and relit for the atlas.',
    'Earth day: Blue Marble Next Generation, July 2004, Reto Stockli, NASA GSFC. Night: NASA Earth Observatory, Black Marble 2016.',
    'https://science.nasa.gov/earth/earth-observatory/blue-marble-next-generation/base-topography/',
    'https://science.nasa.gov/earth/earth-observatory/earth-at-night/maps/',
    'Earth Clouds and Earth Specular Map by Solar System Scope, CC BY 4.0. Resampled and converted to grayscale JPEG for this simulation.',
    'https://www.solarsystemscope.com/textures/  https://creativecommons.org/licenses/by/4.0/',
    'Planetary maps based on spacecraft data: Mercury, Venus atmosphere and surface, Mars, Saturn, Uranus, Neptune and Moon by Solar System Scope (CC BY 4.0, URL above). Adapted to JPEG and layered with observational maps.',
    'Jupiter: Cassini PIA07782, NASA/JPL/Space Science Institute. Hubble composites: Saturn, Uranus and Neptune, OPAL cycle 28.',
    'NASA/ESA Hubble Space Telescope, OPAL program GO13937 (PI A. Simon). STScI archive, operated by AURA for NASA under NAS 5-26555. https://doi.org/10.17909/T9G593',
    'USGS Astrogeology mosaics: Phobos (Mars Express, ESA/DLR/FU Berlin), Io, Europa, Ganymede and Callisto (Voyager/Galileo), Titan (Cassini ISS) and Triton (Voyager 2). https://astrogeology.usgs.gov/search/',
    'NASA/JPL-Caltech, University of Arizona, SSI and LPI. Cassini, Voyager, Galileo and MRO imagery: PIA18434-18439, 07775, 11826, 00034, 00036, 00040-42, 02531, 21449, 07632, 18186, 09872, 12700, 07761. https://science.nasa.gov/photojournal/',
    'Proteus: NASA/JPL Voyager 2. https://science.nasa.gov/neptune/moons/proteus/',
    'Texture sources are reprojected, scaled and shaded. Gaps and unresolved moons use analogue terrain. Local terrain and assisted jumps are simulated.',
    'Moon gravity parameters: https://ssd.jpl.nasa.gov/sats/phys_par/',
    'Planet and satellite data: NASA/JPL Solar System Dynamics. Compressed simulation, not an ephemeris.',
    'https://ssd.jpl.nasa.gov/sats/discovery.html   https://ssd.jpl.nasa.gov/sats/elem/',
    'Original application code:', license, 'Three.js and bundled Three.js addons:', threeLicense,
    'Meshoptimizer decoder:', meshoptLicense
  ].join('\n')
}

export function checkPage(html, version, inputs) {
  const size = Buffer.byteLength(html)
  assert(size < 100 * 1024 * 1024, 'Reduce the asset size before publishing this file on GitHub')
  assert(html.includes('name="vey-release" content="' + version + '"'))
  assert(html.includes('DEV / v' + version) && html.includes(credits(version)))
  assert(!/<script[^>]*\bsrc\s*=|\/\*__(STYLE|SCRIPT)__\*\/|<!--__ASSETS__-->|\{\{VERSION\}\}/i.test(html))
  assert(!html.includes(root) && !html.includes('file:///'))
  assert.equal((html.match(/type="application\/octet-stream"/g) || []).length, resources.length)
  verifyResources(html, inputs)
  assert.equal((html.match(/type="application\/x-veylora-site"/g)||[]).length,recipes.length)
  for(const {id} of recipes)assert(html.includes('id="vr-site-'+id+'"'))
  const script = html.match(/<script>([\s\S]+?)<\/script>/)
  assert(script && html.indexOf('<script>') === html.lastIndexOf('<script>'))
  assert(script[1].includes('// src/main.js') && script[1].includes('function readResources('))
  assert(script[1].includes('function flight(') && script[1].includes('function expedition('))
  new Script(script[1])
  console.log('Verified readable JavaScript and', resources.length, 'assets. HTML', (size / 1048576).toFixed(2), 'MiB')
}

export async function buildPage(version = JSON.parse(read('package.json')).version, litepng = process.env.LITEPNG_BIN, magick = process.env.MAGICK_BIN) {
  assert(/^\d+\.\d+\.\d+$/.test(version), 'Expected a numeric version')
  restore()
  const inputs = await prepareResources(litepng, magick)
  // Bundle the ES modules so the game runs on file:// without a local server.
  // Keep JS, shader strings and CSS readable. Only GLB data uses gzip.
  const result = await build({
    absWorkingDir: root,
    entryPoints: ['src/main.js'],
    bundle: true,
    format: 'iife',
    minify: false,
    charset: 'utf8',
    target: 'es2022',
    legalComments: 'inline',
    write: false
  })
  const js = result.outputFiles[0].text.replace(/<\/script/gi, '<\\/script')
  // Model recipes are inert in the offline document and independent files
  // on HTTP. Import only a selected recipe, without bundling Three.js twice.
  const places=recipes.map(({id,file})=>{
    assert(/^[a-z]+$/.test(id))
    const source=read('src/'+file+'.js')
       +(elevations[id]?'\nexport const elevation='+JSON.stringify(elevations[id])+'\n':'')
    assert(!/<\/script/i.test(source)&&source.includes('export function build(g)'))
    new Script(source.replace(/^export /gm,''),{filename:file+'.js'})
    return '<script id="vr-site-'+id+'" type="application/x-veylora-site">'+source+'</script>'
  }).join('\n')
  const css = ['ui', 'flight', 'landing', 'navigation', 'mobile', 'wonders', 'earth', 'civilization'].map(n => read('src/' + n + '.css')).join('\n')
  const html = read('src/index.html')
    .replaceAll('{{VERSION}}', version)
    .replace('/*__STYLE__*/', () => css)
    .replace('/*__SCRIPT__*/', () => '\n' + js)
    .replace('<!--__ASSETS__-->', () => places + '\n' + embed(inputs) + '\n<!--\n' + credits(version) + '\n-->')
  checkPage(html, version, inputs)
  return html
}

// Reuse the verified standalone bundle. Only the hosted build needs separate
// URLs, including a second representation for small screens.
async function webPage(source) {
  assert(['index.html','KITE-07.html'].includes(source))
  let html=read(source)
  const version=JSON.parse(read('package.json')).version
  assert(html.includes('name="vey-release" content="'+version+'"'),'Build the standalone page first')
  const dir=join(root,'public','web')
  mkdirSync(join(dir,'assets'),{recursive:true})
  const save=(data,suffix='bin')=>{
    const name='assets/'+createHash('sha256').update(data).digest('hex').slice(0,20)+'.'+suffix
    writeFileSync(join(dir,name),data)
    return name
  }
  function reduce(data,format,side=1024){
    if(data.length<65536)return data
    const type=format+':-'
    const result=execFileSync(process.env.MAGICK_BIN||'magick',
      [type,'-resize',side+'x'+side+'>','-strip','-quality','88',type],
      {input:data,windowsHide:true,maxBuffer:64*1024**2})
    return result.length<data.length?result:data
  }
  const link=(id,url,mobile=url,bytes=0)=>{
    const size=bytes?' data-bytes="'+bytes+'"':''
    return '<script id="vr-'+id+'" type="application/octet-stream" data-url="'+url+'" data-mobile="'+mobile+'"'+size+'></script>'
  }
  // One full mesh and rig per model, shared by both device profiles. Only
  // the top texture levels are streamed. Retain the exact old image bytes
  // (including packed normal/ORM channels) for the final GPU upload.
  const previews={},details=[]
  let initial=0
  for(const [i,name] of resources.entries()){
    const tag='<script id="vr-'+i+'" type="application/octet-stream"'
    const start=html.indexOf(tag+'>'),end=html.indexOf('</script>',start)
    assert(start>=0&&end>start)
    const data=Buffer.from(html.slice(start+tag.length+1,end),'base64')
    let small=data,entry
    if(name.endsWith('.glb')&&i<2){
      const model=readModel(gunzipSync(data))
      for(const [j,image] of model.doc.images.entries()){
        const v=model.views[image.bufferView],format=image.mimeType.slice(6)
        assert(['png','jpeg'].includes(format)&&image.name)
        const mobile=reduce(v.raw,format)
        const side=i===0?(image.name==='Hull_Skin'?1024:768):512
        const mip=execFileSync(process.env.MAGICK_BIN||'magick',
          [format+':-','-resize',side+'x'+side+'>','-strip','-quality','92','webp:-'],
          {input:v.raw,windowsHide:true,maxBuffer:16*1024**2})
        if(mip.length>=mobile.length&&mobile===v.raw)continue
        const url=save(v.raw)
        details.push(link('hi-'+i+'-'+j,url,mobile===v.raw?url:save(mobile)))
        v.data=mip
        image.mimeType='image/webp'
      }
      const packed=gzipSync(await packModel(model),{level:9})
      const url=save(packed)
      initial+=packed.length
      entry=link(i,url,url,packed.length)
    }else if(name.endsWith('.jpg')){
      const side=name.startsWith('planets/')?2048:name.startsWith('earth/')&&!name.endsWith('_2k.jpg')?640:1024
      small=reduce(data,'jpeg',side)
      // Load the low mip levels for distant objects in one flight-only request.
      // Even a cubemap capture of the whole sky must not download every moon.
      if(!name.startsWith('earth/')){
        const width=i<13?512:i<24?256:128
        previews[i]=execFileSync(process.env.MAGICK_BIN||'magick',
          ['jpeg:-','-resize',width+'x'+width+'>','-strip','-quality','90','jpeg:-'],
          {input:data,windowsHide:true}).toString('base64')
      }
    }
    if(!entry){
      const url=save(data)
      entry=link(i,url,small===data?url:save(small))
    }
    html=html.slice(0,start)+entry+html.slice(end+9)
  }
  details.push(link('orbit',save(Buffer.from(JSON.stringify(previews)))))
  html=html.replace('<script>',details.join('')+'<script>')
  html=html.replace(/(<script id="vr-site-[a-z]+" type="application\/x-veylora-site")>([\s\S]*?)<\/script>/g,
    (_,tag,source)=>tag+' data-url="'+save(Buffer.from(source),'js')+'"></script>')
  const locations=[...html.matchAll(/<script id="vr-site-([a-z]+)" type="application\/x-veylora-site" data-url="(assets\/[a-f0-9]{20}\.js)"><\/script>/g)]
  assert.deepEqual(locations.map(m=>m[1]),recipes.map(p=>p.id),'Expected one deferred URL per scene')
  writeFileSync(join(dir,'index.html'),html)
  console.log('Web build',dir,'Initial HTML and models',((Buffer.byteLength(html)+initial)/1048576).toFixed(2),'MiB')
}

if (process.argv[1] && resolve(process.argv[1]) === fileURLToPath(import.meta.url)) {
  if(process.argv[2]==='--web')await webPage(process.argv[3]||'index.html')
  else {
  const output = process.argv[2] || 'index.html'
  assert(['KITE-07.html', 'index.html'].includes(output))
  const target = join(root, output)
  const html = await buildPage(undefined, process.env.LITEPNG_BIN || process.argv[3], process.env.MAGICK_BIN || process.argv[4])
  const temp = target + '.' + process.pid + '.tmp'
  writeFileSync(temp, html, {flag: 'wx'})
  renameSync(temp, target)
  console.log('Built', target)
  }
}
