import { FormName } from './looks';

export const BLADES = 360;
/** Blades for each of the seven modules. Not a whole number, so parts have 51 or 52. */
export const PART = BLADES / 7;
export const partOf = (i: number): number => Math.floor(i / PART);
export const firstOf = (module: number): number => Math.ceil(module * PART);
/** Numbers kept for each blade: x y z, turn, tilt, width height depth, light. */
export const FIELDS = 9;

/** What the page tells the blades. Plain values, read on every frame. */
export interface SceneState {
  form: FormName;
  /** Chosen module, 0 to 6, in ring order. */
  module: number;
  /** Modules that share data with the chosen one. */
  partners: readonly number[];
  /** Module pointed at in the menu, or -1. */
  hover: number;
  /** How far the visitor has scrolled through the section, 0 to 1. */
  progress: number;
  /** Part of a form or rating that is filled in, 0 to 1. */
  filled: number;
  /** Pointer position, -0.5 to 0.5. */
  px: number;
  py: number;
  /**
   * How the picture and the text share the screen. Wide screens: the picture is on the right, or on the left of a form.
   * Phones: "side" puts it below the text, "middle" behind the centre, "ends" between a heading and the lower text,
   * "list" at the bottom, under a long list.
   */
  layout: 'side' | 'middle' | 'ends' | 'list' | 'form';
  /** Distance factor on wide screens. Smaller is closer. */
  zoom: number;
}

type Vec = [number, number, number];
export interface Shape {
  /** Camera position and the point it looks at. */
  eye: (s: SceneState) => Vec;
  at: (s: SceneState) => Vec;
  /** Move to the right on wide screens, as a part of half the width. */
  shift: number;
  /** Move up or down on wide screens. */
  lift?: number;
  /** Distance factor on narrow screens. */
  far?: number;
  floor?: false;
  place: (i: number, t: number, s: SceneState) => void;
}

/** The blade being placed. Reused, so that a frame creates no garbage. */
export const blade = new Float32Array(FIELDS);
function put(x: number, y: number, z: number, turn: number, tilt: number, w: number, h: number, d: number, light = 0): void {
  blade[0] = x; blade[1] = y; blade[2] = z; blade[3] = turn; blade[4] = tilt; blade[5] = w; blade[6] = h; blade[7] = d; blade[8] = light;
}

const TAU = Math.PI * 2;
const { sin, cos, exp, floor, max, min, abs, sqrt } = Math;
const wrap = (x: number) => x - floor(x);
const near = (d: number, sharp: number) => exp(-d * d * sharp);
/** A fixed random number for each blade. */
const NOISE = Float32Array.from({ length: BLADES }, (_, i) => wrap(sin(i * 127.1) * 43758.5));
const still = (x: number, y: number, z: number) => (): Vec => [x, y, z];

function ring(i: number, t: number, from: number, size: number): void {
  const a = (i / BLADES) * TAU + from + t * 0.03;
  const wave = sin(a * 3 + t * 0.7) * 0.16 + sin(a * 7 - t * 0.5) * 0.09;
  put(cos(a) * size, 0, sin(a) * size, -a, 0, 0.78, i - firstOf(partOf(i)) < 2 ? 0 : 0.85 + wave + NOISE[i] * 0.12, 0.026);
}

/** The ring with one part missing; its last sixty blades build something else. */
function gap(i: number, t: number, piece: (k: number, t: number) => readonly number[]): void {
  if (i < 300) {
    const a = (i / BLADES) * TAU + 1.42;
    return put(cos(a) * 2.9, 0, sin(a) * 2.9, -a, 0, 0.7, i % 60 < 2 ? 0 : 0.7 + NOISE[i] * 0.12, 0.026);
  }
  const a = (330 / 360) * TAU + 1.42, p = piece(i - 300, t);
  put(cos(a) * 2.9 + p[0], 0.75 + sin(t) * 0.06 + p[1], sin(a) * 2.9 + p[2] + 0.5, 0, 0, p[3], p[4], p[5], 1);
}
const gapShape = (piece: (k: number, t: number) => readonly number[]): Shape => ({
  eye: still(0, 4.4, 10.8), at: still(0, 0.5, 0), shift: 0.39, place: (i, t) => gap(i, t, piece),
});

