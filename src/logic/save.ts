import { NAME_MAX } from '../config';
import { getItem, removeItem, setItem } from './storage';
import { initialState } from './game';
import { TIERS, type Difficulty, type GameState, type MapId, type Phase, type RabbitState, type RabbitTier } from './types';

export interface Avatar {
  preset: string;
  color: string;
  hat: string | null;
}

export type Slot = {
  version: 1;
  id: string;
  name: string;
  createdAt: number;
  updatedAt: number;
  avatar: Avatar;
} & GameState;

export interface SlotSummary {
  id: string;
  name: string;
  updatedAt: number;
  coins: number;
  phase: Phase;
}

const INDEX_KEY = 'prc:v1:slots';
const slotKey = (id: string) => `prc:v1:slot:${id}`;
const INTRO_KEY = 'prc:v1:intro-seen';

export function sanitizeName(raw: string): string {
  const t = String(raw ?? '').trim().slice(0, NAME_MAX).trim();
  return t || 'Player';
}

export function createSlot(name: string, avatar: Avatar, difficulty: Difficulty, now: number): Slot {
  const seed = (Math.floor(now) ^ 0x9e3779b9) >>> 0;
  const id = `${now.toString(36)}${Math.floor(Math.random() * 1e6).toString(36)}`;
  return {
    version: 1,
    id,
    name: sanitizeName(name),
    createdAt: now,
    updatedAt: now,
    avatar,
    ...initialState(seed),
    difficulty,
  };
}

const isObj = (v: unknown): v is Record<string, unknown> => typeof v === 'object' && v !== null && !Array.isArray(v);
const isNum = (v: unknown): v is number => typeof v === 'number' && Number.isFinite(v);
const isStr = (v: unknown): v is string => typeof v === 'string';
const oneOf = <T extends string>(v: unknown, list: readonly T[]): v is T => isStr(v) && (list as readonly string[]).includes(v);
const nonNeg = (v: unknown): v is number => isNum(v) && v >= 0;

const PHASES = ['menu', 'search', 'care', 'club', 'result'] as const;
const DIFFS = ['easy', 'challenging', 'impossible'] as const;
const MAP_IDS = ['meadow', 'forest', 'caves', 'beach', 'town'] as const;
const RSTATES = ['hidden', 'home', 'club', 'lost'] as const;
const OUTCOMES = ['win', 'some', 'none'] as const;

/** Validate untrusted data field by field. Returns null if unusable. */
export function migrate(raw: unknown): Slot | null {
  if (!isObj(raw) || raw.version !== 1) return null;
  const { id, name, createdAt, updatedAt, avatar, rabbits, care, inventory } = raw;
  if (!isStr(id) || !id || !isStr(name) || !isNum(createdAt) || !isNum(updatedAt)) return null;
  if (!isObj(avatar) || !isStr(avatar.preset) || !isStr(avatar.color) || !(avatar.hat === null || isStr(avatar.hat))) return null;
  if (!oneOf(raw.phase, PHASES) || !oneOf(raw.difficulty, DIFFS) || !oneOf(raw.map, MAP_IDS)) return null;
  if (!nonNeg(raw.cycle) || !isNum(raw.seed) || !nonNeg(raw.coins) || !nonNeg(raw.epicFinds) || !nonNeg(raw.unlockedSuperAvatars)) return null;
  if (!isObj(rabbits)) return null;
  const rb = {} as Record<RabbitTier, RabbitState>;
  for (const t of TIERS) {
    const v = rabbits[t];
    if (!oneOf(v, RSTATES)) return null;
    rb[t] = v;
  }
  if (!isObj(care) || !nonNeg(care.count) || !nonNeg(care.hunger) || !nonNeg(care.happiness)) return null;
  if (!isObj(inventory) || !nonNeg(inventory.food) || !nonNeg(inventory.water)) return null;
  if (!Array.isArray(raw.upgrades) || !raw.upgrades.every(isNum)) return null;
  if (!Array.isArray(raw.unlockedCosmetics) || !raw.unlockedCosmetics.every(isStr)) return null;
  if (typeof raw.needsRetry !== 'boolean') return null;
  if (!(raw.lastOutcome === null || oneOf(raw.lastOutcome, OUTCOMES))) return null;
  return {
    version: 1,
    id,
    name: sanitizeName(name),
    createdAt,
    updatedAt,
    avatar: { preset: avatar.preset, color: avatar.color, hat: avatar.hat },
    phase: raw.phase as Phase,
    difficulty: raw.difficulty as Difficulty,
    map: raw.map as MapId,
    cycle: raw.cycle,
    seed: raw.seed,
    coins: raw.coins,
    rabbits: rb,
    care: { count: care.count, hunger: care.hunger, happiness: care.happiness },
    inventory: { food: inventory.food, water: inventory.water },
    upgrades: [...raw.upgrades],
    epicFinds: raw.epicFinds,
    unlockedSuperAvatars: raw.unlockedSuperAvatars,
    unlockedCosmetics: [...raw.unlockedCosmetics],
    needsRetry: raw.needsRetry,
    lastOutcome: raw.lastOutcome as GameState['lastOutcome'],
  };
}

function readIndex(): string[] {
  const raw = getItem(INDEX_KEY);
  if (!raw) return [];
  try {
    const v: unknown = JSON.parse(raw);
    return Array.isArray(v) ? v.filter(isStr) : [];
  } catch {
    return [];
  }
}

function writeIndex(ids: string[]): boolean {
  return setItem(INDEX_KEY, JSON.stringify(ids));
}

export function loadSlot(id: string): Slot | null {
  const raw = getItem(slotKey(id));
  if (!raw) return null;
  try {
    return migrate(JSON.parse(raw));
  } catch {
    return null;
  }
}

export function listSlots(): { slots: SlotSummary[]; warnings: string[] } {
  const slots: SlotSummary[] = [];
  const warnings: string[] = [];
  for (const id of readIndex()) {
    const s = loadSlot(id);
    if (s) slots.push({ id: s.id, name: s.name, updatedAt: s.updatedAt, coins: s.coins, phase: s.phase });
    else warnings.push('One saved game could not be read, so it was skipped.');
  }
  return { slots, warnings };
}

export function saveSlot(slot: Slot): boolean {
  const ok = setItem(slotKey(slot.id), JSON.stringify(slot));
  if (!ok) return false;
  const ids = readIndex();
  if (!ids.includes(slot.id)) return writeIndex([...ids, slot.id]);
  return true;
}

export function renameSlot(id: string, name: string): boolean {
  const s = loadSlot(id);
  if (!s) return false;
  return saveSlot({ ...s, name: sanitizeName(name) });
}

export function deleteSlot(id: string): void {
  removeItem(slotKey(id));
  writeIndex(readIndex().filter((x) => x !== id));
}

export function isIntroSeen(): boolean {
  return getItem(INTRO_KEY) === '1';
}
export function markIntroSeen(): void {
  setItem(INTRO_KEY, '1');
}
