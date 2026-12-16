import { activities, tabs } from './activities.js'

const lessons = {
  Health: ['Awareness', 'The body speaks in small details. A cool glass. A shoulder easing.'],
  Improve: ['Courage', 'The path forks. Curiosity sometimes looks like taking the longer way.'],
  Rest: ['Acceptance', 'Even a lake full of ripples can hold a reflection.'],
  Connect: ['Compassion', 'A thought can be offered gently, even to someone who will never hear it.'],
  Work: ['Connection', 'Some work lives on in the hands of another.'],
}

export function branches(s) {
  return tabs.map((tab) => ({
    tab,
    days: s.roots[tab],
    threshold: 3,
    open: s.roots[tab] >= 3,
    name: lessons[tab][0],
    text: lessons[tab][1],
    title: activities.find((a) => a.tab === tab && a.branch).title,
  }))
}

export function available(s) {
  return activities.filter((a) => !a.branch || s.roots[a.tab] >= 3)
}

export const dayMs = 86_400_000
export function ready(s, now = Date.now()) {
  return Number.isSafeInteger(now) && now - s.started >= dayMs
}

export function renew(s, now = Date.now()) {
  if (!ready(s, now)) return false
  Object.assign(s, {
    day: s.day + 1,
    started: now,
    last: now,
    done: [],
    encounters: 0,
    energy: 100,
    voice: null,
    workload: s.workload / 4,
    balance: Math.min(100, s.balance + 10),
    message: 'A new day opens at the water’s edge.',
  })
  for (const key of ['mental', 'physical', 'emotional']) s[key] += Math.max(0, 85 - s[key]) / 3
  return true
}
