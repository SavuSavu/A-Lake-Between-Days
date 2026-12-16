import { test, expect } from '@playwright/test'
import { readFile } from 'node:fs/promises'

const key = 'idle-life-v1'
const stored = page => page.evaluate(k => JSON.parse(localStorage.getItem(k)).state, key)
const action = (page, name) => page.locator(`[data-action="${name}"]`).click()

test('return refreshes focused controls and an open renewal dialog', async ({page}) => {
  await page.goto('/')
  await page.waitForSelector('[data-id=water]')
  const start = (await stored(page)).started
  async function returnAfter(hours) {
    await page.clock.setFixedTime(new Date(start + hours * 3600000))
    await page.evaluate(()=>document.dispatchEvent(new Event('visibilitychange')))
  }
  const vitals = page.locator('[data-action=status]')
  await page.locator('[data-id=water]').press('Enter')
  await page.locator('[data-action=save-water]').press('Enter')
  await expect(page.locator('[data-id=water]')).toBeFocused()
  await returnAfter(1)
  await expect(page.locator('[data-id=water]')).toBeFocused()
  await vitals.focus()
  await returnAfter(12)
  await expect(vitals).toBeFocused()
  await expect(page.locator('.energy strong')).toContainText('100 / 100')
  await page.keyboard.press('Enter')
  await returnAfter(23)
  await page.keyboard.press('Escape')
  await expect(vitals).toBeFocused()
  await action(page,'renew')
  await expect(page.locator('[data-action=begin]')).toHaveCount(0)
  await returnAfter(25)
  await page.getByText('Begin again').press('Enter')
  await expect(page.locator('.day')).toContainText('Day 2')
})

test('a long absence keeps the story and chapter until voluntary renewal', async ({page}) => {
  await page.goto('/')
  await page.click('[data-id=water]')
  await expect.poll(async () => (await stored(page)).done).toEqual(['water'])
  const message = await page.locator('#greeting p').innerText()
  await page.evaluate(k=>{
    const game = JSON.parse(localStorage.getItem(k))
    game.state.started -= 90 * 86400000
    game.state.last = game.state.started
    localStorage.setItem(k,JSON.stringify(game))
  },key)
  await page.reload()
  await expect(page.locator('#welcome')).toBeVisible()
  await expect(page.locator('#greeting p')).toHaveText(message)
  await action(page,'revisit')
  await expect(page.locator('dialog')).toContainText('clears this chapter')
  await page.keyboard.press('Escape')
  await action(page,'stay')
  await expect(page.locator('[data-tab=Health]')).toBeFocused()
  await expect(page.locator('[data-id=water]')).toHaveAttribute('aria-disabled','true')
  await action(page,'renew')
  await action(page,'begin')
  await expect(page.locator('[data-action=renew]')).toBeFocused()
  await expect(page.locator('.day')).toContainText('Day 2')
})

test('a change while confirming restore preserves the newer copy', async ({page}) => {
  await page.goto('/')
  await page.waitForSelector('[data-id=water]')
  const backup = await page.evaluate(k=>localStorage.getItem(k),key)
  await page.click('[data-id=water]')
  await action(page,'settings')
  await page.evaluate(k => {
    window.confirm = () => {
      const other = JSON.parse(localStorage.getItem(k))
      other.state.wisdom = ['newer line']
      localStorage.setItem(k,JSON.stringify(other))
      return true
    }
  },key)
  await page.setInputFiles('#file',{name:'old.json',mimeType:'application/json',buffer:Buffer.from(backup)})
  await expect(page.locator('#result')).toContainText('unchanged')
  expect((await stored(page)).wisdom).toEqual(['newer line'])
})

test('both story paths stay open offline without changing resources', async ({page,context}) => {
  await page.clock.setFixedTime(new Date('2026-03-01T10:00:00Z'))
  await page.goto('/')
  await page.waitForFunction(() => !!navigator.serviceWorker.controller)
  await context.setOffline(true)
  const before = await stored(page)
  await action(page,'lake')
  await action(page,'shelf')
  await page.getByText('The reed ferry',{exact:true}).click()
  await action(page,'shore-5')
  await expect(page.locator('dialog blockquote')).toContainText('knot')
  await page.locator('#ending button').click()
  await action(page,'again')
  await action(page,'shore-4')
  await expect(page.locator('dialog blockquote')).toContainText('duck')
  await action(page,'closeStory')
  await expect(page.locator('[data-action=lake]')).toBeFocused()
  await expect.poll(async () => (await stored(page)).message).toContain('duck')
  expect(await stored(page)).toEqual({...before,message:expect.stringContaining('duck'),wisdom:[expect.stringContaining('knot')]})
})

test('overlapping game writes preserve the losing tab for explicit recovery', async ({page,context}) => {
  await page.goto('/')
  const b = await context.newPage()
  await b.goto('/')
  await b.waitForSelector('[data-id=water]')
  await page.evaluate(k => new Promise(ready => {
    navigator.locks.request(k, () => new Promise(release => {
      window.releaseGame = release
      ready()
    }))
  }),key)
  await page.click('[data-id=water]')
  await b.click('[data-id=walk]')
  for (const p of [page,b]) await expect(p.locator('#recovery')).toContainText('Another tab')
  expect((await stored(page)).done).toEqual([])
  await page.evaluate(() => window.releaseGame())
  for (const p of [page,b]) await expect(p.locator('#recovery')).toContainText('you can retry now')
  await action(page,'retry')
  await expect(b.locator('[data-action=useOther]')).toBeVisible()
  expect((await stored(page)).done).toEqual(['water'])
  await expect(b.locator('[data-id=walk]')).toHaveAttribute('aria-disabled','true')
  await action(b,'useOther')
  await expect(b.locator('[data-id=water]')).toHaveAttribute('aria-disabled','true')
})

