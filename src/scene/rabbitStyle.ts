import type { RabbitTier } from '../logic/types';

/** Tier look. Colour is never the only cue: size, crest and glow differ too. */
export const RABBIT_STYLE: Record<RabbitTier, { color: string; scale: number; crest: boolean; glow: number }> = {
  basic: { color: '#f5f0ff', scale: 1, crest: false, glow: 0.1 },
  normal: { color: '#d8b4fe', scale: 1.1, crest: false, glow: 0.3 },
  epic: { color: '#a855f7', scale: 1.25, crest: true, glow: 0.6 },
};
