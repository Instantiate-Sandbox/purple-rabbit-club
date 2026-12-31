# Artistic overhaul + instructions pane Implementation Plan

> **For agentic workers:** REQUIRED SUB-SKILL: Use superpowers:executing-plans (strategy: inline) to implement this plan task-by-task. Steps use checkbox (`- [ ]`) syntax. TDD per task; checkpoint (commit `wip:` + push `asdlc/issue-5`) after each task.

**Goal:** Restyle the game as a "dreamy twilight storybook" (scene, characters, UI) and add a hideable, input-mode-aware instructions pane plus touch move pad/Grab button.

**Architecture:** Pure logic (copy table, UI pref, input mode, particle/motion rules, tier styles) lives in framework-free modules with unit tests. React UI (`Instructions`, `TouchControls`) consumes them. Scene components stay thin, use toon materials and per-map twilight palettes from `maps.ts`; r3f is mocked in tests.

**Tech Stack:** React + Vite + TS, react-three-fiber/three, Vitest + Testing Library (jsdom).

**Spec:** docs/asdlc/work/issue-5/spec.md

## Global Constraints
- No external assets (images/audio/fonts/models), no network calls, no third-party scripts, no new dependencies. Art generated in code.
- Footer "An Instantiate app" -> `https://instantiate.com.au/apps` on every screen.
- localStorage keys `prc:v1:*`; new key `prc:v1:ui` = `{"instructionsVisible": boolean}`; all access via `src/logic/storage.ts` wrappers; never throws.
- Search time never above 300 s; no gameplay/economy/save-format changes.
- Keyboard + mouse unchanged; touch pad/Grab only in touch mode.
- WCAG AA 4.5:1 for every text pair (`uiPairs`), gradients tested at worst-case stop.
- `PARTICLE_COUNT = 80`, `STAR_COUNT = 200` in `src/config.ts`.
- Pane: fixed top-right, max-width 320px (`min(320px, 100vw - 24px)` under 480px), ~70% opaque light bg, dark text, `role="complementary"`, font >= 14px, tap targets >= 44px, below Esc menu/modals in z-order.
- No browsers in worker: jsdom tests only. Commands: `pnpm lint`, `pnpm typecheck`, `pnpm test`, `pnpm build`.

## Review Focus
- localStorage throws / returns garbage JSON (`"null"`, `{"instructionsVisible":"yes"}`) -> pane visible, no throw (Task 2).
- H pressed while typing in the slot-name `<input>`/textarea or with ctrl/meta modifiers -> must not toggle (Task 3).
- Touch pad pointer leaves/cancels or unmounts while held -> key must be released, no stuck movement (Task 4).
- `matchMedia` missing (jsdom/old browsers) -> desktop mode, motion enabled, no crash (Tasks 1, 5).
- Hybrid device: first real `keydown` in touch mode switches copy to desktop (Task 1).

## File Structure
- Create `src/logic/ui-pref.ts` (+test): load/save `instructionsVisible`.
- Create `src/ui/instructions.ts` (+test): copy table, `Phase`/`InputMode` types.
- Create `src/ui/useInputMode.ts` (+test): `InputMode` detection hook.
- Create `src/ui/Instructions.tsx` (+test): pane + "?" button + H handling.
- Create `src/ui/TouchControls.tsx` (+test): pad + Grab.
- Create `src/scene/motion.ts` (+test): `motionEnabled`, `particleStep`.
- Create `src/scene/toon.ts`: shared gradient map + `toonMaterial` helper (canvas-free `DataTexture`).
- Create `src/scene/Sky.tsx`, `src/scene/Particles.tsx`; Modify `World.tsx`, `ClubMap.tsx`, `Hotel.tsx`, `SearchScene.tsx`, `RabbitMesh.tsx`, `Avatar.tsx`, `maps.ts`.
- Create `src/scene/rabbitStyle.ts` (+test): tier style table.
- Modify `src/theme/palette.ts`, `palette.test.ts`, `theme.css`, `src/ui/*` (Controls, Hud, CareHud, Intro, Result, Shop, menus), `src/config.ts`, `src/App.tsx`.

---

### Task 1: Copy table + input mode
**Files:** Create `src/ui/instructions.ts`, `src/ui/useInputMode.ts`; Test `src/ui/instructions.test.ts`, `src/ui/useInputMode.test.tsx`.

**Interfaces:**
- Produces: `type InputMode = 'desktop' | 'touch'`; `type InstructionPhase = 'menu'|'search'|'care'|'club'|'result'`; `getInstructions(phase: InstructionPhase, mode: InputMode): string[]` (1-3 lines, hide hint is part of `getHideHint(mode): string`); `useInputMode(): InputMode`.

