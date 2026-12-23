import { describe, expect, it } from 'vitest';
import { SCENES } from '@/features/story/storyboard';
import { DIVE_SECONDS, journey, nearestStop, nextStop, STOPS, travelSeconds } from './stops';

describe('guided scroll stops', () => {
  it('are in order, from the landing to the end card', () => {
    expect(STOPS[0]).toBe(0);
    expect(STOPS.at(-1)).toBe(1);
    STOPS.slice(1).forEach((stop, i) => expect(stop).toBeGreaterThan(STOPS[i]!));
  });

  it('moves one stop at a time in either direction', () => {
    expect(nextStop(0, 1)).toBe(STOPS[1]);
    expect(nextStop(STOPS[2]!, 1)).toBe(STOPS[3]);
    expect(nextStop(STOPS[2]!, -1)).toBe(STOPS[1]);
    expect(nextStop(0, -1)).toBeNull();
    expect(nextStop(1, 1)).toBeNull();
  });

  it('finds the closest stop to settle onto', () => {
    expect(nearestStop(STOPS[1]! - 0.01)).toBe(STOPS[1]);
    expect(nearestStop(STOPS[1]! + 0.01)).toBe(STOPS[1]);
    expect(nearestStop(0.001)).toBe(0);
  });

  it('gives the long eye dive more time than a hop between roles', () => {
    expect(travelSeconds(0, STOPS[1]!)).toBeGreaterThan(travelSeconds(STOPS[3]!, STOPS[4]!));
    expect(travelSeconds(0, 1)).toBeLessThanOrEqual(5);
  });

  it('paces the eye dive so the eye scene gets most of the time', () => {
    const dive = journey(0, STOPS[1]!);
    expect(dive.duration).toBeCloseTo(DIVE_SECONDS);
    expect(dive.easing(0)).toBeCloseTo(0);
    expect(dive.easing(1)).toBeCloseTo(1);
    // Halfway through the time, the camera is still inside the eye scene.
    expect(dive.easing(0.5) * STOPS[1]!).toBeLessThan(SCENES.eye[1]);
    for (let t = 0.05; t <= 1; t += 0.05) {
      expect(dive.easing(t)).toBeGreaterThanOrEqual(dive.easing(t - 0.05));
    }
  });

  it('rewinds out of the eye along the same path, a little quicker', () => {
    const rise = journey(STOPS[1]!, 0);
    expect(rise.duration).toBeLessThan(DIVE_SECONDS);
    expect(rise.easing(0)).toBeCloseTo(0);
    expect(rise.easing(1)).toBeCloseTo(1);
  });

  it('keeps ordinary hops between chapters unchanged', () => {
    expect(journey(STOPS[2]!, STOPS[3]!).duration).toBe(travelSeconds(STOPS[2]!, STOPS[3]!));
  });
});
