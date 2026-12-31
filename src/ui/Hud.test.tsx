import { screen } from '@testing-library/react';
import { makeSlot, renderWith } from '../test/helpers';
import Hud from './Hud';

test('shows coins, rabbits home, timer; low time adds text', () => {
  const slot = makeSlot({ coins: 4, rabbits: { basic: 'home', normal: 'hidden', epic: 'hidden' } });
  const { rerender } = renderWith(<Hud timer={{ remaining: 90, total: 120 }} />, slot);
  expect(screen.getByText(/Rabbits home: 1\/3/)).toBeInTheDocument();
  expect(screen.getByText(/4/)).toBeInTheDocument();
  expect(screen.getByRole('timer')).toHaveTextContent('1:30');
  expect(screen.queryByText(/Hurry!/)).toBeNull();
  void rerender;
});
test('low time shows Hurry! text', () => {
  renderWith(<Hud timer={{ remaining: 19, total: 120 }} />, makeSlot());
  expect(screen.getByRole('timer')).toHaveTextContent('Hurry!');
});
