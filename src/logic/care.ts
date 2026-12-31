import { CARE_ACTIONS_REQUIRED, CARE_MIN_REQUIRED, UPGRADES } from '../config';
import type { CareKind, GameState } from './types';

export interface Result {
  state: GameState;
  ok: boolean;
  message: string;
}

export function careRequired(state: Pick<GameState, 'upgrades'>): number {
  const bonus = UPGRADES.filter((u) => state.upgrades.includes(u.id)).reduce((s, u) => s + u.bonus, 0);
  return Math.max(CARE_MIN_REQUIRED, CARE_ACTIONS_REQUIRED - bonus);
}

const clamp = (n: number) => Math.min(100, Math.max(0, n));

export function doCare(state: GameState, kind: CareKind): Result {
  if (kind === 'feed' && state.inventory.food <= 0) {
    return { state, ok: false, message: 'No food left! Buy some in the shop.' };
  }
  if (kind === 'water' && state.inventory.water <= 0) {
    return { state, ok: false, message: 'No water left! Buy some in the shop.' };
  }
  const care = { ...state.care, count: state.care.count + 1 };
  const inventory = { ...state.inventory };
  switch (kind) {
    case 'feed':
      inventory.food -= 1;
      care.hunger = clamp(care.hunger + 25);
      break;
    case 'water':
      inventory.water -= 1;
      care.hunger = clamp(care.hunger + 15);
      break;
    case 'pet':
      care.happiness = clamp(care.happiness + 20);
      break;
    case 'play':
      care.happiness = clamp(care.happiness + 25);
      break;
  }
  return { state: { ...state, care, inventory }, ok: true, message: 'Yay! The rabbits love it.' };
}
