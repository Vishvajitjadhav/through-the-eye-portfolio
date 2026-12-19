/**
 * Shared between the Creations text (DOM) and the floating project windows (WebGL):
 * which project the visitor points at, and the marker elements the windows pin each frame.
 */
export const creationsBridge: { focus: string | null; markers: Map<string, HTMLElement> } = {
  focus: null,
  markers: new Map(),
};
