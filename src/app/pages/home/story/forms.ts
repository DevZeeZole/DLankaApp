import { circle } from './circle';

/**
 * The shapes of the home page. The same 360 blades build all of them: first the poster, then one shop that grows
 * from chapter to chapter, then the pictures of the daylight half.
 */
export type Vector = number[];
/** p: centre. X, Y: directions of its width and length. s: width, length and depth. c: colour. g: glow. h: the part of the poster it belongs to. */
export interface Blade { p: Vector; X: Vector; Y: Vector; s: Vector; c: Vector; g: number; h?: number }
export interface Form {
  /** Size of the picture in units. */
  fit: readonly [number, number];
  /** How far we look down on it. */
  up: number;
  /** How far we look at it from the side. */
  yaw?: number;
  make(): Blade[];
}

export const N = 360;
const TAU = Math.PI * 2;
export const sub = (a: Vector, b: Vector): Vector => a.map((v, i) => v - b[i]), add = (a: Vector, b: Vector, k = 1): Vector => a.map((v, i) => v + b[i] * k), dot = (a: Vector, b: Vector): number => a[0] * b[0] + a[1] * b[1] + a[2] * b[2];
export const cross = (a: Vector, b: Vector): Vector => [a[1] * b[2] - a[2] * b[1], a[2] * b[0] - a[0] * b[2], a[0] * b[1] - a[1] * b[0]], unit = (a: Vector): Vector => { const l = Math.hypot(...a) || 1; return a.map(v => v / l); };
export const hex = (h: string): Vector => [1, 3, 5].map(k => (parseInt(h.slice(k, k + 2), 16) / 255) ** 2.2), mix = (a: Vector, b: Vector, t: number): Vector => a.map((v, i) => v + (b[i] - v) * t), clamp = (x: number): number => Math.max(0, Math.min(1, x)), ease = (x: number): number => 1 - (1 - clamp(x)) ** 3;
const BLUE = hex('#2f6bff'), SOFT = hex('#5b78ff'), PALE = hex('#a9c0ee'), LINE = hex('#8fb4ff');

// Lays n blades end to end along lines, evenly.
function trace(paths: Vector[][], n: number, w: number, d: number, color: Vector, fill = .94): Blade[] {
  const segs = paths.flatMap(p => p.slice(1).map((b, i) => [p[i], b])), len = segs.map(([a, b]) => Math.hypot(...sub(b, a))), all = len.reduce((a, b) => a + b, 0), out: Blade[] = [];
  let s = 0, before = 0; for (let i = 0; i < n; i++) { const at = (i + .5) / n * all; while (s < segs.length - 1 && before + len[s] < at) before += len[s++]; const [a, b] = segs[s], Y = unit(sub(b, a)), X = unit(cross(Y, [0, 0, 1])); out.push({ p: add(a, Y, at - before), X, Y, s: [w, all / n * fill, d], c: color, g: 0 }); }
  return out;
}
const curve = (f: (t: number) => Vector, a: number, b: number, n = 60): Vector[] => Array.from({ length: n + 1 }, (_, i) => f(a + (b - a) * i / n));
const rounded = (x: number, y: number, w: number, h: number, r: number, z = 0): Vector[] => { const q = (cx: number, cy: number, a: number) => curve(t => [cx + Math.cos(t) * r, cy + Math.sin(t) * r, z], a, a + Math.PI / 2, 8); return [...q(x + w / 2 - r, y + h / 2 - r, 0), ...q(x - w / 2 + r, y + h / 2 - r, Math.PI / 2), ...q(x - w / 2 + r, y - h / 2 + r, Math.PI), ...q(x + w / 2 - r, y - h / 2 + r, Math.PI * 1.5), [x + w / 2, y + h / 2 - r, z]]; };
const line = (x: number, y: number, w: number, z = 0): Vector[] => [[x, y, z], [x + w, y, z]], radial = (a: number, r: number, len: number, w: number, d: number, c: Vector, g: number, z = 0): Blade => { const Y = [Math.cos(a), Math.sin(a), 0]; return { p: [Y[0] * (r + len / 2), Y[1] * (r + len / 2), z], X: [-Y[1], Y[0], 0], Y, s: [w, len, d], c, g }; };

