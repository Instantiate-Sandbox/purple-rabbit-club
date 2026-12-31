import { act, render, screen } from '@testing-library/react';
import userEvent from '@testing-library/user-event';
import { CATCH_TOAST_MS } from '../config';
import ClubHud from './ClubHud';

beforeEach(() => vi.useFakeTimers());
afterEach(() => vi.useRealTimers());

test('no toast at 0, shows after catch, hides after timeout', () => {
  const { rerender } = render(<ClubHud rescued={0} total={3} onLeave={() => {}} />);
  expect(screen.queryByRole('status')).toBeNull();
  rerender(<ClubHud rescued={1} total={3} onLeave={() => {}} />);
  expect(screen.getByRole('status')).toHaveTextContent('Caught! 1 of 3 rescued');
  act(() => { vi.advanceTimersByTime(CATCH_TOAST_MS - 1); });
  expect(screen.getByRole('status')).toBeInTheDocument();
  act(() => { vi.advanceTimersByTime(1); });
  expect(screen.queryByRole('status')).toBeNull();
});
test('second catch updates count and resets timer', () => {
  const { rerender } = render(<ClubHud rescued={1} total={3} onLeave={() => {}} />);
  act(() => { vi.advanceTimersByTime(1000); });
  rerender(<ClubHud rescued={2} total={3} onLeave={() => {}} />);
  expect(screen.getByRole('status')).toHaveTextContent('2 of 3');
  act(() => { vi.advanceTimersByTime(CATCH_TOAST_MS - 1); });
  expect(screen.getByRole('status')).toBeInTheDocument();
  act(() => { vi.advanceTimersByTime(1); });
  expect(screen.queryByRole('status')).toBeNull();
});
test('Leave party button click and keyboard', async () => {
  vi.useRealTimers();
  const onLeave = vi.fn();
  render(<ClubHud rescued={0} total={3} onLeave={onLeave} />);
  const b = screen.getByRole('button', { name: 'Leave party' });
  await userEvent.click(b);
  expect(onLeave).toHaveBeenCalledTimes(1);
  b.focus();
  await userEvent.keyboard('{Enter}');
  await userEvent.keyboard(' ');
  expect(onLeave).toHaveBeenCalledTimes(3);
});
