export const choices = {
  north: 'Auto · Northern Hemisphere', south: 'Auto · Southern Hemisphere',
  spring: 'Spring', summer: 'Summer', autumn: 'Autumn', winter: 'Winter',
}
const scenes = {
  spring: ['Swallows skim the pale water beside bright shoots of reed.', 'Which ripple would you follow?', 'hue-rotate(7deg) saturate(1.09)'],
  summer: ['A heron stands among tall reeds while light flickers on the water.', 'Where would you sit along the shore?', 'saturate(1.18) sepia(.09)'],
  autumn: ['Ducks cross copper-lit water as dry reeds rustle at the edge.', 'What sound would you listen for?', 'sepia(.32) hue-rotate(-16deg) saturate(1.25)'],
  winter: ['A gull glides over open water, its wings catching the low light above frosted reeds.', 'What detail would you sketch?', 'saturate(.52) brightness(1.08) hue-rotate(14deg)'],
}

export function seasonAt(month, preference) {
  if (Object.hasOwn(scenes,preference)) return preference
  const offset = preference === 'south' ? 6 : 0
  return ['winter','spring','summer','autumn'][Math.floor(((month+1+offset)%12)/3)]
}
let preference = 'north'
try {
  const stored = localStorage.getItem('idle-life-season')
  if (Object.hasOwn(choices,stored)) preference = stored
} catch {}

export function tint() {
  const season = seasonAt(new Date().getMonth(), preference)
  document.body.style.setProperty('--lake-filter', scenes[season][2])
  return season
}

export function seasonPicker(panel) {
  const select = panel.querySelector('select')
  for (const [value,name] of Object.entries(choices)) select.add(new Option(name,value))
  select.value = preference
  function draw() {
    const season = tint()
    panel.querySelector('summary').textContent = `${choices[season]} at the lake`
    panel.querySelector('p').textContent = scenes[season].slice(0,2).join(' ')
  }
  select.onchange = () => {
    preference = select.value
    try { localStorage.setItem('idle-life-season',preference) } catch {}
    draw()
  }
  draw()
}
