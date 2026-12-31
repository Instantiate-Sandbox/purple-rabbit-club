# Spec: issue #7, catching a rabbit at the party gives no feedback and no way out

## Goal
When several rabbits are at the party, catching one currently changes nothing visible. The player stays in the club until the timer ends or every rabbit is caught, which reads as "stuck". Give clear catch feedback ("Caught! n of m rescued"), a visible "Leave party" button that ends the party at any time, and keep the automatic move to the result screen once the last rabbit is caught. Applies to all tiers.

## Scope
- `src/logic/game.ts`: new `leaveClub` action; `finishClub` reused.
- `src/ui/Views.tsx` (`ClubRun`): rescued counter state, toast, "Leave party" button.
- New small UI component `src/ui/ClubHud.tsx` (toast + button) so it is testable without r3f.
- `src/scene/ClubMap.tsx`: only if needed to keep catch state stable when `inClub` shrinks (see Risks).
- Tests for logic and UI.

## Non-goals
- No new game phases or screens; the existing `result` screen is the "next mode".
- No change to timers, economy, win coins, or rabbit placement rules.
- No new storage keys; persistence stays under `prc:v1:*` via existing save flow.

## Behaviour summary
- Catch with rabbits still at the party: stay in club, show toast "Caught! n of m rescued".
- Catch of the last rabbit at the party: go to `result` (existing).
- "Leave party" at any time: ends the party. Rabbits still at the party become `lost`. Outcome is `win` (all 3 home), `some` (1-2 home) or `none` (0 home), as `finishClub` already computes.
- On `result`, Continue uses the existing `continueCycle`: with all 3 home it goes to care (look after them until one escapes, then back into the maze); otherwise a new search.

## Acceptance criteria
1. Given phase `club` with 2+ rabbits at `club`, when `retrieve` is dispatched for one, then that rabbit is `home`, the phase stays `club`, and the others stay `club`. (logic)
2. Given phase `club` with exactly one rabbit at `club`, when it is retrieved, then phase becomes `result` with outcome `win`, `some` or `none` per rabbits at home (win awards `WIN_COINS`). (logic, regression)
3. Given phase `club`, when `leaveClub` is dispatched with no rabbit caught, then phase is `result`, `lastOutcome` is `none`, and all `club` rabbits are `lost`. (logic)
4. Given phase `club` with 1 rabbit caught and others still at the party, when `leaveClub` is dispatched, then phase is `result`, outcome `some`, caught rabbit stays `home`, the rest are `lost`. (logic)
5. Given phase other than `club`, when `leaveClub` is dispatched, then state is unchanged. (logic)
6. Given the same behaviour for each tier, when each of basic, normal and epic is retrieved or left behind, then criteria 1-4 hold. (logic, parameterised over `TIERS`)
7. Given the club view, then a button labelled "Leave party" is visible and enabled from the start; when clicked, `leaveClub` is dispatched. (component)
8. Given the club view with m rabbits at the party at the start, when the first is caught and others remain, then a toast shows "Caught! 1 of m rescued"; after a second catch it shows "2 of m rescued". m is the count at the start of the party, not the shrinking remaining count. (component)
9. Given a catch toast is showing, then it is announced to assistive tech (`role="status"`) and disappears on its own after a few seconds (config tunable in `src/config.ts`) without blocking input. (component, fake timers)
10. Given the club is paused (Esc menu), then the Leave party button does not leave the player stuck: the pause menu still works and the button works once resumed. (component)
11. Given a win result where all 3 rabbits are home, when Continue is pressed, then phase is `care` (existing behaviour, covered by a regression test).
12. Given the club view, then the footer "An Instantiate app" link is still present and the hint text mentions the Leave party button. (component)
13. Keyboard + mouse: the button is focusable and activates by click or Enter/Space; touch controls unaffected. (component)

## UX notes
- HUD: "Leave party" button placed top-right near the timer, styled like existing HUD buttons in the twilight palette. No external assets.
- Toast: centred near the top, text "Caught! 2 of 3 rescued", short fade, `role="status"`.
- Hint line updated: "...press E or click to grab. You can leave the party any time."
- Empty/error: none; failed catch attempts keep current behaviour (catch state in `ClubMap`).
- Result screen: unchanged; shows outcome and Continue/Shop.

## Data and API changes
- `GameAction` gains `{ type: 'leaveClub' }`. No state shape change, no migration, no endpoints.
- Rescued count is derived in the UI: `total - remaining` where `total` is captured when `ClubRun` mounts (it is keyed per cycle/seed). Alternatively derive from `home` count minus rabbits that were home before; pick the simplest.
- New config value `CATCH_TOAST_MS` in `src/config.ts`.

## Security and privacy
No network calls, no new storage, no user text input. No impact.

## Risks and open assumptions
- Assumption: the reported "stuck" is the multi-rabbit case with no feedback. If the result screen is not reached even when the last rabbit is caught, that is a separate bug. During implementation, add a test for this and investigate.
- `ClubRun` passes a freshly built `inClub` array each render, and `ClubMap` memoises placement on it, so rabbit positions and catch state may be recomputed after a catch. Memoise `inClub` (by joined key) or make `ClubMap` keep placement stable for the party's lifetime; add a test if testable (placement is pure in `club.ts`).
- Leaving early loses uncaught rabbits permanently for the cycle (as "lost" today); this matches the accepted answer.
- No browser here, so the 3D scene is verified only by unit/component tests with `ClubMap` mocked. Real catch feel needs a human check.

## Repos touched and order of work
Only purple-rabbit-club. Order: (1) `leaveClub` reducer + tests, (2) `ClubHud` component + tests, (3) wire into `ClubRun`, stabilise `inClub`, (4) hint text, config, regression test for Continue to care.
