import { fireEvent, render, screen } from '@testing-library/react';
import Instructions from './Instructions';

const orig = window.matchMedia;
beforeEach(() => localStorage.clear());
afterEach(() => { window.matchMedia = orig; });
const pane = () => screen.queryByRole('complementary', { name: 'Instructions' });
const h = (init: KeyboardEventInit = {}, target: Window | Element = window) => fireEvent.keyDown(target, { key: 'h', ...init });

test('shows phase copy and hint, updates on phase change', () => {
  const { rerender } = render(<Instructions phase="search" />);
  expect(pane()).toBeInTheDocument();
  expect(screen.getByText(/W A S D/)).toBeInTheDocument();
  expect(screen.getByText('Press H or click × to hide')).toBeInTheDocument();
  rerender(<Instructions phase="care" />);
  expect(screen.getByText(/Feed and play/)).toBeInTheDocument();
});
test('H toggles, and persists', () => {
  const { unmount } = render(<Instructions phase="menu" />);
  h();
  expect(pane()).toBeNull();
  expect(JSON.parse(localStorage.getItem('prc:v1:ui')!)).toEqual({ instructionsVisible: false });
  unmount();
  render(<Instructions phase="menu" />);
  expect(pane()).toBeNull();
  h();
  expect(pane()).toBeInTheDocument();
});
test('buttons hide and show', () => {
  render(<Instructions phase="menu" />);
  fireEvent.click(screen.getByRole('button', { name: 'Hide instructions' }));
  expect(pane()).toBeNull();
  fireEvent.click(screen.getByRole('button', { name: 'Show instructions' }));
  expect(pane()).toBeInTheDocument();
});
test('H ignored while typing or with modifiers', () => {
  render(<><input aria-label="n" /><Instructions phase="menu" /></>);
  h({}, screen.getByLabelText('n'));
  h({ ctrlKey: true });
  h({ metaKey: true });
  expect(pane()).toBeInTheDocument();
});
test('touch mode copy', () => {
  window.matchMedia = ((q: string) => ({ matches: true, media: q })) as never;
  render(<Instructions phase="search" />);
  expect(screen.getByText('Tap × to hide')).toBeInTheDocument();
  expect(screen.getByText('Drag the pad to move.')).toBeInTheDocument();
});
test('pane is not focusable', () => {
  render(<Instructions phase="menu" />);
  expect(pane()).not.toHaveAttribute('tabindex');
});
