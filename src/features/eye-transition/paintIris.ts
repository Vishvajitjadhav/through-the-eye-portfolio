import { createRandom } from '@/features/space/random';

/** Pupil radius as a share of the iris radius (matches --pupil / --iris in the CSS). */
const PUPIL_SHARE = 0.4;
/** How far past the iris edge the canvas reaches (matches the 2.2 x --iris size in the CSS). */
const IRIS_CANVAS_REACH = 1.1;

const TAU = Math.PI * 2;

type Ctx = CanvasRenderingContext2D;

/** A wavy radius: real iris rings are never perfect circles. */
function wave(angle: number, seed: number, amount: number) {
  return (
    1 + amount * (0.035 * Math.sin(angle * 7 + seed) + 0.02 * Math.sin(angle * 13 + seed * 2.3))
  );
}

function ring(ctx: Ctx, cx: number, r: number, seed: number, amount = 1) {
  ctx.beginPath();
  for (let i = 0; i <= 180; i++) {
    const a = (i / 180) * TAU;
    const rr = r * wave(a, seed, amount);
    ctx.lineTo(cx + Math.cos(a) * rr, cx + Math.sin(a) * rr);
  }
  ctx.closePath();
}

/**
 * Paints a brown iris, the pupil left clear: radial fibres that wander a little, dark crypts,
 * a lighter wavy collarette, a pupil ruff, a limbal ring that feathers into the eye white,
 * shade from the upper lid and fine grain. Painted once, so its cost never touches a frame.
 */
export function paintIris(canvas: HTMLCanvasElement) {
  const ctx = canvas.getContext('2d')!;
  const size = canvas.width;
  const c = size / 2;
  const R = c / IRIS_CANVAS_REACH;
  const P = R * PUPIL_SHARE;
  const random = createRandom(7);

  // Base colour: warm brown, darker toward the pupil and the rim.
  const base = ctx.createRadialGradient(c, c, P, c, c, R * IRIS_CANVAS_REACH);
  base.addColorStop(0, '#2e1a0e');
  base.addColorStop(0.12, '#5b3820');
  base.addColorStop(0.45, '#77502f');
  base.addColorStop(0.78, '#4a2c18');
  base.addColorStop(0.86, '#24130a');
  base.addColorStop(1, 'rgba(36, 19, 10, 0)');
  ctx.fillStyle = base;
  ctx.fillRect(0, 0, size, size);

  // Fibres: thousands of thin strands from the pupil outward, each drifting off true radial.
  const tones = ['214, 160, 100', '176, 116, 66', '120, 74, 40', '28, 14, 8'];
  ctx.lineCap = 'round';
  for (let i = 0; i < 2800; i++) {
    const a = random() * TAU;
    const r0 = P * (0.98 + random() * 0.12);
    const r1 = R * (0.6 + random() * 0.38);
    const drift = (random() - 0.5) * 0.08;
    const bend = (random() - 0.5) * 0.06;
    const tone = tones[Math.floor(random() ** 1.4 * tones.length)]!;
    ctx.strokeStyle = `rgba(${tone}, ${0.06 + random() * 0.22})`;
    ctx.lineWidth = (0.5 + random() * 1.8) * (size / 2048);
    ctx.beginPath();
    for (let s = 0; s <= 8; s++) {
      const t = s / 8;
      const r = r0 + (r1 - r0) * t;
      const angle = a + drift * t + bend * Math.sin(t * Math.PI);
      const x = c + Math.cos(angle) * r;
      const y = c + Math.sin(angle) * r;
      if (s === 0) ctx.moveTo(x, y);
      else ctx.lineTo(x, y);
    }
    ctx.stroke();
  }

  // Crypts: small dark pits between the collarette and the rim.
  ctx.filter = `blur(${size / 450}px)`;
  for (let i = 0; i < 140; i++) {
    const a = random() * TAU;
    const r = R * (0.5 + random() * 0.32);
    ctx.save();
    ctx.translate(c + Math.cos(a) * r, c + Math.sin(a) * r);
    ctx.rotate(a);
    ctx.fillStyle = `rgba(26, 13, 6, ${0.1 + random() * 0.2})`;
    ctx.beginPath();
    ctx.ellipse(0, 0, R * (0.015 + random() * 0.04), R * (0.005 + random() * 0.012), 0, 0, TAU);
    ctx.fill();
    ctx.restore();
  }

  // Collarette: a lighter, wavy band about halfway out.
  ctx.filter = `blur(${size / 260}px)`;
  ctx.lineWidth = R * 0.05;
  ctx.strokeStyle = 'rgba(196, 140, 86, 0.32)';
  ring(ctx, c, R * 0.5, 1.7);
  ctx.stroke();
  ctx.lineWidth = R * 0.015;
  ctx.strokeStyle = 'rgba(60, 32, 16, 0.4)';
  ring(ctx, c, R * 0.55, 1.7);
  ctx.stroke();

  // Pupil ruff: a thin dark frill right at the pupil's edge.
  ctx.filter = `blur(${size / 900}px)`;
  ctx.lineWidth = R * 0.035;
  ctx.strokeStyle = 'rgba(14, 7, 3, 0.85)';
  ring(ctx, c, P * 1.03, 4.2, 0.2);
  ctx.stroke();
  ctx.filter = 'none';

  // Limbal ring: the dark edge of the iris, soft on both sides.
  const limbus = ctx.createRadialGradient(c, c, R * 0.8, c, c, R * IRIS_CANVAS_REACH);
  limbus.addColorStop(0, 'rgba(14, 7, 3, 0)');
  limbus.addColorStop(0.55, 'rgba(14, 7, 3, 0.75)');
  limbus.addColorStop(0.75, 'rgba(14, 7, 3, 0.4)');
  limbus.addColorStop(1, 'rgba(14, 7, 3, 0)');
  ctx.fillStyle = limbus;
  ctx.fillRect(0, 0, size, size);

  // Grain, only where there is already iris.
  ctx.globalCompositeOperation = 'source-atop';
  for (let i = 0; i < 26000; i++) {
    const a = random() * TAU;
    const r = P + random() * (R - P);
    ctx.fillStyle = random() > 0.5 ? 'rgba(255, 220, 180, 0.07)' : 'rgba(0, 0, 0, 0.1)';
    ctx.fillRect(c + Math.cos(a) * r, c + Math.sin(a) * r, size / 1400, size / 1400);
  }

  // The upper lid shades the top of the iris.
  const lid = ctx.createLinearGradient(0, c - R, 0, c + R * 0.2);
  lid.addColorStop(0, 'rgba(0, 0, 0, 0.5)');
  lid.addColorStop(1, 'rgba(0, 0, 0, 0)');
  ctx.fillStyle = lid;
  ctx.fillRect(0, 0, size, size);

  // Clear the pupil with a soft edge; the pupil itself is drawn separately so it can open.
  ctx.globalCompositeOperation = 'destination-out';
  const hole = ctx.createRadialGradient(c, c, P * 0.97, c, c, P * 1.02);
  hole.addColorStop(0, '#000');
  hole.addColorStop(1, 'rgba(0, 0, 0, 0)');
  ctx.fillStyle = hole;
  ctx.fillRect(0, 0, size, size);
  ctx.globalCompositeOperation = 'source-over';
}

