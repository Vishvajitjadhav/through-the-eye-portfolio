/** Seeded random numbers (mulberry32), so the universe looks the same on every visit. */
export function createRandom(seed: number): () => number {
  let state = seed >>> 0;
  return () => {
    state = (state + 0x6d2b79f5) >>> 0;
    let t = state;
    t = Math.imul(t ^ (t >>> 15), t | 1);
    t ^= t + Math.imul(t ^ (t >>> 7), t | 61);
    return ((t ^ (t >>> 14)) >>> 0) / 4294967296;
  };
}

/** Points scattered in a long tube around the flight path, leaving the path itself clear. */
export function scatterAroundPath(
  count: number,
  random: () => number,
  {
    minRadius,
    maxRadius,
    near = 60,
    far = -1050,
  }: { minRadius: number; maxRadius: number; near?: number; far?: number },
): Float32Array {
  const positions = new Float32Array(count * 3);
  for (let i = 0; i < count; i++) {
    const angle = random() * Math.PI * 2;
    const radius = minRadius + Math.sqrt(random()) * (maxRadius - minRadius);
    positions[i * 3] = Math.cos(angle) * radius;
    positions[i * 3 + 1] = Math.sin(angle) * radius * 0.7;
    positions[i * 3 + 2] = near + random() * (far - near);
  }
  return positions;
}
