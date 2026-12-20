import { useFrame } from '@react-three/fiber';
import { useEffect, useMemo, useRef } from 'react';
import {
  CanvasTexture,
  Group,
  MathUtils,
  SpriteMaterial,
  SRGBColorSpace,
  Vector3,
  type CatmullRomCurve3,
  type Sprite,
} from 'three';
import { skillMark, type SkillMark } from '@/content/skillLogos';
import { skillGroups } from '@/content/skills';
import { chapterAnchor } from '@/features/space/flightPlan';
import { placeOnPath } from '@/features/space/pathFrame';
import { isPortrait, sideRoom } from '@/features/space/screen';
import { createRandom } from '@/features/space/random';
import { chapterIndexOf, isNearScene, SCENES } from '@/features/story/storyboard';
import type { StoryStore } from '@/features/story/storyStore';
import { toolkitBridge } from './toolkitBridge';

const TILE_PX = 256;
const TILE_SIZE = 2.4;
/** Path distance between one discipline's cluster and the next, so the camera passes them one by one. */
const CLUSTER_STEP = 0.0075;
const worldPosition = new Vector3();

/** Dark brand colours (black logos) would vanish on a dark tile; draw those in light grey. */
function logoColor(hex: string): string {
  const value = parseInt(hex, 16);
  const luminance =
    (0.2126 * ((value >> 16) & 255) + 0.7152 * ((value >> 8) & 255) + 0.0722 * (value & 255)) / 255;
  return luminance < 0.3 ? '#e8eef8' : `#${hex}`;
}

/** A glassy rounded tile with the logo (or a short word) and its name underneath. */
function drawTile(canvas: HTMLCanvasElement, mark: SkillMark) {
  const ctx = canvas.getContext('2d')!;
  const s = TILE_PX;
  const accent = mark.icon ? logoColor(mark.icon.hex) : '#8fb6ff';
  ctx.clearRect(0, 0, s, s);

  ctx.beginPath();
  ctx.roundRect(10, 10, s - 20, s - 20, 46);
  ctx.fillStyle = 'rgba(10, 18, 36, 0.82)';
  ctx.fill();
  ctx.lineWidth = 4;
  ctx.strokeStyle = `${accent}99`;
  ctx.stroke();

  ctx.textAlign = 'center';
  ctx.textBaseline = 'middle';
  ctx.fillStyle = '#eef2f8';

  if (mark.icon) {
    const icon = 104;
    ctx.save();
    ctx.translate((s - icon) / 2, 48);
    ctx.scale(icon / 24, icon / 24);
    ctx.fillStyle = accent;
    ctx.fill(new Path2D(mark.icon.path));
    ctx.restore();
    ctx.font = '500 28px "Inter Variable", system-ui, sans-serif';
    ctx.fillText(mark.label, s / 2, 196, s - 40);
  } else {
    ctx.font = '600 50px "Outfit Variable", system-ui, sans-serif';
    ctx.fillText(mark.label, s / 2, s / 2, s - 44);
  }
}

interface Tile {
  mark: SkillMark;
  offset: Vector3;
  phase: number;
  material: SpriteMaterial;
  texture: CanvasTexture;
  canvas: HTMLCanvasElement;
}

interface Cluster {
  id: string;
  center: Vector3;
  tiles: Tile[];
}

