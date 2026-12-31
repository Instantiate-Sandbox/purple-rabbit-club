import { getHideHint, getInstructions, type InstructionPhase } from './instructions';

const PHASES: InstructionPhase[] = ['menu', 'search', 'care', 'club', 'result'];

test.each(PHASES)('%s has 1-3 non-empty lines in both modes', (p) => {
  for (const m of ['desktop', 'touch'] as const) {
    const l = getInstructions(p, m);
    expect(l.length).toBeGreaterThanOrEqual(1);
    expect(l.length).toBeLessThanOrEqual(3);
    l.forEach((x) => expect(x.trim()).not.toBe(''));
  }
});
test('desktop search copy', () => {
  const t = getInstructions('search', 'desktop').join(' ');
  expect(t).toMatch(/W A S D|arrow/i);
  expect(t).toMatch(/drag/i);
  expect(t).toMatch(/\bE\b|click/i);
  expect(t).toMatch(/Esc/);
});
test('touch copy has no keyboard wording', () => {
  for (const p of PHASES) expect(getInstructions(p, 'touch').join(' ')).not.toMatch(/\b(W A S D|arrow|press|key)/i);
  const t = getInstructions('search', 'touch').join(' ');
  expect(t).toContain('Drag the pad to move');
  expect(t).toContain('Drag to look');
  expect(t).toContain('Tap a rabbit or the Grab button');
});
test('hide hints', () => {
  expect(getHideHint('desktop')).toBe('Press H or click × to hide');
  expect(getHideHint('touch')).toBe('Tap × to hide');
});
