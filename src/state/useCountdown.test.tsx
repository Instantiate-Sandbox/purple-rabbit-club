import { act, renderHook } from '@testing-library/react';
import { useCountdown } from './useCountdown';

beforeEach(() => vi.useFakeTimers());
afterEach(() => vi.useRealTimers());

test('counts down, pauses, and fires onExpire once', () => {
  const onExpire = vi.fn();
  const { result, rerender } = renderHook(({ paused }) => useCountdown(3, paused, onExpire), { initialProps: { paused: false } });
  act(() => { vi.advanceTimersByTime(1000); });
  expect(result.current.remaining).toBeLessThan(3);
  rerender({ paused: true });
  const r = result.current.remaining;
  act(() => { vi.advanceTimersByTime(5000); });
  expect(result.current.remaining).toBe(r);
  rerender({ paused: false });
  act(() => { vi.advanceTimersByTime(5000); });
  expect(result.current.remaining).toBe(0);
  expect(onExpire).toHaveBeenCalledTimes(1);
});
