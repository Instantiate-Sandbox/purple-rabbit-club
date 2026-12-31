export type InputMode = 'desktop' | 'touch';
export type InstructionPhase = 'menu' | 'search' | 'care' | 'club' | 'result';

const DESKTOP: Record<InstructionPhase, string[]> = {
  menu: ['Pick a map and a difficulty, then press Start to hunt for rabbits.', 'Press Esc any time for the menu.'],
  search: [
    'Move with W A S D or the arrow keys. Drag the mouse to look around.',
    'Press E or click when a rabbit glows to grab it.',
    'Press Esc for the menu.',
  ],
  care: ['Feed and play with your rabbits to keep them happy.', 'Visit the shop to buy upgrades. Esc opens the menu.'],
  club: [
    'The rabbits are at the party! Follow the glowing trail.',
    'Move with W A S D or the arrow keys, then press E or click to catch one.',
  ],
  result: ['See how the hunt went, then visit the shop or go again.'],
};

const TOUCH: Record<InstructionPhase, string[]> = {
  menu: ['Pick a map and a difficulty, then tap Start to hunt for rabbits.'],
  search: [
    'Drag the pad to move.',
    'Drag to look around.',
    'Tap a rabbit or the Grab button when it glows.',
  ],
  care: ['Feed and play with your rabbits to keep them happy.', 'Tap the shop to buy upgrades.'],
  club: ['The rabbits are at the party! Follow the glowing trail.', 'Drag the pad to move, then tap Grab to catch one.'],
  result: ['See how the hunt went, then visit the shop or go again.'],
};

export function getInstructions(phase: InstructionPhase, mode: InputMode): string[] {
  return (mode === 'touch' ? TOUCH : DESKTOP)[phase];
}

export function getHideHint(mode: InputMode): string {
  return mode === 'touch' ? 'Tap × to hide' : 'Press H or click × to hide';
}

export function getControlsList(mode: InputMode): string[] {
  return mode === 'touch'
    ? ['Move: drag the pad', 'Look: drag the screen', 'Grab a rabbit: tap it or tap Grab', 'Menu: tap the menu button']
    : [
        'Move: W A S D or the arrow keys',
        'Look: drag with the mouse',
        'Grab a rabbit: press E or click it',
        'Menu: Esc',
        'Full screen: press F twice, quickly',
      ];
}
