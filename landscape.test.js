import test from 'node:test'
import assert from 'node:assert/strict'
import { fresh, perform, renew } from './engine.js'
import { memories, landscape } from './landscape.js'
import { parseSave, serialize } from './persistence.js'
import { seasonAt } from './seasons.js'
test('season choices span both hemispheres without a location',()=>{
  for (const month of [11,0,1]) {
    assert.equal(seasonAt(month,'north'),'winter')
    assert.equal(seasonAt(month,'south'),'summer')
    assert.equal(seasonAt(month,'autumn'),'autumn')
  }
  assert.equal(seasonAt(2,'south'),'autumn')
  assert.equal(seasonAt(5,'north'),'summer')
  assert.equal(seasonAt(8,'south'),'spring')
})
test('a year of rest gathers a lasting almanac without deadlines', () => {
  const s = fresh(0)
  for (let day = 1; day <= 365; day++) {
    perform(s, 'nothing')
    if (day === 6) assert.equal(memories(s).length, 0)
    if (day === 7) assert.equal(memories(s).length, 1)
    renew(s, day * 86400000)
  }
  assert.equal(memories(s).length, 9)
  renew(s, 1000 * 86400000)
  assert.deepEqual(memories(parseSave(serialize(s))), memories(s))
})
test('the shore follows time and play', () => {
  const s = fresh(0),
    d = new Date(2026, 1, 1, 0)
  const midnight = landscape(s, d)
  d.setHours(12)
  assert.ok(landscape(s, d).night < midnight.night)
  perform(s, 'nothing')
  assert.notEqual(landscape(s, d).weather, midnight.weather)
  d.setMonth(6)
  assert.notEqual(landscape(s, d).season, midnight.season)
})
test('import requires a complete game file', () => {
  for (const bad of ['', '{}', JSON.stringify({ version: 2, state: fresh() }), ' '.repeat(2000001)])
    assert.throws(() => parseSave(bad))
})
