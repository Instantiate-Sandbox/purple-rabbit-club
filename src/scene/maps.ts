import { makeRng } from '../logic/rng';
import type { MapId, Vec3 } from '../logic/types';

export interface Twilight { skyTop: string; skyBottom: string; fog: string; ambient: string; glow: string }

export interface MapDef {
  id: MapId;
  ground: string;
  sky: string;
  decorColors: [string, string];
  decorKind: 'tree' | 'flower' | 'crystal' | 'shell' | 'house';
  mapSeed: number;
  twilight: Twilight;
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

const mk = (id: MapId, ground: string, sky: string, decorColors: [string, string], decorKind: MapDef['decorKind'], mapSeed: number, twilight: Twilight): MapDef => ({
  id, ground, sky, decorColors, decorKind, mapSeed, twilight,
  easy: spots(mapSeed, 12, 8, 30),
  hard: spots(mapSeed + 101, 6, 20, 36),
});

export const MAP_DEFS: Record<MapId, MapDef> = {
  meadow: mk('meadow', '#7bb661', '#cdb4f6', ['#c084fc', '#a855f7'], 'flower', 11, { skyTop: '#3b1a78', skyBottom: '#f0abfc', fog: '#b794f4', ambient: '#e9d5ff', glow: '#fde68a' }),
  forest: mk('forest', '#3f7d4e', '#a78bfa', ['#5b21b6', '#2f6b3f'], 'tree', 22, { skyTop: '#1e1b4b', skyBottom: '#8b5cf6', fog: '#6d5bd0', ambient: '#c4b5fd', glow: '#fef08a' }),
  caves: mk('caves', '#4c3a73', '#2e1065', ['#d8b4fe', '#a855f7'], 'crystal', 33, { skyTop: '#170a33', skyBottom: '#4c1d95', fog: '#3b2a6b', ambient: '#a78bfa', glow: '#f0abfc' }),
  beach: mk('beach', '#e9d8a6', '#c4b5fd', ['#f5d0fe', '#ffffff'], 'shell', 44, { skyTop: '#4c1d95', skyBottom: '#fbcfe8', fog: '#ddd6fe', ambient: '#f5f3ff', glow: '#fde68a' }),
  town: mk('town', '#6b5b95', '#4c1d95', ['#8b5cf6', '#e9d5ff'], 'house', 55, { skyTop: '#2e1065', skyBottom: '#c084fc', fog: '#7c5cc4', ambient: '#ddd6fe', glow: '#fcd34d' }),
};

export const CLUB_SPOTS: Vec3[] = spots(77, 10, 4, 14);
