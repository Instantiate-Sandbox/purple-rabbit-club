# Purple Rabbit Club

Static 3D browser game (React + Vite + TS, react-three-fiber). Hosted on GitHub Pages at base `/purple-rabbit-club/`.

## Commands
`pnpm install`, `pnpm lint`, `pnpm typecheck`, `pnpm test`, `pnpm build`.

## Layout
- `src/logic/` framework-free rules (RNG, timers, state machine, economy, save). Unit tested.
- `src/ui/` React menus/HUD. `src/scene/` thin r3f components (mocked in tests).
- `src/config.ts` all tunables (timer ranges, prices).

## Rules
- No external assets (images/audio/fonts/models), no network calls, no third-party scripts. Art is generated in code.
- Footer "An Instantiate app" -> https://instantiate.com.au/apps on every screen.
- localStorage keys `prc:v1:*`. Slot names are text only, max 24 chars.
- Search time never above 300 s. Keyboard + mouse only.
- No browsers in the worker: tests are unit/component (jsdom).
