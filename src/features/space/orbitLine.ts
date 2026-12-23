import { BufferGeometry, LineBasicMaterial, LineLoop, Vector3 } from 'three';

/** A faint circle in the XZ plane that shows where a moon or satellite travels. */
export function orbitLine(radius: number, opacity = 0.22): LineLoop {
  const points = Array.from({ length: 160 }, (_, i) => {
    const angle = (i / 160) * Math.PI * 2;
    return new Vector3(Math.cos(angle) * radius, 0, Math.sin(angle) * radius);
  });
  return new LineLoop(
    new BufferGeometry().setFromPoints(points),
    new LineBasicMaterial({ color: '#8fb6ff', transparent: true, opacity }),
  );
}

export function disposeOrbitLine(orbit: LineLoop) {
  orbit.geometry.dispose();
  (orbit.material as LineBasicMaterial).dispose();
}
