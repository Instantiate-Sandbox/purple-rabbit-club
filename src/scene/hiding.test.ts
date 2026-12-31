import { MAP_DEFS } from './maps';
import { pickHidingSpots } from './hiding';
import type { RabbitTier } from '../logic/types';

const tiers: RabbitTier[] = ['basic', 'normal', 'epic'];
test('same seed same spots; different seed different', () => {
  expect(pickHidingSpots('forest', 5, tiers)).toEqual(pickHidingSpots('forest', 5, tiers));
  const diffs = [2, 3, 4, 5].filter((s) => JSON.stringify(pickHidingSpots('forest', s, tiers)) !== JSON.stringify(pickHidingSpots('forest', 1, tiers)));
  expect(diffs.length).toBeGreaterThan(0);
});
test('epic is from hard list; spots distinct', () => {
  for (let seed = 0; seed < 30; seed++) {
    const r = pickHidingSpots('caves', seed, tiers);
    expect(MAP_DEFS.caves.hard.map(String)).toContain(String(r.epic));
    expect(new Set(tiers.map((t) => String(r[t]))).size).toBe(3);
  }
});
test('only requested tiers are hidden', () => {
  expect(Object.keys(pickHidingSpots('town', 1, ['epic']))).toEqual(['epic']);
  expect(pickHidingSpots('town', 1, [])).toEqual({});
});
test('fewer spots than rabbits reuses without crashing', () => {
  const r = pickHidingSpots('meadow', 1, tiers, { easy: [[1, 0, 1]], hard: [[2, 0, 2]] });
  expect(r.basic).toEqual([1, 0, 1]);
  expect(r.normal).toEqual([1, 0, 1]);
  expect(pickHidingSpots('meadow', 1, tiers, { easy: [], hard: [] }).epic).toBeDefined();
});
