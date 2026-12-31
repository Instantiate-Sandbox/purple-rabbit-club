import { initialState } from './game';
import { buy } from './economy';

const s = (coins: number) => ({ ...initialState(1), coins });

test('exact price succeeds leaving 0', () => {
  const r = buy(s(1), { kind: 'food', id: 'food' });
  expect(r.ok).toBe(true);
  expect(r.state.coins).toBe(0);
  expect(r.state.inventory.food).toBe(initialState(1).inventory.food + 1);
});
test('price-1 refused, state unchanged', () => {
  for (const item of [
    { kind: 'cosmetic', id: 'crown' },
    { kind: 'upgrade', id: '1' },
  ] as const) {
    const price = item.kind === 'upgrade' ? 3 : 2;
    const before = s(price - 1);
    const r = buy(before, item);
    expect(r.ok).toBe(false);
    expect(r.state).toEqual(before);
  }
});
test('upgrades in order and not twice', () => {
  expect(buy(s(20), { kind: 'upgrade', id: '2' }).ok).toBe(false);
  let r = buy(s(20), { kind: 'upgrade', id: '1' });
  expect(r.ok).toBe(true);
  expect(buy(r.state, { kind: 'upgrade', id: '1' }).ok).toBe(false);
  r = buy(r.state, { kind: 'upgrade', id: '2' });
  expect(r.ok).toBe(true);
  expect(r.state.coins).toBe(20 - 3 - 5);
});
test('cosmetic cannot be bought twice', () => {
  const r = buy(s(10), { kind: 'cosmetic', id: 'crown' });
  expect(buy(r.state, { kind: 'cosmetic', id: 'crown' }).ok).toBe(false);
});
