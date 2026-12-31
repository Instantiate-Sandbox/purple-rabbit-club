import { MAX_SEARCH_SECONDS, SEARCH_RANGES } from '../config';
import type { Difficulty } from './types';

export interface TimerState {
  remaining: number;
  total: number;
}

export function drawSearchSeconds(d: Difficulty, rand: () => number): number {
  const [min, max] = SEARCH_RANGES[d];
  const v = Math.round(min + rand() * (max - min));
  return Math.min(MAX_SEARCH_SECONDS, Math.max(min, v));
}

export function tick(t: TimerState, dtSec: number, paused: boolean): TimerState {
  if (paused) return t;
  return { ...t, remaining: Math.max(0, t.remaining - Math.max(0, dtSec)) };
}
