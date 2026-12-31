import { makeRng } from './rng';
import { CLUB_SPOTS } from '../scene/maps';
import type { RabbitTier, Vec3 } from './types';

export function placeClubRabbits(seed: number, tiers: RabbitTier[]): { rabbits: Record<RabbitTier, Vec3>; decoys: Vec3[] } {
  const rand = makeRng(seed ^ 0xc1ab);
  const pool = [...CLUB_SPOTS];
  for (let i = pool.length - 1; i > 0; i--) {
    const j = Math.floor(rand() * (i + 1));
    [pool[i], pool[j]] = [pool[j], pool[i]];
  }
  const rabbits = {} as Record<RabbitTier, Vec3>;
  tiers.forEach((t, i) => {
    rabbits[t] = pool[i % pool.length];
  });
  const decoys = pool.slice(Math.min(tiers.length, pool.length));
  return { rabbits, decoys };
}

export interface CatchState {
  status: 'following' | 'caught' | 'escaped';
  trailStep: number;
  trailLength: number;
  deadline: number;
}

export function startCatch(now: number, trailLength = 3, windowMs = 6000): CatchState {
  return { status: 'following', trailStep: 0, trailLength, deadline: now + windowMs };
}

export function attemptCatch(p: CatchState, input: 'trail' | 'interact', now: number): CatchState {
  if (p.status !== 'following') return p;
  if (now > p.deadline) return { ...p, status: 'escaped' };
  if (input === 'trail') return { ...p, trailStep: Math.min(p.trailLength, p.trailStep + 1) };
  if (p.trailStep < p.trailLength) return p;
  return { ...p, status: 'caught' };
}
