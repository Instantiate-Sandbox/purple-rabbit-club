import { Canvas } from '@react-three/fiber';
import RabbitMesh from './RabbitMesh';
import { Toon } from './Decor';
import Particles from './Particles';
import { prefersReducedMotion } from './useKeys';

export default function Hotel({ upgradeLevel, homeTiers }: { upgradeLevel: number; homeTiers: ('basic' | 'normal' | 'epic')[] }) {
  void prefersReducedMotion;
  const size = 6 + upgradeLevel * 2;
  return (
    <Canvas dpr={[1, 2]} camera={{ position: [0, 6, 10], fov: 55 }} aria-label="Rabbit hotel">
      <color attach="background" args={['#3b1a78']} />
      <fog attach="fog" args={['#7c5cc4', 14, 40]} />
      <ambientLight intensity={0.8} color="#e9d5ff" />
      <directionalLight position={[5, 10, 5]} color="#ddd6fe" />
      <pointLight position={[0, 3, 2]} intensity={25} color="#fde68a" />
      <Particles area={size} />
      <mesh position={[0, 1.2, -size / 2 - 1]}>
        <capsuleGeometry args={[1.6, 0.8, 8, 16]} />
        <Toon color="#c084fc" />
      </mesh>
      <mesh rotation={[-Math.PI / 2, 0, 0]}>
        <planeGeometry args={[size, size]} />
        <Toon color="#e9d5ff" />
      </mesh>
      {upgradeLevel >= 2 && (
        <mesh position={[-size / 2 + 1, 0.5, -size / 2 + 1]}>
          <torusGeometry args={[0.5, 0.2, 8, 12]} />
          <Toon color="#f472b6" />
        </mesh>
      )}
      {upgradeLevel >= 3 && (
        <mesh position={[size / 2 - 1, 1, -size / 2 + 1]}>
          <capsuleGeometry args={[0.6, 1.2, 6, 12]} />
          <Toon color="#facc15" emissive="#facc15" emissiveIntensity={0.4} />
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
