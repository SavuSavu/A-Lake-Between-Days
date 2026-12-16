import test from 'node:test'
import assert from 'node:assert/strict'
import { maxBackup, seal, unseal } from './backup.js'
import { archive, readArchive } from './journal.js'

const phrase = 'A synthetic key 🪶'
test('protected journal roundtrip and authentication',async () => {
  const pages = [{time:123,text:'雲 and sunlight'}]
  const text = archive(pages)
  const bytes = await seal(text,phrase)
  assert.notDeepEqual(await seal(text,phrase),bytes)
  assert.deepEqual(readArchive(await unseal(bytes,phrase)),pages)
  await assert.rejects(unseal(bytes,'wrong'))
  for (const pos of [4,5,21,33,bytes.length-1]) {
    const changed = bytes.slice()
    changed[pos] ^= 1
    await assert.rejects(unseal(changed,phrase))
  }
  await assert.rejects(unseal(bytes.slice(0,48),phrase))
  await assert.rejects(unseal(new Uint8Array(maxBackup+1),phrase))
})
test('encrypted backup cap uses UTF-8 bytes including framing',async () => {
  const text = 'é'.repeat(1_000_000)
  const bytes = await seal(text,phrase)
  assert.equal(bytes.length,maxBackup)
  assert.equal(await unseal(bytes,phrase),text)
  await assert.rejects(seal(text+'a',phrase))
})
