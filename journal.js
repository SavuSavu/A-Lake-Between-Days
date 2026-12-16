import { reflect, fallback } from './ai.js'
import { maxBackup, seal, unseal } from './backup.js'
import { locked, BusyStorage, notifyWhenFree } from './storage-lock.js'

const key = 'idle-life-journal-v1'
const maxBytes = 2_000_000
let draft = ''

export function archive(entries) {
  const data = JSON.stringify({ format: key, entries })
  if (new Blob([data]).size > maxBytes)
    throw Error(
      'This journal exceeds 2 MB. You can export your pages and make room before saving again.',
    )
  return data
}

export function readArchive(data) {
  if (new Blob([data]).size > maxBytes) throw Error('Please choose a journal under 2 MB.')
  const { format, entries } = JSON.parse(data)
  if (
    format !== key ||
    !Array.isArray(entries) ||
    entries.length > 10000 ||
    !entries.every(
      (item) =>
        item &&
        typeof item.text === 'string' &&
        item.text.trim() &&
        item.text.length <= 10000 &&
        Number.isSafeInteger(item.time) &&
        item.time >= 0 &&
        item.time <= 8640000000000000,
    )
  ) {
    throw Error('Unrecognized journal.')
  }
  return entries.map(({ time, text }) => ({ time, text }))
}

export function merge(entries, incoming) {
  const unique = new Map()
  for (const item of entries.concat(incoming)) unique.set(item.time + ':' + item.text, item)
  if (unique.size > 10000) throw Error('This journal has room for 10,000 pages.')
  return [...unique.values()].sort((a, b) => b.time - a.time)
}

function load() {
  const data = localStorage.getItem(key)
  return data === null ? [] : readArchive(data)
}

async function commit(update) {
  function write() {
    const entries = update ? update(load()) : []
    if (entries.length) localStorage.setItem(key, archive(entries))
    else localStorage.removeItem(key)
    return entries
  }
  return locked(key,write)
}

