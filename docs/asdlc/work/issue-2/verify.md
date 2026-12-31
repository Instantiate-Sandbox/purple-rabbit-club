# Verify — issue #2

Commands run (all pass): `pnpm lint`, `pnpm typecheck`, `pnpm test` (20 files, 90 tests), `pnpm build` (dist uses `/purple-rabbit-club/assets/`).

## AC → test mapping
| AC | Covered by |
|---|---|
| 1 intro once | `ui/menus.test.tsx` (Intro skip), `App.flow.test.tsx` (intro once), `logic/save.test.ts` |
| 2 map/difficulty/hidden | `ui/menus.test.tsx` (MapPicker), `logic/game.test.ts` (startSearch), `scene/hiding.test.ts` |
| 3 timer range ≤300 | `logic/timer.test.ts` |
| 4 adopt | `logic/game.test.ts`, `scene/controls.test.ts` (nearest); E/click wiring in `SearchScene.tsx` (visual check needed) |
| 5,6 expiry / care | `logic/game.test.ts` |
| 7,8 care / escape | `logic/care.test.ts`, `ui/CareHud.test.tsx`, `logic/game.test.ts` |
| 9–11 club outcomes | `logic/game.test.ts`, `logic/club.test.ts` |
| 12 reseed | `logic/game.test.ts`, `scene/hiding.test.ts` |
| 13 Esc pause | `App.flow.test.tsx`, `state/useCountdown.test.tsx` |
| 14,15 avatar/unlocks | `ui/menus.test.tsx`, `logic/unlocks.test.ts` |
| 16 shop | `logic/economy.test.ts`, `ui/menus.test.tsx` |
| 17 autosave/restore | `logic/save.test.ts`, `App.flow.test.tsx` |
| 18 slots | `ui/menus.test.tsx`, `logic/save.test.ts` |
| 19 corrupt saves | `logic/save.test.ts`, `ui/menus.test.tsx` |
| 20 controls/fullscreen | `scene/controls.test.ts` |
| 21 footer | `ui/Footer.test.tsx`, `App.test.tsx` |
| 22 build/base | `pnpm build` output; workflows in `docs/asdlc/work/issue-2/workflows/` |
| 23 no assets | `assets-policy.test.ts` |
| 24 WebGL fallback | `ui/WebGLGate.test.tsx`, `App.test.tsx` |
| 25 contrast | `theme/palette.test.ts` |

## Needs human
- Copy `docs/asdlc/work/issue-2/workflows/{deploy,ci}.yml` to `.github/workflows/` (the bot token cannot push workflow files), and set Pages source to "GitHub Actions".
- Visual WebGL check (scene, movement feel, Club catch challenge, hotel look) needs a real browser; r3f components are untested by design.
- Real-device performance on low-end school machines.
- Known simplifications: reloading mid-search restarts that search's timer; the 3D scene's hit areas/tuning are unplaytested.
