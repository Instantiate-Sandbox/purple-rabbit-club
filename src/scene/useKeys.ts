import { useEffect, useRef } from 'react';

/** Held keys shared between the keyboard listener and the on-screen touch pad. */
export const sharedKeys = new Set<string>();

/** Tracks held movement keys (lower-cased). Cleared when paused or the window loses focus. */
export function useKeys(enabled: boolean) {
  const keys = useRef(sharedKeys);
  useEffect(() => {
    const set = keys.current;
    if (!enabled) set.clear();
    const down = (e: KeyboardEvent) => set.add(e.key.toLowerCase());
    const up = (e: KeyboardEvent) => set.delete(e.key.toLowerCase());
    const clear = () => set.clear();
    window.addEventListener('keydown', down);
    window.addEventListener('keyup', up);
    window.addEventListener('blur', clear);
    return () => {
      window.removeEventListener('keydown', down);
      window.removeEventListener('keyup', up);
      window.removeEventListener('blur', clear);
      set.clear();
    };
  }, [enabled]);
  return keys;
}

export function prefersReducedMotion(): boolean {
  return typeof window !== 'undefined' && !!window.matchMedia?.('(prefers-reduced-motion: reduce)').matches;
}
