# A gentle mirror

Write as an observer. Leave room for uncertainty, contradiction and another interpretation. Keep the response short, without instructions, diagnoses, moral judgments, promises, claims of sentience or suggestions that the game is needed. A response should make sense even if the player never opens the game again.

## What runs

The journal offers a single-use local AI button. Each click permits processing of the current draft once. Saved pages are never analyzed. A player can choose plain or poetic wording. No choice or classification is retained, no personal model is trained and no journal action alters progression.

The bundled English classifier in [ai.js](./ai.js) learns six word distributions from handwritten examples at module load. It uses equal priors, Laplace smoothing and a minimum margin in log likelihood. Only authored copy can be displayed. No language model, API key, prompt, or internet service is involved. Unknown words and uncertain classifications lead to a neutral acknowledgement. The same text is available through the independent non-AI button. The provider interface is synchronous and must stay local under this consent design.

Certain English cues override classification with a message about immediate safety and human support. After that check, common English negations and mixed themes cause abstention; a single recognized word needs an explicit feeling phrase. These conservative heuristics can still miss context, negation, figurative language, distress and non-English text. They are not reliable risk detection. The game cannot monitor, evaluate or intervene. Never imply that someone has been contacted.

## Before changing responses

Test ambiguous and empty drafts, mixed feelings, sensitive phrases, instructions embedded in text and unavailable providers. Review false positives as well as missed cues. Never infer a diagnosis or reward disclosure. New analysis of saved entries, persistent personalization or transmission off-device would require a separate design, review and explicit informed permission.
