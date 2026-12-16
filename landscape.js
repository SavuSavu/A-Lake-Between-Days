export const stories = [
  [
    'The floating petal',
    'A petal drifts across the lake, carrying a little of the tree with it.',
    'Follow its journey',
    'Sit beneath the branches',
    'A minnow shadows the petal all the way to the reeds.',
    'Sunlight slips through a petal-shaped hole in the canopy.',
  ],
  [
    'The borrowed sky',
    'The lake holds a second sky, trembling beneath a dragonfly.',
    'Watch the ripples',
    'Rest in the shade',
    'For a moment, there are a hundred suns.',
    'Two blue wings settle on a blade of grass.',
  ],
  [
    'The empty nest',
    'An empty nest rests among the reeds, a small bowl of yesterday.',
    'Look inside',
    'Listen to the reeds',
    'A strand of blue wool curls around the rim.',
    'The wind has a low, papery voice.',
  ],
  [
    'The other shore',
    'Across the lake, a distant light flickers like a half-remembered dream.',
    'Wonder about it',
    'Stay awhile',
    'Perhaps someone has put the kettle on.',
    'Another light appears. This one is a star.',
  ],
  ['The little skiff', 'Your neighbor holds a patch to the skiff. Pine shavings cling to her damp cuffs.', 'Hold the patch', 'Pour the tea', 'You hold the patch flush. She drives the last brass screw.', 'She sets down the drill. You fish a curl of pine out of your tea.'],
  ['An otter’s spare pebble', 'An otter floats belly-up, a warm pebble on her chest. The lake smells of rain.', 'Watch her paws', 'Follow her gaze', 'She rolls the pebble under her chin and yawns around it.', 'A second otter surfaces with a rather grander stone.'],
  ['The long table', 'The lake supper smells of dill. A woman with a blue bowl pauses by your bench.', 'Make room beside you', 'Point to the sunny chair', 'She sits beside you and offers you a pickle as big as your thumb.', 'She takes the sunny chair and lifts her bowl to you across the table.'],
  ['The frog’s evening set', 'A frog on a slick lily pad hears one fat raindrop plunk into the lake.', 'Sing back', 'Listen under a leaf', 'His low croak comes back from the dock a little out of tune.', 'Under the leaf, each drop sounds like a tap on a tin roof.'],
  ['Between the pages', 'On the lake path, Inez returns your book. A pressed clover peeks over the cover.', 'Ask about the clover', 'Tuck the book away', 'She points to a crack by the dock. Two more clovers grow there.', 'You slip it into your bag. Inez rings her bike bell as she pedals off.'],
  ['Moth at the boathouse', 'A moth lands on the boathouse sill. The boards hold the day’s heat and smell of pine.', 'Watch the porch light', 'Look down at the reeds', 'Her wings flash gold. On the third lap she waves a tiny shadow.', 'A reed brushes her wing. Below, the moon breaks into silver bars.'],
  ['The reed ferry', 'The ferry hums at the dock. The deckhand props the gate as you tie your shoe.', 'Step aboard', 'Wait for the next ferry', 'A duck escorts you as far as the first buoy.', 'The deckhand waves. You finish your knot in a square of sun.'],
  ['A snail takes the dock', 'A snail reaches a fork in a wet dock plank. One groove holds rain; the other holds moss.', 'Follow the rain groove', 'Cross the soft moss', 'He noses a puddle, and a whole cloud wobbles under his chin.', 'Halfway across, a moss tip tickles his eye. He takes the long way.'],
]
export function landscape(s, now) {
  const hour = now.getHours() + now.getMinutes() / 60
  const night = (1 + Math.cos((hour * Math.PI) / 12)) / 2
  const name = hour < 5 ? 'night' : hour < 12 ? 'morning' : hour < 18 ? 'afternoon' : 'evening'
  const season = Math.floor(((now.getMonth() + 10) % 12) / 3)
  const encounter = (season + s.day - 1) % stories.length
  const weather = s.workload > 40 ? 'Still air' : s.balance > 72 ? 'Clear skies' : 'Soft light'
  return { name, night, weather, season, story: stories[encounter] }
}

// No deadlines. Each visit to a branch on a new chapter adds one ring.
// These stories remain available, including after a long absence.
const almanac = [
  [
    7,
    'The heron',
    'A heron stands where water meets air. An hour passes. From here it looks like nothing has happened.',
    'What has been quietly taking shape?',
  ],
  [
    14,
    'A crooked willow',
    'The old willow grew sideways to find the light. Children have made a bench of the bend.',
    'What have you made room for?',
  ],
  [
    30,
    'The ferry',
    'The ferryman takes the boat across empty sometimes, just to hear the oars.',
    'What might you do for the sound of it?',
  ],
  [
    60,
    'The mended cup',
    'There is a cup in the boathouse with a crack the color of honey. It holds pencils now.',
    'What has changed its purpose?',
  ],
  [
    90,
    'A second path',
    'The rabbit follows a track that only appears when the water is low.',
    'Which paths come and go?',
  ],
  [
    120,
    'The unpainted door',
    'The cottage has a new door. Nobody can agree what color to paint it. Meanwhile it opens and closes very well.',
    'What is already working, unfinished?',
  ],
  [
    180,
    'The long crossing',
    'Two ducks cross in different directions. Their wakes meet long after they are out of sight.',
    'Whose kindness is still traveling?',
  ],
  [
    270,
    'Winter stores',
    'A squirrel has forgotten the place where it buried an acorn. There is a little oak there now.',
    'What did you leave behind?',
  ],
  [
    365,
    'The familiar shore',
    'A stone worn smooth by a thousand small waves fits the hollow of a hand.',
    'What feels familiar here?',
  ],
]
export function memories(s) {
  const oldest = Math.max(...Object.values(s.roots))
  return almanac.filter(([age]) => oldest >= age)
}
