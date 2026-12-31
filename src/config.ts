import type { Difficulty, MapId } from './logic/types';

export const MAX_SEARCH_SECONDS = 300;

/** [min, max] seconds per difficulty. */
export const SEARCH_RANGES: Record<Difficulty, [number, number]> = {
  easy: [180, 300],
  challenging: [105, 180],
  impossible: [45, 90],
};

export const CARE_ACTIONS_REQUIRED = 12;
export const CARE_MIN_REQUIRED = 6;
export const WIN_COINS = 5;
export const EPIC_PER_SUPER_AVATAR = 3;
export const NAME_MAX = 24;
export const LOW_TIME_SECONDS = 20;

export const PRICES = { food: 1, water: 1, cosmetic: 2 } as const;
export const START_INVENTORY = { food: 3, water: 3 };

export const UPGRADES = [
  { id: 1, name: 'Bigger room', price: 3, bonus: 2 },
  { id: 2, name: 'Toy corner', price: 5, bonus: 2 },
  { id: 3, name: 'Rainbow decor', price: 8, bonus: 2 },
] as const;

export const AVATAR_PRESETS = [
  { id: 'fox', name: 'Fox' },
  { id: 'owl', name: 'Owl' },
  { id: 'bear', name: 'Bear' },
  { id: 'cat', name: 'Cat' },
  { id: 'frog', name: 'Frog' },
  { id: 'star', name: 'Star' },
] as const;

export const SUPER_AVATARS = [
  { id: 'super-comet', name: 'Comet Kid' },
  { id: 'super-moon', name: 'Moon Mage' },
  { id: 'super-dragon', name: 'Dragonling' },
  { id: 'super-wizard', name: 'Star Wizard' },
  { id: 'super-guardian', name: 'Purple Guardian' },
] as const;

export const COSMETICS = {
  colors: ['#7e22ce', '#a855f7', '#c084fc', '#6d28d9', '#db2777', '#0e7490'],
  hats: ['crown', 'cap', 'wizard', 'bow'],
} as const;

export const MAPS: { id: MapId; name: string }[] = [
  { id: 'meadow', name: 'Lavender Meadow' },
  { id: 'forest', name: 'Violet Forest' },
  { id: 'caves', name: 'Amethyst Caves' },
  { id: 'beach', name: 'Lilac Beach' },
  { id: 'town', name: 'Twilight Town' },
];

export const DIFFICULTIES: { id: Difficulty; name: string }[] = [
  { id: 'easy', name: 'Easy' },
  { id: 'challenging', name: 'Challenging' },
  { id: 'impossible', name: 'Impossible' },
];

/** The first colours are free; the rest (and every hat) are bought as cosmetics. */
export const FREE_COLORS = 3;
export function isCosmeticOwned(id: string, owned: string[]): boolean {
  const ci = (COSMETICS.colors as readonly string[]).indexOf(id);
  if (ci !== -1 && ci < FREE_COLORS) return true;
  return owned.includes(id);
}

/** Ambient scene budgets (twilight look). */
export const PARTICLE_COUNT = 80;
export const STAR_COUNT = 200;
export const CATCH_TOAST_MS = 3000;