// A straight blade from a to b, facing the direction out.
const slat = (a: Vector, b: Vector, out: Vector, w: number, d: number, c: Vector, g = 0): Blade => { const v = sub(b, a), Y = unit(v); return { p: add(a, v, .5), X: unit(cross(Y, out)), Y, s: [w, Math.hypot(...v), d], c, g }; }, row = <T>(n: number, f: (u: number, i: number) => T): T[] => Array.from({ length: n }, (_, i) => f(n < 2 ? .5 : i / (n - 1), i));
const UP = [0, 1, 0], FRONT = [0, 0, 1], SIDE = [1, 0, 0];
// A shop: roof, back, sides, counter and a striped awning.
const shop = (x: number, z: number, w: number, h: number, d: number, n: readonly number[]): Blade[] => { const at = (u: number, y: number, v: number): Vector => [x + (u - .5) * w, y, z + (v - .5) * d], [aw, bk, sd, rf, ct] = n, tone = (i: number) => i % 2 ? LINE : BLUE; return [
  ...row(aw, (u, i) => slat(at(u, h * .8, 1), add(at(u, h * .56, 1), FRONT, d * .42), UP, w / aw * .82, .05, tone(i), i % 2 ? .1 : .02)), ...row(bk, u => slat(at(u, 0, 0), at(u, h, 0), FRONT, w / bk * .55, .05, BLUE)),
  ...row(sd, u => slat(at(0, 0, u), at(0, h, u), SIDE, d / sd * .55, .05, SOFT)), ...row(sd, u => slat(at(1, 0, u), at(1, h, u), SIDE, d / sd * .55, .05, SOFT)), ...row(rf, u => slat(at(u, h + .03, 0), at(u, h + .03, 1.04), UP, w / rf * .6, .05, SOFT)),
  ...row(ct, u => slat(at(.08 + u * .84, 0, .9), at(.08 + u * .84, h * .32, .9), FRONT, w / ct * .6, .06, LINE, .04))]; };
