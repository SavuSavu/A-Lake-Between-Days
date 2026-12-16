// A busy writer is not evidence that localStorage has synchronized. Never
// queue a second edit against a possibly stale snapshot in another process.
export class BusyStorage extends Error {
  constructor() {
    super('Another tab may be saving. Keep this tab open. Wait until the other tab’s changes appear here before trying again. If nothing was saved there, retry when that tab is finished.')
  }
}

// Request only a turn to notify. No draft or game data is written on release.
export function notifyWhenFree(key, label) {
  const original = label.textContent
  navigator.locks.request(key, () => {
    if (label.isConnected && label.textContent === original) {
      label.textContent = 'The other tab has finished. If it saved changes, wait for them to appear here before retrying. If it didn’t save anything, you can retry now.'
    }
  }).catch(() => {})
}

export function locked(key, operation, {startup = false} = {}) {
  if (!navigator.locks) return Promise.resolve().then(operation)
  if (startup) return navigator.locks.request(key,operation)
  return navigator.locks.request(key,{ifAvailable:true},lock => {
    if (!lock) throw new BusyStorage()
    return operation()
  })
}
