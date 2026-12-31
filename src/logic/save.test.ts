import { createSlot, deleteSlot, isIntroSeen, listSlots, loadSlot, markIntroSeen, migrate, renameSlot, sanitizeName, saveSlot } from './save';

const av = { preset: 'fox', color: '#7e22ce', hat: null };
beforeEach(() => localStorage.clear());

test('round trip', () => {
  const s = { ...createSlot('Ann', av, 'easy', 1000), coins: 9, epicFinds: 4, upgrades: [1], unlockedCosmetics: ['crown'] };
  expect(saveSlot(s)).toBe(true);
  expect(loadSlot(s.id)).toEqual(s);
});
test('migrate rejects bad data', () => {
  const good = createSlot('A', av, 'easy', 1);
  expect(migrate(null)).toBeNull();
  expect(migrate('x')).toBeNull();
  expect(migrate([])).toBeNull();
  expect(migrate({ ...good, version: 99 })).toBeNull();
  expect(migrate({ ...good, coins: 'lots' })).toBeNull();
  const { rabbits: _r, ...missing } = good;
  void _r;
  expect(migrate(missing)).toBeNull();
  expect(migrate({ ...good, rabbits: { ...good.rabbits, epic: 'dead' } })).toBeNull();
  expect(migrate({ ...good, extra: 1 })).not.toBeNull();
});
test('corrupt slot yields warning, good slots remain', () => {
  const a = createSlot('A', av, 'easy', 1);
  saveSlot(a);
  localStorage.setItem('prc:v1:slot:x', '{not json');
  localStorage.setItem('prc:v1:slots', JSON.stringify([a.id, 'x']));
  const r = listSlots();
  expect(r.slots.map((s) => s.id)).toEqual([a.id]);
  expect(r.warnings.length).toBe(1);
});
test('corrupt index does not throw', () => {
  localStorage.setItem('prc:v1:slots', '}{');
  expect(listSlots()).toEqual({ slots: [], warnings: [] });
});
test('saveSlot returns false if storage throws', () => {
  const spy = vi.spyOn(Storage.prototype, 'setItem').mockImplementation(() => { throw new Error('quota'); });
  expect(saveSlot(createSlot('A', av, 'easy', 1))).toBe(false);
  spy.mockRestore();
});
test('sanitizeName', () => {
  expect(sanitizeName('  ')).toBe('Player');
  expect(sanitizeName('x'.repeat(40))).toHaveLength(24);
  expect(sanitizeName('<script>')).toBe('<script>');
});
test('rename/delete affect only target', () => {
  const a = createSlot('A', av, 'easy', 1);
  const b = createSlot('B', av, 'easy', 2);
  saveSlot(a); saveSlot(b);
  renameSlot(a.id, 'Zed');
  expect(loadSlot(a.id)?.name).toBe('Zed');
  expect(loadSlot(b.id)?.name).toBe('B');
  deleteSlot(a.id);
  expect(listSlots().slots.map((s) => s.id)).toEqual([b.id]);
});
test('intro flag persists', () => {
  expect(isIntroSeen()).toBe(false);
  markIntroSeen();
  expect(isIntroSeen()).toBe(true);
});