const PARTS: Blade[][] = [
  shop(0, 0, 2.5, 1.75, 1.6, [22, 20, 11, 22, 18]),
  row(36, u => slat([-1.05 + u * 2.1, 1.95, .55], [-1.05 + u * 2.1, 2.5 + .12 * Math.sin(u * Math.PI), .55], FRONT, .035, .16, LINE, .16)),
  [...trace([rounded(-2.35, 1.25, 1.25, 2.4, .22, .9)], 36, .07, .16, LINE, .92).map(b => ({ ...b, g: .1 })), ...trace([line(-2.75, 1.95, .8, .9), line(-2.75, 1.68, .8, .9), line(-2.75, 1.41, .8, .9)], 12, .15, .1, SOFT, .9), ...trace([line(-2.75, .5, .8, .9)], 4, .22, .14, LINE, .96).map(b => ({ ...b, g: .15 }))],
  [...row(16, u => slat([1.95 + u * 1.15, .3, 1.75], [1.95 + u * 1.15, 1.2, 1.75], FRONT, .05, .7, BLUE)), ...row(7, u => slat([3.2 + u * .42, .3, 1.75], [3.2 + u * .42, 1.02 - u * .3, 1.75], FRONT, .045, .66, LINE, .06)), ...[2.25, 3.35].flatMap(x => row(6, (_, i) => { const a = i / 6 * TAU, c = [x, .2, 2.12]; return slat(add(c, [Math.cos(a) * .17, Math.sin(a) * .17, 0]), add(c, [Math.cos(a + 1.05) * .17, Math.sin(a + 1.05) * .17, 0]), FRONT, .06, .12, PALE); }))],
  [...row(39, u => { const k = Math.min(2.999, u * 3), f = k % 1, h = 1.35 + f * .75; return slat([2.05 + u * 2.7, 0, -.35], [2.05 + u * 2.7, h, -.35], FRONT, .04, .12, mix(BLUE, SOFT, f)); }), ...row(18, (_, i) => { const k = Math.floor(i / 6), f = (i % 6) / 5; return slat([2.08 + (k + f * .9) * .9, 1.35 + f * .7, -.4], [2.08 + (k + f * .9) * .9, 1.35 + f * .7, -1.5], UP, .1, .05, LINE); }), ...row(7, (_, i) => { const a = i / 7 * TAU, c = [4.35 + Math.cos(a) * .14, 0, -1 + Math.sin(a) * .14]; return slat(c, [c[0], 2.75, c[2]], [Math.cos(a), 0, Math.sin(a)], .1, .05, SOFT); })],
  shop(-4.35, -.1, 1.6, 1.3, 1.2, [11, 8, 4, 9, 7]),
  (() => { const f = (u: number): Vector => [-5.1 + u * 9.5, 2.35 + 1.75 * u ** 1.7 + .12 * Math.sin(u * 9), 0], end = f(1), go = unit(sub(end, f(.97))), side = [-go[1], go[0], 0], tip = add(end, go, .42), wing = (k: number) => add(add(tip, go, -.62), side, .42 * k);
    return [...trace([curve(f, 0, 1, 40)], 20, .1, .12, LINE, 1.02), ...[1, -1].flatMap(k => trace([[wing(k), tip]], 2, .13, .14, LINE, 1.04)), ...trace([[end, tip]], 2, .1, .12, LINE, 1)].map(b => ({ ...b, g: .3 })); })(),
];
const town = (n: number): Blade[] => { const [w, h] = TOWNS[n - 1].fit, mid = [0, 0, 0, 0, 0, 0, 0], list: (Blade | null)[] = []; mid[0] = [0, 0, -.9, .5, .95, -.15, -.15][n - 1]; mid[1] = [.72, 1.05, 1.15, 1.2, 1.3, 1.3, 2.0][n - 1];
  PARTS.forEach((part, k) => { for (const b of part) list.push(k < n ? { ...b, p: sub(b.p, [mid[0], mid[1], 0]) } : null); }); const rest = list.filter(b => !b).length, cols = Math.max(6, Math.ceil(Math.sqrt(rest * 2.6))); let j = 0;
  return list.map(b => { if (b) return b; const c = j % cols, r = Math.floor(j++ / cols), rows = Math.ceil(rest / cols); return { p: [((c + .5) / cols - .5) * w * .98, -mid[1] - .06, 1.6 - (r + .5) / rows * 2.8], X: [0, 0, 1], Y: [1, 0, 0], s: [.03, w / cols * .55, .03], c: PALE, g: 0 }; }); };