function buildClusters(curve: CatmullRomCurve3): Cluster[] {
  const random = createRandom(5);
  const startU = chapterAnchor(chapterIndexOf('toolkit')) + 0.012;

  const portrait = isPortrait();

  return skillGroups.map((group, i) => {
    // Wide screens: beside the text, on the right. Portrait: below the text, alternating sides.
    const right = portrait ? (i % 2 ? 3.4 : -3.4) : (12 + (i % 2) * 8) * sideRoom();
    const up = portrait ? -9.5 - (i % 3) * 2 : 5 - (i % 3) * 5;
    const spread = portrait ? 0.65 : 1;
    const count = group.skills.length;
    const tiles = group.skills.map((skill, j) => {
      const angle = (j / count) * Math.PI * 2 + random() * 0.4;
      const radius = (1.6 + Math.sqrt(count) * 0.55 + random() * 0.8) * spread;
      const canvas = document.createElement('canvas');
      canvas.width = canvas.height = TILE_PX;
      const mark = skillMark(skill);
      drawTile(canvas, mark);
      const texture = new CanvasTexture(canvas);
      texture.colorSpace = SRGBColorSpace;
      texture.anisotropy = 4;
      return {
        mark,
        canvas,
        texture,
        offset: new Vector3(
          Math.cos(angle) * radius,
          Math.sin(angle) * radius * 0.75,
          (random() - 0.5) * 3,
        ),
        phase: random() * Math.PI * 2,
        material: new SpriteMaterial({
          map: texture,
          transparent: true,
          depthWrite: false,
          toneMapped: false,
        }),
      };
    });
    return {
      id: group.id,
      center: placeOnPath(curve, startU + i * CLUSTER_STEP, right, up),
      tiles,
    };
  });
}

/** Skill logos floating in space, one cluster per discipline, passed one by one as you scroll. */
export function SkillClusters({ curve, store }: { curve: CatmullRomCurve3; store: StoryStore }) {
  const clusters = useMemo(() => buildClusters(curve), [curve]);
  const tileSize = useMemo(() => TILE_SIZE * (isPortrait() ? 0.75 : 1), []);
  const rootRef = useRef<Group>(null);
  const spriteRefs = useRef<(Sprite | null)[][]>(clusters.map(() => []));
  const glow = useRef(clusters.map(() => 1));

  useEffect(() => {
    // Redraw once the web fonts are ready, so tile labels use them.
    let cancelled = false;
    void document.fonts.ready.then(() => {
      if (cancelled) return;
      clusters.forEach(({ tiles }) =>
        tiles.forEach((tile) => {
          drawTile(tile.canvas, tile.mark);
          tile.texture.needsUpdate = true;
        }),
      );
    });
    return () => {
      cancelled = true;
      clusters.forEach(({ tiles }) =>
        tiles.forEach(({ material, texture }) => {
          material.dispose();
          texture.dispose();
        }),
      );
    };
  }, [clusters]);

  useFrame(({ clock, camera }, delta) => {
    const near = isNearScene(SCENES.toolkit, store.getProgress());
    if (rootRef.current) rootRef.current.visible = near;
    if (!near) return;
    const { focus } = toolkitBridge;
    const time = clock.elapsedTime;

    clusters.forEach((cluster, i) => {
      const focused = focus === cluster.id;
      const target = focused ? 1.18 : focus ? 0.55 : 1;
      glow.current[i] = MathUtils.damp(glow.current[i]!, target, 6, delta);
      const level = glow.current[i]!;

      cluster.tiles.forEach((tile, j) => {
        const sprite = spriteRefs.current[i]![j];
        if (!sprite) return;
        sprite.position.set(
          tile.offset.x + Math.sin(time * 0.4 + tile.phase) * 0.18,
          tile.offset.y + Math.sin(time * 0.6 + tile.phase) * 0.28,
          tile.offset.z,
        );
        sprite.scale.setScalar(tileSize * Math.min(level, 1.18));
        // Tiles fade as the camera brushes past them, so none fills the screen.
        const distance = sprite.getWorldPosition(worldPosition).distanceTo(camera.position);
        tile.material.opacity = Math.min(level, 1) * MathUtils.smoothstep(distance, 5, 11);
      });
    });
  });

  return (
    <group ref={rootRef}>
      {clusters.map((cluster, i) => (
        <group key={cluster.id} position={cluster.center}>
          {cluster.tiles.map((tile, j) => (
            <sprite
              key={j}
              ref={(node) => void (spriteRefs.current[i]![j] = node)}
              material={tile.material}
            />
          ))}
        </group>
      ))}
    </group>
  );
}
