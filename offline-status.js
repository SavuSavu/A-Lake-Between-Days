let registration
let failed = false
const unavailable = 'Offline access is unavailable in this tab.'

export function updateStatus() {
  const label = document.querySelector('#offline-status')
  if (!label) return
  if (registration?.waiting && navigator.serviceWorker.controller) {
    label.textContent = 'An update will apply after all Idle Life tabs close. Closing or reloading can discard unsaved writing.'
  } else if (registration?.active && navigator.serviceWorker.controller) {
    label.textContent = 'Idle Life can open offline while its files are stored on this device.'
  } else if (failed || !import.meta.env.PROD || !('serviceWorker' in navigator)) {
    label.textContent = unavailable
  } else label.textContent = 'Getting Idle Life ready to open offline.'
}

export async function registerOffline() {
  if (!import.meta.env.PROD || !('serviceWorker' in navigator)) return
  try {
    navigator.serviceWorker.addEventListener('controllerchange',updateStatus)
    registration = await navigator.serviceWorker.register(import.meta.env.BASE_URL + 'sw.js')
    function watch() {
      const worker = registration.installing
      worker?.addEventListener('statechange',()=>{
        failed = worker.state === 'redundant'
        updateStatus()
      })
      updateStatus()
    }
    registration.addEventListener('updatefound',watch)
    watch()
  } catch {
    failed = true
    updateStatus()
  }
}
