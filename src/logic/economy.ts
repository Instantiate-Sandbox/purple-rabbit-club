import { PRICES, UPGRADES } from '../config';
import type { Result } from './care';
import type { GameState, ShopItem } from './types';

function price(state: GameState, item: ShopItem): { price: number; error?: string } {
  switch (item.kind) {
    case 'food':
    case 'water':
      return { price: PRICES[item.kind] };
    case 'cosmetic':
      if (state.unlockedCosmetics.includes(item.id)) return { price: 0, error: 'You already have that!' };
      return { price: PRICES.cosmetic };
    case 'upgrade': {
      const lvl = Number(item.id);
      const up = UPGRADES.find((u) => u.id === lvl);
      if (!up) return { price: 0, error: 'Unknown upgrade.' };
      if (state.upgrades.includes(lvl)) return { price: 0, error: 'You already have that upgrade!' };
      if (lvl > 1 && !state.upgrades.includes(lvl - 1)) return { price: 0, error: 'Buy the earlier upgrade first.' };
      return { price: up.price };
    }
  }
}

export function buy(state: GameState, item: ShopItem): Result {
  const p = price(state, item);
  if (p.error) return { state, ok: false, message: p.error };
  if (state.coins < p.price) return { state, ok: false, message: 'Not enough coins yet.' };
  const next: GameState = { ...state, coins: state.coins - p.price };
  switch (item.kind) {
    case 'food':
      next.inventory = { ...state.inventory, food: state.inventory.food + 1 };
      break;
    case 'water':
      next.inventory = { ...state.inventory, water: state.inventory.water + 1 };
      break;
    case 'cosmetic':
      next.unlockedCosmetics = [...state.unlockedCosmetics, item.id];
      break;
    case 'upgrade':
      next.upgrades = [...state.upgrades, Number(item.id)];
      break;
  }
  return { state: next, ok: true, message: 'Bought!' };
}
