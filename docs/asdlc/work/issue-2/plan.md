# Purple Rabbit Club Implementation Plan

> **For agentic workers:** REQUIRED SUB-SKILL: Use superpowers:executing-plans (strategy: inline) to implement this plan task-by-task. Steps use checkbox (`- [ ]`) syntax. Each task is sized to about 1 hour.

**Goal:** A static, GitHub Pages–hosted 3D browser game (find 3 rabbits, care for them, retrieve them from the Purple Rabbit Club, earn coins) for ages 5–13.

**Architecture:** Framework-free TypeScript modules in `src/logic/` hold all rules (state machine, seeded RNG, timers, economy, save/migrate) and are unit tested. React components in `src/ui/` render menus and HUD from a zustand-free store (`useReducer` + context around the pure reducer). `src/scene/` holds thin react-three-fiber components, with r3f mocked in tests. All art is generated in code.

**Tech Stack:** pnpm, Vite, React 18, TypeScript, three, @react-three/fiber, @react-three/drei, Vitest, Testing Library (jsdom), ESLint.

**Spec:** `docs/asdlc/work/issue-2/spec.md` (answers in `qa.md`)

## Global Constraints

- Repo base path `/purple-rabbit-club/` (Vite `base`); output static files only; no backend, no network calls, no third-party scripts.
- No external image/model/font/audio assets; no third-party-IP names; all art generated in code.
- Footer text: "An Instantiate app" linking to `https://instantiate.com.au/apps` (`rel="noopener noreferrer"`), plus "Want an app built? Get in touch."
- localStorage keys: `prc:v1:slots` (index), `prc:v1:slot:<id>`, `prc:v1:intro-seen`.
- Slot name max 24 chars, rendered as text only.
- Search time never above 300 s. Ranges: Easy 180–300, Challenging 105–180, Impossible 45–90 (seconds), in `src/config.ts`.
- Prices: food 1, water 1, hat/colour 2, upgrades 3/5/8. Win = +5 coins. Care actions required = 12 (reduced by upgrade bonuses). Every 3 epic finds unlock the next of 5 super avatars.
- Palette predominantly purple with white accents; UI text/background pairs meet WCAG AA (4.5:1).
- Keyboard+mouse only: WASD/arrows, mouse look, E/click interact, Esc menu, double-press F fullscreen toggle.
- Workflow permissions: `pages: write`, `id-token: write`, `contents: read`.
- Work on branch `asdlc/issue-2`; never push to main. No browsers here: tests are unit/component only.

## Review Focus

- Save with a missing/extra field, wrong type, or `version` from the future: load must not throw; bad slot ignored with a friendly message (Task 3).
- localStorage unavailable or full (private mode, quota): game still plays, shows "progress can't be saved" notice (Task 3).
- Slot name empty, whitespace-only, 25+ chars, or containing `<script>`: trimmed/limited, shown as text (Task 3, Task 6).
- Tab hidden / Esc pause mid-timer: timers must not advance while paused (Task 2).
- All three rabbits already home when search starts, or fewer than 3 hideable spots on a map: no crash, correct count hidden (Task 2, Task 7).
- Buying with exactly the price in coins (succeeds, 0 left) and with price−1 (refused, nothing changes) (Task 4).

---

### Task 1: Scaffold, tooling, Pages deploy

**Files:**
- Create: `package.json`, `vite.config.ts`, `tsconfig.json`, `index.html`, `eslint.config.js`, `src/main.tsx`, `src/App.tsx`, `src/App.test.tsx`, `.gitignore`, `.asdlc/repo.yaml`, `CLAUDE.md`, `.github/workflows/deploy.yml`, `.github/workflows/ci.yml`
- Test: `src/App.test.tsx`

**Interfaces:**
- Produces: scripts `pnpm lint`, `pnpm typecheck`, `pnpm test` (vitest run), `pnpm build`; `App` default export component; test setup `src/test/setup.ts` (jest-dom).

