# Verify: issue 5

Commands run on branch asdlc/issue-5: `pnpm lint`, `pnpm typecheck`, `pnpm test` (29 files, 137 tests), `pnpm build`. All pass.

## AC to test map
| AC | Covered by |
|---|---|
| 1-3, 5-9 (pane, copy per phase, H toggle, persistence, typing guard, unmount when hidden) | `src/ui/Instructions.test.tsx`, `src/ui/instructions.test.ts`, `src/logic/ui-pref.test.ts` |
| 4 (touch copy) | `instructions.test.ts`, `Instructions.test.tsx` (touch mode) |
| 10-11 (touch pad, Grab, release on cancel/unmount) | `src/ui/TouchControls.test.tsx`, `menus.test.tsx` (Controls card in touch mode) |
| 12 (keyboard/mouse unchanged) | `src/scene/controls.test.ts` (unchanged, passing) |
| 13-14, 16 (twilight scene, toon, rounded shapes, rabbit tiers) | `src/scene/scene-art.test.ts`, `src/scene/rabbitStyle.test.ts` |
| 15, 17 (reduced motion, budgets, AA contrast incl. pane over backgrounds) | `src/scene/motion.test.ts`, `src/theme/palette.test.ts` |
| 18 (footer on every screen) | `src/App.footer.test.tsx`, `Footer.test.tsx` |
| 19-20 (no assets, commands pass) | `src/assets-policy.test.ts`, command runs above |

## Needs human
- Visual check of the toon/glow/sky look and per-map palettes (no browser in the worker).
- Pane vs HUD overlap on real devices and narrow screens (pane sits at `top: var(--hud-top-offset)`, 56px).
- Touch pad feel on iPad/iPhone.
- The "keyboard + mouse only" rule in CLAUDE.md is relaxed for touch devices (touch-only pad/Grab); flag in the PR.