// First screen: the shop, a laptop, a phone and a cloud that joins them. The first 104 blades are the same shop that chapter one starts with.
export const S = .58; const OFF = [-.3, .68, 0]; export const REST: Vector = [-3.5 - OFF[0], -1.42 + .72 * S - OFF[1], .95]; const INK = hex('#2450c8'), FACE = hex('#1c4fe0');
const slab = (p: Vector, X: Vector, Y: Vector, w: number, h: number, d: number, c: Vector, g = 0): Blade => ({ p, X: unit(cross(X, Y)), Y, s: [d, h, w], c, g });
/** A blade of the full-size shop, where the small shop of the poster has it. */
export const small = (b: Blade): Blade => ({ ...b, p: b.p.map((v, i) => v * S + REST[i]), s: b.s.map(v => v * S) });
const poster = (): Blade[] => { const BACK = [0, 0, -1], tilt = .2, V = [0, Math.cos(tilt), -Math.sin(tilt)], O = [0, Math.sin(tilt), Math.cos(tilt)], on = (x: number, y: number, z: number) => add(add([x, -1.27, -.86], V, y), O, z), lid = (x: number, y: number, w: number, h: number, c: Vector, g = 0, z = .09, d = .05) => slab(on(x, y, z), SIDE, V, w, h, d, c, g);
  const a = .34, PX = [Math.cos(a), 0, Math.sin(a)], PZ = unit(cross(PX, UP)), cell = (x: number, y: number, w: number, h: number, c: Vector, g = 0, z = .08, d = .05) => slab(add(add(add([2.72, .02, 1.15], PX, x), UP, y), PZ, z), PX, UP, w, h, d, c, g);
  const puffs = [[-1, 0, .5], [-.3, .3, .74], [.5, .14, .62], [1.1, -.06, .42]], cloud = (n: number, z: number, k: number) => row(n, u => { const x = (-1.46 + u * 2.94), top = Math.max(...puffs.map(([c, y, r]) => Math.abs(x - c) < r ? y + Math.sqrt(r * r - (x - c) ** 2) : -.3)); return slat([-.35 + x * k, 2.42 - .42 * k, -.5 + z], [-.35 + x * k, 2.42 + Math.max(-.3, top) * k, -.5 + z], FRONT, 2.94 / n * .62 * k, .16, z > .2 ? LINE : z < -.2 ? BLUE : SOFT, .07); });
  const tag = (l: Blade[], h: number) => l.map(b => ({ ...b, h })), arc = (A: Vector, M: Vector, B: Vector, n: number) => trace([curve(t => A.map((v, i) => v * (1 - t) ** 2 + 2 * M[i] * t * (1 - t) + B[i] * t * t), 0, 1, 40)], n, .05, .05, LINE, .5).map(b => ({ ...b, g: .28 }));
  const list = [...tag([slab([0, -1.36, .5], SIDE, BACK, 4.3, 2.75, .12, INK), slab(on(0, 1.36, 0), SIDE, V, 4.3, 2.75, .1, INK), lid(0, 1.38, 4.06, 2.5, FACE, .07, .06, .02), lid(0, 2.5, 4.06, .2, SOFT, .05), ...[-1.88, -1.74, -1.6].map(x => lid(x, 2.5, .07, .07, LINE, .5, .12)), lid(-1.2, 2.14, 1.3, .16, LINE, .25), lid(-1.35, 1.88, 1, .1, LINE, .06), lid(-1.42, 1.7, .86, .1, LINE, .06), slab([0, -1.28, 1.52], SIDE, BACK, 1.15, .5, .03, FACE), ...[0, 1, 2].flatMap(r => row(12, u => slab([-1.75 + u * 3.5, -1.27, .52 + r * .25], SIDE, BACK, .24, .18, .05, FACE)))], -1),
    ...tag(row(6, (u, i) => { const h = [.4, .56, .5, .85, 1.1, 1.45][i]; return lid(.72 + u * 1.1, .72 + h / 2, .15, h, i === 5 ? LINE : SOFT, i === 5 ? .3 : .08, .16, .16); }), 3),
    ...tag([cell(0, 0, 1.12, 2.3, INK, 0, 0, .11), cell(0, 0, 1, 2.16, FACE, .07, .055, .02), cell(0, .56, .84, .74, SOFT, .1), cell(-.1, .06, .64, .12, LINE, .3), cell(-.17, -.12, .5, .07, LINE, .08), cell(-.22, -.42, .4, .32, BLUE, .05), cell(.22, -.42, .4, .32, BLUE, .05), cell(0, -.82, .84, .22, LINE, .28), ...[[.62, .82, .95], [.78, .3, .8]].flatMap(([x, y, w]) => [cell(x, y, w, .36, BLUE, .1, .42, .06), cell(x - w / 2 + .18, y, .18, .18, LINE, .4, .48, .05), cell(x + .12, y, w * .5, .07, LINE, .3, .48, .04)])], 1),
    ...tag([...cloud(24, -.34, .82), ...cloud(32, 0, 1), ...cloud(24, .34, .8), ...arc([.75, 2.1, -.2], [2.7, 2.3, .6], [2.72, 1.3, 1.15], 24), ...arc([-1.6, 2.1, -.3], [-3.5, 2.2, .3], [-3.5, .05, .95], 24), ...arc([-.9, 1.95, -.3], [-.95, 1.7, -.5], [-.95, 1.5, -.95], 6)], 2)].map(b => ({ ...b, p: sub(b.p, OFF) }));
  const left = N - 104 - list.length; list.push(...trace([curve(t => [-.35 + Math.cos(t) * 4.35 - OFF[0], -1.62 - OFF[1], .6 + Math.sin(t) * 2.7], 0, TAU, 80)], left, .05, .03, LINE, .5).map(b => ({ ...b, h: -1, g: .1 })));
  return [...PARTS[0].map((b, i) => { const q = small({ ...b, p: sub(b.p, [0, .72, 0]) }); if (i > 21) q.s[0] *= i > 85 ? 1.3 : 1.75; return { ...q, h: 0, c: i > 63 && i < 86 ? BLUE : b.c }; }), ...list]; };
