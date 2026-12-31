## Context
- Repo is empty (README only); no app code, no .asdlc/repo.yaml yet.
- Static React + 3D site on GitHub Pages; no backend; saves in browser storage.
- Audience 5–13, G-rated, purple-dominant palette, original art only.
- Loop: find 3 rabbits → care → rabbits escape to club → retrieve → win 5 coins → repeat.

## Round 1 · 2026-12-31
Q1.1 [blocking] Which 3D approach and art style should we use?
  Proposed default: React + Vite + TypeScript with three.js via react-three-fiber/drei; low-poly stylised shapes built in code (no external assets, so no copyright risk).

Q1.2 [blocking] What does "caring for the rabbits" involve?
  Proposed default: Simple mini-actions in the rabbit hotel: feed, water, pet and play, with happiness/hunger bars that fill by clicking; caring for a set time/number of actions then triggers the escape.

Q1.3 [blocking] How do the escape, club and retrieval work, and how can rabbits be lost?
  Proposed default: After caring, rabbits hop away to a Rabbit Club map. Player chases/finds each one with a short mini-challenge (e.g. follow the trail, catch before a timer). Each rabbit not retrieved by the timer stays in the club (lost). Retrieving all 3 wins 5 coins; 1–2 retrieved go back to the hotel; 0 retrieved sends the player back to finding rabbits.

Q1.4 [blocking] Which rabbits are hidden where, and what happens when the player has 1–2 rabbits in the hotel?
  Proposed default: Only missing rabbits are hidden on the chosen map; once all 3 are home the caring phase starts again. Hiding spots re-randomise each cycle.

Q1.5 [nice-to-know] What are the 5 maps?
  Proposed default: Lavender Meadow, Violet Forest, Amethyst Caves, Lilac Beach, Twilight Town. They differ in layout and decoration and the player can switch map when starting a new search.

Q1.6 [nice-to-know] What can coins be used for, and what avatar options exist?
  Proposed default: Coins are a running total shown on screen (and can unlock extra avatar colours/hats). Avatars: 6 preset characters plus a colour choice, changeable from a menu at any time.

Q1.7 [nice-to-know] Controls, saves and hosting details?
  Proposed default: WASD/arrows to move, mouse to look/click, E/click to interact, Esc for menu, F for fullscreen. Multiple named save slots in localStorage with a resume list. Vite base path set to /purple-rabbit-club/ and deploy via GitHub Actions Pages workflow on push to main.

## Answers
Q1.1: React + Vite + TypeScript with three.js via react-three-fiber/drei; low-poly stylised shapes built in code (no external assets, so no copyright risk). (proposed default accepted)
Q1.2: Simple mini-actions in the rabbit hotel: feed, water, pet and play, with happiness/hunger bars that fill by clicking; caring for a set time/number of actions then triggers the escape. (proposed default accepted)
Q1.3: After caring, rabbits hop away to a Rabbit Club map. Player chases/finds each one with a short mini-challenge (e.g. follow the trail, catch before a timer). Each rabbit not retrieved by the timer stays in the club (lost). Retrieving all 3 wins 5 coins; 1–2 retrieved go back to the hotel; 0 retrieved sends the player back to finding rabbits. (proposed default accepted)
Q1.4: Only missing rabbits are hidden on the chosen map; once all 3 are home the caring phase starts again. Hiding spots re-randomise each cycle. Rabbits must be found within a random time period, but no longer than 5 minutes. Easy, Challenging, Impossible mode changes the minutes to find the rabbits.
Q1.5: Lavender Meadow, Violet Forest, Amethyst Caves, Lilac Beach, Twilight Town. They differ in layout and decoration and the player can switch map when starting a new search. (proposed default accepted)
Q1.6: Coins are a running total shown on screen (and can unlock extra avatar colours/hats). Avatars: 6 preset characters plus a colour choice, changeable from a menu at any time. 5 super Avatars can be unlocked one at a time by finding 3 epic rabbits (these are quite hard to find). The coins can also buy food and water. You can also upgrade your hotel with the coins.
Q1.7: WASD/arrows to move, mouse to look/click, E/click to interact, Esc for menu, Double F for fullscreen (and to return back to non full screen). Multiple named save slots in localStorage with a resume list. Vite base path set to /purple-rabbit-club/ and deploy via GitHub Actions Pages workflow on push to main.

## Assumptions for spec (unanswered details; spec picks tunable defaults)
- Search time is random per cycle, capped at 5 min; Easy/Challenging/Impossible scale the range (e.g. 5/3/1 min max).
- Epic rabbits: 3 per super avatar, hidden very well; prices for food/water/upgrades are tunable constants.

READY
