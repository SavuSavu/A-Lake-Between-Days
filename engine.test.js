import test from 'node:test'
import assert from 'node:assert/strict'
import {
  fresh,
  advance,
  perform,
  renew,
  ready,
  cost,
  available,
  activities,
  valid,
  branches,
} from './engine.js'
import { dayMs } from './progression.js'

const play = (s, ids) => ids.forEach((id) => assert.equal(perform(s, id), true, id))

test('all catalog entries are unique, playable and match quoted cost', () => {
  assert.equal(activities.length, 35)
  assert.equal(new Set(activities.map((a) => a.id)).size, 35)
  assert.equal(available(fresh(0)).length, 30)
  for (const a of activities) {
    const s = fresh(0)
    if (a.branch) {
      assert.equal(perform(s, a.id), false)
      s.day = 4
      s.roots[a.tab] = 3
    }
    const expected = Math.min(100, s.energy - cost(s, a.id))
    play(s, [a.id])
    assert.equal(s.energy, expected)
    assert.equal(perform(s, a.id), false)
    assert.ok(valid(s))
  }
})

test('there is room to rest at zero energy, with no energy purchase or penalty', () => {
  const s = fresh(0)
  s.energy = 0
  assert.equal(perform(s, 'walk'), false)
  assert.deepEqual(s.done, [])
  play(s, ['nothing'])
  assert.ok(s.energy > 0 && s.resources.acceptance > fresh(0).resources.acceptance)
  assert.ok(s.balance > fresh(0).balance)
})

test('clarity, patience, a boundary and overextension change energy costs', () => {
  const s = fresh(0)
  const fear = cost(s, 'fear')
  s.resources.patience = s.resources.clarity = 100
  assert.ok(cost(s, 'fear') < fear)
  const help = cost(s, 'help')
  play(s, ['boundary'])
  assert.ok(cost(s, 'help') < help)
  const walk = cost(s, 'walk')
  play(s, ['plan', 'draft', 'repair'])
  assert.ok(cost(s, 'walk') > walk)
  const load = s.workload
  play(s, ['close'])
  assert.ok(s.workload < load)
})

test('offline recovery is independent of polling, bounded and robust to clock rollback', () => {
  const s = fresh(0)
  play(s, ['plan', 'draft', 'focus'])
  const copy = structuredClone(s)
  const end = dayMs * 0.75
  advance(s, end)
  for (let t = 60000; t <= end; t += 60000) advance(copy, t)
  assert.ok(Math.abs(s.energy - copy.energy) < 1e-8)
  assert.equal(copy.workload, 0)
  advance(s, -dayMs)
  assert.equal(s.last, end)
  const before = structuredClone(s)
  advance(s, dayMs * 3650)
  assert.deepEqual(s, { ...before, last: dayMs * 3650, energy: 100 })
  assert.ok(ready(s, s.last))
  assert.equal(s.day, 1)
})

test('one optional renewal, even after years away, preserves roots and wisdom', () => {
  const s = fresh(0)
  s.wisdom.push('Here is enough.')
  play(s, ['walk', 'stretch', 'plan', 'draft'])
  const before = structuredClone(s)
  assert.equal(ready(s, dayMs - 1), false)
  assert.equal(ready(s, dayMs), true)
  assert.equal(renew(s, dayMs * 3650), true)
  assert.equal(renew(s, dayMs * 3650), false)
  assert.equal(s.day, 2)
  assert.equal(s.energy, 100)
  assert.equal(s.voice, null)
  assert.deepEqual(s.done, [])
  assert.deepEqual(s.resources, before.resources)
  assert.deepEqual(s.wisdom, before.wisdom)
  assert.equal(s.roots.Health, 1)
})

