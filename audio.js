// A quiet pentatonic wind chime over filtered surf. No background playback.
let context, timer, master, schedule, volume = 0.6
export function setVolume(value) {
  if (!Number.isFinite(value)) return
  volume = Math.max(0, Math.min(1, value))
  if (master) master.gain.setTargetAtTime(volume, context.currentTime, 0.02)
}
export function sound(on, sky) {
  clearInterval(timer)
  const previous = context
  context = master = schedule = null
  previous?.close().catch(() => {})
  if (!on) return
  const ctx = (context = new AudioContext())
  master = ctx.createGain()
  master.gain.value = volume
  master.connect(ctx.destination)
  const noise = ctx.createBuffer(1, ctx.sampleRate * 6, ctx.sampleRate)
  const data = noise.getChannelData(0)
  for (let i = 0; i < data.length; i++) data[i] = Math.random() * 2 - 1
  const surf = ctx.createBufferSource(),
    filter = ctx.createBiquadFilter(),
    level = ctx.createGain()
  surf.buffer = noise
  surf.loop = true
  filter.frequency.value = sky === 'rain' ? 2600 : 520
  level.gain.value = sky === 'rain' ? 0.032 : 0.055
  surf.connect(filter).connect(level).connect(master)
  surf.start()
  if (sky === 'rain') return
  let note = 0
  function chime() {
    if (context !== ctx || document.hidden || ctx.state !== 'running') return
    const t = ctx.currentTime,
      osc = ctx.createOscillator(),
      gain = ctx.createGain()
    osc.frequency.value =
      [294, 440, 587, 330, 392, 494, 330, 220][note++ % 8] * (sky === 'night' ? 0.75 : 1)
    gain.gain.setValueAtTime(0, t)
    gain.gain.linearRampToValueAtTime(0.034, t + 1.6)
    gain.gain.exponentialRampToValueAtTime(0.0001, t + 9)
    osc.connect(gain).connect(master)
    osc.start()
    osc.stop(t + 10)
  }
  schedule = () => {
    clearInterval(timer)
    if (!document.hidden && context === ctx && ctx.state === 'running') {
      if (!note) chime()
      timer = setInterval(chime, 4500)
    }
  }
  ctx.onstatechange = () => { if (ctx === context) schedule() }
  schedule()
}
document.addEventListener('visibilitychange', () => {
  clearInterval(timer)
  const ctx = context
  if (!ctx) return
  if (document.hidden) ctx.suspend().catch(() => {})
  else ctx.resume().then(() => { if (ctx === context) schedule?.() }).catch(() => {})
})
