import { UI_KEY, loadInstructionsVisible, saveInstructionsVisible } from './ui-pref';

beforeEach(() => localStorage.clear());
afterEach(() => vi.restoreAllMocks());

test('defaults to visible', () => expect(loadInstructionsVisible()).toBe(true));
test('round trips', () => {
  saveInstructionsVisible(false);
  expect(loadInstructionsVisible()).toBe(false);
  expect(JSON.parse(localStorage.getItem(UI_KEY)!)).toEqual({ instructionsVisible: false });
});
test.each(['{bad', 'null', '{"instructionsVisible":"yes"}', '5'])('garbage %s -> visible', (raw) => {
  localStorage.setItem(UI_KEY, raw);
  expect(loadInstructionsVisible()).toBe(true);
});
test('throwing storage', () => {
  vi.spyOn(Storage.prototype, 'getItem').mockImplementation(() => { throw new Error('x'); });
  vi.spyOn(Storage.prototype, 'setItem').mockImplementation(() => { throw new Error('x'); });
  expect(loadInstructionsVisible()).toBe(true);
  expect(() => saveInstructionsVisible(false)).not.toThrow();
});