test('a rest-only path unlocks a persistent new experience without work or journal', () => {
  const s = fresh(0)
  for (let i = 1; i <= 3; i++) {
    play(s, ['silence', 'rain'])
    renew(s, dayMs * i)
  }
  assert.deepEqual(
    branches(s)
      .filter((b) => b.open)
      .map((b) => b.tab),
    ['Rest'],
  )
  assert.equal(available(s).length, 31)
  play(s, ['stars'])
})

test('voices never modify gameplay, respond to context, respect settings and cap appearances', () => {
  const s = fresh(0)
  const quiet = { ...fresh(0), frequency: 'off' }
  for (const data of [s, quiet]) play(data, ['plan', 'draft'])
  assert.equal(s.voice.name, 'The Perfectionist')
  assert.equal(quiet.voice, null)
  assert.deepEqual({ ...s, voice: null, encounters: 0, frequency: 'off' }, quiet)
  s.voice = null
  play(s, ['help'])
  assert.equal(s.voice, null)
  const often = { ...fresh(0), frequency: 'often' }
  for (const id of ['learn', 'practice', 'boundary', 'question']) {
    often.voice = null
    play(often, [id])
  }
  assert.equal(often.encounters, 3)
  assert.equal(often.voice, null)
})

test('malformed saves fail validation before gameplay', () => {
  const s = fresh(0)
  play(s, ['plan', 'draft'])
  assert.ok(valid(JSON.parse(JSON.stringify(s))))
  for (const changes of [
    { extra: true },
    { energy: -1 },
    { workload: NaN },
    { balance: Infinity },
    { day: 1.1 },
    { started: 12 },
    { last: null },
    { resources: { ...s.resources, hope: '100' } },
    { done: ['plan', 'plan'] },
    { done: ['unknown'] },
    { done: ['stars'] },
    { wisdom: ['a'.repeat(501)] },
    { roots: {} },
    { frequency: 'always' },
    { voice: { ...s.voice, choices: ['rewritten', 'thought'] } },
    { voice: {} },
  ])
    assert.equal(valid({ ...s, ...changes }), false)
  assert.equal(valid(null), false)
})

test('a year of short mixed visits remains sustainable compared with repeated work', () => {
  const mixed = fresh(0),
    work = fresh(0),
    exhaustive = fresh(0),
    rest = fresh(0)
  for (let i = 0; i < 365; i++) {
    for (const state of [work, mixed, exhaustive, rest]) {
      if (i) renew(state, i * dayMs)
      assert.ok(valid(state))
    }
    play(mixed, ['walk', 'plan', 'thanks', 'rain', 'practice'])
    play(work, ['plan', 'draft', 'repair', 'contribute', 'focus'])
    play(rest, ['nothing'])
    for (const a of available(exhaustive)) perform(exhaustive, a.id)
    assert.ok(mixed.energy > work.energy && mixed.balance > work.balance)
    assert.ok(rest.balance > work.balance)
    assert.ok(mixed.mental > work.mental && work.mental > 0)
    assert.ok(valid(exhaustive))
  }
  assert.ok(branches(mixed).every((b) => b.open))
  assert.ok(mixed.resources.acceptance > exhaustive.resources.acceptance)
  assert.ok(rest.resources.acceptance > work.resources.acceptance)
})
test('primary feelings keep responding to months of play, independent of gaps', () => {
  for (const gap of [1,14]) {
    const s = fresh(0)
    for (let n=0;n<180;n++) {
      if (n) renew(s,n*dayMs*gap)
      const {love,hope} = s.resources
      play(s,['walk','plan','thanks','rain','practice'])
      assert.ok(s.resources.love > love && s.resources.love < 100)
      assert.ok(s.resources.hope > hope && s.resources.hope < 100)
    }
  }
})
test('a branch cannot already count a day with no related activity', () => {
  const s = fresh(0)
  s.roots.Health = 1
  assert.equal(valid(s), false)
  s.roots.Health = 0
  play(s, ['plan', 'draft'])
  s.frequency = 'off'
  assert.equal(valid(s), false)
})