- [ ] **Step 1: Failing tests.** `instructions.test`: every phase x mode returns 1-3 non-empty lines; desktop search joins to match `/W A S D|arrow/i`, `/drag/i`, `/\bE\b|click/i`, `/Esc/`; touch lines for all phases never match `/\b(W A S D|arrow|press|key)/i` and search contains "Drag the pad to move", "Drag to look", "Tap a rabbit or the Grab button"; `getHideHint('desktop') === 'Press H or click × to hide'`, `getHideHint('touch') === 'Tap × to hide'`. `useInputMode.test`: with `matchMedia` mocked `(pointer: coarse)` true and `(hover: none)` true -> `'touch'`; missing `matchMedia` -> `'desktop'`; after a `keydown` on window in touch mode -> `'desktop'`.
- [ ] **Step 2:** `pnpm vitest run src/ui/instructions.test.ts src/ui/useInputMode.test.tsx` -> FAIL.
- [ ] **Step 3:** Implement both. Hook uses `useState` initialised from `matchMedia('(pointer: coarse)').matches && matchMedia('(hover: none)').matches` (guarded), plus a one-shot window `keydown` listener flipping to desktop.
- [ ] **Step 4:** Run -> PASS. **Step 5:** commit `feat(ui): instruction copy table and input mode hook`; checkpoint.

### Task 2: UI preference storage
**Files:** Create `src/logic/ui-pref.ts`; Test `src/logic/ui-pref.test.ts`.

**Interfaces:** Produces `UI_KEY = 'prc:v1:ui'`; `loadInstructionsVisible(): boolean` (default true); `saveInstructionsVisible(v: boolean): void`.

- [ ] **Step 1: Failing tests:** nothing stored -> true; save false then load -> false and raw value parses to `{instructionsVisible:false}`; raw `"{bad"`, `"null"`, `{"instructionsVisible":"yes"}` -> true; `localStorage.getItem`/`setItem` spying to throw -> load true, save doesn't throw.
- [ ] **Step 2:** run -> FAIL. **Step 3:** implement via `getItem`/`setItem` from `storage.ts`, JSON parse in try/catch, strict `typeof === 'boolean'`.
- [ ] **Step 4:** PASS. **Step 5:** commit `feat(logic): persist instructions pane visibility`; checkpoint.

### Task 3: Instructions pane
**Files:** Create `src/ui/Instructions.tsx`; Modify `src/App.tsx` (render `<Instructions phase=... />` inside `Screens` when `introDone && state`, not in WebGL fallback), `src/theme/theme.css` (pane styles); Test `src/ui/Instructions.test.tsx`.

**Interfaces:** Consumes Tasks 1-2. Produces `Instructions({ phase }: { phase: InstructionPhase })`.

- [ ] **Step 1: Failing tests (AC 1-9):** renders `role="complementary"` with accessible name "Instructions"; lines for phase shown, rerender with new phase updates text; first load includes hide hint; keydown `h` on window hides pane (pane absent from DOM via `queryByRole('complementary')` null) and a button named "Show instructions" ("?") appears; `h` again shows; click × button ("Hide instructions") hides; click "?" shows; reload (unmount/mount) stays hidden and `localStorage['prc:v1:ui']` is `{"instructionsVisible":false}`; `h` with `event.target` an `<input>` (render an input, fire keydown on it) or with ctrlKey/metaKey does not toggle; touch mode (mock matchMedia) shows touch copy and "Tap × to hide"; pane root has style `pointer-events` none on wrapper with `auto` on controls (or equivalent class) and no `tabIndex`; hidden state unmounts content (AC 9).
- [ ] **Step 2:** run -> FAIL. **Step 3:** implement; hidden = render only the "?" button (`aria-label="Show instructions"`, min 44px). Window `keydown` listener ignores `INPUT/TEXTAREA/SELECT/contentEditable` targets and modifier keys. CSS: `position:fixed; top:12px; right:12px; z-index:10` (Esc menu/modals z-index > 10), background `rgba(245,240,255,0.7)`, color ink, `max-width: min(320px, calc(100vw - 24px))`, font >= 14px, offset below HUD via CSS var `--hud-top-offset` (set in theme.css; HUD sets nothing new), `bottom` never reaching footer (`max-height: calc(100vh - var(--footer-h, 48px) - 24px); overflow:auto`).
- [ ] **Step 4:** PASS; run `pnpm test` full. **Step 5:** commit `feat(ui): hideable instructions pane`; checkpoint.

