import { act, renderHook } from '@testing-library/react';
import { useInputMode } from './useInputMode';

const orig = window.matchMedia;
afterEach(() => {
  window.matchMedia = orig;
});
const mockMM = (touch: boolean) => {
  window.matchMedia = ((q: string) => ({ matches: touch && (q.includes('coarse') || q.includes('hover: none')), media: q })) as never;
};

test('touch when coarse and no hover', () => {
  mockMM(true);
  expect(renderHook(() => useInputMode()).result.current).toBe('touch');
});
test('desktop without matchMedia', () => {
  (window as { matchMedia?: unknown }).matchMedia = undefined;
  expect(renderHook(() => useInputMode()).result.current).toBe('desktop');
});
test('keydown flips touch to desktop', () => {
  mockMM(true);
  const { result } = renderHook(() => useInputMode());
  act(() => {
    window.dispatchEvent(new KeyboardEvent('keydown', { key: 'a' }));
  });
  expect(result.current).toBe('desktop');
});
test('Grab-button synthetic keydown does not flip to desktop', () => {
  mockMM(true);
  const { result } = renderHook(() => useInputMode());
  act(() => {
    const ev = new KeyboardEvent('keydown', { key: 'e' });
    Object.defineProperty(ev, 'fromTouchPad', { value: true });
    window.dispatchEvent(ev);
  });
  expect(result.current).toBe('touch');
});
