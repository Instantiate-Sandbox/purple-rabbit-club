import { fireEvent, render, screen } from '@testing-library/react';
import { createRef } from 'react';
import TouchControls from './TouchControls';

const orig = window.matchMedia;
afterEach(() => { window.matchMedia = orig; });
const touch = (on: boolean) => { window.matchMedia = ((q: string) => ({ matches: on, media: q })) as never; };
const mk = () => { const r = createRef<Set<string>>() as { current: Set<string> }; r.current = new Set(); return r; };

test('touch mode has pad and grab; holds and releases keys', () => {
  touch(true);
  const keys = mk();
  render(<TouchControls keys={keys} />);
  ['Move up', 'Move left', 'Move down', 'Move right', 'Grab'].forEach((n) => expect(screen.getByRole('button', { name: n })).toBeInTheDocument());
  const up = screen.getByRole('button', { name: 'Move up' });
  for (const ev of ['pointerUp', 'pointerCancel', 'pointerLeave'] as const) {
    fireEvent.pointerDown(up);
    expect(keys.current.has('w')).toBe(true);
    fireEvent[ev](up);
    expect(keys.current.has('w')).toBe(false);
  }
});
test('unmount while held releases key', () => {
  touch(true);
  const keys = mk();
  const { unmount } = render(<TouchControls keys={keys} />);
  fireEvent.pointerDown(screen.getByRole('button', { name: 'Move left' }));
  expect(keys.current.has('a')).toBe(true);
  unmount();
  expect(keys.current.has('a')).toBe(false);
});
test('Grab dispatches an E keydown', () => {
  touch(true);
  const spy = vi.fn();
  window.addEventListener('keydown', spy);
  render(<TouchControls keys={mk()} />);
  fireEvent.click(screen.getByRole('button', { name: 'Grab' }));
  window.removeEventListener('keydown', spy);
  expect(spy.mock.calls[0][0].key).toBe('e');
});
test('desktop mode renders nothing', () => {
  touch(false);
  render(<TouchControls keys={mk()} />);
  expect(screen.queryByRole('group', { name: 'Move pad' })).toBeNull();
  expect(screen.queryByRole('button', { name: 'Grab' })).toBeNull();
});
