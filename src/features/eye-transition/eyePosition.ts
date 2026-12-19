import type { PortraitCrop } from '@/types/content';

export interface Viewport {
  width: number;
  height: number;
}

/**
 * Where the eye lands on screen when the portrait fills the viewport with
 * `object-fit: cover` and `object-position: focusX 50%`.
 */
export function eyeOnScreen(viewport: Viewport, crop: PortraitCrop) {
  const scale = Math.max(viewport.width / crop.width, viewport.height / crop.height);
  const renderedWidth = crop.width * scale;
  const renderedHeight = crop.height * scale;
  const left = (viewport.width - renderedWidth) * crop.focusX;
  const top = (viewport.height - renderedHeight) / 2;

  return {
    x: left + crop.eye.x * renderedWidth,
    y: top + crop.eye.y * renderedHeight,
    irisRadius: crop.eye.irisRadius * renderedWidth,
  };
}

export interface Box extends Viewport {
  left: number;
  top: number;
}

/** The eye inside a box that shows the portrait with `object-fit: cover`: screen point and point local to the box. */
export function eyeInBox(box: Box, crop: PortraitCrop) {
  const local = eyeOnScreen(box, crop);
  return {
    ...local,
    localX: local.x,
    localY: local.y,
    x: box.left + local.x,
    y: box.top + local.y,
  };
}

/** An element's layout box on the page, ignoring transforms (so running animations don't skew it). */
export function layoutBox(element: HTMLElement): Box {
  let left = 0;
  let top = 0;
  for (
    let node: HTMLElement | null = element;
    node;
    node = node.offsetParent as HTMLElement | null
  ) {
    left += node.offsetLeft;
    top += node.offsetTop;
  }
  return { left, top, width: element.offsetWidth, height: element.offsetHeight };
}