### Task 4: Mode-aware Controls card + touch controls
**Files:** Modify `src/ui/Controls.tsx` to render from copy table (add `controls` lines per mode to `instructions.ts`: `getControlsList(mode): string[]`); Create `src/ui/TouchControls.tsx`; Modify `src/scene/useKeys.ts` to return the same ref and export a module-level `pressKey(key)`/`releaseKey(key)` is NOT needed—`TouchControls` receives `keys: MutableRefObject<Set<string>>`; Modify `SearchView`/`ClubView` in `src/ui/Views.tsx` to mount it. Test `src/ui/TouchControls.test.tsx`, `src/ui/menus.test.tsx` (Controls assertions).

**Interfaces:** Produces `TouchControls({ keys, onGrab }: { keys: React.MutableRefObject<Set<string>>; onGrab: () => void })`; renders nothing in desktop mode. Grab dispatches `window.dispatchEvent(new KeyboardEvent('keydown', {key:'e'}))` by default so it reuses the E handler (so `onGrab` optional; default this). Keys state must be shared: lift `useKeys` ref so the pad and scene use the same set (expose via a small `KeysContext` in `useKeys.ts`: `KeysProvider`, `useSharedKeys()`; scene `useKeys` stays the owner and registers its set into the context).

- [ ] **Step 1: Failing tests (AC 10, 11):** touch mode -> buttons "Move up/left/down/right" and "Grab" exist; `pointerdown` on up adds `w`, `pointerup`/`pointercancel`/`pointerleave` removes it; unmount while held clears it; Grab click dispatches a keydown `e` (spy on window listener); desktop mode -> `queryByRole('group', {name:'Move pad'})` and Grab absent; Controls card shows touch wording in touch mode.
- [ ] **Step 2:** run -> FAIL. **Step 3:** implement; buttons >= 44px, `touch-action: none`. **Step 4:** PASS, plus `pnpm vitest run src/scene/controls.test.ts` unchanged (AC 12). **Step 5:** commit `feat(ui): touch move pad and grab button`; checkpoint.

### Task 5: Palette, contrast, motion logic, config
**Files:** Modify `src/theme/palette.ts` (new twilight tokens: e.g. dusk gradient stops, glow, card tints; extend `uiPairs`, including pane text vs the composite of `rgba(245,240,255,.7)` over darkest sky `#2e1065`/map sky min, and HUD text vs worst gradient stop), `src/theme/palette.test.ts`, `src/theme/contrast.ts` (add `composite(fg, alpha, bg)` helper); Modify `src/config.ts` (`PARTICLE_COUNT=80`, `STAR_COUNT=200`); Create `src/scene/motion.ts`; Test `src/scene/motion.test.ts`, `src/theme/palette.test.ts`.

**Interfaces:** Produces `motionEnabled(): boolean` (false when `prefers-reduced-motion: reduce`; true if no matchMedia); `particleStep(pos: number, speed: number, dt: number, enabled: boolean): number` (returns `pos` unchanged when disabled); `composite(fgHex, alpha, bgHex): string`.

- [ ] **Step 1: Failing tests:** `motionEnabled` with mocked reduce -> false, none -> true; `particleStep(1, 2, .5, false) === 1`, enabled -> `2`; every `uiPairs` pair >= 4.5; pane pair via `composite` >= 4.5; `config.PARTICLE_COUNT <= 80 && STAR_COUNT <= 200`.
- [ ] **Step 2:** FAIL. **Step 3:** implement. Add to `theme.css` `@media (prefers-reduced-motion: reduce){ *{animation:none!important;transition:none!important} }`; and a test asserting the css text contains that media query (read file via `fs` in test).
- [ ] **Step 4:** PASS. **Step 5:** commit `feat(theme): twilight palette, motion rules, config`; checkpoint.

### Task 6: Scene art (sky, toon, particles, decor, maps)
**Files:** Modify `src/scene/maps.ts` (add `twilight: { skyTop, skyBottom, fog, ambient, glow }` per map in `MapDef`), `src/scene/World.tsx` (rounded decor: `sphereGeometry`/`capsuleGeometry`/`dodecahedron`-free smooth shapes, no `boxGeometry`; `fog`; toon materials; warm `pointLight`s), `Hotel.tsx` (rounded house), `ClubMap.tsx`, `SearchScene.tsx` (add `<Sky/>`, `<Particles/>`); Create `toon.ts`, `Sky.tsx` (gradient via small `ShaderMaterial`-free approach: large inverted sphere with vertex-colour gradient; static when `!motionEnabled()`), `Particles.tsx` (instanced/`points`, count = `PARTICLE_COUNT`, stars = `STAR_COUNT`, drifting only when `motionEnabled()`); Test `src/scene/scene-art.test.tsx`.

