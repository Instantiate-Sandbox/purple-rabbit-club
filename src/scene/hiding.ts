import { makeRng } from '../logic/rng';
import type { MapId, RabbitTier, Vec3 } from '../logic/types';
import { MAP_DEFS } from './maps';

function pickDistinct(list: Vec3[], rand: () => number, used: Set<string>): Vec3 {
  if (list.length === 0) return [0, 0, 5];
  const free = list.filter((s) => !used.has(s.join(',')));
  const pool = free.length > 0 ? free : list; // fewer spots than rabbits: reuse
  const spot = pool[Math.floor(rand() * pool.length) % pool.length];
  used.add(spot.join(','));
  return spot;
}

export function pickHidingSpots(
  map: MapId,
  seed: number,
  tiers: RabbitTier[],
  override?: { easy: Vec3[]; hard: Vec3[] },
): Record<RabbitTier, Vec3> {
  const def = override ?? MAP_DEFS[map];
  const rand = makeRng(seed ^ 0x51ed270b);
  const used = new Set<string>();
  const out = {} as Record<RabbitTier, Vec3>;
  // epic first so it always gets its pick of the hard list
  const order = [...tiers].sort((a, b) => (a === 'epic' ? -1 : b === 'epic' ? 1 : 0));
  for (const t of order) out[t] = pickDistinct(t === 'epic' ? def.hard : def.easy, rand, used);
  return out;
}