- [ ] **Step 1:** Write `App.test.tsx`: renders `<App />`, asserts text "Purple Rabbit Club" is present.
- [ ] **Step 2:** Run `pnpm test`; expect FAIL (no project yet).
- [ ] **Step 3:** Scaffold the project via the proxy (`pnpm add`); `vite.config.ts` sets `base: '/purple-rabbit-club/'` and vitest `environment: 'jsdom'`, `setupFiles: ['src/test/setup.ts']`. `App` renders an `<h1>`.
- [ ] **Step 4:** Write `.asdlc/repo.yaml` with install/lint/typecheck/test/build commands matching the scripts; short `CLAUDE.md` (layout, commands, rules from Global Constraints). `deploy.yml`: on push to main, `actions/configure-pages`, `pnpm build`, `upload-pages-artifact` (`dist`), `deploy-pages`, with the permissions listed above; `ci.yml` runs lint/typecheck/test/build on PRs.
- [ ] **Step 5:** Run `pnpm lint && pnpm typecheck && pnpm test && pnpm build`; expect all pass and `dist/index.html` references `/purple-rabbit-club/assets/`. (Covers AC22.)
- [ ] **Step 6:** Commit `feat: scaffold app and pages deploy`; push.

### Task 2: Config, seeded RNG, timers, game state machine

**Files:**
- Create: `src/config.ts`, `src/logic/rng.ts`, `src/logic/timer.ts`, `src/logic/game.ts`, `src/logic/types.ts`
- Test: `src/logic/rng.test.ts`, `src/logic/timer.test.ts`, `src/logic/game.test.ts`

**Interfaces:**
- Produces:
  - `types.ts`: `Difficulty = 'easy'|'challenging'|'impossible'`, `MapId = 'meadow'|'forest'|'caves'|'beach'|'town'`, `RabbitTier = 'basic'|'normal'|'epic'`, `RabbitState = 'hidden'|'home'|'club'|'lost'`, `Phase = 'menu'|'search'|'care'|'club'|'result'`, `GameState` (matches spec slot schema minus identity/meta fields).
  - `rng.ts`: `makeRng(seed: number): () => number`, `nextSeed(seed: number): number` (always different from input).
  - `timer.ts`: `drawSearchSeconds(d: Difficulty, rand: () => number): number`; `tick(t: TimerState, dtSec: number, paused: boolean): TimerState` (paused → unchanged; clamps at 0); `TimerState = {remaining: number, total: number}`.
  - `game.ts`: `reduce(state: GameState, action: GameAction): GameState` with actions `startSearch{map,difficulty}`, `adopt{tier}`, `searchExpired`, `careAction{kind}` (in Task 4 file for inventory; here only count progression), `escape`, `retrieve{tier}`, `clubExpired`, `continueCycle`.

- [ ] **Step 1:** Tests: `drawSearchSeconds` for 200 seeds per difficulty stays in range and ≤300 (AC3); `tick` with `paused=true` leaves remaining unchanged; `nextSeed(s) !== s`.
- [ ] **Step 2:** Tests for `reduce`: startSearch hides exactly the rabbits whose state ≠ `home` (AC2, all-home case yields none hidden and goes to care); adopting the last → phase `care` (AC6); `searchExpired` with <3 keeps found ones home and phase stays `search` with `needsRetry: true` (AC5); `escape` sets all home rabbits to `club` and phase `club` (AC8); club outcomes: 3 retrieved → coins +5 exactly, phase `result` (AC9); 1–2 → retrieved home, others `lost`, then `continueCycle` returns to search with missing hidden (AC10); 0 → empty hotel (AC11); `continueCycle` changes seed (AC12). Epic adoption increments `epicFinds`.
- [ ] **Step 3:** Run; expect FAIL.
- [ ] **Step 4:** Implement per signatures (mulberry32 for RNG; config holds ranges, care count 12, win coins 5).
- [ ] **Step 5:** Run `pnpm test`; expect PASS. Commit `feat: core game logic`; push.

### Task 3: Save slots, validation, migrate

