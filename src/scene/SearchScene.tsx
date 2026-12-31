import { Canvas, useFrame, useThree } from '@react-three/fiber';
import { useEffect, useMemo, useRef, useState } from 'react';
import type { Group } from 'three';
import { TIERS, type MapId, type RabbitTier, type Vec3 } from '../logic/types';
import type { Avatar } from '../logic/save';
import AvatarMesh from './Avatar';
import RabbitMesh from './RabbitMesh';
import World from './World';
import { Toon } from './Decor';
import { nearestInteractable, stepMovement } from './controls';
import { pickHidingSpots } from './hiding';
import { useKeys } from './useKeys';

const SPEED = 6;
const RADIUS: Record<RabbitTier, number> = { basic: 3.5, normal: 3, epic: 2 };

interface Props {
  map: MapId;
  seed: number;
  hidden: RabbitTier[];
  avatar: Avatar;
  paused: boolean;
  onAdopt: (t: RabbitTier) => void;
  onNear: (t: RabbitTier | null) => void;
}

function Player({ spots, avatar, paused, onAdopt, onNear, hidden }: Omit<Props, 'map' | 'seed'> & { spots: Partial<Record<RabbitTier, Vec3>> }) {
  const keys = useKeys(!paused);
  const pos = useRef<Vec3>([0, 0, 0]);
  const yaw = useRef(0);
  const group = useRef<Group>(null);
  const near = useRef<RabbitTier | null>(null);
  const { camera, gl } = useThree();

  useEffect(() => {
    const el = gl.domElement;
    let drag = false;
    const down = () => (drag = true);
    const up = () => (drag = false);
    const move = (e: PointerEvent) => {
      if (drag && !paused) yaw.current -= e.movementX * 0.005;
    };
    el.addEventListener('pointerdown', down);
    window.addEventListener('pointerup', up);
    window.addEventListener('pointermove', move);
    return () => {
      el.removeEventListener('pointerdown', down);
      window.removeEventListener('pointerup', up);
      window.removeEventListener('pointermove', move);
    };
  }, [gl, paused]);

  useEffect(() => {
    const onKey = (e: KeyboardEvent) => {
      if (paused || e.key.toLowerCase() !== 'e') return;
      if (near.current) onAdopt(near.current);
    };
    window.addEventListener('keydown', onKey);
    return () => window.removeEventListener('keydown', onKey);
  }, [paused, onAdopt]);

  useEffect(() => {
    const click = () => {
      if (!paused && near.current) onAdopt(near.current);
    };
    gl.domElement.addEventListener('click', click);
    return () => gl.domElement.removeEventListener('click', click);
  }, [gl, paused, onAdopt]);

  useFrame((_, dt) => {
    if (!paused) pos.current = stepMovement(pos.current, keys.current, Math.min(dt, 0.1), SPEED, yaw.current);
    const [x, , z] = pos.current;
    if (group.current) {
      group.current.position.set(x, 0, z);
      group.current.rotation.y = yaw.current;
    }
    camera.position.set(x + Math.sin(yaw.current) * 7, 5, z + Math.cos(yaw.current) * 7);
    camera.lookAt(x, 1, z);
    const available: Partial<Record<RabbitTier, Vec3>> = {};
    for (const t of hidden) if (spots[t]) available[t] = spots[t];
    const n = nearestInteractable(pos.current, available, RADIUS);
    if (n !== near.current) {
      near.current = n;
      onNear(n);
    }
  });

  return (
    <group ref={group}>
      <AvatarMesh avatar={avatar} />
    </group>
  );
}

export default function SearchScene(props: Props) {
  const spots = useMemo(() => pickHidingSpots(props.map, props.seed, TIERS), [props.map, props.seed]);
  const [near, setNear] = useState<RabbitTier | null>(null);
  const onNear = (t: RabbitTier | null) => {
    setNear(t);
    props.onNear(t);
  };
  return (
    <Canvas dpr={[1, 2]} camera={{ position: [0, 5, 7], fov: 60 }} aria-label="3D search scene">
      <World map={props.map} />
      {props.hidden.map((t) => {
        const p = spots[t];
        if (!p) return null;
        return (
          <group key={t} position={p}>
            <RabbitMesh tier={t} glow={near === t} scale={t === 'epic' ? 0.6 : 0.9} />
            {/* a bush to hide behind: smaller bush for easy spots, bigger for epic */}
            <mesh position={[0.4, 0.4, 0.5]}>
              <sphereGeometry args={[t === 'epic' ? 0.7 : 0.5, 8, 8]} />
              <Toon color="#6d28d9" />
            </mesh>
          </group>
        );
      })}
      <Player {...props} onNear={onNear} spots={spots} />
    </Canvas>
  );
}
