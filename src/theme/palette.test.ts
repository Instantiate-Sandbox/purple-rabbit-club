import { contrastRatio } from './contrast';
import { uiPairs } from './palette';

test('contrast math', () => {
  expect(contrastRatio('#000', '#fff')).toBeCloseTo(21, 0);
  expect(contrastRatio('#fff', '#fff')).toBeCloseTo(1, 5);
});
test.each(uiPairs)('pair %s on %s meets AA', (fg, bg) => {
  expect(contrastRatio(fg, bg)).toBeGreaterThanOrEqual(4.5);
});
