/**
 * Portrait screens (phones, upright tablets) see far less to the sides, so 3D objects that sit
 * beside the text on a wide screen are arranged below it instead.
 */
export const PORTRAIT_QUERY = '(max-aspect-ratio: 9/10)';

export function isPortrait(): boolean {
  return window.matchMedia(PORTRAIT_QUERY).matches;
}

/**
 * How far objects may sit to the side on a landscape screen, as a share of their 16:9 placement.
 * Squarer screens (tablets held sideways, 4:3 laptops) see less to the sides, so things move in.
 */
export function sideRoom(): number {
  const aspect = window.innerWidth / window.innerHeight;
  return Math.min(1, Math.max(0.72, aspect / 1.78));
}
