import { screen } from '@testing-library/react';
import userEvent from '@testing-library/user-event';
import { makeSlot, renderWith } from '../test/helpers';
import { useGame } from '../state/GameContext';
import CareHud from './CareHud';

const home = { basic: 'home', normal: 'home', epic: 'home' } as const;
function Probe() { const { state } = useGame(); return <p data-testid="p">{state?.phase}:{state?.care.count}:{state?.inventory.food}</p>; }

test('empty food refusal message shown, nothing counted', async () => {
  renderWith(<><CareHud /><Probe /></>, makeSlot({ phase: 'care', rabbits: { ...home }, inventory: { food: 0, water: 1 } }));
  await userEvent.click(screen.getByRole('button', { name: /Feed/ }));
  expect(screen.getByRole('status')).toHaveTextContent(/No food/);
  expect(screen.getByTestId('p')).toHaveTextContent('care:0:0');
});
test('actions dispatch and consume inventory', async () => {
  renderWith(<><CareHud /><Probe /></>, makeSlot({ phase: 'care', rabbits: { ...home } }));
  await userEvent.click(screen.getByRole('button', { name: /Feed/ }));
  await userEvent.click(screen.getByRole('button', { name: /Pet/ }));
  expect(screen.getByTestId('p')).toHaveTextContent('care:2:2');
});
test('final care action moves to club', async () => {
  renderWith(<><CareHud /><Probe /></>, makeSlot({ phase: 'care', rabbits: { ...home }, care: { count: 11, hunger: 10, happiness: 10 } }));
  await userEvent.click(screen.getByRole('button', { name: /Play/ }));
  expect(screen.getByTestId('p')).toHaveTextContent('club');
});
test('upgrades reduce required actions', () => {
  renderWith(<CareHud />, makeSlot({ phase: 'care', rabbits: { ...home }, upgrades: [1, 2] }));
  expect(screen.getByText(/0\/8/)).toBeInTheDocument();
});
