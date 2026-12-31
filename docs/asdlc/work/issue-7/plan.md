# Leave party + catch feedback Implementation Plan

> **For agentic workers:** REQUIRED SUB-SKILL: Use superpowers:executing-plans (brief says inline) to implement this plan task-by-task. Steps use checkbox (`- [ ]`) syntax.

**Goal:** Catching a rabbit at the party shows "Caught! n of m rescued", a "Leave party" button ends the party any time, and catching the last rabbit still goes to `result`.

**Architecture:** New `leaveClub` reducer action reusing `finishClub`. A small `ClubHud` component (toast + button) is wired into `ClubRun`, which tracks the party-start rabbit count. `ClubMap` placement is kept stable for the party's lifetime.

**Tech Stack:** React + Vite + TS, vitest + Testing Library (jsdom), r3f (mocked in tests).

**Spec:** docs/asdlc/work/issue-7/spec.md

## Global Constraints
- No external assets, no network calls, keyboard + mouse only; no new storage keys (`prc:v1:*` only).
- Footer "An Instantiate app" link stays on every screen.
- Tunables go in `src/config.ts` (new `CATCH_TOAST_MS`).
- Toast text exactly `Caught! n of m rescued`; button label exactly `Leave party`; toast has `role="status"`.
- Hint text ends: `You can leave the party any time.`
- Commands: `pnpm lint`, `pnpm typecheck`, `pnpm test`, `pnpm build`. Conventional Commits; checkpoint (commit + push `asdlc/issue-7`) after every task.

## Review Focus
- Last rabbit caught while toast showing: goes to `result`, no toast/timer leak or state-update-after-unmount warning (Task 3 test).
- Leave clicked while paused (Esc menu open): pause menu still works, no stuck state (Task 3 test).
- Catch after catch quickly: toast updates to newest count, old timer cleared (Task 2 test).
- Re-render after a catch must not reshuffle remaining rabbit positions (Task 3 placement test).
- `clubExpired`/`leaveClub` outside `club` phase (e.g. double-click after result) is a no-op (Task 1 test).

---

### Task 1: `leaveClub` reducer action

**Files:**
- Modify: `src/logic/types.ts` (add `| { type: 'leaveClub' }` to `GameAction`), `src/logic/game.ts` (new case near `clubExpired`)
- Test: `src/logic/game.test.ts`

**Interfaces:**
- Produces: `GameAction` member `{ type: 'leaveClub' }`; `reduce` returns `finishClub(state)` when `phase === 'club'`, else the same state object.

