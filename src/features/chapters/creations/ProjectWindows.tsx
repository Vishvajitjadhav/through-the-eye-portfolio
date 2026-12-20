import { useFrame } from '@react-three/fiber';
import { useEffect, useMemo, useRef } from 'react';
import {
  CanvasTexture,
  MathUtils,
  MeshBasicMaterial,
  SRGBColorSpace,
  Vector3,
  type CatmullRomCurve3,
  type Group,
  type Mesh,
} from 'three';
import { projects } from '@/content/projects';
import { pointer } from '@/features/cursor/pointer';
import { readingU } from '@/features/space/flightPlan';
import { placeOnPath } from '@/features/space/pathFrame';
import { isPortrait, sideRoom } from '@/features/space/screen';
import { chapterIndexOf, isNearScene, sceneProgress, SCENES } from '@/features/story/storyboard';
import type { StoryStore } from '@/features/story/storyStore';
import type { Project } from '@/types/content';
import { creationsBridge } from './creationsBridge';

const TEX_W = 1024;
const TEX_H = 680;
const BAR = 54;
const WIDTH = 8.6;
const HEIGHT = (WIDTH * TEX_H) / TEX_W;

/** Staggered two-column layout to the right of the text, as seen from the camera: right, up, ahead. */
const SLOTS = [
  [10.5, 8.5, 0],
  [21, 9.5, -4],
  [12, -2, -3],
  [22.5, 0, -7],
  [10.5, -12, -6],
  [21, -10.5, -10],
] as const;

/** Portrait screens: two columns of smaller windows below the project list. */
const PORTRAIT_SLOTS = [
  [-2.9, -8.5, 0],
  [2.9, -8.5, -1],
  [-2.9, -13.5, -2],
  [2.9, -13.5, -3],
  [-2.9, -18.5, -4],
  [2.9, -18.5, -5],
] as const;
const PORTRAIT_SCALE = 0.6;

/** Draws a browser-style window: title bar with traffic lights and address, then the screenshot. */
function drawWindow(canvas: HTMLCanvasElement, project: Project, image?: HTMLImageElement) {
  const ctx = canvas.getContext('2d')!;
  ctx.clearRect(0, 0, TEX_W, TEX_H);

  ctx.save();
  ctx.beginPath();
  ctx.roundRect(4, 4, TEX_W - 8, TEX_H - 8, 26);
  ctx.fillStyle = '#0b1222';
  ctx.fill();
  ctx.clip();

  // Title bar
  ctx.fillStyle = '#121b2f';
  ctx.fillRect(0, 0, TEX_W, BAR);
  ['#ff5f57', '#febc2e', '#28c840'].forEach((color, i) => {
    ctx.beginPath();
    ctx.arc(34 + i * 26, BAR / 2, 8, 0, Math.PI * 2);
    ctx.fillStyle = color;
    ctx.fill();
  });
  ctx.beginPath();
  ctx.roundRect(TEX_W / 2 - 200, 13, 400, BAR - 26, 14);
  ctx.fillStyle = 'rgba(255, 255, 255, 0.06)';
  ctx.fill();
  ctx.fillStyle = 'rgba(238, 242, 248, 0.6)';
  ctx.font = '22px "JetBrains Mono Variable", ui-monospace, monospace';
  ctx.textAlign = 'center';
  ctx.textBaseline = 'middle';
  ctx.fillText(`${project.slug}.app`, TEX_W / 2, BAR / 2 + 1);

  // Content: the screenshot, covering the area below the bar
  const top = BAR;
  const areaH = TEX_H - top;
  if (image) {
    const scale = Math.max(TEX_W / image.naturalWidth, areaH / image.naturalHeight);
    const w = image.naturalWidth * scale;
    const h = image.naturalHeight * scale;
    ctx.drawImage(image, (TEX_W - w) / 2, top, w, h);
  } else {
    // No screenshot: a designed title card with the name, tagline and stack
    const gradient = ctx.createLinearGradient(0, top, TEX_W, TEX_H);
    gradient.addColorStop(0, '#0f2550');
    gradient.addColorStop(1, '#060b18');
    ctx.fillStyle = gradient;
    ctx.fillRect(0, top, TEX_W, areaH);
    ctx.textAlign = 'left';
    ctx.textBaseline = 'alphabetic';
    ctx.fillStyle = '#eef2f8';
    ctx.font = '600 64px "Outfit Variable", system-ui, sans-serif';
    ctx.fillText(project.name, 64, top + 180, TEX_W - 128);
    ctx.fillStyle = 'rgba(238, 242, 248, 0.7)';
    ctx.font = '30px "Inter Variable", system-ui, sans-serif';
    wrap(ctx, project.tagline, 64, top + 250, TEX_W - 128, 42);
    let x = 64;
    ctx.font = '22px "JetBrains Mono Variable", ui-monospace, monospace';
    project.stack.slice(0, 5).forEach((item) => {
      const w = ctx.measureText(item).width + 36;
      if (x + w > TEX_W - 64) return;
      ctx.beginPath();
      ctx.roundRect(x, TEX_H - 110, w, 44, 22);
      ctx.strokeStyle = 'rgba(143, 182, 255, 0.5)';
      ctx.lineWidth = 2;
      ctx.stroke();
      ctx.fillStyle = '#8fb6ff';
      ctx.fillText(item, x + 18, TEX_H - 80);
      x += w + 14;
    });
  }
  ctx.restore();

  // Frame edge
  ctx.beginPath();
  ctx.roundRect(4, 4, TEX_W - 8, TEX_H - 8, 26);
  ctx.strokeStyle = 'rgba(143, 182, 255, 0.4)';
  ctx.lineWidth = 3;
  ctx.stroke();
}

