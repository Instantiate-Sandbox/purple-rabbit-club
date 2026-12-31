import { START_INVENTORY, WIN_COINS } from '../config';
import { careRequired, doCare } from './care';
import { buy } from './economy';
import { nextSeed } from './rng';
import { TIERS, type GameAction, type GameState, type RabbitTier } from './types';
import { superAvatarsUnlocked } from './unlocks';

export function initialState(seed = 1): GameState {
  return {
    phase: 'menu',
    difficulty: 'easy',
    map: 'meadow',
    cycle: 1,
    seed,
    coins: 0,
    rabbits: { basic: 'hidden', normal: 'hidden', epic: 'hidden' },
    care: { count: 0, hunger: 40, happiness: 40 },
    inventory: { ...START_INVENTORY },
    upgrades: [],
    epicFinds: 0,
    unlockedSuperAvatars: 0,
    unlockedCosmetics: [],
    needsRetry: false,
    lastOutcome: null,
  };
}

const count = (s: GameState, v: string) => TIERS.filter((t) => s.rabbits[t] === v).length;

function toCareOrSearch(s: GameState): GameState {
  return count(s, 'home') === 3 ? { ...s, phase: 'care', care: { ...s.care, count: 0 } } : { ...s, phase: 'search' };
}

export function reduce(state: GameState, action: GameAction): GameState {
  switch (action.type) {
    case 'startSearch': {
      const rabbits = { ...state.rabbits };
      for (const t of TIERS) if (rabbits[t] !== 'home') rabbits[t] = 'hidden';
      const s = { ...state, rabbits, map: action.map, difficulty: action.difficulty, needsRetry: false, lastOutcome: null };
      return toCareOrSearch(s);
    }
    case 'adopt': {
      if (state.phase !== 'search' || state.rabbits[action.tier] !== 'hidden') return state;
      let s: GameState = { ...state, rabbits: { ...state.rabbits, [action.tier]: 'home' } };
      if (action.tier === 'epic') {
        const epicFinds = s.epicFinds + 1;
        s = { ...s, epicFinds, unlockedSuperAvatars: superAvatarsUnlocked(epicFinds) };
      }
      return count(s, 'home') === 3 ? toCareOrSearch(s) : s;
    }
    case 'searchExpired':
      return state.phase === 'search' ? { ...state, needsRetry: true } : state;
    case 'careAction': {
      if (state.phase !== 'care') return state;
      const r = doCare(state, action.kind);
      if (!r.ok) return state;
      return r.state.care.count >= careRequired(r.state) ? reduce(r.state, { type: 'escape' }) : r.state;
    }
    case 'escape': {
      const rabbits = { ...state.rabbits };
      for (const t of TIERS) if (rabbits[t] === 'home') rabbits[t] = 'club';
      return { ...state, rabbits, phase: 'club' };
    }
    case 'retrieve': {
      if (state.phase !== 'club' || state.rabbits[action.tier] !== 'club') return state;
      const s: GameState = { ...state, rabbits: { ...state.rabbits, [action.tier]: 'home' } };
      return count(s, 'club') === 0 ? finishClub(s) : s;
    }
    case 'leaveClub':
    case 'clubExpired':
      return state.phase === 'club' ? finishClub(state) : state;
    case 'continueCycle': {
      if (state.phase !== 'result') return state;
      const rabbits = { ...state.rabbits };
      for (const t of TIERS) if (rabbits[t] !== 'home') rabbits[t] = 'hidden';
      const s = { ...state, rabbits, seed: nextSeed(state.seed), cycle: state.cycle + 1, needsRetry: false, lastOutcome: null };
      return toCareOrSearch(s);
    }
    case 'buy':
      return buy(state, action.item).state;
    case 'goMenu':
      return { ...state, phase: 'menu' };
  }
}

function finishClub(state: GameState): GameState {
  const rabbits = { ...state.rabbits };
  for (const t of TIERS) if (rabbits[t] === 'club') rabbits[t] = 'lost';
  const home = TIERS.filter((t: RabbitTier) => rabbits[t] === 'home').length;
  if (home === 3) return { ...state, rabbits, coins: state.coins + WIN_COINS, phase: 'result', lastOutcome: 'win' };
  return { ...state, rabbits, phase: 'result', lastOutcome: home === 0 ? 'none' : 'some' };
}
