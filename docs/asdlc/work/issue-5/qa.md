## Context
- Game is a static r3f app (React+Vite+TS); phases: menu, search, care, club, result (src/logic/game.ts).
- Existing theme in src/theme/palette.ts, contrast.ts and theme.css (AA contrast tested).
- Constraints: no external assets, no network, keyboard + mouse only, footer on every screen.
- Issue gives art goals but no palette or mood, and no performance budget.

## Round 1 · 2026-12-31
Q1.1 [blocking] What overall art direction should we use?
  Proposed default: Dreamy twilight storybook: purple-to-pink gradient sky, soft stars and fireflies, rounded smooth shapes, warm glowing lights, painterly toon shading.

Q1.2 [blocking] Which phases get instruction text?
  Proposed default: Every phase (menu, search, care, club, result), each with 1 to 3 short plain-language lines naming the keys/mouse actions.

Q1.3 [blocking] How is the instructions pane shown and hidden?
  Proposed default: Shown by default, toggled with the H key or a "?" button; choice remembered in localStorage as prc:v1:ui.

Q1.4 [nice-to-know] Where should the pane sit on screen?
  Proposed default: Bottom-left corner, about 320px wide, around 70% opaque with dark text on a light panel, kept clear of the HUD and footer.

Q1.5 [nice-to-know] Should particles and effects be reducible?
  Proposed default: Yes, honour prefers-reduced-motion by turning off drifting particles and animated sky; keep a modest particle count for low-end laptops.

Q1.6 [nice-to-know] Should the rabbits and avatar be restyled too?
  Proposed default: Yes, rounder softer forms with glow accents, keeping the tier colours distinguishable.

## Answers
Q1.1: Dreamy twilight storybook: purple-to-pink gradient sky, soft stars and fireflies, rounded smooth shapes, warm glowing lights, painterly toon shading. (proposed default accepted)
Q1.2: Every phase (menu, search, care, club, result), each with 1 to 3 short plain-language lines naming the keys/mouse actions. (proposed default accepted)
Q1.3: Shown by default, toggled with the H key or a "?" button; choice remembered in localStorage as prc:v1:ui. Just ensure there's an instruction on how to hdide it.
Q1.4: Top right corner I think (but you figure out the best layout), about 320px wide, around 70% opaque with dark text on a light panel, kept clear of the HUD and footer. Also this app might be running on iPad and iPhone without a keyboard so need to update the controls based on the more in setup
Q1.5: Yes, honour prefers-reduced-motion by turning off drifting particles and animated sky; keep a modest particle count for low-end laptops. (proposed default accepted)
Q1.6: Yes, rounder softer forms with glow accents, keeping the tier colours distinguishable. (proposed default accepted)

## Decisions to carry into spec
- Pane top-right (layout is the designer's call), ~320px, ~70% opaque, dark text on light panel; must not overlap HUD/footer.
- Pane must state how to hide it. Touch devices (iPad/iPhone, no keyboard): detect touch/coarse pointer and show touch-appropriate control text; pane toggle via "?" button works by tap.

READY