**Files:**
- Create: `src/logic/save.ts`, `src/logic/storage.ts`
- Test: `src/logic/save.test.ts`

**Interfaces:**
- Consumes: `GameState`, `Phase` from Task 2.
- Produces: `Slot = {version:1,id,name,createdAt,updatedAt, avatar:{preset,color,hat}, ...GameState}`; `sanitizeName(raw: string): string` (trim, max 24, fallback "Player"); `createSlot(name, avatar, difficulty, now): Slot`; `listSlots(): {slots: SlotSummary[], warnings: string[]}` (SlotSummary has name, updatedAt, coins, phase); `loadSlot(id): Slot|null`; `saveSlot(slot): boolean` (false if storage fails); `renameSlot(id,name)`, `deleteSlot(id)`; `migrate(raw: unknown): Slot|null`; `isIntroSeen()/markIntroSeen()`.

- [ ] **Step 1:** Tests: save→load round-trips every field (AC17); `migrate` returns null for non-objects, wrong types, missing fields, `version: 99` (AC19); `listSlots` with a corrupt `prc:v1:slot:x` returns the good slots plus a warning string and does not throw; `saveSlot` returns false when `localStorage.setItem` throws (mocked); `sanitizeName('  ')` → "Player", 40-char input → 24 chars, `<script>` retained as literal text; delete/rename affect only the target slot (AC18); intro flag persists (AC1).
- [ ] **Step 2:** Run; expect FAIL.
- [ ] **Step 3:** Implement with try/catch around all storage access; every parse path validated field by field (no `any` casts of raw JSON).
- [ ] **Step 4:** Run; expect PASS. Commit `feat: save slots with validation`; push.

### Task 4: Economy, care, shop, unlocks

**Files:**
- Create: `src/logic/economy.ts`, `src/logic/care.ts`, `src/logic/unlocks.ts`
- Modify: `src/config.ts` (prices, upgrades, super avatar list, cosmetics)
- Test: `src/logic/economy.test.ts`, `src/logic/care.test.ts`, `src/logic/unlocks.test.ts`

**Interfaces:**
- Consumes: `GameState`.
- Produces: `buy(state, item: ShopItem): {state: GameState, ok: boolean, message: string}` where `ShopItem = {kind:'food'|'water'|'cosmetic'|'upgrade', id}`; `doCare(state, kind: 'feed'|'water'|'pet'|'play'): {state, ok, message}`; `careRequired(state): number` (12 minus upgrade bonuses, min 6); `superAvatarsUnlocked(epicFinds: number): number` (floor(n/3), max 5); `canSelectAvatar(state, id): boolean`.

- [ ] **Step 1:** Tests: coins exactly = price → ok and coins 0; price−1 → `ok:false`, state deep-equal unchanged (AC16); upgrades must be bought in order 1→2→3 and not twice; feed with food 0 → `ok:false`, message mentions food, bars unchanged (AC7); feed raises hunger bar and decrements food; pet/play raise happiness without using inventory; count increments only on ok; `superAvatarsUnlocked(2)=0, (3)=1, (15)=5, (99)=5`; `canSelectAvatar` false for locked super avatar (AC15).
- [ ] **Step 2:** Run; expect FAIL. **Step 3:** Implement. **Step 4:** Run; PASS. Commit `feat: economy, care, unlocks`; push.

### Task 5: Palette tokens and contrast test; app shell, footer, WebGL fallback

**Files:**
- Create: `src/theme/palette.ts`, `src/theme/contrast.ts`, `src/theme/theme.css`, `src/ui/Footer.tsx`, `src/ui/WebGLGate.tsx`
- Modify: `src/App.tsx`
- Test: `src/theme/palette.test.ts`, `src/ui/Footer.test.tsx`, `src/ui/WebGLGate.test.tsx`

**Interfaces:**
- Produces: `palette` (named hex tokens) and `uiPairs: [fg, bg][]`; `contrastRatio(a: string, b: string): number`; `<Footer />`; `<WebGLGate>{children}</WebGLGate>` showing a friendly message when `detectWebGL(): boolean` is false.

