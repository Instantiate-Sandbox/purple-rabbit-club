# Spec — Purple Rabbit Club (issue #2, REQ-2)

## Goal
A static, GitHub Pages–hosted 3D browser game (React + Vite + TypeScript, three.js via react-three-fiber/drei, no backend) for ages 5–13. The player picks an avatar and a map, finds 3 hidden rabbits (basic, normal, epic) before a timer runs out, cares for them in their rabbit hotel, then watches them escape to the rabbit-only Purple Rabbit Club and tries to retrieve them. Getting all 3 back wins 5 Purple Rabbit Coins; the loop then repeats. Coins buy food, water, hotel upgrades and avatar unlocks. Progress autosaves to named slots in localStorage. Deploys to GitHub Pages automatically on push to main.

## Scope
- Repo scaffold (Vite/React/TS, lint, typecheck, Vitest + Testing Library, `.asdlc/repo.yaml`, CLAUDE.md) and Pages deploy workflow (`base: /purple-rabbit-club/`).
- Game state machine: Menu → Search → Care → Club (retrieval) → Result → loop.
- 5 maps: Lavender Meadow, Violet Forest, Amethyst Caves, Lilac Beach, Twilight Town (different layout and decoration, built in code).
- Difficulty: Easy / Challenging / Impossible.
- Avatars: 6 presets + colour choice; 5 super avatars unlocked one at a time.
- Care mini-actions: feed, water, pet, play; hunger/happiness bars.
- Club retrieval mini-challenge with timer; hotel with upgrades; coin economy.
- Save slots with resume list; one-time intro; footer; controls; fullscreen.

## Non-goals
Backend, accounts, multiplayer, audio assets, external 3D models/textures/fonts, mobile/touch controls (keyboard + mouse only), analytics, in-app purchases (coins are in-game only).

## Game rules (decisions made where the answers left room)
- Rabbit tiers: basic, normal, epic. Each cycle only rabbits not currently in the hotel are hidden.
- Hiding spots re-randomise every search (seeded RNG so tests are deterministic).
- Search time limit is random within a per-difficulty range, never above 5 min: Easy 3:00–5:00, Challenging 1:45–3:00, Impossible 0:45–1:30. (Assumption; values live in one config file.)
- Caring: after the hotel holds all 3, the player completes care actions (a set number, 12 by default, spread over feed/water/pet/play) then the rabbits escape. Food and water are consumed from inventory; the player starts with a free starter supply and buys more with coins.
- Retrieval: rabbits that escaped sit in the Club map hidden among decoys; the player catches each with a short challenge (follow the trail then click/press E before the rabbit hops away) under a timer drawn from the same difficulty range. Rabbits not retrieved are lost permanently.
- Outcome: 3 retrieved → +5 coins, all 3 home, back to Care/new cycle. 1–2 retrieved → those return to hotel, player must search for the missing ones. 0 retrieved → Search with all 3 missing.
- If the search timer expires with fewer than 3 found, found rabbits go to the hotel and the player picks a map and searches again for the rest (no penalty beyond time). Once all 3 are home, Care starts.
- Epic finds: each time the epic rabbit is found counts toward "epic finds"; every 3 epic finds unlocks the next of 5 super avatars (order fixed). Epic hiding spots are harder (more hidden, smaller hit area).
- Hotel upgrades: 3 purchasable levels (e.g. bigger room, toys, decor), each costing coins and applying a visible change plus a care bonus (fewer actions needed). Costs in config.
- Prices (config): food 1, water 1, hat/colour unlocks 2, upgrades 3/5/8.

