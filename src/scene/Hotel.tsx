import { Canvas } from '@react-three/fiber';
import RabbitMesh from './RabbitMesh';
import { prefersReducedMotion } from './useKeys';

export default function Hotel({ upgradeLevel, homeTiers }: { upgradeLevel: number; homeTiers: ('basic' | 'normal' | 'epic')[] }) {
  void prefersReducedMotion;
  const size = 6 + upgradeLevel * 2;
  return (
    <Canvas dpr={[1, 2]} camera={{ position: [0, 6, 10], fov: 55 }} aria-label="Rabbit hotel">
      <color attach="background" args={['#cdb4f6']} />
      <ambientLight intensity={0.9} />
      <directionalLight position={[5, 10, 5]} />
      <mesh rotation={[-Math.PI / 2, 0, 0]}>
        <planeGeometry args={[size, size]} />
        <meshStandardMaterial color="#e9d5ff" />
      </mesh>
      {upgradeLevel >= 2 && (
        <mesh position={[-size / 2 + 1, 0.5, -size / 2 + 1]}>
          <torusGeometry args={[0.5, 0.2, 8, 12]} />
          <meshStandardMaterial color="#f472b6" />
        </mesh>
      )}
      {upgradeLevel >= 3 && (
        <mesh position={[size / 2 - 1, 1, -size / 2 + 1]}>
          <coneGeometry args={[0.8, 2, 6]} />
          <meshStandardMaterial color="#facc15" />
        </mesh>
      )}
      {homeTiers.map((t, i) => (
        <group key={t} position={[(i - 1) * 2, 0, 0]}>
          <RabbitMesh tier={t} />
        </group>
      ))}
    </Canvas>
  );
}
