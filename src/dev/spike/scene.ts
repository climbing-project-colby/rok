// The overlay test scene for the Skia vs SVG spike (step 10). Both renderers draw exactly this,
// so their numbers can be compared. Throwaway: delete with the spike screens.
// Positions are 0–1 against the sample wall photo (rule 14).
import { holds as wallHolds, type Hold } from '../demo/data';

export { wallPhoto, WALL_ASPECT } from '../demo/data';

// About 60 outlines: the sample holds plus a few made-up ones.
export const holds: Hold[] = [
  ...wallHolds,
  ...Array.from({ length: Math.max(0, 60 - wallHolds.length) }, (_, i) => ({
    id: `extra${i}`,
    color: 'blue' as const,
    x: 0.56 + (i % 4) * 0.1,
    y: 0.08 + Math.floor(i / 4) * 0.22,
    w: 0.04,
    h: 0.06,
  })),
];

// 12 numbered markers: hands are circles, feet rounded squares.
export const dots = holds.slice(0, 12).map((h, i) => ({
  n: i + 1,
  x: h.x + h.w / 2,
  y: h.y + h.h / 2,
  foot: i % 2 === 1,
}));

export const lines = {
  hands: dots.filter((d) => !d.foot).map(({ x, y }) => ({ x, y })), // solid
  feet: dots.filter((d) => d.foot).map(({ x, y }) => ({ x, y })), // dashed
};

// The smallest hold under a tap, so a big volume doesn't swallow the holds on it. A little
// padding, because fingers are bigger than footholds.
const PAD = 0.01;
export function holdAt(x: number, y: number): string | null {
  const hit = holds
    .filter((h) => x >= h.x - PAD && x <= h.x + h.w + PAD && y >= h.y - PAD && y <= h.y + h.h + PAD)
    .sort((a, b) => a.w * a.h - b.w * b.h)[0];
  return hit?.id ?? null;
}

// A jointed figure as one SVG path string (both libraries read it). Runs on the UI thread.
export function figurePath(t: number, width: number, height: number, offset: number): string {
  'worklet';
  const s = Math.sin(t / 400 + offset);
  const c = Math.cos(t / 550 + offset);
  const cx = width * (0.3 + 0.1 * offset) + s * width * 0.03;
  const cy = height * 0.55 + c * height * 0.04;
  const u = height * 0.07;
  const neck = `${cx} ${cy - u}`;
  const hip = `${cx} ${cy + u}`;
  return [
    `M ${neck} L ${hip}`,
    `M ${neck} L ${cx - u} ${cy - u * (1 + 0.6 * s)} L ${cx - u * 1.5} ${cy - u * (2 + 0.5 * c)}`,
    `M ${neck} L ${cx + u} ${cy - u * (1 - 0.6 * s)} L ${cx + u * 1.5} ${cy - u * (2 - 0.5 * c)}`,
    `M ${hip} L ${cx - u * 0.9} ${cy + u * (1.6 + 0.4 * c)} L ${cx - u} ${cy + u * 2.8}`,
    `M ${hip} L ${cx + u * 0.9} ${cy + u * (1.6 - 0.4 * c)} L ${cx + u} ${cy + u * 2.8}`,
    `M ${cx + u * 0.45} ${cy - u * 1.5} a ${u * 0.45} ${u * 0.45} 0 1 0 ${-u * 0.9} 0 a ${u * 0.45} ${u * 0.45} 0 1 0 ${u * 0.9} 0`,
  ].join(' ');
}

export type SceneProps = {
  width: number;
  height: number;
  selected: string | null;
  time: import('react-native-reanimated').SharedValue<number>;
  figures: number; // more figures = more work per frame, to push past the 60 fps cap
};
