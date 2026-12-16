# Idle Life

A day begins by the lake. Pick a gesture, read what happened, and leave whenever you like. A gesture belongs to the game. It can suggest something to try elsewhere, but the game never asks whether it happened. There is no score, deadline or ideal sequence.

## The shape of a day

Health, Improve, Rest, Connect and Work each offer six gestures. Each can be taken once per chapter. Journal is available independently. Writing, silence and the tone of a reflection have exactly the same mechanical effect — none. Journal pages and the collection of Wisdom are separate.

A chapter stays open until the player chooses a new day, starting 24 hours after the last beginning. There is no automatic rollover or backlog of missed days. Renewal restores energy, eases workload and fatigue, clears temporary voices and reopens activities. Roots, inner resources and Wisdom carry forward.

## The living systems

Setting aside an activity is a choice about attention. It never counts as playing the card, affects a branch, or changes the save. Energy-restoring activities cannot be tucked away. The view resets when the visit ends or a different game state is loaded.

These meters are symbols in a game. They describe no person's physical or psychological condition.

- Energy runs from 0 to 100. At zero, any unused Rest activity, or leaving a task unfinished, still works. Even with nothing left to select, time away restores energy.
- The hourly recovery rate is 2 plus three times the average health fraction plus balance divided by 50. Workload reduces this rate by up to 45% and falls by four points per hour. The engine integrates the area under that falling line so checking in frequently offers no advantage. A backward clock jump grants no energy.
- A low point in any aspect of health makes strenuous work harder on all three. Resilience buffers that strain. Acceptance cushions its emotional effect. Health and Rest spread care across all three, helped by compassion, gratitude and awareness.
- Firm decisions cost less with clarity. Trust eases connection. Acting with courage can draw extra energy without patience. Offering help draws on love and takes more energy without a boundary. A draft draws on hope. When hope outpaces acceptance, commitments can weigh a little more. Low reserves increase the cost of drawing on a quality without locking the gesture away.
- Positive gains in Courage, Hope and Love soften above 80. The remaining distance to 100 becomes `space / (1 + extraGain * space / 400)`. Spending is unchanged. Existing values are never lowered by the update. A near-full meter reads 99+ instead of rounding up to full.
- Taking a break lowers workload and restores balance. Work can build patience, trust or courage. Repeated work increases workload, lowers balance and makes later choices costlier. Leaving something unfinished is a Work choice that can restore energy.
- Balance is visible indirectly through the lake. Variety and rest help it recover. Gains soften with repeated choices in one group and high workload. Slow virtues grow by a fraction of the remaining space, scaled by a smooth curve that fades over the day's actions. Their scale is internal. A small change may leave the rounded number unchanged.

## Perspectives over time

One gesture in a group grows its branch once in a chapter. Three chapters with that branch reveal an enduring perspective and a new activity. The branches develop independently. Watching the stars can open through rest alone. The tree currently has five such discoveries. Long-term change after that comes through slowly shifting virtues, seasonal lake scenes and what the player chooses to keep in Wisdom.

Eight authored inner voices notice specific situations such as choosing a boundary, returning to work or ending with very little energy. The default allows one encounter per chapter, starting with the second gesture. Often allows up to three. Off disables them. A voice can be left alone, acknowledged with a suggested perspective, or answered in the player's own words. No reply is scored. No voice changes a resource.

## Tuning and checks

Activity data live in [activities.js](./activities.js), context and recovery in [resources.js](./resources.js), branch and renewal rules in [progression.js](./progression.js), and voice triggers in [voices.js](./voices.js). Run `node --test engine.test.js` after changing any of them. The 365-chapter simulation compares short mixed visits, repeated work, rest alone and trying the full catalog. It checks bounds, sustainability and several concrete tradeoffs. These scenarios do not establish that every sequence is equally satisfying. Playtesting should especially check whether the resource display invites chasing numbers and whether the voices are welcome.

## The lake almanac

The oldest branch opens nine permanent stories between its seventh and 365th active chapter. Any branch can carry the full collection, including Rest. Time away never erases a story. Sit with a question presents one unlocked prompt at a time, with its story tucked away. Inner Voice observations and replies are optional from the first encounter. Suggested replies are editable drafts until deliberately saved.

## Sitting by the lake

Choose a sky, make a ripple, sit with an optional question or send a paper boat across the water. A blank boat works too. There is no timer, completion condition, energy cost or resource gain. The scene preference stays in this browser. Silence clears the prompt and switches off sound. Rest activities remain available separately and give their benefits immediately.

An activity can take on a different meaning after another choice. For example, a walk after rain turns attention to puddles, and a boundary before offering a hand makes the weight feel different. Each line is reconstructed from the choices up to that moment. Keep it from the card or the day summary. A kept line is ordinary Wisdom and survives renewal. There are no collection targets or bonuses.