- [ ] **Step 1:** Tests: every pair in `uiPairs` has `contrastRatio ≥ 4.5` (AC25); `contrastRatio('#000','#fff')` ≈ 21; Footer shows link "An Instantiate app" with `href="https://instantiate.com.au/apps"`, `rel` containing `noopener noreferrer`, and the tagline (AC21); with `detectWebGL` mocked false, children aren't rendered and the message is (AC24).
- [ ] **Step 2:** Run; FAIL. **Step 3:** Implement; footer rendered by `App` on every screen; large rounded buttons in CSS. **Step 4:** PASS. Commit `feat: theme, footer, webgl fallback`; push.

### Task 6: Menus UI — intro, slots, new game, Esc menu, avatar, shop

**Files:**
- Create: `src/state/GameContext.tsx` (reducer + autosave effect), `src/ui/Intro.tsx`, `src/ui/SlotList.tsx`, `src/ui/NewGame.tsx`, `src/ui/EscMenu.tsx`, `src/ui/AvatarMenu.tsx`, `src/ui/Shop.tsx`, `src/ui/MapPicker.tsx`, `src/ui/Result.tsx`, `src/ui/Controls.tsx`
- Modify: `src/App.tsx`, `src/config.ts` (6 avatar presets, 5 super avatars, 5 maps)
- Test: `src/ui/*.test.tsx` (one per component group)

**Interfaces:**
- Consumes: Tasks 2–5 modules.
- Produces: `useGame(): {state, dispatch, slot, paused, setPaused}`; each screen takes no props beyond context.

- [ ] **Step 1:** Tests: Intro shows when `isIntroSeen()` false, Skip marks seen, remount shows menu not intro (AC1); empty slot list shows prominent "New game"; list rows show name, time, coins, phase; delete requires confirm click (AC18); NewGame with name `<b>x</b>` renders literal text and 25+ chars are cut to 24; MapPicker lists 5 maps and 3 difficulties, Start dispatches `startSearch` (AC2); Esc key opens menu with Resume/Avatar/Save slots/Controls/Quit and sets `paused` (AC13); choosing preset+colour updates state and persists to storage (AC14); locked super avatars are disabled (AC15); Shop buttons disabled/refuse with message when coins short (AC16); a corrupt slot shows the friendly warning banner (AC19); a state change triggers `saveSlot` (AC17); `saveSlot` failing shows the "can't be saved" notice.
- [ ] **Step 2:** Run; FAIL. **Step 3:** Implement with plain CSS from theme tokens; Result screen has three variants (win/some/none). **Step 4:** PASS. Commit `feat: menus and autosave UI`; push.

### Task 7: 3D scene — avatar, maps, movement, search

**Files:**
- Create: `src/scene/Game3D.tsx`, `src/scene/Avatar.tsx`, `src/scene/Rabbit.tsx`, `src/scene/maps/*.tsx` (five map files + `index.ts`), `src/scene/controls.ts`, `src/scene/hiding.ts`, `src/ui/Hud.tsx`
- Test: `src/scene/controls.test.ts`, `src/scene/hiding.test.ts`, `src/ui/Hud.test.tsx`

