import test from 'node:test'
import assert from 'node:assert/strict'
import { fresh, cost, perform } from './engine.js'
import { effort } from './cues.js'

test('quiet effort agrees with the engine at fractional energy cutoffs', () => {
  for (const id of ['water', 'draft', 'help', 'learn', 'nothing']) {
    for (const delta of [-0.01, 0, 0.01]) {
      const state = fresh(0)
      const price = cost(state,id)
      state.energy = Math.max(0,price + delta)
      const canPlay = !effort(price,state.energy).includes('Needs energy')
      assert.equal(perform(state,id),canPlay)
    }
  }
})