function wrap(
  ctx: CanvasRenderingContext2D,
  text: string,
  x: number,
  y: number,
  max: number,
  lh: number,
) {
  let line = '';
  let row = 0;
  for (const word of text.split(' ')) {
    const next = line ? `${line} ${word}` : word;
    if (ctx.measureText(next).width > max && line) {
      ctx.fillText(line, x, y + row++ * lh);
      line = word;
      if (row === 3) return;
    } else line = next;
  }
  ctx.fillText(line, x, y + row * lh);
}

const corner = new Vector3();

/** Each project floats in space as an app window showing its screenshot, leaning toward the cursor. */
export function ProjectWindows({ curve, store }: { curve: CatmullRomCurve3; store: StoryStore }) {
  const windows = useMemo(() => {
    const centerU = readingU(chapterIndexOf('creations'), 1) + 0.03;
    const viewpoint = placeOnPath(curve, readingU(chapterIndexOf('creations'), 0.5), 0, 0);
    const portrait = isPortrait();
    const slots = portrait ? PORTRAIT_SLOTS : SLOTS;
    const room = portrait ? 1 : sideRoom();
    return projects.map((project, i) => {
      const [side, up, ahead] = slots[i % slots.length]!;
      const right = side * room;
      const canvas = document.createElement('canvas');
      canvas.width = TEX_W;
      canvas.height = TEX_H;
      const texture = new CanvasTexture(canvas);
      texture.colorSpace = SRGBColorSpace;
      texture.anisotropy = 8;
      return {
        project,
        canvas,
        texture,
        position: placeOnPath(curve, centerU, right, up, ahead),
        scale: portrait ? PORTRAIT_SCALE : room,
        viewpoint,
        phase: i * 1.7,
        // Slightly dimmed so bright screenshots don't trip the bloom and turn into a white glow.
        material: new MeshBasicMaterial({
          map: texture,
          color: '#c9ced8',
          transparent: true,
          toneMapped: false,
        }),
      };
    });
  }, [curve]);
  const rootRef = useRef<Group>(null);
  const facingRefs = useRef<(Group | null)[]>([]);
  const meshRefs = useRef<(Mesh | null)[]>([]);
  const glow = useRef(windows.map(() => 1));

  useEffect(() => {
    let cancelled = false;
    const paint = () =>
      windows.forEach((win) => {
        const src = win.project.images[0]?.src;
        const draw = (image?: HTMLImageElement) => {
          if (cancelled) return;
          drawWindow(win.canvas, win.project, image);
          win.texture.needsUpdate = true;
        };
        if (!src) return draw();
        const image = new Image();
        image.onload = () => draw(image);
        image.src = src;
      });
    paint();
    void document.fonts.ready.then(() => !cancelled && paint());
    return () => {
      cancelled = true;
      windows.forEach(({ material, texture }) => {
        material.dispose();
        texture.dispose();
      });
    };
  }, [windows]);

  useFrame(({ camera, size, clock }, delta) => {
    const progress = store.getProgress();
    const near = isNearScene(SCENES.creations, progress);
    if (rootRef.current) rootRef.current.visible = near;
    if (!near) return;
    const reading = sceneProgress(SCENES.creations, progress);
    const markerOpacity =
      MathUtils.smoothstep(reading, 0.22, 0.34) * (1 - MathUtils.smoothstep(reading, 0.66, 0.76));
    const { focus, markers } = creationsBridge;
    const time = clock.elapsedTime;

    windows.forEach((win, i) => {
      const focused = focus === win.project.slug;
      glow.current[i] = MathUtils.damp(
        glow.current[i]!,
        focused ? 1.12 : focus ? 0.45 : 1,
        6,
        delta,
      );
      const level = glow.current[i]!;

      const facing = facingRefs.current[i];
      const mesh = meshRefs.current[i];
      if (!facing || !mesh) return;
      facing.lookAt(win.viewpoint);
      mesh.position.y = Math.sin(time * 0.5 + win.phase) * 0.25;
      mesh.rotation.y = MathUtils.damp(mesh.rotation.y, pointer.ndcX * 0.25, 4, delta);
      mesh.rotation.x = MathUtils.damp(mesh.rotation.x, -pointer.ndcY * 0.18, 4, delta);
      mesh.scale.setScalar(Math.max(level, 1));
      win.material.opacity = Math.min(level, 1);

      // Pin the HTML hit area and name label to the window on screen
      const marker = markers.get(win.project.slug);
      if (!marker) return;
      mesh.updateWorldMatrix(true, false);
      let minX = Infinity;
      let minY = Infinity;
      let maxX = -Infinity;
      let maxY = -Infinity;
      let behind = false;
      for (const [sx, sy] of [
        [-1, -1],
        [1, -1],
        [1, 1],
        [-1, 1],
      ] as const) {
        corner
          .set((sx * WIDTH) / 2, (sy * HEIGHT) / 2, 0)
          .applyMatrix4(mesh.matrixWorld)
          .project(camera);
        if (corner.z > 1) behind = true;
        const x = (corner.x * 0.5 + 0.5) * size.width;
        const y = (-corner.y * 0.5 + 0.5) * size.height;
        minX = Math.min(minX, x);
        maxX = Math.max(maxX, x);
        minY = Math.min(minY, y);
        maxY = Math.max(maxY, y);
      }
      const visible = !behind && markerOpacity > 0.01;
      marker.style.opacity = visible ? String(markerOpacity) : '0';
      marker.style.pointerEvents = visible && markerOpacity > 0.5 ? 'auto' : 'none';
      if (!visible) return;
      marker.style.setProperty('--marker-w', `${maxX - minX}px`);
      marker.style.setProperty('--marker-h', `${maxY - minY}px`);
      marker.style.transform = `translate(${minX}px, ${minY}px)`;
    });
  });

  return (
    <group ref={rootRef}>
      {windows.map((win, i) => (
        <group
          key={win.project.slug}
          ref={(node) => void (facingRefs.current[i] = node)}
          position={win.position}
          scale={win.scale}
        >
          <mesh ref={(node) => void (meshRefs.current[i] = node)} material={win.material}>
            <planeGeometry args={[WIDTH, HEIGHT]} />
          </mesh>
        </group>
      ))}
    </group>
  );
}
