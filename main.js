import '@fontsource/dm-sans/latin-400.css'
import '@fontsource/dm-sans/latin-500.css'
import '@fontsource/dm-sans/latin-600.css'
import '@fontsource/lora/latin-500.css'
import './style.css'
import './journal.css'
import { fresh, advance, perform, renew, ready, available, branches, cost } from './engine.js'
import { tabs } from './activities.js'
import { mountJournal } from './journal.js'
import { save, parseSave, download, serialize } from './persistence.js'
import { landscape, memories, stories } from './landscape.js'
import { today, lineFor } from './reflections.js'
import { readView, sceneFor, sit } from './pause.js'
import './pause.css'
import './contrast.css'
import { sound, setVolume } from './audio.js'
import { feeling, effort } from './cues.js'
import { observe } from './voices.js'
import { tint } from './seasons.js'
import { registerOffline, updateStatus } from './offline-status.js'
import { locked, BusyStorage, notifyWhenFree } from './storage-lock.js'
import { ritualKey, readRitual, slots, editRitual } from './ritual.js'
import { icon as i } from './icons.js'
import { canopy, explore } from './tree.js'

const $ = (s) => document.querySelector(s)
const dialog = $('dialog')
let view = readView()
let quiet = false, volume = 60
const moreContrast = matchMedia('(prefers-contrast: more)')
let contrast = 'system'
function applyContrast() {
  document.body.classList.toggle('contrast',contrast === 'high' || (contrast === 'system' && moreContrast.matches))
}
moreContrast.addEventListener('change',applyContrast)
try {
  const choice = localStorage.getItem('idle-life-contrast')
  if (['high','standard'].includes(choice)) contrast = choice
  quiet = localStorage.getItem('idle-life-quiet') === 'true'
  const value = Number(localStorage.getItem('idle-life-volume') ?? 60)
  if (Number.isInteger(value) && value >= 0 && value <= 100) volume = value
} catch {}
setVolume(volume / 100)
applyContrast()
const categories = [...tabs, 'Journal']
const symbols = ['HeartPulse', 'Sprout', 'Moon', 'UsersRound', 'BriefcaseBusiness', 'NotebookPen']
const escape = (s) => s.replaceAll('&', '&amp;').replaceAll('<', '&lt;').replaceAll('>', '&gt;')
const cap = (s) => s[0].toUpperCase() + s.slice(1)
const amountLabel = value => value < 100 && value >= 99.5 ? '99+' : Math.round(value)
const gameKey = 'idle-life-v1'
// Every cooperating tab reads and writes inside the same exclusive lock.
async function exclusive(fn) {
  return locked(gameKey,fn)
}
let state, baseline, conflict,
  dirty = false,
  tab = 'Health',
  playing = false
try {
  await locked(gameKey, () => {
    baseline = localStorage.getItem(gameKey)
    state = baseline === null ? fresh() : parseSave(baseline)
    if (baseline === null) {
      save(state)
      baseline = serialize(state)
    }
  }, {startup:true})
} catch {
  if (!state) baseline = undefined
  state ??= fresh()
}
try { document.body.classList.toggle('still', localStorage.getItem('still') === 'true') } catch {}
function saved(raw) {
  baseline = raw
  dirty = false
  conflict = undefined
  $('#recovery').hidden = true
  $('#recovery').replaceChildren()
}
function protect(raw, reason = 'Saving is unavailable.') {
  dirty = true
  conflict = raw
  const box = $('#recovery')
  box.hidden = false
  let explanation = reason
  let choices = ''
  if (raw !== undefined) {
    if (raw === null) explanation = 'The browser copy was removed.'
    else {
      try {
        const other = parseSave(raw)
        explanation = `Another version is saved here (day ${other.day}, ${other.done.length} activities, ${other.wisdom.length} Wisdom lines).`
        choices = btn('exportOther','Export browser copy','option') + btn('useOther','Discard this tab’s progress and load browser copy','option')
      } catch {
        explanation = 'The browser copy is unreadable. It will stay untouched. You can restore a backup in Settings.'
      }
    }
  }
  box.innerHTML = `<strong>Progress isn’t saved in this tab.</strong><p>${explanation}</p><p>Closing or reloading may lose changes. Game exports include Wisdom, not journal pages.</p>` +
    btn('exportLocal','Export this tab','primary') + btn('retry','Retry saving','option') + choices +
    (choices || raw === null ? btn('useLocal',raw === null ? 'Save this tab again' : 'Replace browser copy with this tab','option') : '')
}
async function commit(retry = false) {
  dirty = true
  $('#notice').textContent = ''
  if (!retry && !$('#recovery').hidden) return
  try {
    await exclusive(() => {
      if (!dirty) return
      const raw = localStorage.getItem(gameKey)
      if (raw !== baseline) return protect(raw)
      save(state)
      saved(serialize(state))
    })
  } catch (error) {
    protect(undefined,error instanceof BusyStorage ? error.message : undefined)
    if (error instanceof BusyStorage) notifyWhenFree(gameKey,$('#recovery p'))
  }
}
const btn = (action, body, cls = '', label = '') =>
  `<button data-action="${action}" class="${cls}" ${label ? 'title="' + label + '" aria-label="' + label + '"' : ''}>${body}</button>`