- [ ] **Step 1: Write failing tests** in `game.test.ts` (reuse its `club()` helper; parameterise over `TIERS` with `test.each`):
  - `retrieve` with 3 at club: that tier `home`, phase `club`, others `club` (AC1, AC6).
  - `retrieve` of the only remaining club rabbit: phase `result`, outcome `win`/`some`/`none` per home count; win adds `WIN_COINS` (AC2).
  - `leaveClub` with none caught: phase `result`, `lastOutcome 'none'`, all `lost` (AC3).
  - `leaveClub` after one tier retrieved (each tier): `some`, that tier `home`, others `lost` (AC4, AC6).
  - `leaveClub` in phase `search`: `toBe(state)` unchanged (AC5).
  - After `leaveClub` once, a second `leaveClub` returns same state (Review Focus).
  - All 3 home then `continueCycle` -> phase `care` (AC11 regression; check an existing test doesn't already cover it, extend if so).
- [ ] **Step 2: Run** `pnpm test src/logic/game.test.ts`. Expected: `leaveClub` tests FAIL (type/behaviour).
- [ ] **Step 3: Implement** the action type and case `'leaveClub'` as above.
- [ ] **Step 4: Run** same command. Expected: PASS. Then `pnpm typecheck`.
- [ ] **Step 5: Commit** `feat(logic): add leaveClub action`; checkpoint + push.

### Task 2: `ClubHud` component (toast + Leave button)

**Files:**
- Create: `src/ui/ClubHud.tsx`, `src/ui/ClubHud.test.tsx`
- Modify: `src/config.ts` (`export const CATCH_TOAST_MS = 3000;`), CSS where `.hud`/`.btn` styles live (find via `grep -rn "\.hud" src`) for a top-right button and a centred top toast, twilight palette.

**Interfaces:**
- Produces: `export default function ClubHud(props: { rescued: number; total: number; onLeave: () => void }): JSX.Element`. `rescued` is 0 at start; whenever it increases above 0 the toast `Caught! {rescued} of {total} rescued` shows (`role="status"`, `pointer-events: none`) and hides after `CATCH_TOAST_MS`. The button `Leave party` is always rendered and enabled, calls `onLeave` on click.

- [ ] **Step 1: Write failing tests** (fake timers): no toast at `rescued=0`; rerender `rescued=1,total=3` shows `Caught! 1 of 3 rescued` with `getByRole('status')`; rerender `rescued=2` shows `2 of 3` and advancing `CATCH_TOAST_MS` - 1 keeps it, advancing 1 more removes it; a second catch 1 s into the first resets the timeout (still visible `CATCH_TOAST_MS` after the second); button click calls `onLeave` once; button is focusable and Enter/Space (userEvent keyboard) activate it (AC7-9, 13).
- [ ] **Step 2: Run** `pnpm test src/ui/ClubHud.test.tsx`. Expected: FAIL (module missing).
- [ ] **Step 3: Implement** `ClubHud` with `useEffect` keyed on `rescued` that sets visible and a cleared-on-cleanup timeout; add config value and styles.
- [ ] **Step 4: Run** same command. Expected: PASS; `pnpm lint`.
- [ ] **Step 5: Commit** `feat(ui): ClubHud toast and Leave party button`; checkpoint + push.

### Task 3: Wire into `ClubRun`, stabilise placement, hint

**Files:**
- Modify: `src/ui/Views.tsx` (`ClubRun`, lines ~84-99), `src/scene/ClubMap.tsx` (line ~27 `placed` memo), hint string in `ClubRun`
- Test: `src/App.flow.test.tsx` (mocked `ClubMap`; add a new test file `src/ui/ClubRun.test.tsx` only if the flow helpers get unwieldy)

**Interfaces:**
- Consumes: `ClubHud` (Task 2), `leaveClub` (Task 1).
- Produces: `ClubRun` renders `<ClubHud rescued={total - inClub.length} total={total} onLeave={() => dispatch({ type: 'leaveClub' })} />` where `total = useRef(inClub.length).current` captured at mount (ClubRun is keyed per cycle/seed). Desktop hint: `The rabbits are at the party! Follow the glowing trail, then press E or click to grab. You can leave the party any time.`; touch hint gets the same trailing sentence.

- [ ] **Step 1: Write failing tests** in the App flow style (get to club with 3 rabbits via the existing steps; mocked ClubMap offers `catch <tier>` buttons):
  - `Leave party` button visible and enabled on club entry; footer link present; hint contains "leave the party" (AC7, 12).
  - Click `catch basic`: `Caught! 1 of 3 rescued` in `role=status`, still on club view; then `catch normal`: `2 of 3` (AC8).
  - Click Leave after one catch: result screen shown, outcome "some" copy; Continue starts search (not care).
  - Catch all 3: result with "You did it", no console errors (Review Focus); Continue -> care (AC11).
  - Open the Esc menu (see how `paused` is toggled in `EscMenu`/context; press Escape): menu is shown and its Resume works; after resume, Leave party works (AC10).
  - Placement stability: in `src/scene/ClubMap` add a pure exported helper only if needed; otherwise assert in `club.test.ts` that `placeClubRabbits(seed, ['basic','normal','epic'])` positions for remaining tiers equal those from the full list (if this fails, placement depends on list length, which drives the fix below).
- [ ] **Step 2: Run** `pnpm test src/App.flow.test.tsx`. Expected: new tests FAIL.
- [ ] **Step 3: Implement** the `ClubRun` wiring and hint text. In `ClubMap`, compute `placed` once from the party-start list (`useRef` of the initial `inClub`) so remaining rabbits keep positions after a catch; keep rendering/catch logic based on current `inClub`. Verify `ClubMap` doesn't reset its catch state when `inClub` shrinks (read lines 26-110).
- [ ] **Step 4: Run** `pnpm test`. Expected: all PASS.
- [ ] **Step 5: Commit** `feat(ui): catch feedback and Leave party in club`; checkpoint + push.

### Task 4: Full verification

- [ ] **Step 1: Run** `pnpm lint && pnpm typecheck && pnpm test && pnpm build`. Expected: all succeed.
- [ ] **Step 2:** Write `docs/asdlc/work/issue-7/verify.md` mapping AC1-13 to tests; note under "Needs human" in progress.md that real 3D catch feel needs a browser check (none here).
- [ ] **Step 3: Commit** `docs: verify issue 7`; checkpoint + push.

## Self-review
- AC1-6, 11 -> Task 1; AC7-9, 13 -> Task 2; AC10, 12 and placement risk -> Task 3. "Last rabbit auto-result" bug-investigation risk is covered by Task 3's catch-all test.
