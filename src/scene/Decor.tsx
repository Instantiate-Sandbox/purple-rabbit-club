import { makeGradientMap } from './toon';

/** Toon-shaded material with the shared gradient map. */
export function Toon({ color, emissive, emissiveIntensity, side }: { color: string; emissive?: string; emissiveIntensity?: number; side?: 0 | 1 | 2 }) {
  return <meshToonMaterial color={color} gradientMap={makeGradientMap()} emissive={emissive} emissiveIntensity={emissiveIntensity} side={side} />;
}
