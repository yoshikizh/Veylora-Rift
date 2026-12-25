import assert from 'node:assert/strict'
import {readFileSync, writeFileSync, renameSync} from 'node:fs'
import {join, resolve} from 'node:path'
import {fileURLToPath} from 'node:url'
import {Script} from 'node:vm'
import {build} from 'esbuild'
import {root, restore, prepareResources, embed, verifyResources, resources} from './assets.mjs'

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
    'Nadir spacecraft sound effects by yoshikizh with OpenAI Sound. CC BY 4.0',
    'https://creativecommons.org/licenses/by/4.0/',
    'Rock Face 03, photography Dario Barresi, processing Rico Cilliers. CC0.',
    'https://polyhaven.com/a/rock_face_03',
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
  const css = ['ui', 'flight', 'landing', 'navigation', 'mobile'].map(n => read('src/' + n + '.css')).join('\n')
  const html = read('src/index.html')
    .replaceAll('{{VERSION}}', version)
    .replace('/*__STYLE__*/', () => css)
    .replace('/*__SCRIPT__*/', () => '\n' + js)
    .replace('<!--__ASSETS__-->', () => embed(inputs) + '\n<!--\n' + credits(version) + '\n-->')
  checkPage(html, version, inputs)
  return html
}

if (process.argv[1] && resolve(process.argv[1]) === fileURLToPath(import.meta.url)) {
  const output = process.argv[2] || 'index.html'
  assert(['KITE-07.html', 'index.html'].includes(output))
  const target = join(root, output)
  const html = await buildPage(undefined, process.env.LITEPNG_BIN || process.argv[3], process.env.MAGICK_BIN || process.argv[4])
  const temp = target + '.' + process.pid + '.tmp'
  writeFileSync(temp, html, {flag: 'wx'})
  renameSync(temp, target)
  console.log('Built', target)
}
