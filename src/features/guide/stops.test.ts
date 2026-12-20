import { describe, expect, it } from 'vitest';
import { nextStop, STOPS, travelSeconds } from './stops';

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

  it('gives the long eye dive more time than a hop between roles', () => {
    expect(travelSeconds(0, STOPS[1]!)).toBeGreaterThan(travelSeconds(STOPS[3]!, STOPS[4]!));
    expect(travelSeconds(0, 1)).toBeLessThanOrEqual(5);
  });
});