function tools() {
  $('#tools').innerHTML =
    btn('tree', i('TreeDeciduous') + '<span>Tree of Life</span>', '', 'Tree of Life') +
    btn('wisdom', i('BookOpen') + '<span>Wisdom</span>', '', 'Wisdom') +
    '<b></b>' +
    btn(
      'audio',
      i(playing ? 'Volume2' : 'VolumeX'),
      'circle',
      playing ? 'Mute lake sounds' : 'Play lake sounds',
    ) +
    btn('settings', i('Settings'), 'circle', 'Settings')
}
function art(n, src = 'sheet', rows = 3) {
  return `<span aria-hidden="true" class="art" style="background-image:url(${import.meta.env.BASE_URL}${src}.webp);background-size:300% ${rows * 100}%;background-position:${(n % 3) * 50}% ${(Math.floor(n / 3) * 100) / (rows - 1)}%"></span>`
}
function summary() {
  const { name, night, weather } = landscape(state, new Date())
  const scene = $('#scene')
  scene.dataset.sky = sceneFor(view, new Date())
  scene.style.setProperty('--night', view === 'auto' ? night * 0.18 : 0)
  tint()
  scene.style.setProperty('--mist', state.workload / 300)
  scene.classList.toggle(
    'bloom',
    branches(state).some((b) => b.open),
  )
  scene.dataset.rings = memories(state).length
  const period = { morning: 'Sunrise', afternoon: 'Sun', evening: 'Sunset', night: 'Moon' }[name]
  $('#greeting').innerHTML =
    btn(
      'renew',
      i(period, 18) +
        ' Day ' +
        state.day +
        ' <small>•</small> ' +
        (ready(state) ? 'Renewal is here' : cap(name)) +
        i('ChevronDown', 15),
      'day',
    ) +
    `<h1>${name === 'night' ? 'A quiet night' : 'Good ' + name}.</h1><p>${escape(state.message || 'Take your time. There’s no rush here.')}</p>`
  $('#place').innerHTML =
    btn('lake', i('Feather', 17) + weather, 'weather', weather + ' · Lake story') +
    btn('pause', i('Waves', 18) + 'Sit by the lake', 'weather sit')
  $('#vitals').innerHTML = btn(
    'status',
    `<div class="energy"><div>${i('Zap', 21)} Energy <strong>${quiet ? feeling(state.energy) : Math.floor(state.energy) + ' <small>/ 100</small>'}</strong></div>${quiet ? '' : `<div class="track"><div style="width:${state.energy}%"></div></div>`}</div>` +
      ['courage', 'hope', 'love']
        .map(
          (k, n) =>
            `<div class="virtue">${art(n + 6)}<div>${cap(k)}<strong>${quiet ? feeling(state.resources[k]) : amountLabel(state.resources[k])}</strong></div></div>`,
        )
        .join('') +
      `<span class="more">Well-being ${i('ChevronRight', 18)}</span>`,
    quiet ? 'status quiet-stats' : 'status',
  )
  const v = state.voice
  $('#voices').innerHTML = v
    ? btn(
        'voice',
        i('Feather') + '<span>' + v.name + ' &nbsp; “' + v.thought + '”</span>' + i('ChevronRight'),
      ) + btn('dismiss', i('X'), 'circle', 'Let the thought pass')
    : ''
}
function priceFor(a) {
  return Math.max(cost(state, a.id), Math.floor(state.energy) - 100)
}
const aside = new Set()
let ritual = readRitual()
function renderRitual() {
  const entries = slots(ritual,available(state))
  $('#ritual').innerHTML = btn('ritual',i('Sprout',16)+(entries.length ? 'Edit ritual' : 'Create a ritual'),'remember') + entries.map(({label,activity}) => {
    if (!activity) return `<span>${label} · Unavailable</span>`
    return btn('visit-'+activity.id,label + (aside.has(activity.id) ? ' · Set aside' : ''),'restore-card')
  }).join('')
}
function visitActivity(group,activity) {
  if (dialog.open) dialog.close()
  tab = group
  renderPanel()
  const target = activity && $(`[data-id="${activity.id}"], [data-action="restoreCard-${activity.id}"]`)
  const control = target || $('#tabs [aria-pressed=true]')
  control.focus()
  control.scrollIntoView({block:'center'})
}
function setAside() {
  const options = available(state).filter(a => a.tab === tab && !state.done.includes(a.id) && a.energy > 0)
  modal('Set aside', `<p>Choose what to leave out of ${tab} for this visit. You can bring it back any time. Nothing is spent or marked done.</p>
    <fieldset id="asideChoices"><legend>${tab}</legend>${options.map(a => `<label><input type="checkbox" value="${a.id}" ${aside.has(a.id) ? 'checked' : ''}>${a.title}</label>`).join('')}</fieldset>
    <p>These choices clear on reload, renewal or a change from another tab.</p>` + btn('applyAside','Done','primary'))
}
function renderPanel() {
  renderRitual()
  $('#tabs').innerHTML = categories
    .map(
      (name, n) =>
        `<button data-tab="${name}" aria-pressed="${name === tab}">${i(symbols[n], 21)}${name}</button>`,
    )
    .join('')
  const panel = $('#panel')
  panel.innerHTML = ''
  if (tab === 'Journal') return mountJournal(panel)
  const group = available(state).filter(a => a.tab === tab)
  const parked = group.filter(a => aside.has(a.id))
  const cards = group
    .map((a, n) => {
      if (aside.has(a.id)) return ''
      const done = state.done.includes(a.id),
        price = priceFor(a)
      const reflection = done ? lineFor(state.done, state.done.indexOf(a.id)) : ''
      const saved = done && state.wisdom.includes(reflection)
      const idx = categories.indexOf(tab)
      const image = a.branch
        ? i(['Leaf', 'Compass', 'Stars', 'Mail', 'Sailboat'][idx], 50)
        : idx === 0
          ? art(n)
          : art(n + (idx % 2 ? 0 : 6), idx < 3 ? 'rest' : 'work', 4)
      if (done)
        return `<div class="activity done">
        ${image}<span class="copy"><strong role="button" aria-disabled="true" tabindex="-1" data-id="${a.id}">${a.title}</strong><span>${reflection}</span>
        ${saved ? '<span class="saved">' + i('BookmarkCheck', 16) + ' In Wisdom</span>' : btn('save-' + a.id, i('Bookmark', 15) + 'Keep in Wisdom', 'remember')}</span></div>`
      return `<button class="activity" data-id="${a.id}" aria-disabled="false">
   ${image}<span class="copy"><strong>${a.title}</strong><span>${a.description}</span>
   <span class="effects">${quiet ? effort(price,state.energy) : price === 0 ? 'Full energy' : `<b class="${price < 0 ? 'restore' : ''}">${i('Zap', 15)}${price < 0 ? '+' : '−'}${Math.abs(price)}</b>`}<em>·</em>${a.benefit}${a.spend ? ' · Uses ' + cap(a.spend) : ''}</span></span></button>`
    })
  panel.innerHTML =
    (group.some(a=> !state.done.includes(a.id) && a.energy > 0) ? '<div class="aside-tools">' + btn('setAside',i('Leaf',16)+'Set aside','remember') +
      parked.map(a=>btn('restoreCard-'+a.id,'Restore · '+a.title,'restore-card')).join('') + '</div>' : '') +
    (tab === 'Work'
      ? '<p class="work">Workload feels ' +
        (state.workload > 50
          ? 'heavy. Some things can wait.'
          : state.workload > 20
            ? 'present. There is room for a pause.'
            : 'light. One small contribution can be enough.') +
        '</p>'
      : '') +
    '<div class="grid">' +
    cards.join('') +
    '</div>'
}
function refresh() {
  advance(state)
  summary()
  renderPanel()
  commit()
}
let opener
function modal(title, html) {
  if (!dialog.open) opener = document.activeElement?.dataset.action
  dialog.innerHTML =
    btn('close', i('X'), 'circle close', 'Close') + '<h2 id="modalTitle">' + title + '</h2>' + html
  dialog.showModal()
  dialog.scrollTop = 0
}
function status() {
  const prices = available(state).filter(a => a.tab === tab && !state.done.includes(a.id) && !aside.has(a.id)).map(a => {
    const change = -priceFor(a)
    return `<li>${a.title}: ${change > 0 ? '+' : ''}${change}</li>`
  }).join('')
  const row = ([key, val]) =>
    `<div class="meter">${cap(key)} <progress aria-label="${cap(key)}" value="${val}" max="100"></progress> ${amountLabel(val)}</div>`
  modal(
    'Well-being',
    '<p>These are symbols in your game, never a health assessment. Energy returns even while you’re away.</p>' +
      row(['energy', Math.floor(state.energy)]) +
      (quiet ? '<p>From less to more: Seed, Sprout, Bud, Bloom.</p>' + (prices ? `<h3>${tab} · Energy changes</h3><ul>${prices}</ul>` : '') : '') +
      ['physical', 'mental', 'emotional', 'workload'].map((k) => row([k, state[k]])).join('') +
      '<h3>Inner resources</h3>' +
      Object.entries(state.resources).map(row).join('') +
      '<p>Clarity softens the cost of decisions. Patience steadies courage. A boundary can leave more energy for giving.</p>',
  )
}
function renewal() {
  const time = new Date(state.started + 86400000).toLocaleString(undefined, {
    dateStyle: 'medium',
    timeStyle: 'short',
  })
  const moments = today(state.done)
    .reverse()
    .map(
      ({ title, line, id }) =>
        `<article class="moment"><div><strong>${title}</strong><p>${line}</p></div>${state.wisdom.includes(line) ? i('BookmarkCheck') : btn('save-' + id, i('Bookmark'), 'circle', 'Keep in Wisdom')}</article>`,
    )
    .join('')
  modal(
    'A new day',
    '<p>Begin with full energy and fresh activities. Workload eases. Your roots, wisdom and journal stay with you.</p>' +
      (moments ? '<p>Beginning again clears this chapter’s activity reflections. Keep any lines you want below first.</p>' : '') +
      '<div id="renewalChoice" aria-live="polite">' + (ready(state)
        ? btn('begin', 'Begin again', 'primary')
        : '<p>Available from ' + time + '. You can stay in this day as long as you like.</p>') + '</div>' +
      (moments
        ? '<h3>Moments from today</h3>' + moments
        : ' '),
  )
}
function wisdom() {
  modal(
    'Wisdom',
    '<div id="collection"><p>Words you’ve chosen to keep. Stored here on this device and included in game exports. Select a line to read it on its own.</p>' +
      write() + '<div id="library"></div></div><section id="reader" hidden></section>',
  )
  library(false)
}
function library(reply) {
  const root = $('#library')
  if (!state.wisdom.length) return
  root.innerHTML = `<input type="search" placeholder="Search Wisdom" aria-label="Search Wisdom" autocomplete="off" spellcheck="false">
    <div role="status"></div><div class="lines"></div><button class="option">More lines</button>`
  const search = root.querySelector('input')
  const more = root.querySelector('button')
  const lines = root.querySelector('.lines')
  const notice = root.querySelector('[role=status]')
  let limit = 12, matches = []
  function draw() {
    const query = search.value.toLocaleLowerCase().trim()
    matches = state.wisdom.map((text,index) => ({text,index})).reverse()
      .filter(({text}) => text.toLocaleLowerCase().includes(query))
    more.hidden = matches.length <= limit
    lines.innerHTML = matches.slice(0,limit).map(({text,index},position) => reply
      ? `<button class="option" data-line="${index}">${escape(text)}</button>`
      : `<div class="quote"><button class="read-line" data-read="${position}">${i('BookOpen',16)}<span>${escape(text)}</span></button><button class="circle" aria-label="Remove thought" data-line="${index}">${i('X',16)}</button></div>`
    ).join('') || '<p>No lines here just now.</p>'
  }
  search.oninput = () => { limit = 12; draw() }
  more.onclick = () => {
    const first = limit
    limit += 12
    draw()
    lines.querySelectorAll(reply ? 'button' : '.read-line')[first]?.focus()
  }
  function readLine(source) {
    const scroll = dialog.scrollTop
    const reader = $('#reader')
    const collection = $('#collection')
    collection.hidden = true
    reader.hidden = false
    reader.innerHTML = '<h3 tabindex="-1">A line to sit with</h3><blockquote dir="auto"></blockquote><div><button>Previous</button><button>Next</button></div><button class="primary">Back to Wisdom</button>'
    const [prev,next,back] = reader.querySelectorAll('button')
    let position = Number(source.dataset.read)
    function show() {
      reader.querySelector('blockquote').textContent = matches[position].text
      reader.querySelector('blockquote').id = 'readingText'
      reader.querySelector('h3').setAttribute('aria-describedby','readingText')
      prev.disabled = position === 0
      next.disabled = position === matches.length - 1
      dialog.scrollTop = 0
      reader.querySelector('h3').focus({preventScroll:true})
    }
    prev.onclick = () => { position--; show() }
    next.onclick = () => { position++; show() }
    back.onclick = () => {
      reader.hidden = true
      reader.replaceChildren()
      collection.hidden = false
      dialog.scrollTop = scroll
      source.focus({preventScroll:true})
    }
    show()
  }
  lines.onclick = (event) => {
    const source = event.target.closest('[data-read]')
    if (source) return readLine(source)
    const button = event.target.closest('[data-line]')
    if (!button) return
    const index = Number(button.dataset.line)
    const text = state.wisdom[index]
    if (reply) {
      if (suggest(text)) root.closest('details').open = false
      return
    }
    state.wisdom.splice(index,1)
    notice.innerHTML = 'Line removed. <button class="primary">Undo</button>'
    function sync() {
      commit()
      if (tab !== 'Journal') renderPanel()
      draw()
    }
    sync()
    const undo = notice.querySelector('button')
    undo.focus()
    undo.onclick = () => {
      state.wisdom.splice(index,0,text)
      notice.textContent = 'Line restored.'
      sync()
      search.focus()
    }
  }
  draw()
}
function suggest(text) {
  const field = $('#words')
  if (field.value && field.value !== text && !confirm('Replace your draft with this line?')) return false
  field.value = text
  field.focus()
  return true
}
function write(reply = false) {
  return (
    '<textarea id="words" autocomplete="off" spellcheck="false" maxlength="500" aria-label="Your own words" placeholder="In your own words…" rows="3"></textarea>' +
    (reply ? btn('dismiss','Reply without saving','option') : '') +
    btn('keep', 'Keep in Wisdom', 'primary')
  )
}
function voice() {
  const v = state.voice
  modal(
    v.name,
    `<blockquote>“${v.thought}”</blockquote>${btn('dismiss','Let it pass','option')}
    <details class="page"><summary>Observe the thought</summary><p>${observe(v)}</p></details>
    <details class="page"><summary>Another perspective</summary><p>${v.reply}</p></details>
    <h3>A reply, if you like</h3><p>Choose a line to edit or use your own words. Only “Keep in Wisdom” saves your reply in the game and its exports.</p>
    ${v.choices.map((c, n) => btn('choice-' + n, c, 'option')).join('')}${state.wisdom.length ? '<details class="page"><summary>Choose from Wisdom</summary><div id="library"></div></details>' : ''}${write(true)}`,
  )
  if (state.wisdom.length) library(true)
}
function tree() {
  const pages = memories(state)
    .map(
      ([, title, story, question]) =>
        `<details class="page"><summary>${title}</summary><p>${story}</p>${question}</details>`,
    )
    .join('')
  modal(
    'Tree of Life',
    canopy(state, symbols) +
      '<details class="page"><summary>How the tree grows</summary><p>The first activity in each group takes root. Two rooted branches share a story. After three separate days on a branch, a new activity opens. Flowers grow fuller after seven. There’s no need to visit on consecutive days.</p></details>' +
      '<h3>Lake almanac</h3>' +
      (pages ? btn('wander',i('BookOpen',18) + 'Sit with a question','option') : '') +
      (pages ||
        '<p>Stories gather here over time, beginning when a branch has seen seven different days.</p>'),
  )
  explore(dialog, state, (b) => {
    visitActivity(b.tab,available(state).find(a => a.tab === b.tab && a.branch))
  }, bookmark)
  dialog.querySelectorAll('.page p').forEach((p,n) => {
    if(n) p.parentElement.append(bookmark(memories(state)[n-1][3]))
  })
}
function wander(index = 0) {
  const pages = memories(state)
  const [,title,story,question] = pages[index]
  modal('Lake almanac',`<p>${title}</p><h3 id="question" tabindex="-1">${question}</h3>
    <details class="page"><summary>Read the story</summary><p>${story}</p></details>
    <div id="carry"></div>` +
    (index ? btn('page-' + (index-1),'Previous question','option') : '') +
    (index+1 < pages.length ? btn('page-' + (index+1),'Next question','option') : '<p>There’s room to leave a question unanswered.</p>') +
    btn('tree','Back to the tree','primary'))
  $('#carry').append(bookmark(question))
  $('#question').focus()
}
function bookmark(line) {
  const button = document.createElement('button')
  button.className = 'remember'
  function update() {
    button.disabled = state.wisdom.includes(line)
    button.textContent = button.disabled ? 'In Wisdom' : 'Keep in Wisdom'
  }
  button.onclick = () => { if (keep(line,true)) update() }
  update()
  return button
}
let currentStory
function lake(story = landscape(state, new Date()).story) {
  currentStory = story
  const [title, line, a, b] = story
  modal(title, '<p>' + line + '</p>' + btn('shore-4', a, 'option') + btn('shore-5', b, 'option') + btn('shelf',i('BookOpen',16) + 'All lake stories','remember'))
  $('#modalTitle').tabIndex = -1
  $('#modalTitle').focus()
}
function settings() {
  modal(
    'Settings',
    `<label class="pref">Inner voices<select id="frequency">${['off', 'sometimes', 'often'].map((v) => `<option value="${v}" ${state.frequency === v ? 'selected' : ''}>${cap(v)}</option>`).join('')}</select></label>
 <label class="pref">Reduce motion<input type="checkbox" id="motion" ${document.body.classList.contains('still') ? 'checked' : ''}></label>
 <label class="pref">Quiet display<input type="checkbox" id="quietDisplay" ${quiet ? 'checked' : ''}></label>
 <label class="pref">Contrast<select id="contrast"><option value="system">Use system</option><option value="standard">Standard</option><option value="high">Higher</option></select></label>
 <p>Show Seed, Sprout, Bud and Bloom instead of numbers. Open Well-being for energy and activity costs.</p>
 <label class="pref">Lake volume<input type="range" min="0" max="100" value="${volume}" id="volume"></label>
 <p>Sound starts off each visit. Use the speaker to listen.</p>
 <h3>Your game</h3><p>Saved in this browser. Game files include your Wisdom and progress in plain text. Journal pages are managed separately in Journal.</p>
 ${btn('export', 'Export game', 'primary')} ${btn('import', 'Restore game', 'option')}<input hidden type="file" id="file" accept=".json"><p role="status" id="result"></p>
 <h3>How to play</h3><p>Choose an activity once per day by tapping its card. The lightning bolt shows the energy change. Everything happens here, with no need to do it in real life. Tap the day above the lake to renew after 24 hours.</p>`,
  )
  dialog.insertAdjacentHTML('beforeend','<h3>Offline access</h3><p role="status" id="offline-status"></p>')
  updateStatus()
  $('#contrast').value = contrast
  $('#contrast').onchange = e => {
    contrast = e.target.value
    applyContrast()
    try { localStorage.setItem('idle-life-contrast',contrast) } catch {}
  }
  $('#quietDisplay').onchange = (e) => {
    quiet = e.target.checked
    try { localStorage.setItem('idle-life-quiet', String(quiet)) } catch {}
    summary()
    if (tab !== 'Journal') renderPanel()
  }
  $('#volume').oninput = (e) => {
    volume = e.target.valueAsNumber
    setVolume(volume / 100)
    try { localStorage.setItem('idle-life-volume', String(volume)) } catch {}
  }
  $('#frequency').onchange = (e) => {
    state.frequency = e.target.value
    if (state.frequency === 'off') state.voice = null
    commit()
    summary()
  }
  $('#motion').onchange = (e) => {
    document.body.classList.toggle('still', e.target.checked)
    try {
      localStorage.setItem('still', e.target.checked)
    } catch {}
  }
  $('#file').onchange = async (e) => {
    const file = e.target.files[0]
    if (!file) return
    try {
      if (file.size > 2000000) throw Error()
      const incoming = parseSave(await file.text())
      if (!dialog.open || e.target !== $('#file')) return
      const expected = localStorage.getItem(gameKey)
      if (confirm('Replace progress and Wisdom in this tab and the browser copy with this save? Journal pages stay unchanged.')) {
        await exclusive(() => {
          if (!dialog.open || e.target !== $('#file')) return
          if (localStorage.getItem(gameKey) !== expected) throw Error()
          advance(incoming)
          save(incoming)
          state = incoming
          aside.clear()
          saved(serialize(state))
          $('#notice').textContent = ''
          dialog.close()
          summary()
          if (tab !== 'Journal') renderPanel()
          else renderRitual()
        })
      }
    } catch {
      if (e.target === $('#file')) $('#result').textContent = 'Could not restore that file. Your game is unchanged.'
    }
    e.target.value = ''
  }
}
function toggleSound(on) {
  try {
    sound(on, sceneFor(view, new Date()))
    playing = on
  } catch {
    playing = false
    $('#notice').textContent = 'Audio is unavailable in this browser.'
  }
  tools()
  return playing
}
const actions = {
  ritual() {
    modal('Your ritual',`<p>Choose up to three activities you’d like to return to, in any order. These shortcuts open a card without playing it. They stay in this browser, outside your game backup.</p>
      <div id="ritual-editor"></div><div class="ritual-footer"><p role="status" id="ritual-note"></p><button class="primary" id="save-ritual">Save ritual</button> <button id="clear-ritual">Remove ritual</button></div>`)
    editRitual(dialog,ritual,available(state),(ids,persistent)=>{
      ritual = ids
      dialog.close()
      renderRitual()
      $('[data-action=ritual]').focus({preventScroll:true})
      if (!persistent) $('#notice').textContent = 'The ritual changed for this visit only. Browser storage is unavailable.'
    })
  },
  setAside,
  applyAside() {
    for (const field of dialog.querySelectorAll('#asideChoices input')) {
      if (field.checked) aside.add(field.value)
      else aside.delete(field.value)
    }
    dialog.close()
    renderPanel()
    $('[data-action=setAside]').focus({preventScroll:true})
  },
  stay() {
    $('#welcome').hidden = true
    $('#tabs [aria-pressed=true]').focus({preventScroll:true})
  },
  revisit: renewal,
  wander,
  shelf() {
    modal('Lake stories', '<p>Both paths are always here. You can return to any story.</p>' + stories.map(([title],n) => btn('story-' + n, title, 'option')).join(''))
    dialog.querySelector('.option').focus()
  },
  retry() {
    commit(true)
  },
  exportLocal: () => download(state),
  exportOther: () => download(parseSave(conflict)),
  useLocal() {
    baseline = conflict
    actions.retry()
  },
  useOther() {
    try {
      const raw = localStorage.getItem(gameKey)
      if (raw !== conflict) return protect(raw)
      state = parseSave(raw)
      aside.clear()
      saved(raw)
      tick()
      if (tab === 'Journal') renderRitual()
    } catch { protect() }
  },
  settings,
  status,
  tree,
  wisdom,
  lake,
  voice,
  renew: renewal,
  close: () => dialog.close(),
  audio() {
    toggleSound(!playing)
    $('[data-action="audio"]').focus()
  },
  pause() {
    sit(
      dialog,
      view,
      playing,
      (next) => {
        view = next
        try {
          localStorage.setItem('idle-life-view', next)
        } catch {}
        if (playing) toggleSound(true)
        summary()
      },
      toggleSound,
    )
  },
  begin() {
    if (renew(state)) aside.clear()
    $('#welcome').hidden = true
    dialog.close()
    refresh()
    $('[data-action=renew]').focus({preventScroll:true})
  },
  dismiss() {
    state.voice = null
    if (dialog.open && $('#words')) $('#words').value = ''
    dialog.close()
    summary()
    commit()
  },
  export: () => download(state),
  import: () => $('#file').click(),
  keep() {
    const words = $('#words').value.trim()
    if (words) keep(words)
    else $('#words').focus()
  },
}
function keep(words, stay = false) {
  if (!state.wisdom.includes(words)) {
    if (
      state.wisdom.length >= 2500 ||
      new Blob([serialize(state), JSON.stringify(words)]).size > 1990000
    ) {
      alert('Your collection is full. You can export your game before making room.')
      return
    }
    state.wisdom.push(words)
  }
  if (stay) {
    commit()
    return true
  }
  if ($('#modalTitle').textContent === state.voice?.name) state.voice = null
  commit()
  summary()
  wisdom()
}
// Holding Enter must not activate a second button after a focus handoff.
document.addEventListener('keydown', (event) => {
  if (event.key === 'Enter' && event.repeat && event.target.closest('button')) event.preventDefault()
})
document.addEventListener('click', (e) => {
  const button = e.target.closest('button')
  if (!button) return
  const { tab: name, id, action } = button.dataset
  if (name) {
    tab = name
    renderPanel()
    $('[aria-pressed=true]').focus({ preventScroll: true })
    return
  }
  if (id && !state.done.includes(id)) {
    $('#welcome').hidden = true
    advance(state)
    perform(state, id)
    refresh()
    const card = $('[data-id="' + id + '"]')
    card.focus({ preventScroll: true })
    if (!state.done.includes(id) && !$('#notice').textContent) $('#notice').textContent = state.message
    return
  }
  if (!action) return
  const [op, n] = action.split('-')
  if (op === 'visit') {
    const activity = available(state).find(a=>a.id===n)
    if (activity) visitActivity(activity.tab,activity)
  } else if (op === 'restoreCard') {
    aside.delete(n)
    renderPanel()
    $(`[data-id="${n}"]`).focus()
  } else if (op === 'save') {
    const index = state.done.indexOf(n)
    if (index >= 0 && keep(lineFor(state.done, index), true)) {
      button.innerHTML = i('BookmarkCheck', 16) + ' In Wisdom'
      button.setAttribute('aria-label', 'In Wisdom')
      button.setAttribute('aria-disabled', 'true')
      button.removeAttribute('data-action')
      button.removeAttribute('title')
      if (dialog.open) {
        button.innerHTML = i('BookmarkCheck')
        if (tab !== 'Journal') renderPanel()
      } else $(`[data-id="${n}"]`)?.focus({preventScroll:true})
    }
  } else if (op === 'choice') suggest(state.voice.choices[n])
  else if (op === 'page') wander(Number(n))
  else if (op === 'story') lake(stories[n])
  else if (op === 'shore') {
    state.message = currentStory[n]
    summary()
    commit()
    modal(currentStory[0], `<blockquote>${state.message}</blockquote><div id="ending"></div>` + btn('again','Revisit the choice','option') + btn('shelf','All lake stories','option') + btn('closeStory','Return to the lake','primary'))
    $('#ending').append(bookmark(state.message))
    $('#modalTitle').tabIndex = -1
    $('#modalTitle').focus()
  } else if (op === 'again') lake(currentStory)
  else if (op === 'closeStory') {
    dialog.close()
    $('[data-action=lake]').focus({preventScroll:true})
  } else actions[action]?.()
})
dialog.addEventListener('cancel',e => {
  const back = $('#reader:not([hidden]) .primary')
  if (back) {
    e.preventDefault()
    back.click()
  }
})
dialog.addEventListener('close', () => {
  if (!dialog.open && !dialog.classList.contains('pause')) {
    dialog.replaceChildren()
    if (opener && document.activeElement === document.body) {
      const source = $(`[data-action="${opener}"]`) || $('#tabs [aria-pressed=true]')
      source?.focus({preventScroll:true})
    }
    opener = undefined
  }
})
dialog.onclick = (e) => {
  const r = dialog.getBoundingClientRect()
  if (
    e.target === dialog &&
    (e.clientX < r.left || e.clientX > r.right || e.clientY < r.top || e.clientY > r.bottom)
  )
    dialog.close()
}
function tick() {
  if (document.hidden) return
  const focus = document.activeElement
  const {action, id, tab:focusedTab} = focus.dataset
  advance(state)
  summary()
  if (tab !== 'Journal') renderPanel()
  if (!focus.isConnected) {
    const selector = action ? `[data-action="${action}"]` : id ? `[data-id="${id}"]` : focusedTab ? `[data-tab="${focusedTab}"]` : null
    if (selector) $(selector)?.focus({preventScroll:true})
  }
  if (dialog.open && $('#renewalChoice') && ready(state) && !$('[data-action=begin]')) {
    $('#renewalChoice').innerHTML = btn('begin','Begin again','primary')
  }
  if (dialog.open && $('#modalTitle')?.textContent === 'Well-being') {
    const scroll = dialog.scrollTop
    status()
    dialog.scrollTop = scroll
    dialog.querySelector('.close').focus({preventScroll:true})
  }
}
window.addEventListener('storage', (e) => {
  if (e.key === ritualKey || e.key === null) {
    ritual = readRitual()
    renderRitual()
  }
  if (e.key === gameKey || e.key === null) {
    try {
      const raw = localStorage.getItem(gameKey)
      if (raw === baseline) return
      if (dirty || raw === null) return protect(raw)
      state = parseSave(raw)
      aside.clear()
      saved(raw)
      advance(state)
      const draft = $('#words')?.value
      const replying = !!dialog.querySelector('[data-action=choice-0]')
      const open = dialog.open
      if (open && !dialog.classList.contains('pause')) dialog.close()
      summary()
      if (tab !== 'Journal') renderPanel()
      else renderRitual()
      if (open && draft) {
        if (replying && state.voice && state.voice.name === $('#modalTitle')?.textContent) voice()
        else if (replying) {
          modal('Your unfinished reply','<p>The game changed in another tab. This reply is still here. Only “Keep in Wisdom” saves it.</p>' + write())
        } else wisdom()
        $('#words').value = draft
        $('#words').focus()
      }
    } catch {
      protect()
    }
  }
})
document.addEventListener('visibilitychange', tick)
setInterval(tick, 60000)
tools()
if (ready(state) && Date.now() - state.last >= 7 * 86400000) {
  $('#welcome').innerHTML = '<strong>Welcome back.</strong> Your chapter is still open. Stay as long as you like.<div>' +
    btn('revisit','Review this chapter','remember') + btn('stay','Stay here','remember') + '</div>'
  $('#welcome').hidden = false
}
advance(state)
summary()
renderPanel()
if (baseline == null) commit()
registerOffline()
