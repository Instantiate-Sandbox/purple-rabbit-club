import type { RabbitTier } from '../logic/types';
import { Toon } from './Decor';
import { RABBIT_STYLE } from './rabbitStyle';

export default function RabbitMesh({ tier, glow = false, scale = 1 }: { tier: RabbitTier; glow?: boolean; scale?: number }) {
  const st = RABBIT_STYLE[tier];
  const c = st.color;
  const em = glow ? '#fde68a' : c;
  const ei = glow ? 0.7 : st.glow;
  return (
    <group scale={scale * st.scale}>
      <mesh position={[0, 0.38, 0]} scale={[1, 0.95, 1.05]}>
        <sphereGeometry args={[0.38, 16, 12]} />
        <Toon color={c} emissive={em} emissiveIntensity={ei} />
      </mesh>
      <mesh position={[0, 0.82, 0.15]}>
        <sphereGeometry args={[0.24, 16, 12]} />
        <Toon color={c} emissive={em} emissiveIntensity={ei} />
      </mesh>
      {[-0.1, 0.1].map((x) => (
        <mesh key={x} position={[x, 1.25, 0.12]} scale={[0.6, 1.6, 0.6]}>
          <capsuleGeometry args={[0.07, 0.25, 4, 8]} />
          <Toon color={c} emissive={em} emissiveIntensity={ei} />
        </mesh>
      ))}
      <mesh position={[0, 0.3, -0.38]}>
        <sphereGeometry args={[0.12, 10, 8]} />
        <Toon color="#ffffff" />
      </mesh>
      {st.crest &&
        [-0.1, 0, 0.1].map((x) => (
          <mesh key={x} position={[x, 1.62 + (x === 0 ? 0.06 : 0), 0.12]}>
            <sphereGeometry args={[0.07, 10, 8]} />
            <Toon color="#facc15" emissive="#facc15" emissiveIntensity={0.8} />
          </mesh>
        ))}
    </group>
  );
}
