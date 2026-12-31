import { canSelectAvatar, superAvatarsUnlocked } from './unlocks';

test('super avatars every 3 epic finds, max 5', () => {
  expect(superAvatarsUnlocked(2)).toBe(0);
  expect(superAvatarsUnlocked(3)).toBe(1);
  expect(superAvatarsUnlocked(15)).toBe(5);
  expect(superAvatarsUnlocked(99)).toBe(5);
});
test('locked super avatars cannot be selected', () => {
  expect(canSelectAvatar({ unlockedSuperAvatars: 0 }, 'super-comet')).toBe(false);
  expect(canSelectAvatar({ unlockedSuperAvatars: 1 }, 'super-comet')).toBe(true);
  expect(canSelectAvatar({ unlockedSuperAvatars: 1 }, 'super-moon')).toBe(false);
  expect(canSelectAvatar({ unlockedSuperAvatars: 0 }, 'fox')).toBe(true);
});
