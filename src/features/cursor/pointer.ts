/** Latest pointer state, shared by the DOM cursor and the 3D scene without React renders. */
export const pointer = {
  /** Client pixels. */
  x: 0,
  y: 0,
  /** Normalized device coordinates, -1 to 1, y up. */
  ndcX: 0,
  ndcY: 0,
  /** Pixels per millisecond at the last move. */
  speed: 0,
  lastMove: 0,
};

/** How long cursor energy takes to fade after the pointer stops, in ms. */
const ENERGY_FADE = 180;
/** Speed (px/ms) that counts as full energy. */
const FULL_SPEED = 3;

let listeners = 0;

function onPointerMove(event: PointerEvent) {
  const now = event.timeStamp;
  const elapsed = Math.max(1, now - pointer.lastMove);
  pointer.speed = Math.hypot(event.clientX - pointer.x, event.clientY - pointer.y) / elapsed;
  pointer.lastMove = now;
  pointer.x = event.clientX;
  pointer.y = event.clientY;
  pointer.ndcX = (event.clientX / innerWidth) * 2 - 1;
  pointer.ndcY = -((event.clientY / innerHeight) * 2 - 1);
}

/** Starts listening while at least one consumer is mounted. Returns the stop function. */
export function trackPointer(): () => void {
  if (listeners++ === 0) window.addEventListener('pointermove', onPointerMove, { passive: true });
  return () => {
    if (--listeners === 0) window.removeEventListener('pointermove', onPointerMove);
  };
}

/** 0 when still, rising toward 1 with fast movement, fading out after the pointer stops. */
export function pointerEnergy(now: number): number {
  const fade = Math.exp(-(now - pointer.lastMove) / ENERGY_FADE);
  return Math.min(1, pointer.speed / FULL_SPEED) * fade;
}
