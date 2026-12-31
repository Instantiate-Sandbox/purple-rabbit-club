import { useLayoutEffect, useMemo, useRef } from 'react';
import { InstancedMesh, Object3D } from 'three';
import { makeRng } from '../logic/rng';
import { MAP_DEFS, WORLD_HALF } from './maps';
import type { MapId } from '../logic/types';

const DECOR_COUNT = 60;

export default function World({ map }: { map: MapId }) {
  const def = MAP_DEFS[map];
  const ref = useRef<InstancedMesh>(null);
  const items = useMemo(() => {
    const r = makeRng(def.mapSeed * 7);
    return Array.from({ length: DECOR_COUNT }, () => ({
      x: (r() * 2 - 1) * WORLD_HALF,
      z: (r() * 2 - 1) * WORLD_HALF,
      s: 0.8 + r() * 1.6,
    }));
  }, [def.mapSeed]);
  useLayoutEffect(() => {
    const m = ref.current;
    if (!m) return;
    const o = new Object3D();
    items.forEach((it, i) => {
      o.position.set(it.x, it.s / 2, it.z);
      o.scale.set(it.s, it.s * (def.decorKind === 'house' ? 1.4 : 1.8), it.s);
      o.updateMatrix();
      m.setMatrixAt(i, o.matrix);
    });
    m.instanceMatrix.needsUpdate = true;
  }, [items, def.decorKind]);
  return (
    <group>
      <color attach="background" args={[def.sky]} />
      <ambientLight intensity={0.8} />
      <directionalLight position={[10, 20, 5]} intensity={1} />
      <mesh rotation={[-Math.PI / 2, 0, 0]}>
        <planeGeometry args={[WORLD_HALF * 2 + 20, WORLD_HALF * 2 + 20]} />
        <meshStandardMaterial color={def.ground} />
      </mesh>
      <instancedMesh ref={ref} args={[undefined, undefined, DECOR_COUNT]}>
        {def.decorKind === 'house' ? <boxGeometry args={[1, 1, 1]} /> : def.decorKind === 'tree' ? <coneGeometry args={[0.6, 1, 6]} /> : <octahedronGeometry args={[0.6]} />}
        <meshStandardMaterial color={def.decorColors[0]} />
      </instancedMesh>
    </group>
  );
}
