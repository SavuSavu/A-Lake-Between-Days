import { icon } from './icons.js'
import { branches } from './progression.js'
import './tree.css'

// Positions follow the same order as the activity tabs. All growth comes from saved roots.
const crowns = [
  [52, 148, '#91ac73'], [105, 75, '#d6a559'], [200, 46, '#829bb3'],
  [292, 75, '#d88f83'], [348, 148, '#6daba1'],
]
const crossings = {
  'Health Improve': 'Halfway up the hill, the little fox finds a better way to climb. Smaller steps.',
  'Health Rest': 'The warm stone holds the shape of the otter long after she slips back into the water.',
  'Health Connect': 'Two people on the path fall into step. Neither remembers who slowed down first.',
  'Health Work': 'The potter sets a jug of water beside the wheel. Some of it is for the clay.',
  'Improve Rest': 'The tune that kept slipping away yesterday comes back while the pianist is peeling an apple.',
  'Improve Connect': '“I don’t know how,” says the boat builder. The apprentice makes room on the bench.',
  'Improve Work': 'The first crooked bowl on the shelf still holds the best berries.',
  'Rest Connect': 'A second chair appears on the porch. For a long time the only sound is rain.',
  'Rest Work': 'The baker leaves the kitchen. Under a square of linen the bread goes on rising.',
  'Connect Work': 'Someone has mended the loose board on the pier. Someone else has left a jar of daisies there.',
}

function crown(b, n) {
  const [x, y, color] = crowns[n]
  const size = b.days >= 7 ? 1.15 : b.open ? 1 : 0.64 + b.days * 0.1
  const leaves = Array.from({ length: 10 }, (_, j) =>
    `<ellipse rx="34" ry="25" cx="26" transform="rotate(${j * 137})" opacity="${0.13 + (j % 3) * .06}"/>` +
    (b.open ? `<circle cx="${36 + j % 4 * 4}" r="${b.days >= 7 ? 4 : 2}" transform="rotate(${j * 137})" fill="#fff7de"/>` : '')
  ).join('')
  return `<g transform="translate(${x} ${y}) scale(${size})" fill="${color}" opacity="${b.days ? 1 : .55}">${leaves}</g>`
}

export function canopy(state, symbols) {
  const limbs = branches(state)
  return `<div class="canopy" role="group" aria-label="Explore a branch">
    <svg viewBox="0 0 400 240" aria-hidden="true">
      <ellipse cx="200" cy="224" rx="115" ry="10" fill="#b9c9a0" opacity=".45"/>
      <path fill="#816c54" d="M143 225Q206 219 193 156L200 46Q201 151 211 183Q211 217 254 225Q218 220 201 225L179 233L190 223Z"/>
      <g fill="none" stroke="#816c54" stroke-width="6" stroke-linecap="round">
        <path d="M201 199Q170 171 142 175T52 148M199 170C185 133 119 141 105 75M200 141C223 112 273 132 292 75M204 187C246 140 293 191 348 148"/>
        <path stroke-width="3" d="M121 176L91 126M166 140L159 91M237 122L241 78M287 169L320 123M201 104L179 75"/>
      </g>${limbs.map(crown).join('')}</svg>
    ${limbs.map((b,n) => `<button aria-controls="limb" aria-label="${b.name} · ${b.tab}" data-limb="${n}" style="left:${crowns[n][0]/4}%;top:${crowns[n][1]/2.4}%">${icon(symbols[n])}</button>`).join('')}</div>
    <section id="limb" aria-live="polite"></section>`
}

export function explore(dialog, state, visit, bookmark) {
  const limbs = branches(state)
  const buttons = dialog.querySelectorAll('[data-limb]')
  const panel = dialog.querySelector('#limb')
  function show(index) {
    buttons.forEach((button,n) => button.setAttribute('aria-pressed', n === index))
    const b = limbs[index]
    const others = limbs.filter(other => other !== b && other.days && b.days)
    panel.innerHTML = `<h3>${b.name} · ${b.tab}</h3><p>${b.text}</p>
      <button class="primary">${b.open ? b.title : 'Visit ' + b.tab}${icon('ArrowUpRight',16)}</button>
      ${others.length ? '<h3>Where branches meet</h3>' : ''}<div class="crossings"></div><div class="vignette"></div>`
    panel.querySelector('button').onclick = () => visit(b)
    for (const other of others) {
      const link = document.createElement('button')
      link.textContent = other.name
      link.setAttribute('aria-pressed','false')
      link.onclick = () => {
        for (const sibling of link.parentElement.children) sibling.setAttribute('aria-pressed', sibling === link)
        const line = crossings[`${b.tab} ${other.tab}`] || crossings[`${other.tab} ${b.tab}`]
        const story = panel.querySelector('.vignette')
        story.innerHTML = `<p>${line}</p>`
        story.append(bookmark(line))
      }
      panel.querySelector('.crossings').append(link)
    }
  }
  buttons.forEach((button,n) => button.onclick = () => show(n))
  show(limbs.findIndex(b => b.days === Math.max(...limbs.map(l => l.days))))
}
