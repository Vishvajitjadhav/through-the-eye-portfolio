import { useFrame } from '@react-three/fiber';
import { useEffect, useMemo, useRef } from 'react';
import {
  IcosahedronGeometry,
  InstancedMesh,
  Matrix4,
  MeshStandardMaterial,
  Quaternion,
  Vector3,
  type BufferGeometry,
  type CatmullRomCurve3,
  type Group,
} from 'three';
import { mergeVertices } from 'three/examples/jsm/utils/BufferGeometryUtils.js';
import { isNearScene, SCENES } from '@/features/story/storyboard';
import type { StoryStore } from '@/features/story/storyStore';
import { chapterAnchor } from './flightPlan';
import { placeOnPath } from './pathFrame';
import { createRandom } from './random';

const SHAPES = 3;
/** The path the belt spans: from the end of Skills into Experience. */
const FROM_U = chapterAnchor(2) + 0.06;
const TO_U = chapterAnchor(3) + 0.07;

/** A lumpy rock: an icosphere whose shared vertices are pushed in and out. */
function createRock(seed: number): BufferGeometry {
  const random = createRandom(seed);
  const geometry = mergeVertices(new IcosahedronGeometry(1, 2));
  const position = geometry.attributes.position!;
  const vertex = new Vector3();
  const bumps = Array.from({ length: 6 }, () =>
    new Vector3(random() - 0.5, random() - 0.5, random() - 0.5).normalize(),
  );
  for (let i = 0; i < position.count; i++) {
    vertex.fromBufferAttribute(position, i);
    const dir = vertex.clone().normalize();
    let scale = 0.82 + random() * 0.1;
    bumps.forEach((bump, b) => (scale += Math.max(dir.dot(bump), 0) ** 3 * (b % 2 ? -0.25 : 0.3)));
    vertex.copy(dir).multiplyScalar(scale);
    position.setXYZ(i, vertex.x, vertex.y, vertex.z);
  }
  geometry.scale(1, 0.7 + random() * 0.3, 0.8 + random() * 0.2);
  geometry.computeVertexNormals();
  return geometry;
}

interface Rock {
  shape: number;
  index: number;
  position: Vector3;
  axis: Vector3;
  spin: number;
  angle: number;
  size: number;
}

/** A field of tumbling rocks the camera flies through between Skills and Experience. */
export function Asteroids({
  curve,
  store,
  count,
}: {
  curve: CatmullRomCurve3;
  store: StoryStore;
  count: number;
}) {
  const geometries = useMemo(() => Array.from({ length: SHAPES }, (_, i) => createRock(i + 3)), []);
  const material = useMemo(
    () =>
      new MeshStandardMaterial({
        color: '#8a837a',
        roughness: 0.95,
        metalness: 0.05,
        flatShading: true,
      }),
    [],
  );
  const rocks = useMemo<Rock[]>(() => {
    const random = createRandom(11);
    const perShape = Array.from({ length: SHAPES }, () => 0);
    return Array.from({ length: count }, () => {
      const shape = Math.floor(random() * SHAPES);
      const side = random() < 0.5 ? -1 : 1;
      const right = side * (7 + random() ** 1.5 * 45);
      const up = (random() - 0.5) * 30;
      const u = FROM_U + random() * (TO_U - FROM_U);
      const big = random() < 0.06;
      return {
        shape,
        index: perShape[shape]!++,
        position: placeOnPath(curve, u, right, up),
        axis: new Vector3(random() - 0.5, random() - 0.5, random() - 0.5).normalize(),
        spin: (random() - 0.5) * 0.6,
        angle: random() * Math.PI * 2,
        size: big ? 2.2 + random() * 2 : 0.25 + random() ** 2 * 1.3,
      };
    });
  }, [curve, count]);
  const counts = useMemo(
    () => Array.from({ length: SHAPES }, (_, s) => rocks.filter((rock) => rock.shape === s).length),
    [rocks],
  );
  const meshRefs = useRef<(InstancedMesh | null)[]>([]);
  const rootRef = useRef<Group>(null);

  useEffect(
    () => () => {
      geometries.forEach((geometry) => geometry.dispose());
      material.dispose();
    },
    [geometries, material],
  );

  const matrix = useMemo(() => new Matrix4(), []);
  const rotation = useMemo(() => new Quaternion(), []);
  const scale = useMemo(() => new Vector3(), []);

  useFrame((_, delta) => {
    const progress = store.getProgress();
    const near =
      isNearScene(SCENES.toolkit, progress, 0.02) || isNearScene(SCENES.journey, progress, 0.02);
    if (rootRef.current) rootRef.current.visible = near;
    if (!near) return;

    rocks.forEach((rock) => {
      rock.angle += rock.spin * delta;
      rotation.setFromAxisAngle(rock.axis, rock.angle);
      scale.setScalar(rock.size);
      matrix.compose(rock.position, rotation, scale);
      meshRefs.current[rock.shape]?.setMatrixAt(rock.index, matrix);
    });
    meshRefs.current.forEach((mesh) => mesh && (mesh.instanceMatrix.needsUpdate = true));
  });

  return (
    <group ref={rootRef}>
      {geometries.map((geometry, s) => (
        <instancedMesh
          key={s}
          ref={(node) => void (meshRefs.current[s] = node)}
          args={[geometry, material, counts[s] ?? 0]}
          frustumCulled={false}
        />
      ))}
    </group>
  );
}