## Acceptance criteria
1. Given a fresh visit, when the page loads, then the intro plays once; given the intro has been completed or skipped, when the page reloads, then it is never shown again and the menu shows instead.
2. Given the menu, when the player picks one of 5 maps and one of 3 difficulties and starts, then a 3D scene for that map renders with exactly the missing rabbits hidden.
3. Given a search, when the timer is drawn for each difficulty, then it is within that difficulty's range and never exceeds 300 seconds.
4. Given a search in progress, when the player moves close to a hidden rabbit and presses E or clicks it, then it is adopted and appears in the hotel/HUD count.
5. Given the search timer reaches zero with fewer than 3 found, when time expires, then found rabbits are kept and the player is prompted to search again (map switchable).
6. Given 3 rabbits are adopted, when the last is found, then the game moves to the Care phase.
7. Given Care, when the player performs feed/water/pet/play, then the relevant bar rises, food/water inventory decreases for feed/water, and actions with empty inventory are refused with a message.
8. Given the required number of care actions is complete, when the final action finishes, then rabbits escape and the Club phase begins.
9. Given the Club phase, when the player catches all 3 rabbits before time runs out, then coins increase by exactly 5 and a win screen shows.
10. Given the Club phase, when only 1–2 are caught by the deadline, then those return to the hotel, the others are lost, and the game returns to Search for the missing ones.
11. Given the Club phase, when 0 are caught, then the hotel is empty and Search starts with all 3 missing.
12. Given a completed cycle, when the player continues, then a new cycle starts with re-randomised hiding spots (different from the previous seed).
13. Given any phase, when the player presses Esc, then a menu opens (resume, avatar, save slots, controls, quit to title) and gameplay pauses including timers.
14. Given the avatar menu, when the player chooses one of 6 presets and a colour, then the 3D avatar and HUD update immediately and the choice persists.
15. Given 3 epic finds in total, when the third is adopted, then the next locked super avatar becomes selectable; locked super avatars cannot be selected.
16. Given coins, when the player buys food, water, a colour/hat or a hotel upgrade, then coins decrease by the price and the item is granted; given insufficient coins, then the purchase is refused and nothing changes.
17. Given play, when state changes (rabbit adopted, care action, phase change, purchase), then the active slot autosaves to localStorage; reloading restores the same phase, coins, rabbits, inventory, upgrades, avatar and unlocks.
18. Given several named slots, when the player opens the resume list, then each slot shows name, last played time, coins and phase; they can create, resume, rename and delete (with confirmation) slots independently.
19. Given corrupted or version-mismatched localStorage data, when the app loads, then it does not crash, ignores/migrates the bad slot and shows a friendly message.
20. Given the keyboard and mouse, when the player uses WASD or arrow keys, then the avatar moves; mouse drag/move looks; E or click interacts; double-press F toggles fullscreen on and off.
21. Given any screen, when rendered, then the footer reads "An Instantiate app" linking to https://instantiate.com.au/apps and the tagline "Want an app built? Get in touch."
22. Given the build, when `pnpm build` runs, then it outputs static files with base `/purple-rabbit-club/`, and the Pages workflow on push to main builds and deploys them.
23. Given the codebase, then no external image/model/font/audio assets or third-party-IP names appear; all art is generated in code and names are original.
24. Given WebGL is unavailable, when the game loads, then a friendly fallback message explains the problem instead of a blank page.
25. Given the palette, then scene and UI colours are predominantly purple shades with white accents; sky, grass and trees may use natural colours; text/background pairs in the UI meet WCAG AA contrast (checked by a unit test over the palette tokens).

## UX notes
- Brand: purple-dominant palette, rounded friendly UI, large buttons and text for 5-year-olds, simple wording, no violence; the club is a cheerful party, rabbits "hop away", never harmed.
- Screens: Intro (3–4 short cards, Skip), Title/slot list, New game (name, avatar, difficulty), Map picker, HUD (coins, rabbits home x/3, timer, hunger/happiness bars, tip line), Care view (hotel interior), Club view, Result (win / some / none), Shop, Esc menu.
- States: loading (scene preload spinner), empty slot list (prominent "New game"), error (WebGL fallback, corrupt save), paused overlay, low-time warning (colour + text, not colour alone).
- Controls hint shown on first search and in the Esc menu. Respect `prefers-reduced-motion` (fewer camera shakes/particles).
- Layout fills the window; works fullscreen or in a large browser window; footer remains visible outside fullscreen.

## Data and API changes
No API. Client-only localStorage, key `prc:v1:slots` (index) and `prc:v1:slot:<id>`, plus `prc:v1:intro-seen`. Slot schema: `{version, id, name, createdAt, updatedAt, avatar{preset,color,hat}, difficulty, map, phase, cycle, seed, coins, rabbits{basic,normal,epic: 'hidden'|'home'|'club'|'lost'}, care{count,hunger,happiness}, inventory{food,water}, upgrades[], epicFinds, unlockedSuperAvatars, unlockedCosmetics}`. A `migrate(version)` hook handles future schema changes. Pure game logic (state machine, RNG, economy, save/migrate) is kept in framework-free modules for unit testing; rendering components stay thin.

## Security and privacy
No server, no network calls, no third-party scripts or trackers. Only a player-chosen slot name is stored locally; it is rendered as text (never as HTML) and length-limited (24 chars). Saves are parsed defensively with validation. The only outbound link is the footer (`rel="noopener noreferrer"`). Workflow permissions limited to `pages: write`, `id-token: write`, `contents: read`.

## Risks and open assumptions
- Difficulty minute ranges, care-action count, prices, upgrade effects and the "3 epic finds per super avatar" reading of Q1.6 are assumptions chosen by the spec; all live in a config file for easy change.
- Browser 3D can't be tested headlessly here: tests cover logic and DOM/component layer (react-three-fiber mocked); visual/WebGL checks need a human or dedicated worker (note in verify).
- Performance on low-end school machines: low-poly meshes, instancing for decor, capped pixel ratio.
- GitHub Pages must be enabled with source "GitHub Actions" in repo settings (may need a human).
- Navigating 3D with keyboard for 5-year-olds: gentle speed, no fail-state falls, click-to-interact highlight on near objects.

## Repos and order of work
Single repo: Instantiate-Sandbox/purple-rabbit-club.
1. Scaffold, tooling, `.asdlc/repo.yaml`, Pages workflow (deploys placeholder first).
2. Core logic modules + tests (state machine, RNG/timers, economy, save/migrate).
3. UI shell: intro, slots, new game, menus, footer, palette.
4. 3D scene: avatar, maps, movement, interaction, search.
5. Care, Club retrieval, results, shop/upgrades, unlocks.
6. Polish: fullscreen, accessibility, fallbacks, performance, verify.
