import { TIERS } from '../logic/types';
import { RABBIT_STYLE } from './rabbitStyle';

test('tiers are distinguishable by colour and by non-colour cues', () => {
  const colors = new Set(TIERS.map((t) => RABBIT_STYLE[t].color));
  expect(colors.size).toBe(TIERS.length);
  for (let i = 0; i < TIERS.length; i++)
    for (let j = i + 1; j < TIERS.length; j++) {
      const a = RABBIT_STYLE[TIERS[i]];
      const b = RABBIT_STYLE[TIERS[j]];
      expect(a.scale !== b.scale || a.crest !== b.crest || a.glow !== b.glow).toBe(true);
    }
});
