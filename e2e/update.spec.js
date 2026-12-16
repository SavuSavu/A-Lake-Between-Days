import {test,expect} from '@playwright/test'
import {createServer} from 'node:http'
import {readFile} from 'node:fs/promises'
import {createHash} from 'node:crypto'
import {extname} from 'node:path'

const digest = data => createHash('sha256').update(data).digest('base64')
const types = {'.js':'text/javascript','.html':'text/html','.css':'text/css','.svg':'image/svg+xml','.webp':'image/webp','.webmanifest':'application/manifest+json'}

// Serve two releases from one ephemeral origin with an intentionally stale HTTP cache.
test('a partial release waits for intact assets and never interrupts a draft',async ({page,context})=>{
  const sw = await readFile('dist/sw.js','utf8')
  const original = await readFile('dist/NOTICES.txt')
  const next = Buffer.concat([original,Buffer.from('\nsecond version')])
  let version = 1
  const server = createServer(async (req,res)=>{
    const url = new URL(req.url,'http://localhost').pathname
    try {
      const path = url === '/' ? '/index.html' : url
      let data = await readFile('dist'+path)
      if(path === '/sw.js' && version > 1) data = sw.replace(digest(original),digest(next)).replace(/'[a-f0-9]{20}'/,`'${String(version).repeat(20)}'`)
      if(path === '/NOTICES.txt' && version === 3) data = next
      res.writeHead(200,{'Content-Type':types[extname(path)] || 'application/octet-stream','Cache-Control':path==='/NOTICES.txt'?'max-age=3600':'no-cache'})
      res.end(data)
    } catch {res.writeHead(404).end()}
  })
  await new Promise(resolve=>server.listen(0,'127.0.0.1',resolve))
  try {
    const url = `http://127.0.0.1:${server.address().port}/`
    await page.goto(url)
    await page.waitForFunction(()=>!!navigator.serviceWorker.controller)
    await page.click('[data-tab=Journal]')
    await page.fill('textarea','a pending thought')
    await page.click('[data-action=settings]')
    const update = () => page.evaluate(async () => {
      const registration = await navigator.serviceWorker.ready
      const finished = new Promise(resolve => registration.addEventListener('updatefound',()=>{
        const worker = registration.installing
        worker.addEventListener('statechange',()=>{
          if (['installed','redundant'].includes(worker.state)) resolve(worker.state)
        })
      },{once:true}))
      await registration.update()
      return finished
    })
    version=2
    expect(await update()).toBe('redundant')
    await expect(page.locator('#offline-status')).toContainText('can open offline')
    version=3
    expect(await update()).toBe('installed')
    await expect(page.locator('#offline-status')).toContainText('An update')
    await expect(page.locator('textarea')).toHaveValue('a pending thought')
    const worker = await page.evaluateHandle(async () => (await navigator.serviceWorker.ready).waiting)
    expect(await worker.evaluate(w=>w.state)).toBe('installed')
    const second = await context.newPage()
    const shell = await second.goto(url)
    expect(shell.fromServiceWorker()).toBe(true)
    await expect(second.locator('.brand')).toHaveText('Idle Life')
    expect(await second.evaluate(()=>fetch('/NOTICES.txt').then(r=>r.text()))).toBe(original.toString())
    await second.close()
    await expect(page.locator('#offline-status')).toContainText('An update')
    await page.close()
    const fresh = await context.newPage()
    await context.setOffline(true)
    await fresh.goto(url)
    await expect(fresh.locator('.brand')).toHaveText('Idle Life')
    expect(await fresh.evaluate(()=>fetch('/NOTICES.txt').then(r=>r.text()))).toContain('second version')
  } finally {server.close();server.closeAllConnections()}
})
