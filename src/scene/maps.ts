import { makeRng } from '../logic/rng';
import type { MapId, Vec3 } from '../logic/types';

export interface MapDef {
  id: MapId;
  ground: string;
  sky: string;
  decorColors: [string, string];
  decorKind: 'tree' | 'flower' | 'crystal' | 'shell' | 'house';
  mapSeed: number;
  /** Normal hiding spots (x, y, z) */
  easy: Vec3[];
  /** Harder, more concealed spots used for the epic rabbit */
  hard: Vec3[];
}

export const WORLD_HALF = 40;

function spots(seed: number, n: number, minR: number, maxR: number): Vec3[] {
  const r = makeRng(seed);
  const out: Vec3[] = [];
  for (let i = 0; i < n; i++) {
    const a = r() * Math.PI * 2;
    const d = minR + r() * (maxR - minR);
    out.push([Math.round(Math.cos(a) * d * 10) / 10, 0, Math.round(Math.sin(a) * d * 10) / 10]);
  }
  return out;
}

const mk = (id: MapId, ground: string, sky: string, decorColors: [string, string], decorKind: MapDef['decorKind'], mapSeed: number): MapDef => ({
  id, ground, sky, decorColors, decorKind, mapSeed,
  easy: spots(mapSeed, 12, 8, 30),
  hard: spots(mapSeed + 101, 6, 20, 36),
});

export const MAP_DEFS: Record<MapId, MapDef> = {
  meadow: mk('meadow', '#7bb661', '#cdb4f6', ['#c084fc', '#a855f7'], 'flower', 11),
  forest: mk('forest', '#3f7d4e', '#a78bfa', ['#5b21b6', '#2f6b3f'], 'tree', 22),
  caves: mk('caves', '#4c3a73', '#2e1065', ['#d8b4fe', '#a855f7'], 'crystal', 33),
  beach: mk('beach', '#e9d8a6', '#c4b5fd', ['#f5d0fe', '#ffffff'], 'shell', 44),
  town: mk('town', '#6b5b95', '#4c1d95', ['#8b5cf6', '#e9d5ff'], 'house', 55),
};

export const CLUB_SPOTS: Vec3[] = spots(77, 10, 4, 14);
