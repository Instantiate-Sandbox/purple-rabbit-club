import { Canvas, useFrame, useThree } from '@react-three/fiber';
import { useEffect, useMemo, useRef, useState } from 'react';
import type { Avatar } from '../logic/save';
import { attemptCatch, placeClubRabbits, startCatch, type CatchState } from '../logic/club';
import type { RabbitTier, Vec3 } from '../logic/types';
import AvatarMesh from './Avatar';
import RabbitMesh from './RabbitMesh';
import { Toon } from './Decor';
import Particles from './Particles';
import { nearestInteractable, stepMovement } from './controls';
import { useKeys } from './useKeys';

interface Props {
  seed: number;
  inClub: RabbitTier[];
  avatar: Avatar;
  paused: boolean;
  onCaught: (t: RabbitTier) => void;
}

/** Trail nodes: 3 glowing steps between the rabbit and the middle of the room. */
function trailFor(p: Vec3): Vec3[] {
  return [0.75, 0.5, 0.25].map((f) => [p[0] * f, 0, p[2] * f] as Vec3);
}

function Club({ seed, inClub, avatar, paused, onCaught }: Props) {
  // Placement is fixed from the party-start list so a catch never moves the remaining rabbits.
  const [startTiers] = useState(inClub);
  const placed = useMemo(() => placeClubRabbits(seed, startTiers), [seed, startTiers]);
  const keys = useKeys(!paused);
  const pos = useRef<Vec3>([0, 0, 0]);
  const player = useRef<{ position: { set: (x: number, y: number, z: number) => void } }>(null);
  const catches = useRef<Partial<Record<RabbitTier, CatchState>>>({});
  const [view, setView] = useState<Partial<Record<RabbitTier, CatchState>>>({});
  const sync = () => setView({ ...catches.current });
  const { camera, gl } = useThree();

  const tryInteract = () => {
    if (paused) return;
    const n = nearestInteractable(pos.current, placed.rabbits, 2.5);
    if (!n) return;
    const c = catches.current[n];
    if (!c) return;
    const next = attemptCatch(c, 'interact', performance.now());
    catches.current[n] = next;
    if (next.status === 'caught') onCaught(n);
    sync();
  };
  useEffect(() => {
    const key = (e: KeyboardEvent) => e.key.toLowerCase() === 'e' && tryInteract();
    window.addEventListener('keydown', key);
    gl.domElement.addEventListener('click', tryInteract);
    return () => {
      window.removeEventListener('keydown', key);
      gl.domElement.removeEventListener('click', tryInteract);
    };
  });

  useFrame((_, dt) => {
    if (!paused) pos.current = stepMovement(pos.current, keys.current, Math.min(dt, 0.1), 6);
    const [x, , z] = pos.current;
    player.current?.position.set(x, 0, z);
    camera.position.set(x, 9, z + 10);
    camera.lookAt(x, 0, z);
    if (paused) return;
    const now = performance.now();
    for (const t of inClub) {
      const p = placed.rabbits[t];
      let c = catches.current[t];
      if (!c && Math.hypot(p[0] - x, p[2] - z) < 9) c = catches.current[t] = startCatch(now, 3, 12000);
      if (c && c.status === 'following') {
        if (now > c.deadline) {
          catches.current[t] = { ...c, status: 'escaped' };
          sync();
        } else if (c.trailStep < c.trailLength) {
          const node = trailFor(p)[c.trailStep];
          if (Math.hypot(node[0] - x, node[2] - z) < 1.3) {
            catches.current[t] = attemptCatch(c, 'trail', now);
            sync();
          }
        }
      }
    }
  });

  return (
    <>
      <color attach="background" args={['#2e1065']} />
      <fog attach="fog" args={['#4c1d95', 18, 60]} />
      <Particles color="#f0abfc" area={18} />
      <ambientLight intensity={0.8} color="#e9d5ff" />
      <pointLight position={[0, 8, 0]} intensity={60} color="#f0abfc" />
      <mesh rotation={[-Math.PI / 2, 0, 0]}>
        <planeGeometry args={[40, 40]} />
        <Toon color="#6b5b95" />
      </mesh>
      {placed.decoys.map((d, i) => (
        <group key={i} position={d}>
          <RabbitMesh tier="basic" scale={0.7} />
        </group>
      ))}
      {inClub.map((t) => {
        const c = view[t];
        const gone = c?.status === 'escaped';
        return (
          <group key={t}>
            {!gone && (
              <group position={placed.rabbits[t]}>
                <RabbitMesh tier={t} glow={c?.status === 'following' && c.trailStep >= c.trailLength} />
              </group>
            )}
            {c?.status === 'following' &&
              trailFor(placed.rabbits[t]).map((n, i) =>
                i >= c.trailStep ? (
                  <mesh key={i} position={[n[0], 0.1, n[2]]} rotation={[-Math.PI / 2, 0, 0]}>
                    <circleGeometry args={[0.5, 12]} />
                    <Toon color="#facc15" emissive="#facc15" emissiveIntensity={i === c.trailStep ? 1 : 0.2} />
                  </mesh>
                ) : null,
              )}
          </group>
        );
      })}
      <group ref={player as never}>
        <AvatarMesh avatar={avatar} />
      </group>
    </>
  );
}

export default function ClubMap(props: Props) {
  return (
    <Canvas dpr={[1, 2]} aria-label="Purple Rabbit Club">
      <Club {...props} />
    </Canvas>
  );
}