const fixed: Record<string, Blade[]> = {};
const still = (key: string, make: () => Blade[]) => () => (fixed[key] ??= make());
const TOWNS: readonly { fit: readonly [number, number]; up: number }[] = [
  { fit: [3.7, 3.25], up: .3 }, { fit: [3.7, 3.8], up: .26 }, { fit: [5.7, 3.5], up: .24 }, { fit: [7.5, 3.6], up: .26 }, { fit: [8.9, 3.75], up: .28 }, { fit: [10.9, 4], up: .3 }, { fit: [10.9, 5.1], up: .24 },
];

const ALL = {
  hero: { fit: [8.3, 5.7], up: .27, yaw: -.36, make: still('hero', poster) },
  // One part of the circle for each need. Chosen parts reach out.
  circle: { fit: [6.7, 6.7], up: 0, make: () => still('circle' + circle.map(Number).join(''), () => Array.from({ length: N }, (_, i) => { const n = circle.length || 14, u = i / N * n, k = Math.floor(u), on = circle[k], f = u - k, a = Math.PI / 2 - (k + .06 + f * .88) / n * TAU; return radial(a, 2.3, on ? .92 : .42, .03, on ? .34 : .14, on ? BLUE : PALE, on ? .06 : 0); }))() },
  // One shop that grows. Every blade keeps its place, so what was built stays; blades not needed yet lie on the ground.
  ...(Object.fromEntries(TOWNS.map((size, i) => [`town${i + 1}`, { ...size, make: still(`town${i + 1}`, () => town(i + 1)) }])) as Record<`town${1 | 2 | 3 | 4 | 5 | 6 | 7}`, Form>),
  // Five stages, each a little higher.
  rise: { fit: [10.2, 2.7], up: .06, make: still('rise', () => Array.from({ length: N }, (_, i) => { const k = Math.floor(i / 72), f = (i % 72) / 71, h = .35 + (k + f) * .42; return { p: [-5 + k * 2.05 + f * 1.8, -1.25 + h / 2, 0], X: [1, 0, 0], Y: [0, 1, 0], s: [.012, h, .42], c: mix(BLUE, SOFT, k / 5), g: 0 }; })) },
  // Biz360: seven modules in one ring.
  ring: { fit: [6.6, 4.4], up: .5, make: still('ring', () => Array.from({ length: N }, (_, i) => { const u = i / N * 7, k = Math.floor(u), f = u - k, a = (k + .05 + f * .9) / 7 * TAU, h = .75 + .3 * Math.sin(f * Math.PI); return { p: [Math.cos(a) * 2.75, h / 2 - .35, Math.sin(a) * 2.75], X: [-Math.sin(a), 0, Math.cos(a)], Y: [0, 1, 0], s: [.014, h, .62], c: k === 0 ? SOFT : BLUE, g: 0 }; })) },
  // The circle is closed.
  sun: { fit: [7, 7], up: 0, make: still('sun', () => Array.from({ length: N }, (_, i) => { const a = i / N * TAU; return radial(a, 2.05, .75 + .42 * Math.abs(Math.sin(a * 7)), .02, .26, mix(BLUE, SOFT, .5 + .5 * Math.sin(a)), .05); })) },
} satisfies Record<string, Form>;
export type FormName = keyof typeof ALL;
export const FORMS: Record<FormName, Form> = ALL;
