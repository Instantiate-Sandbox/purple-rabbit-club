# Purple Rabbit Club

A 3D browser game for ages 5–13: find three hidden rabbits, look after them in their hotel, then bring them back from the Purple Rabbit Club to earn coins. An Instantiate app.

Built with React, Vite, TypeScript and react-three-fiber. Static files only, no backend. All art is made in code.

## Run
```
pnpm install
pnpm dev        # local dev server
pnpm test       # unit and component tests
pnpm lint && pnpm typecheck && pnpm build
```

## Controls
WASD / arrows to move, drag the mouse to look, E or click to grab, Esc for the menu, press F twice to toggle fullscreen.

## Deploy (GitHub Pages)
Pushing to `main` builds and deploys through `.github/workflows/deploy.yml`.
1. In the repo settings, Pages → Source: **GitHub Actions**.
2. The site is served at `/purple-rabbit-club/` (Vite `base`).

Note: the workflow files (`deploy.yml`, `ci.yml`) were added under `docs/asdlc/work/issue-2/workflows/` because the automation could not push to `.github/workflows`. Copy them to `.github/workflows/`.

Tunable values (timer ranges, prices, upgrades) live in `src/config.ts`.
