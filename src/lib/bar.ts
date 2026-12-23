// Geometry of the loaded bar on the home page, shared by the build (static drawing) and the
// browser (loading, wobble). Units are viewBox units; the bar is WIDTH wide and centred.
import type { Grade } from './grades';

export const WIDTH = 1300;
export const PITCH = 10.9;
const GRIP = 92;
// Seen edge-on: the two heaviest plates share a diameter, as real 25s and 20s do.
const HEIGHT: Record<Grade, number> = { A: 300, B: 300, C: 232, D: 170 };

export type Shape = { height: number; cy: number; tall: number; sag: number; pad: number };
/** The phone drawing is the same bar with taller plates, so they stay readable at 390px. */
export const SHAPES = {
  wide: { height: 400, cy: 180, tall: 1, sag: 118, pad: 0 },
  narrow: { height: 745, cy: 325, tall: 1.95, sag: 210, pad: 60 },
} satisfies Record<string, Shape>;

const t = (x: number) => (x - WIDTH / 2) / (WIDTH / 2);
export const yAt = (x: number, s: Shape, load = 1) => s.cy + s.sag * load * t(x) ** 2;
const angle = (x: number, s: Shape, load = 1) => (Math.atan((2 * s.sag * load * t(x)) / (WIDTH / 2)) * 180) / Math.PI;

/** x of a plate: `side` is -1 or 1, `k` counts outward from the grip. */
export const xAt = (side: number, k: number) => WIDTH / 2 + side * (GRIP + (k + 0.5) * PITCH);
export const place = (x: number, s: Shape, load = 1) => `translate(${x.toFixed(1)} ${yAt(x, s, load).toFixed(1)}) rotate(${angle(x, s, load).toFixed(2)})`;
export const plateHeight = (g: Grade, s: Shape) => HEIGHT[g] * s.tall;
export const barPath = (s: Shape, load = 1) => {
  let d = '';
  for (let x = -s.pad; x <= WIDTH + s.pad; x += 20) d += `${d ? 'L' : 'M'}${x} ${yAt(x, s, load).toFixed(1)}`;
  return d;
};
