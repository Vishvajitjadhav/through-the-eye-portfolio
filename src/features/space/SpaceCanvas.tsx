import { PerformanceMonitor } from '@react-three/drei';
import { Canvas } from '@react-three/fiber';
import { useEffect, useMemo, useRef, useState } from 'react';
import { CatmullRomCurve3, Vector3 } from 'three';
import { ProjectWindows } from '@/features/chapters/creations/ProjectWindows';
import { ImpactBloom } from '@/features/chapters/impact/ImpactBloom';
import { JourneyStations } from '@/features/chapters/journey/JourneyStations';
import { SkillClusters } from '@/features/chapters/toolkit/SkillClusters';
import { trackPointer } from '@/features/cursor/pointer';
import type { StoryStore } from '@/features/story/storyStore';
import { SUN } from './planetMaterial';
import { Asteroids } from './Asteroids';
import { Beacons } from './Beacons';
import { BASE_FOV, CameraRig } from './CameraRig';
import { Dust } from './Dust';
import { Earth } from './Earth';
import { Effects } from './Effects';
import { FLIGHT_PATH } from './flightPlan';
import { Galaxy } from './Galaxy';
import { Nebula } from './Nebula';
import { Precompile } from './Precompile';
import { RingedWorld } from './RingedWorld';
import styles from './Space.module.css';
import { createSpaceFrame, type SpaceFrame } from './spaceFrame';
import { Stars } from './Stars';
import { WarpStreaks } from './WarpStreaks';

const DETAIL = {
  full: { stars: 8000, streaks: 900, dust: 350, clouds: 6, rocks: 320, maxDpr: 1.25 },
  light: { stars: 3500, streaks: 500, dust: 180, clouds: 4, rocks: 140, maxDpr: 1 },
};

interface SpaceCanvasProps {
  store: StoryStore;
  /** Render every frame only once space is visible; before that, one frame warms up the shaders. */
  active: boolean;
}

export default function SpaceCanvas({ store, active }: SpaceCanvasProps) {
  // Detail is decided once. Changing it later would rebuild materials and recompile shaders
  // mid-scroll (a visible freeze), so a slow device only gets a lower pixel ratio instead.
  const [detail] = useState(
    () => DETAIL[window.matchMedia('(max-width: 760px)').matches ? 'light' : 'full'],
  );
  const [dpr, setDpr] = useState(detail.maxDpr);
  const frameRef = useRef<SpaceFrame>(createSpaceFrame());
  const curve = useMemo(
    () => new CatmullRomCurve3(FLIGHT_PATH.map((point) => new Vector3(...point))),
    [],
  );

  useEffect(() => trackPointer(), []);

  return (
    <Canvas
      className={styles.canvas}
      dpr={dpr}
      frameloop={active ? 'always' : 'demand'}
      camera={{ fov: BASE_FOV, near: 0.1, far: 1600, position: [0, 0, 0] }}
      gl={{ antialias: false, powerPreference: 'high-performance' }}
    >
      <PerformanceMonitor onDecline={() => setDpr(1)} />
      <ambientLight intensity={0.12} color="#8fb6ff" />
      <directionalLight
        position={SUN.clone().multiplyScalar(100)}
        intensity={2.6}
        color="#fff1e0"
      />
      <Galaxy />
      <CameraRig store={store} frameRef={frameRef} curve={curve} />
      <Nebula count={detail.clouds} />
      <Stars count={detail.stars} />
      <WarpStreaks count={detail.streaks} frameRef={frameRef} />
      <Beacons curve={curve} />
      <Earth curve={curve} store={store} />
      <SkillClusters curve={curve} store={store} />
      <Asteroids curve={curve} store={store} count={detail.rocks} />
      <RingedWorld curve={curve} store={store} />
      <JourneyStations curve={curve} store={store} />
      <ProjectWindows curve={curve} store={store} />
      <ImpactBloom curve={curve} store={store} />
      <Dust count={detail.dust} frameRef={frameRef} />
      <Effects frameRef={frameRef} />
      <Precompile />
    </Canvas>
  );
}