test('unreadable saves stay untouched', async ({page}) => {
  await page.goto('/')
  await page.waitForSelector('[data-id=water]')
  await page.evaluate(k => localStorage.setItem(k,'bad'),key)
  await page.reload()
  await page.click('[data-id=water]')
  await action(page,'retry')
  await expect(page.locator('#recovery')).toContainText('unreadable')
  expect(await page.evaluate(k => localStorage.getItem(k),key)).toBe('bad')
})

test('a failed save can export both versions before choosing one', async ({page,context}) => {
  await page.goto('/')
  const b = await context.newPage()
  await b.goto('/')
  const restore = await page.evaluateHandle(k => {
    const original = Storage.prototype.setItem
    Storage.prototype.setItem = function(name, value) {
      if (this === localStorage && name === k) throw new DOMException('Write failed','QuotaExceededError')
      return original.call(this,name,value)
    }
    return () => { Storage.prototype.setItem = original }
  },key)
  await page.click('[data-id=water]')
  await action(page,'save-water')
  await expect(page.locator('#recovery')).toBeVisible()
  await b.click('[data-id=walk]')
  await expect(page.locator('[data-action=useOther]')).toBeVisible()
  await restore.evaluate(fn => fn())
  await action(page,'retry')
  await expect(page.locator('[data-id=water]')).toHaveAttribute('aria-disabled','true')
  expect((await stored(page)).done).toEqual(['walk'])
  for (const [name,id] of [['exportLocal','water'],['exportOther','walk']]) {
    const download = page.waitForEvent('download')
    await action(page,name)
    const file = JSON.parse(await readFile(await (await download).path(),'utf8'))
    expect(file.state.done).toEqual([id])
    expect(file.state.wisdom).toHaveLength(id === 'water' ? 1 : 0)
  }
  await action(page,'useLocal')
  await expect(b.locator('[data-id=water]')).toHaveAttribute('aria-disabled','true')
  expect((await stored(b)).done).toEqual(['water'])
  await expect(page.locator('#recovery')).toBeHidden()
})

test('quiet display and adjustable volume leave game progress untouched',async ({page,context}) => {
  await page.addInitScript(() => {
    window.instances = 0
    window.AudioContext = class extends AudioContext {
      constructor(...args) { super(...args); window.instances++ }
      createGain() {
        const node = super.createGain()
        window.master ??= node
        return node
      }
    }
  })
  await page.goto('/')
  await page.waitForFunction(() => !!navigator.serviceWorker.controller)
  const original = await stored(page)
  await action(page,'audio')
  await action(page,'settings')
  await page.getByLabel('Quiet display').check()
  await page.getByRole('slider').press('Home')
  await expect.poll(() => page.evaluate(() => window.master.gain.value)).toBeLessThan(0.001)
  await page.getByRole('slider').press('End')
  await expect.poll(() => page.evaluate(() => window.master.gain.value)).toBeGreaterThan(0.99)
  expect(await page.evaluate(() => window.instances)).toBe(1)
  await action(page,'close')
  await expect(page.locator('#vitals')).not.toContainText(/\d/)
  expect(await stored(page)).toEqual(original)
  await context.setOffline(true)
  await page.reload()
  expect(await page.evaluate(() => window.instances)).toBe(0)
  await action(page,'settings')
  await expect(page.getByRole('slider')).toHaveValue('100')
  await action(page,'close')
  await page.click('[data-tab=Work]')
  await expect(page.locator('[data-id=plan]')).toContainText('effort')
  await page.locator('[data-action=status]').press('Enter')
  await expect(page.locator('dialog')).toContainText(/Choose one task: -\d/)
  await action(page,'close')
  await page.click('[data-id=plan]')
  await page.click('[data-tab=Rest]')
  await expect(page.locator('[data-id=nothing]')).toContainText('Restores')
  await page.click('[data-id=nothing]')
  expect(await page.evaluate(() => document.documentElement.scrollWidth <= innerWidth)).toBe(true)
  await page.clock.setFixedTime(new Date(original.started + 86400001))
  await action(page,'renew')
  await action(page,'begin')
  await expect(page.locator('.day')).toContainText('Day 2')
  await expect(page.locator('#vitals')).not.toContainText(/\d/)
  await expect(page.locator('[data-id=nothing]')).toContainText('Full energy')
})

test('removing the browser save needs consent before rewriting', async ({page,context}) => {
  await page.goto('/')
  await page.click('[data-id=water]')
  const b = await context.newPage()
  await b.goto('/')
  await b.evaluate(() => localStorage.clear())
  await expect(page.locator('#recovery')).toContainText('removed')
  await page.click('[data-id=walk]')
  await action(page,'retry')
  expect(await b.evaluate(k => localStorage.getItem(k),key)).toBeNull()
  await action(page,'useLocal')
  await expect(page.locator('#recovery')).toBeHidden()
  expect((await stored(page)).done).toEqual(['water','walk'])
})
