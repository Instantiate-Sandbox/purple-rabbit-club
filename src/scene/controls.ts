import { WORLD_HALF } from './maps';
import type { RabbitTier, Vec3 } from '../logic/types';

const dirs: Record<string, [number, number]> = {
  w: [0, -1], arrowup: [0, -1],
  s: [0, 1], arrowdown: [0, 1],
  a: [-1, 0], arrowleft: [-1, 0],
  d: [1, 0], arrowright: [1, 0],
};

/** keys: lower-cased KeyboardEvent.key values. yaw rotates movement to follow the camera. */
export function stepMovement(pos: Vec3, keys: Set<string>, dt: number, speed: number, yaw = 0): Vec3 {
  let dx = 0, dz = 0;
  for (const k of keys) {
    const d = dirs[k];
    if (d) { dx += d[0]; dz += d[1]; }
  }
  if (dx === 0 && dz === 0) return pos;
  const len = Math.hypot(dx, dz);
  dx /= len; dz /= len;
  const c = Math.cos(yaw), s = Math.sin(yaw);
  const wx = dx * c + dz * s;
  const wz = -dx * s + dz * c;
  const clamp = (n: number) => Math.max(-WORLD_HALF, Math.min(WORLD_HALF, n));
  return [clamp(pos[0] + wx * speed * dt), pos[1], clamp(pos[2] + wz * speed * dt)];
}

export function nearestInteractable(
  pos: Vec3,
  rabbits: Partial<Record<RabbitTier, Vec3>>,
  radius: number | Partial<Record<RabbitTier, number>>,
): RabbitTier | null {
  let best: RabbitTier | null = null;
  let bestD = Infinity;
  for (const [tier, p] of Object.entries(rabbits) as [RabbitTier, Vec3][]) {
    const r = typeof radius === 'number' ? radius : radius[tier] ?? 3;
    const d = Math.hypot(p[0] - pos[0], p[2] - pos[2]);
    if (d <= r && d < bestD) { best = tier; bestD = d; }
  }
  return best;
}

export const FULLSCREEN_WINDOW_MS = 400;

export function registerFullscreenToggle(doc: Document): () => void {
  let last = -Infinity;
  const onKey = (e: KeyboardEvent) => {
    if (e.key.toLowerCase() !== 'f' || e.repeat) return;
    const now = Date.now();
    if (now - last <= FULLSCREEN_WINDOW_MS) {
      last = -Infinity;
      if (doc.fullscreenElement) void doc.exitFullscreen?.();
      else void doc.documentElement.requestFullscreen?.();
    } else {
      last = now;
    }
  };
  doc.addEventListener('keydown', onKey);
  return () => doc.removeEventListener('keydown', onKey);
}
