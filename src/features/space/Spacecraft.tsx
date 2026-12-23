import { useFrame } from '@react-three/fiber';
import { useRef } from 'react';
import { AdditiveBlending, Color, DoubleSide, type Mesh } from 'three';

const FOIL = { color: '#c79a3c', metalness: 0.9, roughness: 0.32 };
const PANEL = { color: '#1c2f63', metalness: 0.55, roughness: 0.28, emissive: '#0b1838' };
const HULL = { color: '#e8ebf0', metalness: 0.35, roughness: 0.45 };
const FLAME = new Color(2.6, 1.3, 0.45);

/** A small orbiter: gold-foil body, two solar wings and a dish, about 4 units across. */
export function Satellite() {
  return (
    <group>
      <mesh>
        <boxGeometry args={[0.6, 0.6, 0.9]} />
        <meshStandardMaterial {...FOIL} />
      </mesh>
      {[-1, 1].map((side) => (
        <group key={side} position={[side * 1.55, 0, 0]}>
          <mesh>
            <boxGeometry args={[2.4, 0.04, 0.8]} />
            <meshStandardMaterial {...PANEL} />
          </mesh>
          <mesh position={[-side * 1.3, 0, 0]} rotation={[0, 0, Math.PI / 2]}>
            <cylinderGeometry args={[0.03, 0.03, 0.3, 6]} />
            <meshStandardMaterial {...HULL} />
          </mesh>
        </group>
      ))}
      <mesh position={[0, 0, 0.6]} rotation={[Math.PI / 2, 0, 0]}>
        <cylinderGeometry args={[0.42, 0.06, 0.22, 20, 1, true]} />
        <meshStandardMaterial {...HULL} side={DoubleSide} />
      </mesh>
    </group>
  );
}

/** A rocket pointing along +Y, about 3.5 units long, with a flickering engine flame. */
export function Rocket() {
  const flameRef = useRef<Mesh>(null);

  useFrame(({ clock }) => {
    const flame = flameRef.current;
    if (!flame) return;
    const t = clock.elapsedTime * 30;
    flame.scale.set(1, 0.85 + Math.sin(t) * 0.1 + Math.sin(t * 2.3) * 0.06, 1);
  });

  return (
    <group>
      <mesh>
        <cylinderGeometry args={[0.34, 0.38, 2.2, 24]} />
        <meshStandardMaterial {...HULL} />
      </mesh>
      <mesh position={[0, 1.5, 0]}>
        <coneGeometry args={[0.34, 0.8, 24]} />
        <meshStandardMaterial color="#d23a4a" metalness={0.3} roughness={0.4} />
      </mesh>
      {[0, 1, 2].map((i) => (
        <mesh
          key={i}
          rotation={[0, (i / 3) * Math.PI * 2, 0]}
          position={[
            Math.sin((i / 3) * Math.PI * 2) * 0.42,
            -0.85,
            Math.cos((i / 3) * Math.PI * 2) * 0.42,
          ]}
        >
          <boxGeometry args={[0.04, 0.6, 0.35]} />
          <meshStandardMaterial color="#d23a4a" metalness={0.3} roughness={0.4} />
        </mesh>
      ))}
      {/* Bright enough to bloom; drawn additively so it glows rather than looks solid. */}
      <mesh ref={flameRef} position={[0, -1.1, 0]} rotation={[Math.PI, 0, 0]}>
        <coneGeometry args={[0.28, 1.4, 16, 1, true]} />
        <meshBasicMaterial
          color={FLAME}
          toneMapped={false}
          transparent
          opacity={0.85}
          blending={AdditiveBlending}
          depthWrite={false}
        />
      </mesh>
    </group>
  );
}
