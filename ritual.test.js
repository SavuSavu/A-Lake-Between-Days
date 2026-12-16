import test from 'node:test'
import assert from 'node:assert/strict'
import {decodeRitual,slots} from './ritual.js'
import {fresh,available} from './engine.js'

test('ritual accepts distinct IDs only and never unlocks a branch',()=>{
  assert.deepEqual(decodeRitual('bad'),[])
  const ids = decodeRitual(JSON.stringify(['<script>',null,'lake:stars','lake:stars','other:water','lake:water','lake:walk']))
  assert.deepEqual(ids,['lake:stars','other:water','lake:water'])
  const state = fresh(0)
  assert.deepEqual(slots(ids,available(state)).map(s=>s.activity?.id),[undefined,undefined,'water'])
  state.roots.Rest = 3
  assert.equal(slots(ids,available(state))[0].activity.id,'stars')
})
