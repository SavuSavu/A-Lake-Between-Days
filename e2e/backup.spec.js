import {test,expect} from '@playwright/test'
import {readFile} from 'node:fs/promises'

test('contended journal writes retain both drafts for a deliberate retry', async ({page,context}) => {
  const b = await context.newPage()
  for (const p of [page,b]) {
    await p.goto('/')
    await p.click('[data-tab=Journal]')
  }
  await page.evaluate(() => new Promise(ready => {
    navigator.locks.request('idle-life-journal-v1',() => new Promise(resolve => {
      window.unlock = resolve
      ready()
    }))
  }))
  for (const [p,line] of [[page,'first page'],[b,'second page']]) {
    await p.fill('.il-journal textarea',line)
    await p.click('.il-save')
    await expect(p.locator('.il-status')).toContainText('Wait until the other tab’s changes appear here')
    await expect(p.locator('.il-journal textarea')).toHaveValue(line)
    expect(await p.evaluate(()=>localStorage.getItem('idle-life-journal-v1'))).toBeNull()
  }
  await page.evaluate(() => window.unlock())
  for (const p of [page,b]) await expect(p.locator('.il-status')).toContainText('you can retry now')
  await page.click('.il-save')
  await expect(b.locator('.il-pages>summary')).toContainText('(1)')
  await page.fill('.il-journal textarea','a later draft')
  await b.click('.il-save')
  await expect.poll(async()=>Promise.all([page,b].map(p=>p.evaluate(()=>JSON.parse(localStorage.getItem('idle-life-journal-v1'))?.entries.map(e=>e.text).sort())))).toEqual([['first page','second page'],['first page','second page']])
  await expect(page.locator('.il-pages>summary')).toContainText('(2)')
  await expect(page.locator('.il-journal textarea')).toHaveValue('a later draft')
})

test('protected journal offline, wrong password, merge and drafts', async ({page,context}) => {
  await page.goto('/')
  await page.waitForFunction(() => !!navigator.serviceWorker.controller)
  await context.setOffline(true)
  page.on('dialog',d=>d.accept())
  await page.click('[data-tab=Journal]')
  const draft = page.getByLabel('Journal entry')
  await draft.fill('synthetic archive entry')
  await page.click('.il-save')
  await draft.fill('unsaved draft')
  await page.click('.il-pages>summary')
  await page.click('.il-backup summary')
  const password = page.getByLabel('Backup password')
  const phrase = 'testing password only'
  const report = page.locator('.il-backup [role=status]')
  await password.fill(phrase)
  await page.getByLabel('Repeat for export only').fill(phrase)
  const pending = page.waitForEvent('download')
  await page.click('.il-seal')
  const buffer = await readFile(await (await pending).path())
  expect(buffer.includes('synthetic archive entry')).toBe(false)
  await expect(password).toHaveValue('')
  expect(await page.evaluate(()=>JSON.stringify(localStorage))).not.toContain(phrase)
  await page.click('.il-delete')
  const upload = async value => {
    await password.fill(value)
    await page.setInputFiles('.il-backup input[type=file]',{name:'backup.ilbk',mimeType:'application/octet-stream',buffer})
  }
  await upload('wrong')
  await expect(report).toContainText('Could not open')
  await expect(password).toBeFocused()
  await expect(page.locator('.il-pages>summary')).toContainText('(0)')
  await upload(phrase)
  await expect(report).toContainText('imported')
  await expect(page.locator('.il-list')).toContainText('synthetic archive entry')
  await expect(page.locator('.il-pages>summary')).toContainText('(1)')
  await expect(draft).toHaveValue('unsaved draft')
})

test('changing panels cancels a pending backup', async ({page}) => {
  await page.goto('/')
  const downloads = []
  page.on('download',d=>downloads.push(d))
  await page.evaluate(() => {
    const original = crypto.subtle.encrypt.bind(crypto.subtle)
    crypto.subtle.encrypt = async (...args) => {
      const bytes = await original(...args)
      await new Promise(resolve => window.resumeBackup = resolve)
      return bytes
    }
  })
  await page.click('[data-tab=Journal]')
  await page.click('.il-pages>summary')
  await page.click('.il-backup summary')
  for (const input of await page.locator('.il-backup input[type=password]').all()) await input.fill('synthetic passphrase')
  await page.click('.il-seal')
  await page.waitForFunction(()=>!!window.resumeBackup)
  await page.click('[data-tab=Rest]')
  await page.click('[data-tab=Journal]')
  await page.evaluate(()=>window.resumeBackup())
  await page.click('.il-pages>summary')
  await page.click('.il-backup summary')
  await expect(page.locator('.il-backup [role=status]')).toBeEmpty()
  expect(downloads).toEqual([])
})