**Interfaces:**
- Consumes: `makeRng`, `GameState`, `drawSearchSeconds`, `tick`.
- Produces: `pickHidingSpots(map: MapId, seed: number, tiers: RabbitTier[]): Record<RabbitTier, Vec3>` (deterministic; epic spots from the map's "hard" list; spots distinct; fewer spots than tiers → spots reused without crash); `stepMovement(pos, keys: Set<string>, dt, speed): Vec3` (WASD and arrows); `nearestInteractable(pos, rabbits, radius): RabbitTier|null`; `registerFullscreenToggle(el: Document): () => void` (double-press F within 400 ms toggles); `<Hud />` showing coins, rabbits home x/3, timer, bars, tip line, and low-time warning with text.

- [ ] **Step 1:** Tests: same seed → same spots, different seed → different spots (AC12); epic spot comes from hard list; `stepMovement` moves with W and ArrowUp, not while paused input is empty; `nearestInteractable` returns tier only within radius, E/click adopts via dispatch (AC4); double F calls `requestFullscreen` then `exitFullscreen`, single F does nothing (AC20); Hud low-time (<20 s) shows the text "Hurry!" in addition to the colour; the HUD count updates after adoption.
- [ ] **Step 2:** Run; FAIL. **Step 3:** Implement logic modules first, then thin r3f components (low-poly meshes, instanced decor, `dpr` capped at 2, pointer-lock-free mouse look by drag); reduced-motion disables shakes. **Step 4:** PASS; `pnpm build` still passes. Commit `feat: 3D search scene`; push.

### Task 8: Care view, Club retrieval, hotel upgrades

**Files:**
- Create: `src/scene/Hotel.tsx`, `src/scene/ClubMap.tsx`, `src/logic/club.ts`, `src/ui/CareHud.tsx`
- Test: `src/logic/club.test.ts`, `src/ui/CareHud.test.tsx`

**Interfaces:**
- Consumes: `doCare`, `buy`, `reduce`, `drawSearchSeconds`.
- Produces: `placeClubRabbits(seed, tiers): {rabbits: Record<RabbitTier,Vec3>, decoys: Vec3[]}`; `attemptCatch(progress: CatchState, input: 'trail'|'interact', now: number): CatchState` (follow the trail steps, then interact before the hop deadline → `caught`; late → `escaped` and the rabbit stays in the club until the timer ends); `<CareHud />` with Feed/Water/Pet/Play buttons, bars, inventory, and message line.

- [ ] **Step 1:** Tests: `placeClubRabbits` gives each tier a position distinct from decoys; `attemptCatch` caught on trail-complete + interact in time, `escaped` when late; CareHud buttons dispatch care actions, the empty-food refusal message is shown (AC7); finishing the final care action dispatches `escape` and the UI moves to the Club (AC8); Club timer comes from `drawSearchSeconds` of the slot difficulty; upgrades bought in the shop reduce `careRequired` and Hotel receives an `upgradeLevel` prop.
- [ ] **Step 2:** Run; FAIL. **Step 3:** Implement; hotel visual changes per upgrade level (size, toys, decor); club rendered as a cheerful party (confetti disabled under reduced-motion). **Step 4:** PASS. Commit `feat: care, club, hotel`; push.

### Task 9: Integration, polish, verification notes

**Files:**
- Modify: `src/App.tsx`, `README.md`
- Create: `src/App.flow.test.tsx`, `src/assets-policy.test.ts`

- [ ] **Step 1:** Tests: `App.flow` with r3f mocked drives a full loop through the reducer: new game → search (adopt 3) → care (12 actions) → club (catch 3) → result win, coins 5 → continue; assert reload restores the same phase/coins/rabbits (AC17). `assets-policy`: scans `src/` and `index.html` for image/audio/font/model extensions and external `http` URLs other than `instantiate.com.au` and fails on any (AC23).
- [ ] **Step 2:** Run; fix gaps. Ensure the loading spinner is shown while the scene mounts, the controls hint shows on the first search, and the paused overlay stops timers (AC13).
- [ ] **Step 3:** Run `pnpm lint && pnpm typecheck && pnpm test && pnpm build`; all pass. Update README (run, deploy, enabling Pages "GitHub Actions" source).
- [ ] **Step 4:** Write `verify.md` with the AC→test mapping and "Needs human": visual WebGL check, Pages source setting, real-device performance. Commit `feat: integration and verify notes`; push.

## Self-review notes

- AC1→T3/T6; AC2,4–6,8–12→T2/T7/T8; AC3→T2; AC7,15,16→T4/T6; AC13,14,17–19→T3/T6; AC20→T7; AC21,24,25→T5; AC22→T1; AC23→T9.
