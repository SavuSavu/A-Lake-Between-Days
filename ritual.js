import { byId, tabs } from './activities.js'

export const ritualKey = 'idle-life-ritual'
const idFor = a => 'lake:' + a.id
export function decodeRitual(raw) {
  try {
    const list = JSON.parse(raw)
    if (Array.isArray(list)) return [...new Set(list.filter(id => typeof id === 'string' && /^[a-z]+:[a-z0-9-]{1,48}$/.test(id)))].slice(0,3)
  } catch {}
  return []
}
export function readRitual() {
  try { return decodeRitual(localStorage.getItem(ritualKey)) } catch { return [] }
}
export function slots(ids, activities) {
  return ids.map(id => {
    const a = id.startsWith('lake:') && byId.get(id.slice(5))
    return {id, label: a ? a.title : 'Unavailable activity', activity: activities.find(item => idFor(item) === id)}
  })
}
export function editRitual(dialog, initial, activities, finish) {
  let drafted = [...initial]
  const form = dialog.querySelector('#ritual-editor')
  const missing = slots(initial,activities).filter(s => !s.activity)
  const groups = tabs.map(tab => [tab,activities.filter(a => a.tab === tab).map(a => ({id:idFor(a),label:a.title}))])
  if (missing.length) groups.unshift(['Not currently available',missing])
  form.innerHTML = groups.map(([name,items]) => `<fieldset><legend>${name}</legend>${items.map(({id,label}) =>
    `<label><input type="checkbox" value="${id}" ${initial.includes(id) ? 'checked' : ''}>${label}</label>`).join('')}</fieldset>`).join('')
  const note = dialog.querySelector('#ritual-note')
  form.onchange = ({target}) => {
    note.textContent = ''
    if (!target.checked) drafted = drafted.filter(id => id !== target.value)
    else if (drafted.length < 3) drafted.push(target.value)
    else {
      target.checked = false
      note.textContent = 'Uncheck a line to make room for another.'
    }
  }
  function apply(ids) {
    let persistent = true
    try {
      if (ids.length) localStorage.setItem(ritualKey,JSON.stringify(ids))
      else localStorage.removeItem(ritualKey)
    } catch {persistent = false}
    finish(ids,persistent)
  }
  dialog.querySelector('#save-ritual').onclick = () => apply(drafted)
  dialog.querySelector('#clear-ritual').onclick = () => apply([])
}
