// Restore missing development assets from the standalone release. The resource
// paths are fixed here. No HTML or downloaded code is executed by this tool.
import assert from 'node:assert/strict'
import {paintFiles,siteModels,animalMaps} from '../src/earth-catalog.js'
import {mapFiles} from '../src/map-catalog.js'
import {packPng} from './litepng.mjs'
import {packJpeg} from './jpeg.mjs'
import {readModel,packModel} from './models.mjs'
import {existsSync, mkdirSync, readFileSync, writeFileSync, lstatSync} from 'node:fs'
import {dirname, join, resolve} from 'node:path'
import {gunzipSync, gzipSync} from 'node:zlib'
import {fileURLToPath} from 'node:url'

export const root = fileURLToPath(new URL('../', import.meta.url))
export const resources = [
  ...['kite', 'pip'].map(n => 'models/' + n + '.glb'),
  ...['diff', 'nor_gl', 'arm'].map(n => 'rocks/rock_face_03_' + n + '_2k.jpg'),
  ...['color', 'normal', 'arm'].map(n => 'cabin/KITE_Deck_' + n + '.jpg'),
  'audio/nadir.mp3', ...['earth','ocean','clouds','night',...mapFiles].map(id=>'planets/'+id+'.jpg'),
  ...paintFiles.map(id=>'earth/'+id+'.jpg'),
  ...siteModels.map(id=>'models/'+id+'.glb'),
  ...Object.values(animalMaps).map(id=>'earth/'+id+'.jpg')
]
const filename = i => join(root, 'public', resources[i])
const marker = i => '<script id="vr-' + i + '" type="application/octet-stream">'
const endTag = '</script>'
const isModel = i => resources[i].endsWith('.glb')

function readEmbedded(html, i) {
  const start = html.indexOf(marker(i))
  assert(start >= 0, 'Missing asset in index.html: ' + resources[i])
  const offset = start + marker(i).length
  const end = html.indexOf(endTag, offset)
  assert(end > offset, 'Corrupt resource tag ' + i)
  const packed = Buffer.from(html.slice(offset, end), 'base64')
  if (isModel(i)) {
    const raw = gunzipSync(packed, {maxOutputLength: 128 * 1024 * 1024})
    assert(raw.subarray(0, 4).toString() === 'glTF' && raw.readUInt32LE(8) === raw.length)
    return raw
  }
  if (resources[i].endsWith('.mp3')) {
    assert(packed.subarray(0, 3).toString() === 'ID3' || (packed.readUInt16BE(0) & 0xffe0) === 0xffe0)
    return packed
  }
  assert(packed[0] === 255 && packed[1] === 216 && packed.at(-2) === 255 && packed.at(-1) === 217)
  return packed
}

export function restore() {
  let html
  for (const i of resources.keys()) {
    const file = filename(i)
    for (const dir of [join(root, 'public'), dirname(file)]) {
      if (!existsSync(dir)) mkdirSync(dir)
      assert(lstatSync(dir).isDirectory() && !lstatSync(dir).isSymbolicLink())
    }
    if (existsSync(file)) {
      assert(lstatSync(file).isFile(), 'Expected a regular file: ' + file)
      continue
    }
    html ??= readFileSync(join(root, 'index.html'), 'utf8')
    writeFileSync(file, readEmbedded(html, i), {flag: 'wx'})
    console.log('Restored', resources[i])
  }
}

export async function prepareResources(litepng, magick) {
  const cache = join(root, 'node_modules', '.cache', 'veylora')
  const png = [], jpeg = []
  const entries = resources.map((name,i) => {
    const data = readFileSync(filename(i))
    if (isModel(i)) {
      const model = readModel(data)
      for (const v of model.views) {
        if (v.image?.mimeType === 'image/png') png.push(v)
        if (v.image?.mimeType === 'image/jpeg') jpeg.push(v)
      }
      return {model}
    }
    const item = {data, technical: /_(?:nor_gl|normal|arm)(?:_|\.)/i.test(name)}
    if (name.endsWith('.jpg')) jpeg.push(item)
    return item
  })
  if (litepng) packPng(png, litepng, cache)
  if (magick) packJpeg(jpeg, magick, cache)
  return Promise.all(entries.map(item => item.model ? packModel(item.model) : item.data))
}

export function embed(inputs) {
  return resources.map((name, i) => {
    const data = inputs[i]
    const packed = isModel(i) ? gzipSync(data, {level: 9}) : data
    return marker(i) + packed.toString('base64') + endTag
  }).join('\n')
}

export function verifyResources(html, inputs) {
  for (const i of resources.keys()) {
    assert(readEmbedded(html, i).equals(inputs[i]), 'Resource mismatch: ' + resources[i])
  }
}

if (process.argv[1] && resolve(process.argv[1]) === fileURLToPath(import.meta.url)) restore()
