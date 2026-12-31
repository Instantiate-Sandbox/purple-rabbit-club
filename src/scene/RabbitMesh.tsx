import type { RabbitTier } from '../logic/types';

const COLORS: Record<RabbitTier, string> = { basic: '#f5f0ff', normal: '#d8b4fe', epic: '#a855f7' };

export default function RabbitMesh({ tier, glow = false, scale = 1 }: { tier: RabbitTier; glow?: boolean; scale?: number }) {
  const c = COLORS[tier];
  return (
    <group scale={scale}>
      <mesh position={[0, 0.35, 0]}>
        <sphereGeometry args={[0.35, 10, 10]} />
        <meshStandardMaterial color={c} emissive={glow ? '#facc15' : '#000000'} emissiveIntensity={glow ? 0.6 : 0} />
      </mesh>
      <mesh position={[0, 0.8, 0.15]}>
        <sphereGeometry args={[0.22, 10, 10]} />
        <meshStandardMaterial color={c} emissive={glow ? '#facc15' : '#000000'} emissiveIntensity={glow ? 0.6 : 0} />
      </mesh>
      {[-0.1, 0.1].map((x) => (
        <mesh key={x} position={[x, 1.2, 0.12]} scale={[0.6, 1.6, 0.6]}>
          <capsuleGeometry args={[0.07, 0.25, 3, 6]} />
          <meshStandardMaterial color={c} />
        </mesh>
      ))}
      {tier === 'epic' && (
        <mesh position={[0, 1.55, 0.12]}>
          <octahedronGeometry args={[0.1]} />
          <meshStandardMaterial color="#facc15" />
        </mesh>
      )}
    </group>
  );
}
