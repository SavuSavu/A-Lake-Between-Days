const utf8 = new TextEncoder()
const magic = utf8.encode('ILBK\x01')
const headerSize = 33
export const maxBackup = 2_000_000 + headerSize + 16

async function transform(operation, header, data, password) {
  if (!password) throw Error('Missing password')
  const material = await crypto.subtle.importKey('raw', utf8.encode(password), 'PBKDF2', false, ['deriveKey'])
  const key = await crypto.subtle.deriveKey(
    { name: 'PBKDF2', salt: header.slice(5,21), iterations: 600000, hash: 'SHA-256' },
    material, { name: 'AES-GCM', length: 256 }, false, [operation],
  )
  return crypto.subtle[operation]({ name: 'AES-GCM', iv: header.slice(21), additionalData: header, tagLength: 128 }, key, data)
}

export async function seal(text, password) {
  const data = utf8.encode(text)
  const size = headerSize + data.length + 16
  if (size > maxBackup) throw Error('Too large')
  const bytes = new Uint8Array(size)
  const header = crypto.getRandomValues(bytes.subarray(0, headerSize))
  header.set(magic)
  bytes.set(new Uint8Array(await transform('encrypt', header, data, password)), headerSize)
  return bytes
}

export async function unseal(bytes, password) {
  if (bytes.length > maxBackup || bytes.length < headerSize + 16 || !magic.every((b,n) => bytes[n] === b))
    throw Error('Invalid backup')
  const data = await transform('decrypt', bytes.slice(0,headerSize), bytes.slice(headerSize), password)
  return new TextDecoder('utf-8', { fatal: true }).decode(data)
}
