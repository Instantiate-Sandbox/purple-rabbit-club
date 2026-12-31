import { motionEnabled, particleStep } from './motion';

const orig = window.matchMedia;
afterEach(() => { window.matchMedia = orig; });
test('reduced motion disables', () => {
  window.matchMedia = ((q: string) => ({ matches: q.includes('reduce'), media: q })) as never;
  expect(motionEnabled()).toBe(false);
});
test('no preference enables; missing matchMedia enables', () => {
  window.matchMedia = ((q: string) => ({ matches: false, media: q })) as never;
  expect(motionEnabled()).toBe(true);
  (window as { matchMedia?: unknown }).matchMedia = undefined;
  expect(motionEnabled()).toBe(true);
});
test('particleStep', () => {
  expect(particleStep(1, 2, 0.5, false)).toBe(1);
  expect(particleStep(1, 2, 0.5, true)).toBe(2);
});