**Interfaces:** Consumes Task 5. Produces `makeGradientMap(): DataTexture` (3-4 tone steps, `NearestFilter`), `<Sky map={MapId}/>`, `<Particles/>`.

- [ ] **Step 1: Failing tests** (mock `@react-three/fiber` Canvas/useFrame as existing tests do; render scenes with a test renderer or inspect source via the mocks): every `MAP_DEFS[id].twilight` has valid hex colours distinct from old plain `sky`; decor/houses render with no `boxGeometry` (assert on rendered element types or on source text `not.toMatch(/boxGeometry/)` for World/Hotel/ClubMap decor); materials are `meshToonMaterial`; `Particles` renders at most `PARTICLE_COUNT` and stars at most `STAR_COUNT`; with reduced motion mocked, `useFrame` callback leaves positions unchanged.
- [ ] **Step 2:** FAIL. **Step 3:** implement. No shadow maps, no postprocessing, instancing for decor/particles.
- [ ] **Step 4:** PASS + `pnpm typecheck`. **Step 5:** commit `feat(scene): twilight sky, toon shading, particles`; checkpoint.

### Task 7: Rabbits and avatar
**Files:** Create `src/scene/rabbitStyle.ts`; Modify `RabbitMesh.tsx`, `Avatar.tsx`; Test `src/scene/rabbitStyle.test.ts`.

**Interfaces:** Produces `RABBIT_STYLE: Record<RabbitTier, { color: string; scale: number; crest: boolean; glow: number }>` (use the real tier type from `src/logic/types.ts`).

- [ ] **Step 1: Failing test:** over the three tiers colours all distinct and the tuple `(scale, crest, glow)` all distinct, and at least one non-colour cue differs per tier pair.
- [ ] **Step 2:** FAIL. **Step 3:** implement table; `RabbitMesh` builds from spheres/capsules with `meshToonMaterial` + emissive glow, crest (small sphere cluster) for the top tier; `Avatar` rounded with glow accent. **Step 4:** PASS. **Step 5:** commit `feat(scene): rounded glowing rabbits and avatar`; checkpoint.

### Task 8: UI restyle + footer coverage
**Files:** Modify `src/theme/theme.css` (gradient background, rounded cards, soft glows, buttons, focus rings kept visible), `Hud.tsx`, `CareHud.tsx`, `Intro.tsx`, `Result.tsx`, `Shop.tsx`, `SlotList.tsx`, `NewGame.tsx`, `MapPicker.tsx`, `AvatarMenu.tsx`, `EscMenu.tsx` classes only (no behaviour change); Test `src/App.flow.test.tsx` / `src/ui/Footer.test.tsx` additions.

- [ ] **Step 1: Failing test (AC 18):** for each of menu, new game, slots, map picker, avatar, shop, search, care, club, result and the WebGL fallback, footer link `href="https://instantiate.com.au/apps"` with text "An Instantiate app" is present (extend existing flow tests with a helper; mock scene).
- [ ] **Step 2:** run (some already pass; add any that fail). **Step 3:** restyle using palette tokens only from `uiPairs`; any new text/background combination is added to `uiPairs`. Keep Esc menu z-index above the pane. **Step 4:** PASS. **Step 5:** commit `feat(ui): storybook twilight styling`; checkpoint.

### Task 9: Verify
- [ ] Run `pnpm lint && pnpm typecheck && pnpm test && pnpm build`; all pass (AC 19, 20; `assets-policy.test.ts` included).
- [ ] Write `docs/asdlc/work/issue-5/verify.md` mapping AC 1-20 to tests; list under "Needs human": visual check of toon/glow/sky look, pane/HUD overlap on real devices, touch pad feel on iPad/iPhone, relaxation of the "keyboard + mouse only" rule for touch (flag in PR).
- [ ] Commit `docs: verify issue 5`; checkpoint.

## Self-review notes
Spec coverage: AC1-9 Tasks 1-3; AC10-12 Task 4; AC13-14, 16 Tasks 6-7; AC15 Tasks 5-6; AC17 Task 5; AC18 Task 8; AC19-20 Task 9. Order differs slightly from the spec (palette/contrast moved to Task 5 so the pane CSS in Task 3 uses existing tokens first; the pane pair test lands in Task 5).
