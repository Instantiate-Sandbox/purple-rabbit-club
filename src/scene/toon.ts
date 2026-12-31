import { DataTexture, NearestFilter, RedFormat } from 'three';

let cached: DataTexture | null = null;

/** Shared 4-step gradient map for toon shading (generated in code, no image assets). */
export function makeGradientMap(): DataTexture {
  if (cached) return cached;
  const data = new Uint8Array([70, 130, 200, 255]);
  const t = new DataTexture(data, data.length, 1, RedFormat);
  t.minFilter = NearestFilter;
  t.magFilter = NearestFilter;
  t.needsUpdate = true;
  cached = t;
  return t;
}
