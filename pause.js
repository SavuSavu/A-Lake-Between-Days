import { icon } from './icons.js'
import { seasonPicker } from './seasons.js'

const views = [
  ['auto', 'Clock3', 'Local time'],
  ['day', 'Sun', 'Sunlight'],
  ['rain', 'CloudRain', 'Rain'],
  ['night', 'Moon', 'Moonlight'],
]
export function readView() {
  try {
    const value = localStorage.getItem('idle-life-view')
    if (views.some(([key]) => key === value)) return value
  } catch {}
  return 'auto'
}
export function sceneFor(view, date) {
  if (view !== 'auto') return view
  const hour = date.getHours()
  return hour >= 20 || hour < 6 ? 'night' : 'day'
}

const invitations = [
  'Where does the water meet the sky?',
  'Is there a sound beyond the nearest sound?',
  'What color is hiding in the shadows?',
  'Where is the light resting now?',
  'What can stay unfinished for a while?',
  'What is holding you up as you sit here?',
]
export function sit(dialog, view, playing, onView, onAudio) {
  dialog.classList.add('pause')
  dialog.innerHTML = `
 <div class="panorama">
 <h2 id="modalTitle">By the lake</h2>
 <button class="circle close" data-action="close" aria-label="Close">${icon('X')}</button>
 <button class="pond" aria-label="Make a ripple in the lake"></button>
 <div class="sky" role="group" aria-label="Landscape">
 ${views.map(([key, symbol, title]) => `<button data-view="${key}" aria-label="${title}" title="${title}">${icon(symbol)}<span>${title}</span></button>`).join('')}
 </div></div>
 <div class="release" hidden>
 <label for="paper">What could float away for a moment?</label>
 <input id="paper" placeholder="A few words, or a blank boat…" autocomplete="off" spellcheck="false" autocorrect="off" maxlength="160">
 <small>The game never saves or analyzes these words.</small>
 <button class="primary" id="launch">Set afloat</button>
 <button id="back">Go back</button>
 </div>
 <div class="quiet">
 <p role="status">There’s nothing to finish here.</p>
 <div class="quiet-tools">
  <button class="option" id="invitation">${icon('Feather', 17)}A thought</button>
  <button class="option" id="ground">${icon('Leaf', 17)}Notice</button>
 <button class="option" id="fold">${icon('Sailboat', 17)}Let go</button>
 <button class="option" id="hush">${icon('Wind', 17)}Silence</button>
 <button class="circle" id="speaker"></button>
  </div>
  <div class="quiet-tools" id="senses" hidden>
    <button class="option">A color</button><button class="option">A sound</button>
    <button class="option">A texture</button><button class="option" id="return">Go back</button>
  </div>
  <details class="season-picker"><summary></summary>
    <label>Season <select aria-describedby="season-help"></select></label>
    <small id="season-help">Changes the landscape only. Auto uses the calendar, without your location.</small>
    <p aria-live="polite"></p>
  </details></div>`
  const find = (s) => dialog.querySelector(s)
  seasonPicker(find('.season-picker'))
  const pond = find('.pond')
  function draw() {
    find('.panorama').dataset.sky = sceneFor(view, new Date())
    dialog
      .querySelectorAll('[data-view]')
      .forEach((button) => button.setAttribute('aria-pressed', String(button.dataset.view === view)))
    find('#speaker').innerHTML = icon(playing ? 'Volume2' : 'VolumeX')
    find('#speaker').setAttribute('aria-label', playing ? 'Mute lake sounds' : 'Play lake sounds')
  }
  draw()
  dialog.querySelectorAll('[data-view]').forEach(
    (button) =>
      (button.onclick = () => {
        view = button.dataset.view
        onView(view)
        draw()
      }),
  )
  let n = 0
  const senses = find('#senses')
  const tools = find('.quiet-tools')
  const cues = [
    'Somewhere on the shore or in the room, is there a color you’d like to stay with?',
    'Perhaps there’s a sound close by, and another farther away. Silence counts, too.',
    'A sleeve, the grain of a table, the air on your hands. What texture is here?',
  ]
  const choices = senses.querySelectorAll('button:not(#return)')
  find('#ground').onclick = () => {
    tools.hidden = true
    senses.hidden = false
    find('.quiet p').textContent = 'What would you like to notice, here or around you?'
    choices[0].focus()
  }
  choices.forEach((button,index) => {
    button.onclick = () => {
      find('.quiet p').textContent = cues[index]
      choices.forEach(b => b.setAttribute('aria-pressed', b === button))
    }
  })
  find('#return').onclick = () => {
    senses.hidden = true
    tools.hidden = false
    choices.forEach(b => b.removeAttribute('aria-pressed'))
    find('.quiet p').textContent = 'There’s nothing to finish here.'
    find('#ground').focus()
  }
  find('#invitation').onclick = () => {
    find('.quiet p').textContent = invitations[n++ % invitations.length]
  }
  find('#speaker').onclick = () => {
    playing = onAudio(!playing)
    draw()
  }
  find('#hush').onclick = () => {
    playing = onAudio(false)
    find('.quiet p').textContent = ''
    draw()
  }
  const paper = find('#paper')
  function compose(open) {
    paper.value = ''
    find('.release').hidden = !open
    find('.quiet').hidden = open
    if (open) paper.focus()
    else find('#fold').focus()
  }
  find('#fold').onclick = () => compose(true)
  find('#back').onclick = () => compose(false)
  find('#launch').onclick = () => {
    compose(false)
    find('.quiet p').textContent = 'A little paper boat, carried by the current.'
    find('.boat')?.remove()
    const boat = document.createElement('div')
    boat.className = 'boat'
    boat.innerHTML = `<svg viewBox="0 0 80 38" aria-hidden="true">
     <path fill="#fffbed" d="M12 25 40 1l26 24Z"/>
     <path fill="#c6ac89" d="m40 1 4 25 23-1Z"/>
     <path fill="#edd4ae" d="M0 10 80 30 19 32Z"/>
     <path fill="#fff8e4" d="M80 10 19 32h42Z"/>
     <path stroke="#fff9df" fill="none" d="M3 34q33 2 72 0"/>
   </svg>`
    find('.panorama').append(boat)
    setTimeout(() => boat.remove(), 12000)
  }
  pond.onclick = (e) => {
    const bounds = pond.getBoundingClientRect()
    const ring = document.createElement('span')
    ring.style.left = (e.detail ? e.clientX - bounds.left : bounds.width / 2) + 'px'
    ring.style.top = (e.detail ? e.clientY - bounds.top : bounds.height / 2) + 'px'
    if (pond.children.length >= 5) pond.firstElementChild.remove()
    pond.append(ring)
    setTimeout(() => ring.remove(), 3200)
  }
  dialog.addEventListener(
    'close',
    () => {
      paper.value = ''
      if (!dialog.open) {
        dialog.classList.remove('pause')
        dialog.replaceChildren()
        document.querySelector('[data-action="pause"]')?.focus({ preventScroll: true })
      }
    },
    { once: true },
  )
  dialog.showModal()
}
