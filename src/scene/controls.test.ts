import { nearestInteractable, registerFullscreenToggle, stepMovement } from './controls';

test('W and ArrowUp move forward; empty input stays put', () => {
  expect(stepMovement([0, 0, 0], new Set(['w']), 1, 4)[2]).toBeCloseTo(-4);
  expect(stepMovement([0, 0, 0], new Set(['arrowup']), 1, 4)[2]).toBeCloseTo(-4);
  const p: [number, number, number] = [1, 0, 1];
  expect(stepMovement(p, new Set(), 1, 4)).toBe(p);
});
test('diagonal speed is normalised and world is bounded', () => {
  const [x, , z] = stepMovement([0, 0, 0], new Set(['w', 'd']), 1, 4);
  expect(Math.hypot(x, z)).toBeCloseTo(4);
  expect(stepMovement([39.9, 0, 0], new Set(['d']), 10, 10)[0]).toBe(40);
});
test('nearestInteractable only within radius', () => {
  const r = { basic: [3, 0, 0] as [number, number, number], epic: [20, 0, 0] as [number, number, number] };
  expect(nearestInteractable([0, 0, 0], r, 4)).toBe('basic');
  expect(nearestInteractable([0, 0, 0], r, 2)).toBeNull();
  expect(nearestInteractable([0, 0, 0], {}, 4)).toBeNull();
});
describe('fullscreen toggle', () => {
  const press = () => document.dispatchEvent(new KeyboardEvent('keydown', { key: 'f' }));
  beforeEach(() => { vi.useFakeTimers(); });
  afterEach(() => { vi.useRealTimers(); });
  test('double F enters then exits; single F does nothing', () => {
    const req = vi.fn(), exit = vi.fn();
    document.documentElement.requestFullscreen = req;
    document.exitFullscreen = exit;
    const off = registerFullscreenToggle(document);
    press();
    expect(req).not.toHaveBeenCalled();
    vi.advanceTimersByTime(100); press();
    expect(req).toHaveBeenCalledTimes(1);
    Object.defineProperty(document, 'fullscreenElement', { value: document.documentElement, configurable: true });
    vi.advanceTimersByTime(1000); press(); vi.advanceTimersByTime(100); press();
    expect(exit).toHaveBeenCalledTimes(1);
    // slow double press does nothing
    vi.advanceTimersByTime(1000); press(); vi.advanceTimersByTime(500); press();
    expect(exit).toHaveBeenCalledTimes(1);
    off();
    Object.defineProperty(document, 'fullscreenElement', { value: null, configurable: true });
  });
});