/**
 * Paints fine, branching blood vessels in the eye white, fading in from the iris edge and out
 * toward the lids. `irisShare` is the iris radius as a share of the canvas width.
 */
export function paintVeins(canvas: HTMLCanvasElement, irisShare: number) {
  const ctx = canvas.getContext('2d')!;
  const size = canvas.width;
  const c = size / 2;
  const R = size * irisShare;
  const random = createRandom(11);
  ctx.lineCap = 'round';

  const vessel = (x: number, y: number, heading: number, width: number, steps: number) => {
    ctx.beginPath();
    ctx.moveTo(x, y);
    for (let s = 0; s < steps; s++) {
      heading += (random() - 0.5) * 0.7;
      x += Math.cos(heading) * R * 0.05;
      y += Math.sin(heading) * R * 0.05;
      ctx.lineTo(x, y);
      if (width > 0.4 && random() < 0.12) {
        ctx.lineWidth = width;
        ctx.stroke();
        vessel(x, y, heading + (random() - 0.5) * 1.6, width * 0.6, steps - s);
        ctx.beginPath();
        ctx.moveTo(x, y);
      }
    }
    ctx.lineWidth = width;
    ctx.stroke();
  };

  ctx.filter = `blur(${size / 1600}px)`;
  for (let i = 0; i < 46; i++) {
    const a = random() * TAU;
    const r = R * (1.7 + random() * 0.6);
    ctx.strokeStyle = `rgba(${140 + random() * 40}, ${40 + random() * 25}, 44, ${0.08 + random() * 0.14})`;
    // Each vessel starts out near the lids and wanders in toward the iris.
    vessel(c + Math.cos(a) * r, c + Math.sin(a) * r, a + Math.PI, 0.5 + random() * 0.9, 14);
  }
  ctx.filter = 'none';

  ctx.globalCompositeOperation = 'destination-in';
  const fade = ctx.createRadialGradient(c, c, R * 1.02, c, c, R * 2.3);
  fade.addColorStop(0, 'rgba(0, 0, 0, 0)');
  fade.addColorStop(0.2, '#000');
  fade.addColorStop(0.5, '#000');
  fade.addColorStop(1, 'rgba(0, 0, 0, 0)');
  ctx.fillStyle = fade;
  ctx.fillRect(0, 0, size, size);
  ctx.globalCompositeOperation = 'source-over';
}
