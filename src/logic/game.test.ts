import { initialState, reduce } from './game';
import type { GameState } from './types';

const base = (o: Partial<GameState> = {}): GameState => ({ ...initialState(7), ...o });
const home = { basic: 'home', normal: 'home', epic: 'home' } as const;
const start = (s: GameState) => reduce(s, { type: 'startSearch', map: 'forest', difficulty: 'challenging' });

test('startSearch hides all non-home rabbits', () => {
  const s = start(base({ rabbits: { basic: 'home', normal: 'lost', epic: 'hidden' } }));
  expect(s.rabbits).toEqual({ basic: 'home', normal: 'hidden', epic: 'hidden' });
  expect(s.phase).toBe('search');
  expect(s.map).toBe('forest');
});
test('all rabbits home at search start goes to care with none hidden', () => {
  const s = start(base({ rabbits: { ...home } }));
  expect(s.phase).toBe('care');
  expect(Object.values(s.rabbits)).not.toContain('hidden');
});
test('adopting the last rabbit moves to care', () => {
  let s = start(base());
  s = reduce(s, { type: 'adopt', tier: 'basic' });
  s = reduce(s, { type: 'adopt', tier: 'normal' });
  expect(s.phase).toBe('search');
  s = reduce(s, { type: 'adopt', tier: 'epic' });
  expect(s.phase).toBe('care');
  expect(s.epicFinds).toBe(1);
});
test('adopting an already-home rabbit does nothing', () => {
  let s = start(base());
  s = reduce(s, { type: 'adopt', tier: 'basic' });
  expect(reduce(s, { type: 'adopt', tier: 'basic' })).toBe(s);
});
test('searchExpired keeps found rabbits and flags retry', () => {
  let s = start(base());
  s = reduce(s, { type: 'adopt', tier: 'basic' });
  s = reduce(s, { type: 'searchExpired' });
  expect(s.phase).toBe('search');
  expect(s.needsRetry).toBe(true);
  expect(s.rabbits.basic).toBe('home');
  expect(reduce(s, { type: 'startSearch', map: 'town', difficulty: 'easy' }).needsRetry).toBe(false);
});
test('third epic find unlocks a super avatar', () => {
  let s = base({ epicFinds: 2 });
  s = start(s);
  s = reduce(s, { type: 'adopt', tier: 'epic' });
  expect(s.unlockedSuperAvatars).toBe(1);
});
test('care actions finishing escapes rabbits to club', () => {
  let s = base({ phase: 'care', rabbits: { ...home }, inventory: { food: 99, water: 99 } });
  for (let i = 0; i < 11; i++) s = reduce(s, { type: 'careAction', kind: 'pet' });
  expect(s.phase).toBe('care');
  s = reduce(s, { type: 'careAction', kind: 'play' });
  expect(s.phase).toBe('club');
  expect(Object.values(s.rabbits)).toEqual(['club', 'club', 'club']);
});
test('refused care action does not count', () => {
  const s = base({ phase: 'care', rabbits: { ...home }, inventory: { food: 0, water: 0 } });
  expect(reduce(s, { type: 'careAction', kind: 'feed' })).toEqual(s);
});
const club = (o: Partial<GameState> = {}) => base({ phase: 'club', rabbits: { basic: 'club', normal: 'club', epic: 'club' }, coins: 2, ...o });
test('retrieving all 3 gives exactly +5 coins and result', () => {
  let s = club();
  for (const t of ['basic', 'normal', 'epic'] as const) s = reduce(s, { type: 'retrieve', tier: t });
  expect(s.coins).toBe(7);
  expect(s.phase).toBe('result');
  expect(s.lastOutcome).toBe('win');
});
test('1-2 retrieved: others lost, continue searches for missing with new seed', () => {
  let s = reduce(club(), { type: 'retrieve', tier: 'basic' });
  s = reduce(s, { type: 'clubExpired' });
  expect(s.rabbits).toEqual({ basic: 'home', normal: 'lost', epic: 'lost' });
  expect(s.lastOutcome).toBe('some');
  expect(s.coins).toBe(2);
  const n = reduce(s, { type: 'continueCycle' });
  expect(n.phase).toBe('search');
  expect(n.rabbits).toEqual({ basic: 'home', normal: 'hidden', epic: 'hidden' });
  expect(n.seed).not.toBe(s.seed);
});
test('0 retrieved: empty hotel, all hidden again', () => {
  const s = reduce(club(), { type: 'clubExpired' });
  expect(s.lastOutcome).toBe('none');
  const n = reduce(s, { type: 'continueCycle' });
  expect(Object.values(n.rabbits)).toEqual(['hidden', 'hidden', 'hidden']);
  expect(n.phase).toBe('search');
});
test('after a win, continue goes to care with new seed', () => {
  let s = club();
  for (const t of ['basic', 'normal', 'epic'] as const) s = reduce(s, { type: 'retrieve', tier: t });
  const n = reduce(s, { type: 'continueCycle' });
  expect(n.phase).toBe('care');
  expect(n.care.count).toBe(0);
  expect(n.seed).not.toBe(s.seed);
});

describe.each(['basic', 'normal', 'epic'] as const)('leaveClub (%s)', (tier) => {
  test('retrieve leaves others at club', () => {
    const s = reduce(club(), { type: 'retrieve', tier });
    expect(s.phase).toBe('club');
    expect(s.rabbits[tier]).toBe('home');
  });
  test('leave after one catch: some, others lost', () => {
    const s = reduce(reduce(club(), { type: 'retrieve', tier }), { type: 'leaveClub' });
    expect(s.phase).toBe('result');
    expect(s.lastOutcome).toBe('some');
    expect(s.rabbits[tier]).toBe('home');
    expect(Object.values(s.rabbits).filter((v) => v === 'lost')).toHaveLength(2);
  });
});
test('leaveClub with none caught: none, all lost', () => {
  const s = reduce(club(), { type: 'leaveClub' });
  expect(s.phase).toBe('result');
  expect(s.lastOutcome).toBe('none');
  expect(Object.values(s.rabbits)).toEqual(['lost', 'lost', 'lost']);
});
test('leaveClub outside club is a no-op, and idempotent', () => {
  const sr = base({ phase: 'search' });
  expect(reduce(sr, { type: 'leaveClub' })).toBe(sr);
  const r = reduce(club(), { type: 'leaveClub' });
  expect(reduce(r, { type: 'leaveClub' })).toBe(r);
});
test('last rabbit retrieved after two caught: win', () => {
  let s = club();
  for (const t of ['basic', 'normal', 'epic'] as const) s = reduce(s, { type: 'retrieve', tier: t });
  expect(s.lastOutcome).toBe('win');
});
