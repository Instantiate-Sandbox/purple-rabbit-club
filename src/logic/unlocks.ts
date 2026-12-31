import { EPIC_PER_SUPER_AVATAR, SUPER_AVATARS } from '../config';
import type { GameState } from './types';

export function superAvatarsUnlocked(epicFinds: number): number {
  return Math.min(SUPER_AVATARS.length, Math.floor(epicFinds / EPIC_PER_SUPER_AVATAR));
}

export function canSelectAvatar(state: Pick<GameState, 'unlockedSuperAvatars'>, id: string): boolean {
  const idx = SUPER_AVATARS.findIndex((s) => s.id === id);
  if (idx === -1) return true;
  return idx < state.unlockedSuperAvatars;
}
