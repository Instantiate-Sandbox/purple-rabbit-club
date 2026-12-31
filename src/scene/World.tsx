import { useLayoutEffect, useMemo, useRef } from 'react';
import { InstancedMesh, Object3D } from 'three';
import { makeRng } from '../logic/rng';
import { MAP_DEFS, WORLD_HALF } from './maps';
import type { MapId } from '../logic/types';
import { Toon } from './Decor';
import Sky from './Sky';
import Particles from './Particles';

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
      <color attach="background" args={[def.twilight.skyTop]} />
      <fog attach="fog" args={[def.twilight.fog, 25, 110]} />
      <Sky map={map} />
      <Particles color={def.twilight.glow} />
      <ambientLight intensity={0.7} color={def.twilight.ambient} />
      <directionalLight position={[10, 20, 5]} intensity={0.9} color={def.twilight.ambient} />
      <pointLight position={[0, 4, 0]} intensity={20} color={def.twilight.glow} />
      <mesh rotation={[-Math.PI / 2, 0, 0]}>
        <planeGeometry args={[WORLD_HALF * 2 + 20, WORLD_HALF * 2 + 20]} />
        <Toon color={def.ground} />
      </mesh>
      <instancedMesh ref={ref} args={[undefined, undefined, DECOR_COUNT]}>
        {def.decorKind === 'house' ? <capsuleGeometry args={[0.45, 0.4, 6, 12]} /> : def.decorKind === 'tree' ? <sphereGeometry args={[0.6, 16, 12]} /> : <sphereGeometry args={[0.5, 16, 12]} />}
        <Toon color={def.decorColors[0]} emissive={def.decorColors[1]} emissiveIntensity={0.25} />
      </instancedMesh>
    </group>
  );
}
