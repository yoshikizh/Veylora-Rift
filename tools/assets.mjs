// Restore missing development assets from the standalone release. The resource
// paths are fixed here. No HTML or downloaded code is executed by this tool.
import assert from 'node:assert/strict'
import {packPng} from './litepng.mjs'
import {existsSync, mkdirSync, readFileSync, writeFileSync, lstatSync} from 'node:fs'
import {dirname, join, resolve} from 'node:path'
import {gunzipSync, gzipSync} from 'node:zlib'
import {fileURLToPath} from 'node:url'

export const root = fileURLToPath(new URL('../', import.meta.url))
export const resources = [
  ...['kite', 'pip'].map(n => 'models/' + n + '.glb'),
  ...['diff', 'nor_gl', 'arm'].map(n => 'rocks/rock_face_03_' + n + '_2k.jpg'),
  ...['color', 'normal', 'arm'].map(n => 'cabin/KITE_Deck_' + n + '.jpg'),
  'audio/nadir.mp3'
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

export function prepareResources(litepng) {
  const data = resources.map((_,i) => readFileSync(filename(i)))
  if (litepng) {
    const models = packPng(data.filter((_,i) => isModel(i)), litepng, join(root,'node_modules','.cache','veylora'))
    for (const i of resources.keys()) if (isModel(i)) data[i] = models.shift()
  }
  return data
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
