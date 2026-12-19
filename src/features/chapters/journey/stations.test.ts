import { describe, expect, it } from 'vitest';
import { flightAt } from '@/features/space/flightPlan';
import { SCENES } from '@/features/story/storyboard';
import { experience } from '@/content/experience';
import { JOURNEY_SHOWN, STATION_COUNT, stationAt, stationProgress, stationU } from './stations';

const [start, end] = SCENES.journey;
const samples = Array.from({ length: 600 }, (_, i) => start + ((end - start) * i) / 600);

describe('journey stations', () => {
  it('starts on the first role and ends on the latest', () => {
    expect(stationAt(start)).toBe(0);
    expect(stationAt(end)).toBe(STATION_COUNT - 1);
  });

  it('gives every role an equal share of the readable window, in order', () => {
    const shown = samples.filter((p) => {
      const local = (p - start) / (end - start);
      return local >= JOURNEY_SHOWN[0] && local < JOURNEY_SHOWN[1];
    });
    const counts = Array.from(
      { length: STATION_COUNT },
      (_, k) => shown.filter((p) => stationAt(p) === k).length,
    );
    counts.forEach((count) => expect(count).toBeGreaterThan(shown.length / STATION_COUNT - 3));
  });

  it('flies through each ring while its role is on screen', () => {
    for (let k = 0; k < STATION_COUNT; k++) {
      const during = samples.filter((p) => stationAt(p) === k);
      const before = flightAt(during[0]!).u;
      const after = flightAt(during.at(-1)!).u;
      expect(stationU(k)).toBeGreaterThan(before);
      expect(stationU(k)).toBeLessThan(after);
    }
  });
});

describe('stationProgress', () => {
  it('lands inside the slice of the role it jumps to', () => {
    experience.forEach((_, i) => expect(stationAt(stationProgress(i))).toBe(i));
  });
});
