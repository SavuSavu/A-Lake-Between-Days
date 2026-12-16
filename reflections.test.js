import test from 'node:test'
import assert from 'node:assert/strict'
import { fresh, perform, renew } from './engine.js'
import { today } from './reflections.js'
import { sceneFor } from './pause.js'
import { parseSave, serialize } from './persistence.js'
test('every tree activity has a contextual arrival and departure', () => {
  for (const sequence of [
    ['sleep','sense','walk'], ['mistake','detour','hello'], ['nothing','stars','silence'],
    ['silence','letter','boundary'], ['practice','share','learn'],
  ]) {
    const state = fresh(0)
    for (let day=0;day<3;day++) {
      for (const id of ['water','learn','nothing','hello','plan']) assert.ok(perform(state,id))
      renew(state,(day+1)*86400000)
    }
    for (const id of sequence) assert.ok(perform(state,id))
    const moments = today(parseSave(serialize(state)).done)
    for (const {id,line} of moments.slice(1)) assert.notEqual(line,today([id])[0].line)
  }
})
test('a reflection follows the player’s choices and survives a save', () => {
  const s = fresh(0)
  perform(s, 'rain')
  perform(s, 'walk')
  const line = s.message
  assert.match(line, /puddles/)
  perform(s, 'stretch')
  assert.equal(today(parseSave(serialize(s)).done)[1].line, line)
  s.wisdom.push(line)
  renew(s, 86400000)
  assert.deepEqual(today(s.done), [])
  assert.deepEqual(s.wisdom, [line])
})
test('rest after effort differs from resting first', () => {
  assert.notEqual(today(['plan', 'sleep'])[1].line, today(['sleep'])[0].line)
})
test('manual sky survives a change in the hour', () => {
  const d = new Date(2026, 1, 1, 14)
  assert.equal(sceneFor('auto', d), 'day')
  d.setHours(21)
  assert.equal(sceneFor('auto', d), 'night')
  assert.equal(sceneFor('rain', d), 'rain')
})
