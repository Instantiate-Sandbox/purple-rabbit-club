export const palette = {
  ink: '#1e0a3c',
  deep: '#2e1065',
  royal: '#6d28d9',
  violet: '#7e22ce',
  orchid: '#a855f7',
  lilac: '#e9d5ff',
  mist: '#f5f0ff',
  white: '#ffffff',
  warn: '#fde047',
  warnBg: '#7c2d12',
  // twilight storybook
  duskTop: '#1e0a3c',
  duskMid: '#3b1a78',
  duskBottom: '#5b2a9a',
  glow: '#fde68a',
  cardTint: '#f3e8ff',
} as const;

/** [foreground, background] pairs actually used by UI text. Must meet WCAG AA 4.5:1. */
export const uiPairs: [string, string][] = [
  [palette.white, palette.deep],
  [palette.white, palette.violet],
  [palette.white, palette.royal],
  [palette.ink, palette.lilac],
  [palette.ink, palette.mist],
  [palette.ink, palette.white],
  [palette.lilac, palette.deep],
  [palette.warn, palette.warnBg],
  [palette.white, palette.ink],
  [palette.white, palette.duskTop],
  [palette.white, palette.duskMid],
  [palette.white, palette.duskBottom],
  [palette.ink, palette.cardTint],
  [palette.glow, palette.duskTop],
];

/** Darkest sky behind the translucent instructions pane. */
export const DARKEST_SKY = palette.deep;
/** Worst-case (lightest) stop of the UI background gradient. */
export const WORST_GRADIENT_STOP = palette.duskBottom;
export const PANE_BG = { color: palette.mist, alpha: 0.7 } as const;
