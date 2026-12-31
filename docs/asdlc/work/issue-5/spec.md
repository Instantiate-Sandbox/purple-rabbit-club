# Spec: issue 5 · Artistic overhaul + instructions pane

## Goal
Replace the plain, blocky look of Purple Rabbit Club with a "dreamy twilight storybook" style (purple-to-pink gradient sky, soft stars and fireflies, rounded smooth shapes, warm glowing lights, painterly toon shading) across the 3D scene, menus, HUD and intro, all generated in code. Add a light, semi-transparent, hideable instructions pane that tells kids what to do in each phase, with wording that adapts to touch devices (iPad/iPhone) that have no keyboard.

## Scope
1. **Scene art** (`src/scene/*`): gradient sky dome (shader-free or small inline shader/canvas texture generated in code), stars, fireflies (instanced points, modest count), warm point lights, toon (`MeshToonMaterial` with a generated gradient map) shading, soft fog, rounded decor per map (rounded trees/bushes/houses with smooth geometry, no hard cubes), softer ground.
2. **Characters**: restyle rabbits (`RabbitMesh`) and `Avatar` with rounder forms and glow accents; tiers stay distinguishable (colour + glow/size cues, not colour alone).
3. **UI style** (`src/theme/*`, `src/ui/*`): refreshed palette tokens, gradients, rounded cards, soft glows on menus, HUD, CareHud, intro, result, shop; same style everywhere. All text pairs added to `uiPairs` and AA-tested.
4. **Instructions pane** (`src/ui/Instructions.tsx`, `src/ui/instructions.ts` copy table): per phase (menu, search, care, club, result), 1-3 short lines.
5. **Input mode**: detect touch (`(pointer: coarse)` / no hover) and show touch wording; add an on-screen move pad and Grab button during search/club for touch mode only (feeds the same key set as `useKeys`; keyboard/mouse unchanged).
6. **Reduced motion**: `prefers-reduced-motion` disables drifting particles, firefly motion and animated sky; static stars stay.
7. Footer "An Instantiate app" stays on every screen.

## Non-goals
- New gameplay, balance, timers, economy, save format changes.
- External assets/audio/fonts/models, network calls, third-party scripts.
- Browser/visual regression tests (not available in the worker).
- Gamepad support; rebinding keys.

## Acceptance criteria
Instructions pane
1. Given any phase in {menu, search, care, club, result}, when the app renders in desktop mode, then the pane shows 1 to 3 non-empty lines for that phase naming the relevant keys/mouse actions (search mentions W A S D/arrows, drag to look, E or click to grab, Esc).
2. Given the pane is visible and the phase changes, when the new phase renders, then the text updates to that phase's copy.
3. Given first load with no saved preference, then the pane is visible and contains a line telling how to hide it ("Press H or click × to hide").
4. Given the pane is visible, when the user presses H (not while typing in an input, e.g. the slot-name field) or clicks the close button, then it hides and a small "?" button remains; pressing H or clicking "?" shows it again.
5. Given the user hides the pane, when the app reloads, then it stays hidden; the choice is stored in localStorage key `prc:v1:ui` (JSON, `{instructionsVisible: boolean}`); corrupt or unavailable storage falls back to visible and never throws.
6. Given touch mode (coarse pointer, no hover), then the copy uses touch wording (e.g. "Drag the pad to move", "Drag to look", "Tap a rabbit or the Grab button") and never mentions keys other than none; the hide hint says "Tap × to hide" and "?" tap shows it.
7. Given the pane renders, then it is a fixed-position panel in the top-right, max-width 320px, background about 70% opaque light with dark text, `role="complementary"` with an accessible name, does not overlap the footer, and the text/background pair meets WCAG AA 4.5:1 (checked against the effective composited colour on the darkest sky colour).
8. Given the pane is visible, then it is `pointer-events` safe: clicks on the canvas outside the pane still reach the scene, and the pane never takes keyboard focus away from gameplay keys (H toggle works without focus on the pane).
9. Given the pane is hidden and a screen reader user navigates, then the hidden content is not in the accessibility tree (not just visually hidden).

