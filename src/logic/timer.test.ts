import { SEARCH_RANGES } from '../config';
import { makeRng } from './rng';
import { drawSearchSeconds, tick } from './timer';
import type { Difficulty } from './types';

test.each(['easy', 'challenging', 'impossible'] as Difficulty[])('%s draws stay in range and <=300', (d) => {
  const [min, max] = SEARCH_RANGES[d];
  for (let seed = 0; seed < 200; seed++) {
    const v = drawSearchSeconds(d, makeRng(seed));
    expect(v).toBeGreaterThanOrEqual(min);
    expect(v).toBeLessThanOrEqual(Math.min(max, 300));
  }
});
test('edge rand values stay in range', () => {
  expect(drawSearchSeconds('easy', () => 0.999999999)).toBeLessThanOrEqual(300);
  expect(drawSearchSeconds('easy', () => 0)).toBe(180);
});
test('paused tick leaves timer unchanged', () => {
  const t = { remaining: 50, total: 60 };
  expect(tick(t, 5, true)).toEqual(t);
});
test('tick decrements and clamps at 0', () => {
  expect(tick({ remaining: 3, total: 10 }, 1, false).remaining).toBe(2);
  expect(tick({ remaining: 1, total: 10 }, 5, false).remaining).toBe(0);
});
