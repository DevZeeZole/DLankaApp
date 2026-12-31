import { FormName } from './looks';

export const BLADES = 360;
/** Numbers kept for each blade: x y z, turn, tilt, width height depth, light. */
export const FIELDS = 9;

/** What the page tells the blades. Plain values, read on every frame. */
export interface SceneState {
  form: FormName;
  /** How far the visitor has scrolled through the section, 0 to 1. */
  progress: number;
  /** Pointer position, -0.5 to 0.5. */
  px: number;
  py: number;
  /** Pixels of the section below the screen. The city stands at the end of the page, not at the end of the screen. */
  below: number;
}

type Vec = [number, number, number];
export interface Shape {
  /** Camera position and the point it looks at. */
  eye: Vec;
  at: Vec;
  place: (i: number, t: number, s: SceneState) => void;
}

/** The blade being placed. Reused, so that a frame creates no garbage. */
export const blade = new Float32Array(FIELDS);
function put(x: number, y: number, z: number, turn: number, tilt: number, w: number, h: number, d: number, light = 0): void {
  blade[0] = x; blade[1] = y; blade[2] = z; blade[3] = turn; blade[4] = tilt; blade[5] = w; blade[6] = h; blade[7] = d; blade[8] = light;
}

const { sin, floor, max, min } = Math;
const wrap = (x: number) => x - floor(x);
/** A fixed random number for each blade. */
const NOISE = Float32Array.from({ length: BLADES }, (_, i) => wrap(sin(i * 127.1) * 43758.5));

export const FORMATIONS: Record<FormName, Shape> = {
  // The city at the end of every page, with the first shop in front of it.
  skyline: {
    eye: [0, 1.5, 9], at: [0, 2.6, 0],
    place(i, t, s) {
      const y0 = -0.14;
      if (i < 60) {
        const z = 1.1, u = (n: number, k: number) => (k + 0.5) / n - 0.5;
        if (i < 14) return put(u(14, i) * 1.1, y0 + 0.42, z + 0.24, 0, 0, 0.066, 0.13, 0.3, i % 2 ? 0.9 : 0);
        if (i < 28) return put(u(14, i - 14), y0, z + 0.2, 0, 0, 0.055, 0.17, 0.05);
        if (i < 42) return put(u(14, i - 28), y0 + 0.17, z - 0.1, 0, 0, 0.07, 0.27, 0.03, 0.8);
        if (i < 58) return put(i % 2 ? 0.52 : -0.52, y0, z - 0.2 + ((i - 42) >> 1) * 0.055, 0, 0, 0.03, 0.56, 0.04);
        return i === 58 ? put(0, y0 + 0.56, z - 0.05, 0, 0, 1.12, 0.05, 0.5) : put(0, y0 + 0.62, z + 0.1, 0, 0, 0.6, 0.14, 0.04, 1);
      }
      // Thirty houses of ten blades: one body and nine windows.
      const j = i - 60, k = j % 10, house = floor(j / 10), row = house % 2, x = (floor(house / 2) - 7) * 1.08 + row * 0.54, z = -0.5 - row * 0.9;
      const w = 0.74 + NOISE[house] * 0.24, h = (0.42 + NOISE[house + 40] * 0.52 + row * 0.22) * min(1, 0.3 + s.progress);
      const c = (k - 1) % 3, r = floor((k - 1) / 3);
      if (house === 14 || house === 15) {
        const up = house - 14, grown = max(0.001, min(1, (s.progress - 0.55 - up * 0.2) / 0.22)), wide = 1.0 - up * 0.2, from = y0 + 0.6 + up * 0.62, tall = 0.6 * grown;
        if (!k) return put(0, from, 0.72, 0, 0, wide, tall, 0.5);
        return put((c - 1) * wide * 0.29, from + tall * (0.12 + r * 0.29), 0.98, 0, 0, wide * 0.17 * min(1, grown * 3), tall * 0.17, 0.03, grown > 0.3 + r * 0.25 ? 1 : 0);
      }
      if (!k) return put(x, y0, z, 0, 0, w, h, 0.4);
      const on = NOISE[i] < 0.12 + s.progress * 0.6 && (floor(t * 0.16 + NOISE[i] * 9) % 6 || i % 3);
      put(x + (c - 1) * w * 0.28, y0 + h * (0.16 + r * 0.27), z + 0.22, 0, 0, w * 0.15, h * 0.15, 0.03, on ? 1 : 0);
    },
  },
};
