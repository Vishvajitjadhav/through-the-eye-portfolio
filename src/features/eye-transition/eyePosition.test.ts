import { describe, expect, it } from 'vitest';
import type { PortraitCrop } from '@/types/content';
import { eyeInBox, eyeOnScreen } from './eyePosition';

const crop: PortraitCrop = {
  src: '',
  width: 1600,
  height: 900,
  focusX: 0.5,
  eye: { x: 0.25, y: 0.5, irisRadius: 0.01 },
};

describe('eyeOnScreen', () => {
  it('maps the eye directly when the viewport matches the image ratio', () => {
    expect(eyeOnScreen({ width: 1600, height: 900 }, crop)).toEqual({
      x: 400,
      y: 450,
      irisRadius: 16,
    });
  });

  it('accounts for cropping when a taller viewport cuts off the sides', () => {
    const eye = eyeOnScreen({ width: 900, height: 900 }, crop);
    expect(eye.x).toBe(-350 + 0.25 * 1600);
    expect(eye.y).toBe(450);
  });

  it('follows object-position when the crop is anchored left', () => {
    const eye = eyeOnScreen({ width: 900, height: 900 }, { ...crop, focusX: 0 });
    expect(eye.x).toBe(400);
  });
});

describe('eyeInBox', () => {
  it('offsets the eye by the box position', () => {
    const crop = {
      src: '',
      width: 100,
      height: 200,
      focusX: 0.5,
      eye: { x: 0.5, y: 0.25, irisRadius: 0.01 },
    };
    const eye = eyeInBox({ left: 300, top: 40, width: 100, height: 200 }, crop);
    expect(eye.localX).toBe(50);
    expect(eye.localY).toBe(50);
    expect(eye.x).toBe(350);
    expect(eye.y).toBe(90);
  });
});