const HIDDEN = [0, 0, 0, 0, 0, 0, 0, 0];
/** One module of the seven, built from its own blades: k from 0 to 50. */
function small(module: number, k: number, t: number): readonly number[] {
  switch (module) {
    case 0: return [0, k * 0.034, 0, 0, 0, k % 7 === 3 ? 0.55 : 1 - (k % 4) * 0.12, 0.02, 0.5];
    case 1: return [((k % 5) - 2) * 0.34, floor(k / 20) * 0.36, floor((k % 20) / 5) * 0.34 - 0.5, 0, 0, 0.3, 0.32, 0.3];
    case 2: return k > 49 ? HIDDEN : [((k % 10) - 4.5) * 0.2, floor(k / 10) * 0.29 + 0.1, 0, 0, 0, 0.17, 0.25, 0.05];
    case 3: { const a = (k / 51) * TAU + t * 0.35; return [cos(a) * 0.75, 0.95 + sin(a) * 0.75, 0, 0, a, k % 6 < 3 ? 0.5 : 0.3, 0.06, 0.34]; }
    case 4: return k > 49 ? HIDDEN : [((k % 10) - 4.5) * 0.2, 0, (floor(k / 10) - 2) * 0.24, 0, 0, 0.15, 0.25 + (k % 10) * 0.14 + NOISE[k] * 0.2, 0.18];
    case 5: return k > 49 ? HIDDEN : [((k % 10) - 4.5) * 0.2, (4 - floor(k / 10)) * 0.26 + 0.05, (floor(k / 10) - 2) * 0.07, 0, 0, 0.17, 0.2, k % 10 > 7 ? 0.03 : 0.12];
    default: { const c = k < 10 ? 0 : k < 27 ? 1 : 2, up = k - [0, 10, 27][c]; return [(c - 1) * 0.72, up * 0.062, 0, up * 0.09 + c, 0, 0.5, 0.045, 0.5]; }
  }
}
/** Where a module stands: two in front, three in the middle, two behind. */
const SPOTS: readonly Vec[] = [[-1.5, 0, 2.2], [1.5, 0, 2.2], [-2.95, 0, 0], [1.5, 0, -2.2], [2.95, 0, 0], [-1.5, 0, -2.2], [0, 0, 0]];
export const spot = (module: number): Vec => SPOTS[module];

/** Outline of a five-pointed star, u from 0 to 1. */
function star(u: number, size: number): [number, number] {
  const e = u * 10, k = floor(e), f = e - k;
  const p = (n: number): [number, number] => { const a = Math.PI / 2 + (n * Math.PI) / 5, r = n % 2 ? size * 0.45 : size; return [cos(a) * r, sin(a) * r]; };
  const a = p(k), b = p(k + 1);
  return [a[0] + (b[0] - a[0]) * f, a[1] + (b[1] - a[1]) * f];
}

