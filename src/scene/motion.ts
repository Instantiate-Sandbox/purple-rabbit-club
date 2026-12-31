/** False when the user prefers reduced motion; true if matchMedia is unavailable. */
export function motionEnabled(): boolean {
  try {
    if (typeof window === 'undefined' || typeof window.matchMedia !== 'function') return true;
    return !window.matchMedia('(prefers-reduced-motion: reduce)').matches;
  } catch {
    return true;
  }
}

/** Advance a particle coordinate; unchanged when motion is disabled. */
export function particleStep(pos: number, speed: number, dt: number, enabled: boolean): number {
  return enabled ? pos + speed * dt : pos;
}
