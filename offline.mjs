import { readdirSync, writeFileSync, readFileSync } from 'node:fs'
import { createHash } from 'node:crypto'
const dir = process.argv[2] || 'dist'
const files = readdirSync(dir, { recursive: true, withFileTypes: true })
  .filter((f) => f.isFile() && f.name !== 'sw.js')
  .map((f) => f.parentPath.slice(dir.length).replaceAll('\\', '/') + '/' + f.name)
  .sort()
const assets = files.map(url => [url,createHash('sha256').update(readFileSync(dir + url)).digest('base64')])
const hash = createHash('sha256').update(JSON.stringify(assets))
writeFileSync(
  dir + '/sw.js',
  `
const version='idle-life-' + '${hash.digest('hex').slice(0, 20)}'
const assets = ${JSON.stringify(assets)}
const scope=new URL(self.registration.scope)
const scoped=path=>new URL(path.slice(1),scope).href
const prefix=scope.pathname==='/'?'':scope.pathname
const cacheName=prefix+version
self.addEventListener('install', e=>e.waitUntil(caches.open(cacheName).then(cache=>cache.addAll(
  assets.map(([url,digest])=>new Request(scoped(url),{cache:'reload',integrity:'sha256-'+digest}))
))))
self.addEventListener('activate',e=>e.waitUntil((async()=>{
 for(const key of await caches.keys()) if(key.startsWith(prefix)&&/^idle-life-[a-f0-9]{20}$/.test(key.slice(prefix.length))&&key!==cacheName) await caches.delete(key)
 await clients.claim()
})()))
self.addEventListener('fetch',e=>{
 const url=new URL(e.request.url)
  if(url.origin!==scope.origin || !url.pathname.startsWith(scope.pathname) || e.request.method!=='GET')return
  const asset=url.pathname===scope.pathname?scoped('/index.html'):url.origin+url.pathname
  e.respondWith(caches.open(cacheName).then(async cache=>await cache.match(asset)||fetch(e.request)))
})
`,
)
