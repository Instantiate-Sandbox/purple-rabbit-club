import { contrastRatio } from './contrast';
import { uiPairs } from './palette';

test('contrast math', () => {
  expect(contrastRatio('#000', '#fff')).toBeCloseTo(21, 0);
  expect(contrastRatio('#fff', '#fff')).toBeCloseTo(1, 5);
});
test.each(uiPairs)('pair %s on %s meets AA', (fg, bg) => {
  expect(contrastRatio(fg, bg)).toBeGreaterThanOrEqual(4.5);
});

import { readFileSync } from 'node:fs';
import { composite } from './contrast';
import { DARKEST_SKY, PANE_BG, palette } from './palette';
import { MAP_DEFS } from '../scene/maps';
import { PARTICLE_COUNT, STAR_COUNT } from '../config';

test('pane text over translucent bg meets AA over darkest and lightest backgrounds', () => {
  const bgs = [DARKEST_SKY, palette.white, ...Object.values(MAP_DEFS).flatMap((d) => [d.twilight.skyTop, d.twilight.skyBottom])];
  for (const bg of bgs) expect(contrastRatio(palette.ink, composite(PANE_BG.color, PANE_BG.alpha, bg))).toBeGreaterThanOrEqual(4.5);
});
test('particle and star budgets', () => {
  expect(PARTICLE_COUNT).toBeLessThanOrEqual(80);
  expect(STAR_COUNT).toBeLessThanOrEqual(200);
});
test('css disables motion for reduced-motion users', () => {
  const css = readFileSync('src/theme/theme.css', 'utf8');
  expect(css).toMatch(/prefers-reduced-motion:\s*reduce/);
  expect(css).toMatch(/animation:\s*none\s*!important/);
});
