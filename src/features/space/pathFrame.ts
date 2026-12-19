import { Vector3, type CatmullRomCurve3 } from 'three';

const WORLD_UP = new Vector3(0, 1, 0);

/**
 * A point on the path offset in the camera's own frame: `right` and `up` as seen
 * when looking along the path, `ahead` along it. Keeps objects where the camera sees them.
 */
export function placeOnPath(
  curve: CatmullRomCurve3,
  u: number,
  right: number,
  up: number,
  ahead = 0,
): Vector3 {
  const point = curve.getPointAt(u);
  const tangent = curve.getTangentAt(u);
  const rightAxis = new Vector3().crossVectors(tangent, WORLD_UP).normalize();
  const upAxis = new Vector3().crossVectors(rightAxis, tangent).normalize();
  return point
    .addScaledVector(rightAxis, right)
    .addScaledVector(upAxis, up)
    .addScaledVector(tangent, ahead);
}
