import { byId } from './activities.js'

// Reconstruct a line from the prefix of this day alone. Later choices never
// rewrite an earlier one, even when the player opens it again after a reload.
const pairs = {
  'water walk': 'A sip from the glass, then the whole lake beside you.',
  'walk water': 'The water tastes different after walking beside it.',
  'walk rain': 'Rain softens your footprints all the way back to the house.',
  'rain walk': 'In the path’s little puddles, the sky has come down to earth.',
  'rain listen': 'The rain keeps a different time from the song. Somehow they fit.',
  'rain break': 'Steam climbs the window on one side, rain comes down the other.',
  'learn wait': 'The question can sit on the windowsill for a while.',
  'wait fear': 'A little patience came along for the climb.',
  'fear breathe': 'The first foothold was wide enough to pause on.',
  'practice mistake': 'Played twice, the wrong note begins to sound like a choice.',
  'boundary help': 'With a place to stop, it felt lighter to lend a hand.',
  'help boundary': 'You carried one end of the box. You can put it down now.',
  'ask contribute': 'There is a second set of hands at the workbench.',
  'hear silence': 'The story has ended. There’s still a little room beside it.',
  'hello thanks': 'A stranger’s hello stayed warm in your pocket.',
  'draft close': 'The unfinished sentence waits between two pages.',
  'plan nothing': 'The list is still on the table. The afternoon is still yours.',
  'repair walk': 'From the path, a patch of new cloth is just visible on the sail.',
  'meal break': 'The dishes can wait while the tea is warm.',
  'stretch sleep': 'A pillow takes the weight your shoulders carried.',
  'close sleep': 'Tomorrow can find the bookmark. Tonight the lamp goes out.',
  'sense walk': 'You watch the lake pale, then follow the path past the reeds.',
  'sense smile': 'A loon calls through the morning fog, and you smile.',
  'detour hello': 'You go the long way around the cove and greet a man mending nets.',
  'detour rain': 'You round the last bend just as rain dimples the cove.',
  'stars sleep': 'The last star you see slips behind the pines as you drift off.',
  'stars silence': 'Beneath the stars you sit without a word as the dock cools.',
  'letter boundary': 'Your letter stays folded as you ask for the dock to yourself.',
  'share learn': 'You show her the knot, then she shows you where the perch gather.',
  'sleep sense': 'You wake to lake light moving across the cabin ceiling.',
  'water sense': 'The rim of your tin cup catches the first light from the far shore.',
  'mistake detour': 'You let the wrong turn stand and follow the boardwalk into reeds.',
  'walk detour': 'You leave the shore path to skirt a puddle of sky.',
  'nothing stars': 'You sit with idle hands until stars show between the reeds.',
  'silence letter': 'The first sound in a while is the crease of your unsent letter.',
  'boundary letter': 'You say no at the dock and write a letter you keep in your pocket.',
  'practice share': 'You practice the knot, then show her with a spare dock line.',
}

const afterWork = {
  Rest: 'The tools are still on the bench. Your hands have come to rest.',
  Health: 'The hands that do the work get a little care, too.',
  Connect: 'The conversation wanders a long way from the workbench.',
}

export function lineFor(done, index) {
  const id = done[index]
  const previous = done[index - 1]
  const activity = byId.get(id)
  const pair = pairs[previous + ' ' + id]
  if (pair) return pair
  const last = byId.get(previous)
  if (last?.tab === 'Work' && !last.pause && afterWork[activity.tab]) return afterWork[activity.tab]
  return activity.reflection
}

export function today(done) {
  return done.map((id, index) => ({ id, title: byId.get(id).title, line: lineFor(done, index) }))
}
