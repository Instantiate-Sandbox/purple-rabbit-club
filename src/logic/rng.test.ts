import { makeRng, nextSeed } from './rng';

test('same seed gives same sequence', () => {
  const a = makeRng(5), b = makeRng(5);
  expect([a(), a(), a()]).toEqual([b(), b(), b()]);
});
test('values in [0,1)', () => {
  const r = makeRng(9);
  for (let i = 0; i < 100; i++) { const v = r(); expect(v).toBeGreaterThanOrEqual(0); expect(v).toBeLessThan(1); }
});
test('nextSeed differs', () => {
  for (const s of [0, 1, 42, 4294967295]) expect(nextSeed(s)).not.toBe(s);
});
