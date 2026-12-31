import type { Avatar as AvatarData } from '../logic/save';
import { Toon } from './Decor';

const HAT_COLORS: Record<string, string> = { crown: '#facc15', cap: '#ffffff', wizard: '#4c1d95', bow: '#f472b6' };

export default function AvatarMesh({ avatar }: { avatar: AvatarData }) {
  const superAv = avatar.preset.startsWith('super-');
  return (
    <group>
      <mesh position={[0, 0.7, 0]}>
        <capsuleGeometry args={[0.35, 0.6, 4, 8]} />
        <Toon color={avatar.color} emissive={avatar.color} emissiveIntensity={0.2} />
      </mesh>
      <mesh position={[0, 1.45, 0]}>
        <sphereGeometry args={[0.32, 16, 12]} />
        <Toon color={avatar.color} emissive={avatar.color} emissiveIntensity={0.2} />
      </mesh>
      {/* ears differ by preset */}
      {[-0.18, 0.18].map((x) => (
        <mesh key={x} position={[x, 1.8, 0]} scale={avatar.preset === 'bear' || avatar.preset === 'frog' ? [1, 0.5, 1] : [0.7, 1.4, 0.7]}>
          <coneGeometry args={[0.12, 0.3, 12]} />
          <Toon color="#ffffff" />
        </mesh>
      ))}
      {[-0.12, 0.12].map((x) => (
        <mesh key={x} position={[x, 1.5, 0.28]}>
          <sphereGeometry args={[0.05, 6, 6]} />
          <Toon color="#1e0a3c" />
        </mesh>
      ))}
      {avatar.hat && (
        <mesh position={[0, 1.85, 0]}>
          <coneGeometry args={[0.25, 0.3, 8]} />
          <Toon color={HAT_COLORS[avatar.hat] ?? '#ffffff'} />
        </mesh>
      )}
      {superAv && (
        <mesh position={[0, 0.9, -0.35]} rotation={[0.2, 0, 0]}>
          <planeGeometry args={[0.9, 1.1]} />
          <Toon color="#ffffff" side={2} />
        </mesh>
      )}
    </group>
  );
}
