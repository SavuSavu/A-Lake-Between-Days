import { lineFor } from './reflections.js'
import { tabs, byId } from './activities.js'
import { cost, advance, applyEffects, initial } from './resources.js'
import { notice, validVoice } from './voices.js'
import { renew as begin } from './progression.js'
export { activities } from './activities.js'
export { branches, available, ready } from './progression.js'
export { cost, advance }

export function fresh(now = Date.now()) {
  return {
    day: 1,
    started: now,
    last: now,
    energy: 78,
    physical: 76,
    mental: 68,
    emotional: 82,
    balance: 65,
    workload: 0,
    resources: { ...initial },
    done: [],
    voice: null,
    frequency: 'sometimes',
    encounters: 0,
    roots: Object.fromEntries(tabs.map((tab) => [tab, 0])),
    wisdom: [],
    message: '',
  }
}

export function renew(s, now = Date.now()) {
  advance(s, now)
  return begin(s, now)
}

export function perform(s, id) {
  const a = byId.get(id)
  if (!a || (a.branch && s.roots[a.tab] < 3) || s.done.includes(id)) return false
  const price = cost(s, id)
  if (price > s.energy) {
    s.message = 'This can wait. There is a quiet spot by the water.'
    return false
  }
  const repeats = s.done.filter((i) => byId.get(i).tab === a.tab).length
  applyEffects(s, a, price, repeats)
  if (!repeats) s.roots[a.tab]++
  s.done.push(id)
  s.message =
    a.tab === 'Work' && !a.pause && s.workload > 55
      ? 'Tomorrow is allowed to hold some of today’s work.'
      : lineFor(s.done, s.done.length - 1)
  notice(s, a)
  return true
}

const record = (x) => x && typeof x === 'object' && !Array.isArray(x)
const fields = Object.keys(fresh(0))
const meter = (v) => Number.isFinite(v) && v >= 0 && v <= 100
const count = (v) => Number.isSafeInteger(v) && v >= 0
export function valid(s) {
  return Boolean(
    record(s) &&
    Object.keys(s).length === fields.length &&
    fields.every((k) => Object.hasOwn(s, k)) &&
    count(s.day) &&
    s.day >= 1 &&
    count(s.started) &&
    count(s.last) &&
    s.started <= s.last &&
    s.last <= 8.64e15 - 86_400_000 &&
    ['energy', 'physical', 'mental', 'emotional', 'balance', 'workload'].every((k) => meter(s[k])) &&
    record(s.resources) &&
    Object.keys(s.resources).length === Object.keys(initial).length &&
    Object.keys(initial).every((k) => meter(s.resources[k])) &&
    record(s.roots) &&
    Object.keys(s.roots).length === tabs.length &&
    tabs.every((k) => count(s.roots[k]) && s.roots[k] <= s.day) &&
    Array.isArray(s.done) &&
    s.done.length <= byId.size &&
    new Set(s.done).size === s.done.length &&
    s.done.every((id) => byId.has(id) && (!byId.get(id).branch || s.roots[byId.get(id).tab] >= 3)) &&
    tabs.every((tab) =>
      s.done.some((id) => byId.get(id).tab === tab) ? s.roots[tab] >= 1 : s.roots[tab] < s.day,
    ) &&
    (s.frequency !== 'off' || s.voice === null) &&
    validVoice(s.voice) &&
    count(s.encounters) &&
    s.encounters <= 3 &&
    ['sometimes', 'often', 'off'].includes(s.frequency) &&
    Array.isArray(s.wisdom) &&
    s.wisdom.every((x) => typeof x === 'string' && x.length <= 500) &&
    typeof s.message === 'string' &&
    s.message.length <= 500,
  )
}
