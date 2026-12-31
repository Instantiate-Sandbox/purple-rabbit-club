## Context
- `retrieve` (src/logic/game.ts) sets the caught rabbit to `home`. It only leaves the club when no rabbits remain there, then `finishClub` goes to the `result` phase.
- When several rabbits are at the party, catching one changes nothing visible and the player stays in the club until the timer ends or every rabbit is caught. That is probably the "stuck" report.
- Rabbits still at the party when the club ends become `lost` (see `finishClub`). `clubExpired` also ends in `result`.
- The `result` screen offers `continueCycle` (new seed, missing rabbits hidden again) and the shop.
- Scene: `ClubMap.tsx` calls `onCaught` and the UI does not show any catch feedback.

## Round 1 · 2026-12-31
Q1.1 [blocking] After catching a rabbit at the party, what is "the next mode"?
  Proposed default: the existing result screen (win, some, none), where the player can continue the cycle or shop.

Q1.2 [blocking] If several rabbits are at the party and the player catches one, should the party end straight away?
  Proposed default: No. Keep the party going so the player can catch the rest. Show a "Caught!" toast with "n of m rescued" and a visible "Leave party" button that ends the party at any time. Rabbits not caught are lost, as today.

Q1.3 [nice-to-know] Should the party end automatically once all the remaining rabbits are caught?
  Proposed default: Yes (current behaviour, goes to result).

Q1.4 [nice-to-know] Should "Leave party" (and escape from a failed catch) be possible without catching anything?
  Proposed default: Yes. It ends the party with the 'none' outcome, so the player is never stuck.

Q1.5 [nice-to-know] Does this apply to every rabbit tier (basic, normal, epic)?
  Proposed default: Yes, same behaviour for all tiers.

## Answers
Q1.1: the existing result screen (win, some, none), where the player can continue the cycle or shop. If you have enough rabbits, it should take you back home where you look after and care for them, until one escapes then it takes you back into the maze.
Q1.2: No. Keep the party going so the player can catch the rest. Show a "Caught!" toast with "n of m rescued" and a visible "Leave party" button that ends the party at any time. Rabbits not caught are lost, as today. (proposed default accepted)
Q1.3: Yes (current behaviour, goes to result). (proposed default accepted)
Q1.4: Yes. It ends the party with the 'none' outcome, so the player is never stuck. (proposed default accepted)
Q1.5: Yes, same behaviour for all tiers. (proposed default accepted)

## Resolution
- Q1.1 follow-up matches existing flow: all 3 rabbits home -> `care` phase (game.ts:31), an escape -> back into the maze. Result screen otherwise. Fix is mainly catch feedback, "n of m rescued" toast, "Leave party" button, and making sure the transition fires.
- No REQ file (bug on existing behaviour).

READY
