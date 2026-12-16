// Equal-prior multinomial naive Bayes. The only training data are these
// authored examples. Predictions can select one string and have no other effect.
const themes = [
  [
    'behind everyone getting ahead further faster comparing myself slower late progress stuck catching race achieving',
    'Not every seed grows in the same season. There may be roots somewhere out of sight.',
    'A different pace can still be your own.',
  ],
  [
    'tired weary exhausted work drained busy worn tired overwhelmed finish enough expectations pressure burnout',
    'There is a little space between what remains unfinished and what it says about you.',
    'What you leave unfinished says little about your worth.',
  ],
  [
    'uncertain scared anxious afraid worried worry tomorrow unsure nervous fear unknown change confused',
    'From the shore, the far bank is sometimes hidden in mist. It can stay a question for now.',
    'There may be room for uncertainty here.',
  ],
  [
    'apart miss missing lonely alone isolated distance disconnected homesick loneliness friend friendship separated',
    'Sometimes the shape of an absence tells us something about the shape of a bond.',
    'Missing someone can be part of caring about them.',
  ],
  [
    'sunshine happy joy grateful peaceful smile glad quiet calm lovely beautiful relieved thankful gratitude',
    'A small bright moment, like light resting on a windowsill. It needn’t explain the rest of the day.',
    'A little gladness can sit beside other feelings.',
  ],
  [
    'sad cried crying grief grieving loss died mourning tears heartbroken sorrow goodbye hurt',
    'Some days, the lake holds rain for a long time. There is no timetable here.',
    'There is no set pace for moving through sadness.',
  ],
]
const words = (text) => text.toLowerCase().match(/[a-z]+/g) || []
const vocabulary = new Set(themes.flatMap(([sample]) => words(sample)))
const gladness = new Set(words(themes.find(([sample]) => words(sample).includes('happy'))[0]))
const model = themes.map(([sample, poetic, simple]) => {
  const tokens = words(sample)
  const counts = new Map()
  for (const token of tokens) counts.set(token, (counts.get(token) || 0) + 1)
  return { counts, total: tokens.length + vocabulary.size, poetic, simple }
})
export const fallback = 'These words can stay just as they are.'
export const support =
  'If you may be in immediate danger, contact local emergency services now. A trusted person or a qualified professional may be able to help you find support.'
const sensitive =
  /\b(?:suicid|self[ -]?harm|overdos|abuse|assault|unsafe|not safe|danger|molest|raped?|violence|(?:kill|harm|hurt|cut|hit|beat|threaten|abus)\w* (?:me|myself|us|someone|them)|end (?:it all|my life)|(?:want|wanna|going|ready|wish|like) (?:to )?(?:die|be dead|disappear)|(?:can.?t|cannot|don.?t want to) (?:go on|live|keep living|take it|be here)|no reason to live|better off (?:dead|without me)|wish i (?:was|were) dead|panic attack|ending my life|wish i could disappear|end it all|not want to wake up|want to hurt myself|can.?t cope|don.?t feel safe|don.?t want to wake up)/i

const urgentLanguage = /\b(?:(?:take|taking|end|ending) (?:my|our) (?:own )?li(?:fe|ves)|(?:die|dying) by suicide|(?:won't|will not|don't want to) be alive|(?:don't|do not) want to (?:be alive|exist)|(?:attempt|attempted|attempting) suicide|(?:kill|hurt|harm) (?:my|our) ?sel(?:f|ves))\b/i

export function classify(text, style) {
  const normalized = text.normalize('NFKC').replace(/\s+/g, ' ').replace(/[’‘]/g,"'")
  if (sensitive.test(normalized) || urgentLanguage.test(normalized)) return support
  // A bag of words cannot reliably attribute a feeling or reverse its meaning.
  if (/\b(?:no|never|not|neither|nor|without|hardly|barely|cannot|[a-z]+n't)\b/i.test(normalized)) return fallback
  const tokens = words(normalized).filter((word) => vocabulary.has(word))
  if (!tokens.length) return fallback
  const evidence = new Set(tokens)
  if (evidence.size === 1 && !/\b(?:i(?:'m| am| feel| felt)|feeling) (?:so |very |really )?(?:sad|happy|grateful|tired|weary|exhausted|lonely|anxious|scared|worried|afraid|overwhelmed|behind|stuck|uncertain|relieved|grieving|thankful|drained)\b/i.test(normalized)) return fallback
  if (model.filter(theme => tokens.some(token => theme.counts.has(token))).length > 1) return fallback
  // Don't infer gladness from a fragment of a larger, potentially difficult story.
  if (tokens.some(word => gladness.has(word)) &&
      !/^(?:today )?i(?:'m| am| feel| felt) (?:very |so |really )?(?:happy|grateful|glad|calm|peaceful|relieved|thankful)(?: today| right now)?[.!]*$/i.test(normalized.trim())) return fallback
  const ranked = model
    .map((theme) => ({
      score: tokens.reduce(
        (sum, word) => sum + Math.log(((theme.counts.get(word) || 0) + 1) / theme.total),
        0,
      ),
      theme,
    }))
    .sort((a, b) => b.score - a.score)
  if (ranked[0].score - ranked[1].score < 0.4) return fallback
  return ranked[0].theme[style === 'simple' ? 'simple' : 'poetic']
}

export function reflect(text, consent, style, provider = classify) {
  if (consent !== true) return fallback
  try {
    const reply = provider(text, style)
    return typeof reply === 'string' && reply ? reply : fallback
  } catch {
    return fallback
  }
}
