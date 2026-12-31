import { render } from '@testing-library/react';
import type { ReactElement } from 'react';
import { createSlot, saveSlot, type Slot } from '../logic/save';
import { GameProvider } from '../state/GameContext';

export const avatar = { preset: 'fox', color: '#7e22ce', hat: null };
export function makeSlot(o: Partial<Slot> = {}): Slot {
  return { ...createSlot('Tester', avatar, 'easy', 1000), ...o };
}
export function renderWith(ui: ReactElement, slot: Slot | null = null) {
  return render(<GameProvider initial={slot}>{ui}</GameProvider>);
}
export function seed(slot: Slot) {
  saveSlot(slot);
}
