import { useFrame } from '@react-three/fiber';
import { useMemo, useRef } from 'react';
import type { BufferAttribute } from 'three';
import { PARTICLE_COUNT } from '../config';
import { makeRng } from '../logic/rng';
import { motionEnabled, particleStep } from './motion';

/** Soft drifting glow motes. Static when the user prefers reduced motion. */
export default function Particles({ color = '#fde68a', area = 30 }: { color?: string; area?: number }) {
  const attr = useRef<BufferAttribute>(null);
  const enabled = useMemo(() => motionEnabled(), []);
  const positions = useMemo(() => {
    const r = makeRng(4242);
    const a = new Float32Array(PARTICLE_COUNT * 3);
    for (let i = 0; i < PARTICLE_COUNT; i++) a.set([(r() * 2 - 1) * area, 0.5 + r() * 6, (r() * 2 - 1) * area], i * 3);
    return a;
  }, [area]);
  useFrame((_, dt) => {
    if (!enabled || !attr.current) return;
    const arr = attr.current.array as Float32Array;
    for (let i = 0; i < PARTICLE_COUNT; i++) {
      const y = particleStep(arr[i * 3 + 1], 0.25, Math.min(dt, 0.1), enabled);
      arr[i * 3 + 1] = y > 7 ? 0.5 : y;
    }
    attr.current.needsUpdate = true;
  });
  return (
    <points>
      <bufferGeometry>
        <bufferAttribute ref={attr} attach="attributes-position" args={[positions, 3]} />
      </bufferGeometry>
      <pointsMaterial color={color} size={0.18} transparent opacity={0.85} depthWrite={false} />
    </points>
  );
}
