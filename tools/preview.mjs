// Serve only the game and the content-addressed assets its HTML references.
// Default to loopback. A LAN preview binds one private interface explicitly.
import {createServer} from 'node:http'
import {gzipSync} from 'node:zlib'
import {networkInterfaces} from 'node:os'
import {readFileSync,existsSync,createReadStream,lstatSync} from 'node:fs'
import {join} from 'node:path'
import {fileURLToPath} from 'node:url'

const root=fileURLToPath(new URL('../',import.meta.url))
const ver=JSON.parse(readFileSync(join(root,'package.json'),'utf8')).version
const current=page=>page.includes('name="vey-release" content="'+ver+'"')
const web=join(root,'public','web')
const index=join(web,'index.html')
let page=existsSync(index)?readFileSync(index,'utf8'):''
if(!current(page)){
  const file=['index.html','KITE-07.html'].map(f=>join(root,f)).find(f=>existsSync(f))
  if(!file||!current(page=readFileSync(file,'utf8')))throw Error('Build the current game before previewing')
}
const files=new Map()
for(const [,name] of page.matchAll(/data-(?:url|mobile)="(assets\/[a-f0-9]{20}\.(?:bin|js))"/g)){
  const file=join(web,name)
  if(!lstatSync(file).isFile())throw Error('Expected a regular asset file')
  files.set('/'+name,file)
}
// Compress only the HTML / inline JS on the preview server. The binary
// textures and models are already compressed and are cached independently.
const compact=files.size?gzipSync(page,{level:6}):null
const lan=process.argv.includes('--lan')
const candidates=Object.entries(networkInterfaces()).flatMap(([name,addresses])=>
  addresses.filter(a=>a.family==='IPv4'&&!a.internal&&/^(?:10\.|192\.168\.|172\.(?:1[6-9]|2\d|3[01])\.)/.test(a.address))
    .map(a=>({name,ip:a.address})))
const priority=({name})=>/virtual|vmware|vEthernet|vpn|vbox/i.test(name)?2:/wi-?fi|wlan|无线/i.test(name)?0:1
const iface=lan?candidates.sort((a,b)=>priority(a)-priority(b))[0]:null
if(lan&&!iface)throw Error('Connect to your private Wi-Fi or Ethernet network first.')
const host=iface?.ip||'127.0.0.1'
const server=createServer((req,res)=>{
  const path=req.url.split('?')[0]
  const asset=files.get(path)
  if(req.headers.host!==host+':'+server.address().port||!['GET','HEAD'].includes(req.method)||
    (!asset&&path!=='/'&&path!=='/index.html')){
    res.writeHead(404);res.end();return
  }
  res.setHeader('X-Content-Type-Options','nosniff')
  res.setHeader('Cache-Control',asset?'public,max-age=86400,immutable':'no-store')
  const type=path.endsWith('.js')?'text/javascript; charset=utf-8':'application/octet-stream'
  res.setHeader('Content-Type',asset?type:'text/html; charset=utf-8')
  const gzip=!asset&&compact&&/(?:^|,)\s*gzip\s*(?:,|$)/i.test(req.headers['accept-encoding']||'')
  if(!asset&&compact)res.setHeader('Vary','Accept-Encoding')
  if(gzip)res.setHeader('Content-Encoding','gzip')
  if(req.method==='HEAD')res.end()
  else if(asset)createReadStream(asset).on('error',()=>res.destroy()).pipe(res)
  else res.end(gzip?compact:page)
})
server.listen(0,host,()=>{
  const url='http://'+host+':'+server.address().port+'/'
  console.log('Veylora Rift v'+ver,files.size?'(web)':'(standalone)',iface?.name||'')
  console.log(lan?'Open on a phone on the same private network':'Local preview',url)
  console.log('Frame meter',url+'?perf=1')
  console.log('Quick flight',url+'?experience=rings&perf=1')
  console.log('Press Ctrl+C or close this window to stop.')
})