export function mountJournal(element) {
  element.innerHTML = `
    <section class="il-journal">
      <h2>Journal</h2>
      <p>What would you like to leave on the page?</p>
      <textarea aria-label="Journal entry" maxlength="10000" rows="5" spellcheck="false"
        autocomplete="off" autocorrect="off" placeholder="A thought, a feeling, a few words…"></textarea>
      <div class="il-actions">
        <button type="button" class="il-save">Save entry</button>
        <button type="button" class="il-discard">Discard draft</button>
      </div>
      <small>Saved only in this browser, unencrypted, until deleted. Others using this profile can read your pages. Drafts clear on reload.</small>
      <details class="il-mirror">
        <summary>Optional reflection</summary>
        <p>A small English-language AI can read this draft once on your device and choose a written response. It can miss context. Nothing is sent, learned from your writing or added to your save. This is a game, not a source of professional care.</p>
        <div class="il-actions">
          <select aria-label="Reflection style"><option value="poetic">Poetic</option><option value="simple">Plain language</option></select>
          <button type="button" class="il-reflect">Use local AI once</button>
          <button type="button" class="il-still">Reflect without AI</button>
        </div>
        <p class="il-response" role="status"></p>
        <small>If you feel unsafe, consider reaching out to someone you trust or a local support service.</small>
      </details>
      <p role="status" class="il-status"></p>
      <details class="il-pages">
        <summary>Saved pages</summary>
        <div class="il-list"></div>
        <div class="il-actions">
          <button type="button" class="il-export">Export without encryption</button>
          <button type="button" class="il-import">Import JSON</button>
          <input type="file" accept=".json,application/json" hidden>
          <button type="button" class="il-delete">Delete all entries</button>
        </div>
        <small>JSON files contain plain text. Imports add pages, skipping exact duplicates. Clearing browser data removes local entries. Copies you export must be deleted separately.</small>
        <details class="il-backup">
          <summary>Password-protected backup</summary>
          <p>Only the backup file is encrypted. Saved pages in this browser remain readable. A forgotten password can’t be recovered.</p>
          <label>Backup password<input type="password" autocomplete="off" maxlength="512"></label>
          <label>Repeat for export only<input type="password" autocomplete="off" maxlength="512"></label>
          <div class="il-actions">
            <button type="button" class="il-seal">Download protected backup</button>
            <button type="button" class="il-unseal">Import protected backup</button>
            <input type="file" accept=".ilbk" hidden>
          </div>
          <p role="status"></p>
        </details>
      </details>
    </section>`
  const get = (selector) => element.querySelector(selector)
  const field = get('textarea')
  const status = get('.il-status')
  const response = get('.il-response')
  const file = get('input[type=file]')
  const list = get('.il-list')
  const pages = get('.il-pages')
  const backup = get('.il-backup')
  const [password, repeat] = backup.querySelectorAll('input[type=password]')
  const protectedFile = backup.querySelector('input[type=file]')
  const report = backup.querySelector('[role=status]')
  const buttons = backup.querySelectorAll('button')
  let generation = 0
  function resetBackup() {
    generation++
    password.value = repeat.value = protectedFile.value = report.textContent = ''
    buttons.forEach(b => b.disabled = false)
  }
  backup.ontoggle = () => { if (!backup.open) resetBackup() }
  function download(blob,name) {
    const link = document.createElement('a')
    link.href = URL.createObjectURL(blob)
    link.download = name
    link.click()
    setTimeout(() => URL.revokeObjectURL(link.href), 5000)
  }
  async function processBackup(selected) {
    const secret = password.value
    if (!secret || (!selected && (secret.trim().length < 12 || secret !== repeat.value))) {
      report.textContent = selected ? 'Enter the backup password first.' : 'Use at least 12 characters and enter the same password twice.'
      password.focus()
      return
    }
    resetBackup()
    const id = generation
    const active = () => id === generation && backup.isConnected && pages.open && backup.open
    buttons.forEach(b => b.disabled = true)
    report.textContent = selected ? 'Opening backup…' : 'Encrypting saved pages…'
    try {
      if (!selected) {
        const bytes = await seal(archive(load()),secret)
        if (!active()) return
        download(new Blob([bytes],{type:'application/octet-stream'}),'idle-life-journal.ilbk')
        report.textContent = 'Backup prepared. Check your downloads.'
      } else {
        if (selected.size > maxBackup) throw Error()
        const incoming = readArchive(await unseal(new Uint8Array(await selected.arrayBuffer()),secret))
        if (!active()) return
        if (!confirm('Merge this backup into your unencrypted browser journal? Exact duplicates are skipped.')) {
          report.textContent = 'Import canceled.'
          return
        }
        if (!active()) return
        await change(current => merge(current,incoming),'Journal imported.')
        if (active()) {
          report.textContent = status.textContent
          if (status.textContent.startsWith('Another tab')) notifyWhenFree(key,report)
        }
      }
    } catch {
      if (!active()) return
      report.textContent = selected ? 'Could not open this backup. Check the file and password. Your pages are unchanged.' : 'Could not prepare this backup. Your pages are unchanged.'
      password.focus()
    } finally {
      if (active()) buttons.forEach(b => b.disabled = false)
    }
  }
  get('.il-seal').onclick = () => processBackup()
  get('.il-unseal').onclick = () => protectedFile.click()
  protectedFile.onchange = () => {
    const selected = protectedFile.files[0]
    protectedFile.value = ''
    if (selected) processBackup(selected)
  }
  if (!globalThis.crypto?.subtle) backup.innerHTML = '<summary>Protected backups unavailable</summary><p>Open the game over HTTPS or localhost in a browser with Web Crypto.</p>'
  field.value = draft
  field.oninput = () => {
    draft = field.value
    response.textContent = status.textContent = ''
  }
  function clearDraft() {
    field.value = draft = response.textContent = ''
    field.focus()
  }
  function hasDraft() {
    if (field.value.trim()) return true
    status.textContent = 'The page is still blank.'
    field.focus()
    return false
  }
  function display(entries) {
    list.replaceChildren()
    pages.querySelector('summary').textContent = 'Saved pages (' + entries.length + ')'
    if (!pages.open) return
    let visible = 0
    const more = document.createElement('button')
    more.type = 'button'
    more.textContent = 'Show earlier pages'
    function appendBatch() {
      more.remove()
      for (const entry of entries.slice(visible, visible + 30)) renderEntry(entry)
      visible += 30
      if (visible < entries.length) list.append(more)
    }
    more.onclick = appendBatch
    appendBatch()
    function renderEntry(entry) {
      const row = document.createElement('details')
      const date = document.createElement('summary')
      date.textContent = new Date(entry.time).toLocaleString()
      const content = document.createElement('p')
      content.textContent = entry.text
      const remove = document.createElement('button')
      remove.type = 'button'
      remove.textContent = 'Delete entry'
      remove.onclick = () => {
        if (confirm('Permanently delete this page from this browser?')) {
          change(
            (current) => current.filter((e) => e.time !== entry.time || e.text !== entry.text),
            'Entry deleted.',
          )
        }
      }
      row.append(date, content, remove)
      list.append(row)
    }
  }
  function refresh() {
    try {
      display(load())
    } catch {
      list.replaceChildren()
      status.textContent = 'The journal could not be opened. Check your browser storage settings.'
    }
  }
  async function change(update, message) {
    status.textContent = 'Saving changes… Keep this tab open for a moment.'
    try {
      const entries = await commit(update)
      if (!field.isConnected) return true
      display(entries)
      status.textContent = message
      return true
    } catch (error) {
      status.textContent =
        error.name === 'Error'
          ? error.message
          : 'Could not save your changes. Browser storage may be full or unavailable.'
      if (error instanceof BusyStorage) notifyWhenFree(key,status)
      return false
    }
  }
  get('.il-save').onclick = async (event) => {
    if (!hasDraft()) return
    const entry = {time:Date.now(),text:field.value}
    const button = event.currentTarget
    button.disabled = true
    const ok = await change(current => merge(current,[entry]), 'Entry saved on this device.')
    button.disabled = false
    if (ok && field.isConnected && draft === entry.text) clearDraft()
  }
  get('.il-discard').onclick = () => {
    if (field.value && confirm('Discard this unsaved draft?')) {
      clearDraft()
      status.textContent = 'Draft discarded.'
    }
  }
  get('.il-reflect').onclick = () => {
    if (hasDraft()) response.textContent = reflect(field.value, true, get('select').value)
  }
  get('.il-still').onclick = () => {
    response.textContent = fallback
  }
  get('.il-delete').onclick = () => {
    if (
      !confirm('Permanently delete every saved journal entry from this browser? This cannot be undone.')
    )
      return
    change(null,'All saved entries deleted.')
  }
  get('.il-export').onclick = () => {
    if (
      !confirm(
        'Download an unencrypted copy of your journal? Anyone with access to the file can read it.',
      )
    )
      return
    try {
      download(new Blob([archive(load())], { type: 'application/json' }), 'idle-life-journal.json')
    } catch {
      status.textContent = 'This journal could not be exported.'
    }
  }
  get('.il-import').onclick = () => file.click()
  file.onchange = async () => {
    const selected = file.files[0]
    if (!selected) return
    file.value = ''
    try {
      if (selected.size > maxBytes) throw Error()
      const incoming = readArchive(await selected.text())
      if (
        element.contains(file) &&
        confirm('Add pages from this file to your journal? Exact duplicates will be skipped.')
      ) {
        change((current) => merge(current, incoming), 'Journal imported.')
      }
    } catch {
      status.textContent =
        'Please choose a valid Idle Life journal up to 2 MB. Your saved pages are unchanged.'
    }
  }
  pages.ontoggle = () => {
    if (pages.open) refresh()
    else {
      list.replaceChildren()
      resetBackup()
    }
  }
  // Release listeners with the panel, including after a tab switch.
  const unmount = new MutationObserver(() => {
    if (!field.isConnected) {
      resetBackup()
      window.removeEventListener('storage', sync)
      unmount.disconnect()
    }
  })
  function sync(event) {
    if (event.key === null || event.key === key) refresh()
  }
  unmount.observe(document.body, { childList: true, subtree: true })
  window.addEventListener('storage', sync)
  refresh()
}