export const FORMATIONS: Record<FormName, Shape> = {
  ring: { eye: still(0, 4.3, 10.6), at: still(0, 0.35, 0), shift: 0.45, lift: -0.12, place: (i, t) => ring(i, t, 0, 3.3) },

  // One sale: a long wave. The visitor walks along it by scrolling.
  wave: {
    eye: (s) => [-8.2 + s.progress * 15.5, 2.5, 6.6], at: (s) => [-7 + s.progress * 15.5, 0.6, 0], shift: 0.36, far: 1.35,
    place(i, t, s) {
      const u = i / BLADES, head = 0.06 + s.progress * 0.86, hit = near(u - head, 900), passed = u < head ? 1 : 0;
      const stop = max(near(u - 0.09, 1500), near(u - 0.36, 1500), near(u - 0.63, 1500), near(u - 0.9, 1500));
      put((u - 0.5) * 20, 0, sin(u * 16) * 0.7, 0.2, 0, 0.026, 0.3 + sin(u * 38 - t * 0.6) * 0.07 + stop * 0.75 + hit * 0.75 + passed * 0.12, 1.15, hit > 0.25 ? hit : 0);
    },
  },

  // The seven modules side by side.
  eco: {
    eye: still(0, 5.1, 12.3), at: still(0, 0.7, -0.2), shift: 0.45, far: 1.4,
    place(i, t, s) {
      const m = partOf(i), on = m === s.module, lift = on || s.partners.includes(m) ? 0.18 + sin(t * 1.3 + m) * 0.05 : 0, p = small(m, i - firstOf(m), t), at = spot(m);
      put(at[0] + p[0], p[1] + lift, at[2] + p[2], p[3], p[4], p[5], p[6], p[7], on ? 1 : 0);
    },
  },

  // Point of sale: a receipt that keeps printing.
  receipt: {
    eye: still(-2.2, 2.7, 7.5), at: still(0, 1.55, 0), shift: 0.46,
    place(i, t) {
      const col = i % 12, row = floor(i / 12), y = wrap(row / 30 + t * 0.012) * 30, word = NOISE[(row * 7) % 97], total = row % 10 === 4;
      const shown = col < 5 + word * 3 || col > 9 || total ? 1 : 0, bend = y > 22 ? (y - 22) * 0.16 : 0;
      put((col - 5.5) * 0.24, y * 0.125 - bend * bend * 0.35, -bend * 0.9 + (12 - y) * 0.03, 0, 0, 0.21 * shown, total ? 0.1 : 0.06, 0.05, total ? 1 : 0);
    },
  },
  // Inventory: crates on a pallet; some leave, some arrive.
  crates: {
    eye: still(-3.6, 3.4, 7.6), at: still(0, 1.15, 0), shift: 0.44,
    place(i, t) {
      const x = i % 10, z = floor(i / 10) % 6, y = floor(i / 60), high = y - (2 + floor(3.6 * (0.5 + 0.5 * sin(x * 0.9 + z * 1.3)))), top = high > 0;
      const move = high === 1 && (x * 3 + z * 5 + floor(t * 0.5)) % 13 === 0;
      const size = top && !move ? 0 : 1;
      put((x - 4.5) * 0.42, y * 0.42 + (move ? 0.25 + wrap(t * 0.5) * 0.5 : 0), (z - 2.5) * 0.42, 0, 0, 0.37 * size, 0.37 * size, 0.37 * size, move ? 1 : 0);
    },
  },
  // E-commerce: a page of products, with a header row.
  store: {
    eye: (s) => [-3.4 + s.px, 2.1 - s.py, 8.2], at: still(0, 1.75, 0), shift: 0.46,
    place(i, t) {
      const c = i % 24, r = floor(i / 24), head = r === 14, picture = r % 4 > 1, card = floor(c / 6), row = floor(r / 4);
      const on = !head && (card + row * 3 + floor(t * 0.6)) % 11 === 0 && picture;
      put((c - 11.5) * 0.2 + (card - 1.5) * 0.14, r * 0.23 + row * 0.1, on ? 0.22 : 0, 0, 0, picture || head || c % 6 < 4 ? 0.19 : 0, picture || head ? 0.22 : 0.07, 0.05, on ? 1 : 0);
    },
  },
  // Production: two gears that drive each other.
  gears: {
    eye: still(-2.6, 2.4, 7.8), at: still(0.3, 1.6, 0), shift: 0.45,
    place(i, t) {
      const big = i < 240, n = big ? 240 : 120, k = big ? i : i - 240, a = (k / n) * TAU + (big ? t * 0.22 : -t * 0.44 + 0.13), r = big ? 1.5 : 0.75;
      const tooth = k % 15 < 8;
      put((big ? -0.55 : 2.02) + cos(a) * r, (big ? 1.75 : 2.6) + sin(a) * r, 0, 0, a, tooth ? 0.75 : 0.46, 0.045, big ? 0.7 : 0.55, big && k < 15 ? 1 : 0);
    },
  },
  // Sales: rows of bars that rise towards the back.
  chart: {
    eye: still(-4, 4, 9.2), at: still(0, 0.8, 0), shift: 0.44,
    place(i, t) {
      const x = i % 24, z = floor(i / 24), h = 0.15 + x * 0.055 + (0.5 + 0.5 * sin(x * 0.55 + z * 0.4 + t * 0.4)) * 0.6 + z * 0.03;
      put((x - 11.5) * 0.24, 0, (7 - z) * 0.27, 0, 0, 0.17, h, 0.17, z === 0 && x > 20 ? 1 : 0);
    },
  },
  // Payroll: a month of days, five weeks of seven. Today is lit.
  calendar: {
    eye: (s) => [-3 + s.px, 2.4, 8], at: still(0, 1.75, 0), shift: 0.45,
    place(i, t) {
      if (i >= 350) return put((i - 354.5) * 0.47, 3.5, 0, 0, 0, 0.43, 0.2, 0.1);
      const day = floor(i / 10), k = i % 10, today = floor(t * 0.7) % 35, on = day === today;
      put(((day % 7) - 3) * 0.68 + (k - 4.5) * 0.058, (4 - floor(day / 7)) * 0.68, on ? 0.25 : 0, 0, 0, 0.05, 0.56, 0.1, on ? 1 : 0);
    },
  },

  // Accounts: cheques in a row, by date. The first one goes to the bank, and the others move up.
  cheques: {
    eye: still(-4.4, 3.5, 8.6), at: still(0.1, 1.15, -0.9), shift: 0.46, far: 2,
    place(i, t) {
      const k = i % 72, slot = wrap((floor(i / 72) - t * 0.16) / 5) * 5, back = min(slot, 4), away = max(0, slot - 4), first = slot < 0.75 || away > 0.75;
      const x = back * 0.3 - 0.4, y = 0.1 + back * 0.12 + sin(away * Math.PI) * 2.4, z = 1.7 - back * 1.25, rise = away > 0 ? 1.7 - 5 * (1 - away) : z;
      // 48 upright blades are the paper; the other 24 are two written lines and the amount.
      if (k < 48) return put(x + (k - 23.5) * 0.078, y, rise, 0, 0, 0.066, 1.55, 0.04);
      const n = k - 48, line = n < 9 ? 0 : n < 16 ? 1 : 2, m = n - [0, 9, 16][line];
      put(x + (line < 2 ? m * 0.2 - 1.55 : m * 0.13 + 0.68), y + [1.05, 0.68, 0.24][line], rise + 0.09, 0, 0, line < 2 ? 0.17 : 0.12, line < 2 ? 0.09 : 0.34, 0.09, line === 2 && first ? 1 : 0);
    },
  },

  // Retail: a shop aisle. The pointer walks down it.
  aisle: {
    eye: (s) => [0, 1.6, 5.9 - s.px * 2.4 - s.progress * 1.2], at: still(0, 1.05, -3), shift: 0.46,
    place(i, t) {
      const side = i % 2 ? 1 : -1, j = i >> 1, shelf = j % 4, d = j >> 2, sold = (d * 4 + shelf + floor(t * 1.5)) % 37 === 0;
      put(side * 1.75, shelf * 0.62 + 0.05, 3.2 - d * 0.23, 0, 0, sold ? 0.02 : 0.42, sold ? 0.02 : 0.3 + NOISE[i] * 0.24, 0.15, sold ? 1 : 0);
    },
  },
  // Manufacturing: batches travel along a line.
  line: {
    eye: still(-3.6, 2.8, 7.4), at: still(0.5, 0.5, 0), shift: 0.5,
    place(i, t) {
      const u = i / BLADES, lift = near(wrap(u * 6 - t * 0.4) - 0.5, 60);
      put((u - 0.5) * 13, 0, sin(u * 9) * 0.55, 0.15, 0, 0.026, 0.28 + lift * 1.5, 1, lift > 0.6 ? 1 : 0);
    },
  },
  // Distribution: a day's route, stop by stop.
  route: {
    eye: still(1.2, 5.8, 8), at: still(0, 0, -0.3), shift: 0.44,
    place(i, t) {
      const u = i / BLADES, stop = i % 60 === 30, head = wrap(t * 0.07), here = near(u - head, 2600);
      put((u - 0.5) * 9.5, 0, sin(u * 8.5) * 1.9 - 0.4, -Math.atan2(cos(u * 8.5) * 16.15, 9.5), 0, stop ? 0.1 : 0.05, stop ? 1.7 : 0.1 + here * 0.75, stop ? 0.1 : 0.42, stop && u < head ? 1 : here);
    },
  },
  // Online stores: a curved shop window. Products near the pointer turn over.
  wall: {
    eye: still(-2.4, 2.3, 7.2), at: still(0, 1.7, -1), shift: 0.5,
    place(i, t, s) {
      const c = i % 24, r = floor(i / 24), a = (c - 11.5) * 0.085, turn = near(c / 23 - 0.5 - s.px, 260) * 1.3, sale = (c * 7 + r * 3 + floor(t * 0.8)) % 41 === 0;
      put(sin(a) * 5.4, r * 0.23 + 0.1, 5.4 - cos(a) * 5.4 - 1.2, -a + turn, 0, sale ? 0.12 : 0.4, 0.19, 0.05, sale ? 1 : 0);
    },
  },

  custom: gapShape((k) => [(k % 6) * 0.24 - 0.6, floor(k / 6) * 0.17, 0, 0.2, 0.13, 0.2]),
  links: gapShape((k, t) => { const a = (k / 60) * TAU + (k % 2 ? t : -t) * 0.3; return [cos(a) * 0.6 + (k % 2 ? 0.45 : -0.45), sin(a) * 0.6 + 0.75, 0, 0.07, 0.16, 0.3]; }),

  // Mobile apps: a phone whose list scrolls.
  phone: {
    eye: (s) => [-3.2 + s.px, 2.5, 8.4], at: () => [0, 1.9, 0], shift: 0.46,
    place(i, t) {
      if (i < 120) { // the case, as an outline
        const u = i / 120, w = 1.35, h = 3.7, p = u * 2 * (w * 2 + h);
        const [x, y, flat]: Vec = p < w * 2 ? [p - w, 0, 1] : p < w * 2 + h ? [w, p - w * 2, 0] : p < w * 4 + h ? [w - (p - w * 2 - h), h, 1] : [-w, h - (p - w * 4 - h), 0];
        return put(x, y + 0.05, 0, 0, 0, flat ? 0.1 : 0.14, flat ? 0.14 : 0.13, 0.55);
      }
      const k = i - 120, c = k % 12, r = floor(k / 12), row = (r + floor(t * 0.7)) % 20, head = r > 17, on = row === 6 && !head;
      put((c - 5.5) * 0.205, 0.3 + r * 0.168, on ? 0.3 : 0.05, 0, 0, head || c < 4 + ((r * 5) % 8) || on ? 0.18 : 0, 0.12, 0.08, on ? 1 : 0);
    },
  },
  // Cloud and hosting.
  cloud: {
    eye: (s) => [-1.8 + s.px, 2.3, 9.4], at: () => [0, 1.7, 0], shift: 0.44,
    place(i, t) {
      const c = i % 60, z = floor(i / 60) - 2.5, x = (c - 29.5) * 0.095, bump = (at: number, r: number, y: number) => (abs(x - at) < r ? y + sqrt(r * r - (x - at) ** 2) : 0);
      const top = max(bump(-1.6, 1.0, 1.35), bump(-0.3, 1.45, 1.6), bump(1.35, 1.15, 1.45), 1.1), thin = 1 - abs(z) * 0.13, live = (c + floor(t * 6) + z * 9) % 60 < 2;
      put(x, 1.05 + sin(t * 0.6) * 0.06 + (1 - thin) * 0.5, z * 0.24, 0, 0, 0.075, max(0.05, (top - 1.05) * thin), 0.13, live ? 1 : 0);
    },
  },
  // Support: a shield with a tick.
  shield: {
    eye: (s) => [-2.8 + s.px, 2.4, 8.4], at: () => [0, 1.85, 0], shift: 0.45,
    place(i, t) {
      const c = i % 18, r = floor(i / 18), y = r / 19, half = y > 0.45 ? 1.55 : 1.55 * sqrt(max(0, 1 - ((0.45 - y) / 0.46) ** 2)), x = (c - 8.5) / 8.5;
      const px = x * 1.55, py = y * 3.6, tick = abs(py - (px < -0.15 ? 1.25 - (px + 0.15) * 1 : 1.25 + (px + 0.15) * 1.25)) < 0.2 && px > -0.85 && px < 0.95;
      put(x * half, 0.1 + py, (1 - x * x) * 0.45 + (tick ? 0.15 + sin(t) * 0.03 : 0), -x * 0.4, 0, half * 0.105, 0.155, 0.1, tick ? 1 : 0);
    },
  },
  // Design: screens inside screens, looked at one by one.
  frames: {
    eye: (s) => [-3.4 + s.px, 2.8, 8.2], at: () => [0, 1.75, 0], shift: 0.45,
    place(i, t) {
      const n = floor(i / 72), u = (i % 72) / 72, w = 2.1 - n * 0.36, h = 1.6 - n * 0.27, p = u * 4 * (w + h), a: Vec = p < 2 * w ? [p - w, -h, 1] : p < 2 * w + 2 * h ? [w, p - 2 * w - h, 0] : p < 4 * w + 2 * h ? [w - (p - 2 * w - 2 * h), h, 1] : [-w, h - (p - 4 * w - 2 * h), 0];
      put(a[0], 1.7 + a[1], -n * 0.55 + 1 + sin(t * 0.8 - n * 0.7) * 0.18, 0, 0, a[2] ? 0.1 : 0.07, a[2] ? 0.07 : 0.1, 0.3, n === floor(t * 0.7) % 5 ? 1 : 0);
    },
  },
  // Reviews: five stars. On the review form, as many light up as the visitor gives.
  stars: {
    eye: (s) => [-1.6 + s.px, 1.9, 10.6], at: still(0, 1.5, 0), shift: 0.45, far: 1.5,
    place(i, t, s) {
      const n = floor(i / 72), p = star((i % 72) / 72, 0.78), on = s.layout === 'form' ? n < Math.round(s.filled * 5) : n === floor(t * 0.8) % 7;
      put((n - 2) * 1.45 + p[0], 1.5 + p[1] + sin(t * 0.8 + n) * 0.06 + abs(n - 2) * 0.12, 0, 0, 0, 0.075, 0.075, 0.5, on ? 1 : 0);
    },
  },
  // Blog and articles: lines of text on a page. The line being written is lit.
  lines: {
    eye: (s) => [-2.8 + s.px, 3, 7.4], at: still(0, 1.35, 0), shift: 0.46,
    place(i, t) {
      const c = i % 20, r = floor(i / 20), long = 9 + floor(NOISE[r * 11] * 11), now = wrap(t * 0.05) * 18, on = r === floor(now);
      const shown = c < long && (r < 2 || r % 6 !== 5) && (!on || c < wrap(now) * 20);
      put((c - 9.5) * 0.2, (17 - r) * 0.17, (r - 9) * 0.05, 0, 0, shown ? 0.17 : 0, r < 2 ? 0.12 : 0.06, 0.08, on ? 1 : 0);
    },
  },
  // Case studies: twelve steps up.
  stairs: {
    eye: still(-4.2, 3.4, 8), at: still(0, 1.3, 0), shift: 0.44,
    place(i, t) {
      const n = floor(i / 30), k = i % 30, on = n === floor(t * 0.9) % 12;
      put((n - 5.5) * 0.46, 0, (k - 14.5) * 0.09, 0, 0, 0.42, 0.25 + n * 0.23 + (on ? 0.06 : 0), 0.055, on ? 1 : 0);
    },
  },
  // Page not found: part of the ring has fallen over.
  fallen: {
    eye: still(0, 4.3, 10.6), at: still(0, 0.35, 0), shift: 0.45,
    place(i, t) {
      ring(i, 0, 0.6, 3.3);
      const down = max(0, min(1, (62 - abs(i - 95)) / 12)), a = (i / BLADES) * TAU + 0.6, out = down * (NOISE[i] - 0.25) * 2.2;
      // Fallen blades lie flat, scattered around their place. One is still standing.
      blade[0] += cos(a) * out; blade[2] += sin(a) * out; blade[3] += down * NOISE[(i * 7) % BLADES] * 3;
      blade[6] *= 1 - down * 0.95; blade[7] += down * 0.55;
      if (i === 95) put(cos(a) * 3.3, 0, sin(a) * 3.3, -a, sin(t * 1.5) * 0.1, 0.78, 1.5, 0.05, 1);
    },
  },
  // Book a demo: a fan of light. It fills as the form is completed.
  fan: {
    eye: still(0, 1.15, 9.4), at: still(0, 1.7, 0), shift: 0.42, lift: -0.55, floor: false,
    place(i, t, s) {
      const a = Math.PI * (1 - (i + 0.5) / BLADES), on = i / BLADES < s.filled;
      put(cos(a) * 1.5, sin(a) * 1.5, 0, 0, a - Math.PI / 2, 0.026, 2.5 + sin(i * 0.35 + t * 0.5) * 0.18 + NOISE[i] * 0.5 + (on ? 0.25 : 0), 0.55, on ? 1 : 0);
    },
  },
  // Footer: a city at night. Buildings near the pointer rise.
  skyline: {
    eye: still(0, 1.5, 9), at: still(0, 2.6, 0), shift: 0, far: 1, floor: false,
    place(i, t, s) {
      const x = ((i % 120) - 59.5) * 0.15, z = -floor(i / 120) * 0.5, block = floor((i % 120) / 5 + floor(i / 120) * 40), lit = (block * 13 + floor(t * 0.4)) % 47 === 0;
      put(x, -0.55, z, 0, 0, s.progress > 0.03 ? 0.13 : 0, (0.25 + NOISE[block] * 0.6 + near(x / 9 - s.px * 1.9, 60) * 0.7 - z * 0.25) * s.progress, 0.3, lit ? 1 : 0);
    },
  },
};