Touch controls
10. Given touch mode in search or club, then an on-screen move pad and Grab button render; pressing a pad direction adds the matching key (`w/a/s/d`) to the held-key set, releasing (pointerup/cancel/leave) removes it; Grab triggers the same action as E.
11. Given desktop mode, then the move pad and Grab button are not rendered.
12. Given the existing `stepMovement`/`nearestInteractable` tests, then they still pass unchanged.

Art
13. Given each map (meadow, plus the others in `MAP_DEFS`), when the scene component renders with mocked r3f, then it uses toon/soft materials and no `boxGeometry` for decor (houses use rounded geometry), and sky/fog colours come from a new per-map twilight palette in `maps.ts`.
14. Given the world renders, then the particle/firefly count is at most `config.PARTICLE_COUNT` (default 80) and stars at most `config.STAR_COUNT` (default 200); both are in `src/config.ts`.
15. Given `prefers-reduced-motion: reduce`, then the animated sky and drifting particle updates are disabled (pure function `particleStep`/`motionEnabled` returns no movement) and CSS animations/transitions are off via a media query.
16. Given the three rabbit tiers, then `RabbitMesh` gives each a distinct colour and a distinct non-colour cue (size or crest/glow), covered by a unit test over a tier-style table.
17. Given the theme palette, then every foreground/background pair in the refreshed `uiPairs` meets 4.5:1 (existing palette test extended), including pane text and HUD text on gradient backgrounds (tested against the worst-case gradient stop).
18. Given every phase screen (menu, new game, slots, map picker, avatar, shop, search, care, club, result, WebGL fallback), then the footer link to `https://instantiate.com.au/apps` is present.
19. Given the asset policy test, then it still passes: no image/audio/font/model imports or URLs, no `fetch`/network calls introduced.
20. Given `pnpm lint`, `typecheck`, `test`, `build`, then all pass.

## UX notes
- Pane: top-right under any existing top-right HUD element; if HUD occupies that corner, HUD stays in place and the pane offsets below it (layout decided in plan; verify no overlap in jsdom by shared CSS variables, visually flagged for a human).
- Small screens (<480px): pane width `min(320px, 100vw - 24px)`, font >= 14px, tap targets >= 44px.
- States: visible, hidden (shows "?"), touch vs desktop copy. No loading/error states; WebGL-unsupported fallback screen gets the theme but no pane.
- Esc menu and modal overlays sit above the pane (z-order).
- Menu screens keep the existing static `Controls` card; it is updated to mode-aware text via the same copy table to avoid duplication.

## Data and API changes
- New localStorage key `prc:v1:ui` `{instructionsVisible}` through `storage.ts` wrappers. No save-slot or migration changes. No endpoints.
- New config: `PARTICLE_COUNT`, `STAR_COUNT`.

## Security and privacy
No network, no new dependencies expected, no PII. Only a UI boolean is persisted. Slot-name rules unchanged (text only, max 24).

## Risks and open assumptions
- Assumes the CLAUDE.md rule "keyboard + mouse only" is relaxed for touch only to the extent of a move pad and Grab button, per Q1.4 (iPad/iPhone). Flag in PR.
- Toon look and glow cannot be visually verified in the worker (no browser); visual quality needs a human check. Listed under Needs human at verify time.
- Performance on low-end laptops/phones: mitigated by instancing, capped counts, no postprocessing, no shadow maps.
- Contrast on gradients is checked at worst-case stops only; the 3D scene behind the pane varies.
- Touch detection by media query may misjudge hybrid devices; a first keydown switches to desktop copy.

## Repos and order of work
Only the home repo. Order: (1) theme tokens + contrast tests; (2) copy table + input-mode hook + storage pref + Instructions pane + tests; (3) touch pad; (4) scene (sky, lights, toon, decor, particles, reduced motion); (5) rabbits/avatar; (6) restyle menus/HUD/intro; (7) verify.
