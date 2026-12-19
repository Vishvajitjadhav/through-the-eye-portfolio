import { describe, expect, it } from 'vitest';
import { chapters } from '@/content/chapters';
import { chapterIndexAt, chapterStart, formatTimecode, SCENES } from './storyboard';

describe('storyboard', () => {
  it('places every chapter on the scroll track', () => {
    chapters.forEach((chapter) => expect(SCENES).toHaveProperty(chapter.id));
  });

  it('orders chapters along the track', () => {
    const starts = chapters.map(chapterStart);
    expect(starts).toEqual([...starts].sort((a, b) => a - b));
  });

  it('finds the chapter for a scroll position', () => {
    expect(chapters[chapterIndexAt(0)]?.id).toBe('prologue');
    expect(chapters[chapterIndexAt(SCENES.origin[0])]?.id).toBe('origin');
    expect(chapters[chapterIndexAt(1)]?.id).toBe('epilogue');
  });

  it('formats a 24 fps timecode', () => {
    expect(formatTimecode(0)).toBe('00:00:00:00');
    expect(formatTimecode(3725.5)).toBe('01:02:05:12');
  });
});
