# Verify: issue #7

`pnpm lint`, `pnpm typecheck`, `pnpm test` (30 files, 153 tests, re-run in verify phase) and `pnpm build` all pass.

| AC | Covered by |
|---|---|
| 1-6, 11 (retrieve per tier, win/some/none outcomes, leaveClub, no-op outside club, care after win) | `src/logic/game.test.ts` |
| 7-9, 13 (toast text, update, timeout, button click/keyboard) | `src/ui/ClubHud.test.tsx` |
| 7, 8, 10, 12 (button on entry, hint, footer link, toast in club, leave after pause menu, last catch -> result -> care, no console errors) | `src/App.flow.test.tsx` |

Placement stability is a structural fix in `ClubMap` (positions computed from the party-start list); no automated test, since the scene is mocked.
