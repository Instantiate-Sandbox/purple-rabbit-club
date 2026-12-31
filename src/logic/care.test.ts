import { careRequired, doCare } from './care';
import { initialState } from './game';

test('feed with no food refused', () => {
  const s = { ...initialState(1), inventory: { food: 0, water: 2 } };
  const r = doCare(s, 'feed');
  expect(r.ok).toBe(false);
  expect(r.message).toMatch(/food/i);
  expect(r.state).toEqual(s);
});
test('feed raises hunger and uses food; count increments', () => {
  const s = initialState(1);
  const r = doCare(s, 'feed');
  expect(r.state.care.hunger).toBeGreaterThan(s.care.hunger);
  expect(r.state.inventory.food).toBe(s.inventory.food - 1);
  expect(r.state.care.count).toBe(1);
});
test('pet and play raise happiness, keep inventory', () => {
  const s = initialState(1);
  for (const k of ['pet', 'play'] as const) {
    const r = doCare(s, k);
    expect(r.state.care.happiness).toBeGreaterThan(s.care.happiness);
    expect(r.state.inventory).toEqual(s.inventory);
  }
});
test('bars clamp at 100', () => {
  const s = { ...initialState(1), care: { count: 0, hunger: 95, happiness: 100 } };
  expect(doCare(s, 'feed').state.care.hunger).toBe(100);
});
test('careRequired reduces with upgrades, min 6', () => {
  expect(careRequired({ upgrades: [] })).toBe(12);
  expect(careRequired({ upgrades: [1] })).toBe(10);
  expect(careRequired({ upgrades: [1, 2, 3] })).toBe(6);
});
