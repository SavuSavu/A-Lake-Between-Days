import { fresh, valid } from './engine.js'
const key = 'idle-life-v1'
export function parseSave(raw) {
  if (!raw || new Blob([raw]).size > 2000000) throw Error('Invalid size')
  const { version, state } = JSON.parse(raw)
  if (version !== 1 || !valid(state) || state.wisdom.length > 2500) throw Error('Unrecognized save')
  return state
}
export function serialize(state) {
  return JSON.stringify({ version: 1, state })
}
export function load() {
  const raw = localStorage.getItem(key)
  return raw === null ? fresh(Date.now()) : parseSave(raw)
}
export function save(state) {
  const raw = serialize(state)
  if (new Blob([raw]).size > 2000000) throw Error('Save too large')
  localStorage.setItem(key, raw)
}
export function download(state) {
  const link = document.createElement('a')
  link.href = URL.createObjectURL(new Blob([serialize(state)], { type: 'application/json' }))
  link.download = 'idle-life-day-' + state.day + '.json'
  link.click()
  setTimeout(() => URL.revokeObjectURL(link.href), 1000)
}
