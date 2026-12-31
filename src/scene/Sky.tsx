import { useMemo } from 'react';
import { BackSide, BufferAttribute, Color, SphereGeometry } from 'three';
import { STAR_COUNT } from '../config';
import { MAP_DEFS } from './maps';
import type { MapId } from '../logic/types';

/** Large inverted sphere with a vertex-colour gradient from horizon to zenith, plus a few static stars. */
export default function Sky({ map }: { map: MapId }) {
  const tw = MAP_DEFS[map].twilight;
  const geo = useMemo(() => {
    const g = new SphereGeometry(120, 16, 12);
    const top = new Color(tw.skyTop);
    const bottom = new Color(tw.skyBottom);
    const pos = g.getAttribute('position');
    const colors = new Float32Array(pos.count * 3);
    const c = new Color();
    for (let i = 0; i < pos.count; i++) {
      const k = Math.min(1, Math.max(0, pos.getY(i) / 120));
      c.copy(bottom).lerp(top, k);
      colors.set([c.r, c.g, c.b], i * 3);
    }
    g.setAttribute('color', new BufferAttribute(colors, 3));
    return g;
  }, [tw.skyTop, tw.skyBottom]);
  const stars = useMemo(() => {
    const a = new Float32Array(STAR_COUNT * 3);
    for (let i = 0; i < STAR_COUNT; i++) {
      const u = (((i * 9301 + 49297) % 233280) / 233280) * Math.PI * 2;
      const v = Math.acos(0.15 + 0.85 * (((i * 7919 + 1237) % 10007) / 10007));
      a.set([110 * Math.sin(v) * Math.cos(u), 110 * Math.cos(v), 110 * Math.sin(v) * Math.sin(u)], i * 3);
    }
    return a;
  }, []);
  return (
    <group>
      <mesh geometry={geo}>
        <meshBasicMaterial vertexColors side={BackSide} fog={false} />
      </mesh>
      <points>
        <bufferGeometry>
          <bufferAttribute attach="attributes-position" args={[stars, 3]} />
        </bufferGeometry>
        <pointsMaterial color="#ffffff" size={1.2} sizeAttenuation={false} fog={false} />
      </points>
    </group>
  );
}
