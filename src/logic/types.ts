export type Difficulty = 'easy' | 'challenging' | 'impossible';
export type MapId = 'meadow' | 'forest' | 'caves' | 'beach' | 'town';
export type RabbitTier = 'basic' | 'normal' | 'epic';
export type RabbitState = 'hidden' | 'home' | 'club' | 'lost';
export type Phase = 'menu' | 'search' | 'care' | 'club' | 'result';
export type Outcome = 'win' | 'some' | 'none';
export type CareKind = 'feed' | 'water' | 'pet' | 'play';
export type Vec3 = [number, number, number];

export const TIERS: RabbitTier[] = ['basic', 'normal', 'epic'];

export interface GameState {
  phase: Phase;
  difficulty: Difficulty;
  map: MapId;
  cycle: number;
  seed: number;
  coins: number;
  rabbits: Record<RabbitTier, RabbitState>;
  care: { count: number; hunger: number; happiness: number };
  inventory: { food: number; water: number };
  upgrades: number[];
  epicFinds: number;
  unlockedSuperAvatars: number;
  unlockedCosmetics: string[];
  needsRetry: boolean;
  lastOutcome: Outcome | null;
}

export type ShopItem =
  | { kind: 'food' | 'water'; id: 'food' | 'water' }
  | { kind: 'cosmetic'; id: string }
  | { kind: 'upgrade'; id: string };

export type GameAction =
  | { type: 'startSearch'; map: MapId; difficulty: Difficulty }
  | { type: 'adopt'; tier: RabbitTier }
  | { type: 'searchExpired' }
  | { type: 'careAction'; kind: CareKind }
  | { type: 'escape' }
  | { type: 'retrieve'; tier: RabbitTier }
  | { type: 'clubExpired' }
  | { type: 'leaveClub' }
  | { type: 'continueCycle' }
  | { type: 'buy'; item: ShopItem }
  | { type: 'goMenu' };
