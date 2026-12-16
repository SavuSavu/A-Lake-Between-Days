const voices = {
  exhausted: [
    'The Exhausted One',
    'I have so little left.',
    'There may be a wish for quiet underneath those words.',
    'I can leave a little undone.',
    'I notice how tired that sounds.',
  ],
  critic: [
    'The Critic',
    'Should I have done more?',
    'It sounds like this matters. Effort can be hard to see from up close.',
    'I know what this took.',
    'That question can wait.',
  ],
  perfectionist: [
    'The Perfectionist',
    'What if it needs to be just right?',
    'Care can take the shape of a rough draft, too.',
    'A beginning is allowed to be uneven.',
    'I hear how much I care.',
  ],
  impatient: [
    'The Impatient One',
    'Why is this taking so long?',
    'Waiting can stretch a minute into a mile.',
    'I can feel the wish to hurry.',
    'I have room for a pause.',
  ],
  pleaser: [
    'The People Pleaser',
    'What if someone needs me?',
    'It can be hard to leave room for yourself among the people you care about.',
    'My needs belong here, too.',
    'I can care and still say no.',
  ],
  controller: [
    'The Controller',
    'What if I miss something?',
    'A mind looking for certainty has a lot of ground to cover.',
    'I can leave a question open.',
    'I notice the wish to be sure.',
  ],
  comparator: [
    'The Comparator',
    'Is everyone else further along?',
    'From here, only a little of anyone else’s path is visible.',
    'I know my own path best.',
    'There may be more than one way.',
  ],
  doubter: [
    'The Doubter',
    'Does a small step matter?',
    'Some changes are too quiet to hear as they happen.',
    'I can wonder without deciding.',
    'A little uncertainty can come along.',
  ],
}

const observations = {
  exhausted: 'There’s a thought about how little is left.',
  critic: 'There’s a “should” in that question. For now it can stay a question.',
  perfectionist: 'Two small words stand out: “just right.”',
  impatient: 'This thought is measuring how long it’s been.',
  pleaser: 'This thought is wondering who might need something.',
  controller: 'There’s a “what if” about something still unseen.',
  comparator: 'This thought is looking across at other people’s paths.',
  doubter: 'Here’s a question about what counts as a step.',
}

export function observe(voice) {
  return observations[Object.keys(voices).find(key => voices[key][0] === voice.name)]
}

function encounter([name, thought, reply, ...choices]) {
  return { name, thought, reply, choices }
}

export function validVoice(v) {
  return (
    v === null ||
    (v &&
      Object.keys(v).length === 4 &&
      Object.values(voices).some(
        (row) =>
          v.name === row[0] &&
          v.thought === row[1] &&
          v.reply === row[2] &&
          Array.isArray(v.choices) &&
          v.choices.length === 2 &&
          v.choices.every((c, i) => row[i + 3] === c),
      ))
  )
}

export function notice(s, a) {
  if (s.frequency === 'off' || s.voice) return
  const frequent = s.frequency === 'often'
  if (s.encounters >= (frequent ? 3 : 1)) return
  const key =
    s.energy < 15 && a.energy > 0
      ? 'exhausted'
      : a.pause && s.workload > 10
        ? 'critic'
        : a.tab === 'Work' && (s.workload >= 36 || frequent)
          ? 'perfectionist'
          : a.id === 'boundary' || a.id === 'help'
            ? 'pleaser'
            : a.id === 'question'
              ? 'controller'
              : a.id === 'learn'
                ? 'comparator'
                : a.id === 'practice'
                  ? 'impatient'
                  : a.tab === 'Improve' || (frequent && a.energy > 0)
                    ? 'doubter'
                    : null
  if (key && (frequent || s.done.length > 1)) {
    s.voice = encounter(voices[key])
    s.encounters++
  }
}
