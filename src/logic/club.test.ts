import { CLUB_SPOTS } from '../scene/maps';
import { attemptCatch, placeClubRabbits, startCatch } from './club';
import type { RabbitTier } from './types';

const tiers: RabbitTier[] = ['basic', 'normal', 'epic'];
test('rabbits and decoys occupy distinct positions', () => {
  for (let s = 0; s < 20; s++) {
    const { rabbits, decoys } = placeClubRabbits(s, tiers);
    const all = [...tiers.map((t) => String(rabbits[t])), ...decoys.map(String)];
    expect(new Set(all).size).toBe(all.length);
    expect(decoys.length).toBe(CLUB_SPOTS.length - 3);
  }
});
test('works with a subset of rabbits', () => {
  expect(Object.keys(placeClubRabbits(1, ['epic']).rabbits)).toEqual(['epic']);
  expect(placeClubRabbits(1, []).rabbits).toEqual({});
});
test('caught after trail then interact in time', () => {
  let c = startCatch(1000, 2);
  c = attemptCatch(c, 'interact', 1100);
  expect(c.status).toBe('following'); // too early
  c = attemptCatch(c, 'trail', 1200);
  c = attemptCatch(c, 'trail', 1300);
  c = attemptCatch(c, 'interact', 1400);
  expect(c.status).toBe('caught');
});
test('late interact escapes and stays escaped', () => {
  let c = startCatch(0, 1, 1000);
  c = attemptCatch(c, 'trail', 100);
  c = attemptCatch(c, 'interact', 5000);
  expect(c.status).toBe('escaped');
  expect(attemptCatch(c, 'interact', 5001).status).toBe('escaped');
});
