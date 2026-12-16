import { byId } from './activities.js'
import { dayMs } from './progression.js'

const clamp = (x) => Math.max(0, Math.min(100, x))
const health = ['physical', 'mental', 'emotional']
const primary = ['courage', 'hope', 'love']

// Below 80 every point lands directly. Above it the remaining space shrinks
// gradually, even for one large gain that would otherwise hit the cap.
function receive(value, amount) {
  if (amount <= 0 || value + amount <= 80) return clamp(value + amount)
  const space = 100 - Math.max(value, 80)
  const extra = amount - Math.max(0, 80 - value)
  return 100 - space / (1 + extra * space / 400)
}
export const initial = {
  courage: 56,
  hope: 64,
  love: 72,
  patience: 35,
  trust: 42,
  compassion: 48,
  clarity: 46,
  acceptance: 40,
  resilience: 37,
  gratitude: 44,
  awareness: 38,
}

// Integrate a linearly receding workload exactly. Visiting more frequently
// must give the same recovery as leaving the app closed.
export function advance(s, now = Date.now()) {
  if (!Number.isSafeInteger(now) || now <= s.last) return
  const hours = ((now - s.last) * 24) / dayMs
  const remaining = Math.max(0, s.workload - 4 * hours)
  const burdenHours = (s.workload ** 2 - remaining ** 2) / 800
  const wellbeing = (s.physical + s.mental + s.emotional) / 300
  const hourly = 2 + 3 * wellbeing + s.balance / 50
  s.energy = clamp(s.energy + hourly * (hours - 0.45 * burdenHours))
  s.workload = remaining
  s.last = now
}

export function cost(s, id) {
  const a = byId.get(id)
  if (!a) return Infinity
  const r = s.resources
  if (a.energy < 0) return a.energy
  const decision = a.energy >= 7 ? (50 - r.clarity) / 20 : 0
  const strain = s.workload / (a.tab === 'Work' ? 8 : 20)
  const reserve = a.spend ? Math.max(0, 25 - r[a.spend]) / 5 : 0
  const hurry = a.spend === 'courage' ? Math.max(0, r.courage - r.patience) / 12 : 0
  const boundaries = a.id === 'help' && !s.done.includes('boundary') ? r.love / 16 : 0
  const support = a.tab === 'Connect' ? (50 - r.trust) / 20 : 0
  return Math.max(1, Math.round(a.energy + decision + strain + reserve + hurry + boundaries + support))
}

export function applyEffects(s, a, price, repeats) {
  const r = s.resources
  const rest = a.energy < 0
  const work = a.tab === 'Work' && !rest
  const gain = ((0.65 + s.balance / 180) * (1 - s.workload / 160)) / (1 + repeats * 0.55)
  s.energy = clamp(s.energy - price)
  if (a.spend) r[a.spend] = clamp(r[a.spend] - 4)
  for (const [k, amount] of Object.entries(a.effects)) {
    if (k === 'energy') continue
    if (health.includes(k)) {
      s[k] = clamp(s[k] + amount * (rest ? 1 : gain))
    } else {
      // Virtues mature slowly. Primary feelings fluctuate more readily.
      const space = 1 / (1 + (s.done.length / 2.5) ** 3)
      if (primary.includes(k)) r[k] = receive(r[k], amount * gain)
      else r[k] = clamp(r[k] + amount * space * (100 - r[k]) / 180 * gain)
    }
  }

  if (rest || a.tab === 'Health') {
    // Care can spill across the three aspects. Compassion helps that transfer.
    const carry = (r.compassion + r.gratitude + r.awareness) / 150
    for (const k of health) s[k] = clamp(s[k] + carry)
  }
  if (work) {
    const pressure = Math.max(0, r.hope - r.acceptance) / 10
    s.workload = clamp(s.workload + 18 + pressure)
    const strain = Math.max(0, s.workload - 30) / 17
    const weakest = Math.min(...health.map((k) => s[k]))
    const fatigue = strain * (1.3 - r.resilience / 200) * (1 + (100 - weakest) / 100)
    s.mental = clamp(s.mental - fatigue)
    s.emotional = clamp(s.emotional - fatigue * (1 - r.acceptance / 120))
    s.physical = clamp(s.physical - fatigue / 2)
  } else if (rest || a.id === 'boundary' || a.id === 'ask') {
    s.workload = clamp(s.workload - (rest ? 23 : 12))
  }
  const adjustment = rest
    ? 8
    : work && (repeats || s.workload > 35)
      ? -6 - repeats * 3
      : repeats === 0
        ? 4
        : price > 0 && s.energy < 15
          ? -4
          : 0
  s.balance = clamp(s.balance + adjustment)
}
