import { readFileSync } from 'node:fs';
import { PARTICLE_COUNT, STAR_COUNT } from '../config';
import { MAP_DEFS } from './maps';
import { makeGradientMap } from './toon';

const src = (f: string) => readFileSync(`src/scene/${f}`, 'utf8');
const HEX = /^#[0-9a-f]{6}$/i;

test('every map has a distinct twilight palette', () => {
  for (const d of Object.values(MAP_DEFS)) {
    Object.values(d.twilight).forEach((c) => expect(c).toMatch(HEX));
    expect(d.twilight.skyTop).not.toBe(d.sky);
    expect(d.twilight.skyBottom).not.toBe(d.sky);
  }
});
test('scene files use rounded shapes and toon materials only', () => {
  for (const f of ['World.tsx', 'Hotel.tsx', 'ClubMap.tsx', 'SearchScene.tsx', 'RabbitMesh.tsx', 'Avatar.tsx']) {
    expect(src(f)).not.toMatch(/boxGeometry/);
    expect(src(f)).not.toMatch(/meshStandardMaterial/);
  }
  expect(src('Decor.tsx')).toMatch(/meshToonMaterial/);
});
test('sky and particles respect budgets and the reduced-motion rule', () => {
  expect(PARTICLE_COUNT).toBe(80);
  expect(STAR_COUNT).toBe(200);
  expect(src('Particles.tsx')).toMatch(/PARTICLE_COUNT/);
  expect(src('Particles.tsx')).toMatch(/motionEnabled\(\)/);
  expect(src('Sky.tsx')).toMatch(/STAR_COUNT/);
});
test('gradient map is code-generated and cached', () => {
  const g = makeGradientMap();
  expect(g.image.width).toBeGreaterThanOrEqual(3);
  expect(makeGradientMap()).toBe(g);
});
