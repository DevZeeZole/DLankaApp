import { circle, seal } from './circle';
import { angleOf, wheel } from './wheel';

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
export const TAU = Math.PI * 2;
export const sub = (a: Vector, b: Vector): Vector => a.map((v, i) => v - b[i]), add = (a: Vector, b: Vector, k = 1): Vector => a.map((v, i) => v + b[i] * k), dot = (a: Vector, b: Vector): number => a[0] * b[0] + a[1] * b[1] + a[2] * b[2];
export const cross = (a: Vector, b: Vector): Vector => [a[1] * b[2] - a[2] * b[1], a[2] * b[0] - a[0] * b[2], a[0] * b[1] - a[1] * b[0]], unit = (a: Vector): Vector => { const l = Math.hypot(...a) || 1; return a.map(v => v / l); };
export const hex = (h: string): Vector => [1, 3, 5].map(k => (parseInt(h.slice(k, k + 2), 16) / 255) ** 2.2), mix = (a: Vector, b: Vector, t: number): Vector => a.map((v, i) => v + (b[i] - v) * t), clamp = (x: number): number => Math.max(0, Math.min(1, x)), ease = (x: number): number => 1 - (1 - clamp(x)) ** 3;
export const BLUE = hex('#2f6bff'), SOFT = hex('#5b78ff'), PALE = hex('#a9c0ee'), LINE = hex('#8fb4ff');

// Lays n blades end to end along lines, evenly.
export function trace(paths: Vector[][], n: number, w: number, d: number, color: Vector, fill = .94): Blade[] {
  const segs = paths.flatMap(p => p.slice(1).map((b, i) => [p[i], b])), len = segs.map(([a, b]) => Math.hypot(...sub(b, a))), all = len.reduce((a, b) => a + b, 0), out: Blade[] = [];
  let s = 0, before = 0; for (let i = 0; i < n; i++) { const at = (i + .5) / n * all; while (s < segs.length - 1 && before + len[s] < at) before += len[s++]; const [a, b] = segs[s], Y = unit(sub(b, a)), X = unit(cross(Y, [0, 0, 1])); out.push({ p: add(a, Y, at - before), X, Y, s: [w, all / n * fill, d], c: color, g: 0 }); }
  return out;
}
export const curve = (f: (t: number) => Vector, a: number, b: number, n = 60): Vector[] => Array.from({ length: n + 1 }, (_, i) => f(a + (b - a) * i / n));
export const rounded = (x: number, y: number, w: number, h: number, r: number, z = 0): Vector[] => { const q = (cx: number, cy: number, a: number) => curve(t => [cx + Math.cos(t) * r, cy + Math.sin(t) * r, z], a, a + Math.PI / 2, 8); return [...q(x + w / 2 - r, y + h / 2 - r, 0), ...q(x - w / 2 + r, y + h / 2 - r, Math.PI / 2), ...q(x - w / 2 + r, y - h / 2 + r, Math.PI), ...q(x + w / 2 - r, y - h / 2 + r, Math.PI * 1.5), [x + w / 2, y + h / 2 - r, z]]; };
export const line = (x: number, y: number, w: number, z = 0): Vector[] => [[x, y, z], [x + w, y, z]], radial = (a: number, r: number, len: number, w: number, d: number, c: Vector, g: number, z = 0): Blade => { const Y = [Math.cos(a), Math.sin(a), 0]; return { p: [Y[0] * (r + len / 2), Y[1] * (r + len / 2), z], X: [-Y[1], Y[0], 0], Y, s: [w, len, d], c, g }; };

// A straight blade from a to b, facing the direction out.
export const slat = (a: Vector, b: Vector, out: Vector, w: number, d: number, c: Vector, g = 0): Blade => { const v = sub(b, a), Y = unit(v); return { p: add(a, v, .5), X: unit(cross(Y, out)), Y, s: [w, Math.hypot(...v), d], c, g }; }, row = <T>(n: number, f: (u: number, i: number) => T): T[] => Array.from({ length: n }, (_, i) => f(n < 2 ? .5 : i / (n - 1), i));
export const UP = [0, 1, 0], FRONT = [0, 0, 1], SIDE = [1, 0, 0];
// A shop: roof, back, sides, counter and a striped awning.
const shop = (x: number, z: number, w: number, h: number, d: number, n: readonly number[]): Blade[] => { const at = (u: number, y: number, v: number): Vector => [x + (u - .5) * w, y, z + (v - .5) * d], [aw, bk, sd, rf, ct] = n, tone = (i: number) => i % 2 ? LINE : BLUE; return [
  ...row(aw, (u, i) => slat(at(u, h * .8, 1), add(at(u, h * .56, 1), FRONT, d * .42), UP, w / aw * .82, .05, tone(i), i % 2 ? .1 : .02)), ...row(bk, u => slat(at(u, 0, 0), at(u, h, 0), FRONT, w / bk * .55, .05, BLUE)),
  ...row(sd, u => slat(at(0, 0, u), at(0, h, u), SIDE, d / sd * .55, .05, SOFT)), ...row(sd, u => slat(at(1, 0, u), at(1, h, u), SIDE, d / sd * .55, .05, SOFT)), ...row(rf, u => slat(at(u, h + .03, 0), at(u, h + .03, 1.04), UP, w / rf * .6, .05, SOFT)),
  ...row(ct, u => slat(at(.08 + u * .84, 0, .9), at(.08 + u * .84, h * .32, .9), FRONT, w / ct * .6, .06, LINE, .04))]; };
// One part for each chapter, 360 blades in all. The first 104 are the shop, which the poster has as well.
const PARTS: Blade[][] = [
  // The shop, and goods piled up beside it.
  [...shop(0, 0, 2.5, 1.75, 1.6, [22, 20, 11, 22, 18]), ...row(12, (_, i) => { const r = i < 6 ? 0 : i < 10 ? 1 : 2, k = i - [0, 6, 10][r], d = Math.floor(k / 2); return { p: [1.56 + (k % 2) * .46, .2 + r * .41, 1.15 - (d + r * .5) * .46], X: SIDE, Y: UP, s: [.4, .36, .4], c: (k + d + r) % 2 ? LINE : SOFT, g: .06 }; })],
  // The second branch.
  shop(-2.7, -.1, 1.6, 1.3, 1.2, [11, 8, 4, 9, 7]),
  // The van of the reps.
  [...row(16, u => slat([1.95 + u * 1.15, .3, 1.75], [1.95 + u * 1.15, 1.2, 1.75], FRONT, .05, .7, BLUE)), ...row(7, u => slat([3.2 + u * .42, .3, 1.75], [3.2 + u * .42, 1.02 - u * .3, 1.75], FRONT, .045, .66, LINE, .06)), ...[2.25, 3.35].flatMap(x => row(6, (_, i) => { const a = i / 6 * TAU, c = [x, .2, 2.12]; return slat(add(c, [Math.cos(a) * .17, Math.sin(a) * .17, 0]), add(c, [Math.cos(a + 1.05) * .17, Math.sin(a + 1.05) * .17, 0]), FRONT, .06, .12, PALE); }))],
  // A sign with a name, and the shop on a phone.
  [...row(24, u => slat([-1.05 + u * 2.1, 1.95, .55], [-1.05 + u * 2.1, 2.5 + .12 * Math.sin(u * Math.PI), .55], FRONT, .05, .16, LINE, .16)), ...[...trace([rounded(-4.4, 1.25, 1.25, 2.4, .22, .9)], 28, .07, .16, LINE, .92).map(b => ({ ...b, g: .1 })), ...trace([line(-4.8, 1.95, .8, .9), line(-4.8, 1.68, .8, .9), line(-4.8, 1.41, .8, .9)], 9, .15, .1, SOFT, .9), ...trace([line(-4.8, .5, .8, .9)], 3, .22, .14, LINE, .96).map(b => ({ ...b, g: .15 }))]],
  // The workshop.
  [...row(39, u => { const k = Math.min(2.999, u * 3), f = k % 1, h = 1.35 + f * .75; return slat([2.05 + u * 2.7, 0, -.35], [2.05 + u * 2.7, h, -.35], FRONT, .04, .12, mix(BLUE, SOFT, f)); }), ...row(18, (_, i) => { const k = Math.floor(i / 6), f = (i % 6) / 5; return slat([2.08 + (k + f * .9) * .9, 1.35 + f * .7, -.4], [2.08 + (k + f * .9) * .9, 1.35 + f * .7, -1.5], UP, .1, .05, LINE); }), ...row(7, (_, i) => { const a = i / 7 * TAU, c = [4.35 + Math.cos(a) * .14, 0, -1 + Math.sin(a) * .14]; return slat(c, [c[0], 2.75, c[2]], [Math.cos(a), 0, Math.sin(a)], .1, .05, SOFT); })],
  // The office: three floors of five windows, and a roof.
  [...row(15, (_, i) => { const r = Math.floor(i / 5), x = 5.02 + (i % 5) * .2; return slat([x, .06 + r * .62, .3], [x, .56 + r * .62, .3], FRONT, .13, .9, r % 2 ? SOFT : BLUE, .04); }), { p: [5.42, 1.95, .3], X: UP, Y: SIDE, s: [.07, 1.1, 1], c: LINE, g: .08 }],
  // The way up.
  (() => { const f = (u: number): Vector => [-4.8 + u * 10, 2.35 + 1.75 * u ** 1.7 + .12 * Math.sin(u * 9), 0], end = f(1), go = unit(sub(end, f(.97))), side = [-go[1], go[0], 0], tip = add(end, go, .42), wing = (k: number) => add(add(tip, go, -.62), side, .42 * k);
    return [...trace([curve(f, 0, 1, 40)], 16, .1, .12, LINE, 1.02), ...[1, -1].flatMap(k => trace([[wing(k), tip]], 2, .13, .14, LINE, 1.04)), ...trace([[end, tip]], 2, .1, .12, LINE, 1)].map(b => ({ ...b, g: .3 })); })(),
];
const town = (n: number): Blade[] => { const [w, h] = TOWNS[n - 1].fit, mid = [0, 0, 0, 0, 0, 0, 0], list: (Blade | null)[] = []; mid[0] = [0, -.8, .1, -.7, -.12, .4, .4][n - 1]; mid[1] = [.72, .8, .85, 1.2, 1.3, 1.3, 2.0][n - 1];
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
  return [...PARTS[0].slice(0, 104).map((b, i) => { const q = small({ ...b, p: sub(b.p, [0, .72, 0]) }); if (i > 21) q.s[0] *= i > 85 ? 1.3 : 1.75; return { ...q, h: 0, c: i > 63 && i < 86 ? BLUE : b.c }; }), ...list]; };
// Biz360: seven parts of forty blades, and in the middle the thing the module in front is about, in eighty.
// Drawn as seen from the front: x to the right, y up, z towards the eye.
export const box = (x: number, y: number, z: number, w: number, h: number, d: number, c: Vector, g = 0): Blade => ({ p: [x, y, z], X: SIDE, Y: UP, s: [w, h, d], c, g });
const HEIGHTS = [5, 4, 4, 3, 2, 4, 4, 4, 3, 2, 4, 4, 3, 3, 2, 4, 3, 3, 3, 2, 4, 3, 3, 2, 2];
const wheelOf = (x: number, y: number, r: number, n: number, c: Vector): Blade[] => row(n, (_, i) => { const a = i / n * TAU, out = i % 4 < 2; return { ...radial(a, r * .5, r * (out ? .62 : .42), .07, .34, c, .04), p: [x + Math.cos(a) * r * (out ? .81 : .71), y + Math.sin(a) * r * (out ? .81 : .71), 0] }; });
/** Paper is dark with light print, so that it stands out on the light page. */
export const PAPER = hex('#1c3fae'), PRINT = hex('#dbe6ff');
const OBJECTS: (() => Blade[])[] = [
  // Point of sale: a receipt.
  () => [...row(28, u => box(-.62 + u * 1.24, 1.02, 0, .034, 2.05, .05, PAPER)), ...row(13, (u, i) => box(-.24 - (i % 3) * .05, 1.8 - u * 1.55, .07, .62 - (i % 3) * .1, .055, .05, PRINT, .3)), ...row(13, (u, i) => box(.42, 1.8 - u * 1.55, .07, .22, .055, .05, i > 10 ? LINE : PRINT, .3)), ...row(13, u => box(-.6 + u * 1.2, -.02, 0, .06, .16, .3, BLUE)), ...row(13, u => box(-.6 + u * 1.2, 2.1, 0, .05, .1, .1, BLUE))],
  // Inventory: crates, some stacks higher than others.
  () => HEIGHTS.flatMap((n, i) => row(n, (_, k) => box((i % 5 - 2) * .4, .1 + k * .38, (Math.floor(i / 5) - 2) * -.4, .34, .33, .34, (i + k) % 3 ? BLUE : PAPER, .03))),
  // Sales: bars that rise, and the line above them.
  () => [...row(64, (_, i) => { const c = i % 8, r = Math.floor(i / 8), h = .3 + c * .17 + .18 * Math.sin(c * 1.9); return box((c - 3.5) * .3 + (r % 2 ? .06 : -.06), h / 2 - .1, (Math.floor(r / 2) - 1.5) * .22, .09, h, .17, c > 5 ? BLUE : PAPER, .03); }), ...trace([[[-1.2, .75, 0], [-.45, 1.2, 0], [.1, 1.05, 0], [1.15, 2, 0]]], 12, .09, .12, BLUE, .9), ...trace([[[.75, 2, 0], [1.17, 2.02, 0], [1.15, 1.6, 0]]], 4, .09, .12, BLUE, 1)],
  // Production: two gears.
  () => [...wheelOf(-.45, .8, .86, 48, BLUE), ...wheelOf(.72, 1.46, .56, 32, PAPER)],
  // Payroll: a month. One day is pay day.
  () => [...row(70, (_, i) => { const d = Math.floor(i / 2), day = d === 24; return box((d % 7 - 3) * .33 + (i % 2 ? .07 : -.07), 1.5 - Math.floor(d / 7) * .34, day ? .14 : 0, .13, .27, day ? .22 : .08, day ? LINE : PAPER, day ? .4 : 0); }), ...row(10, u => box((u - .5) * 2.04, 1.94, .02, .2, .28, .16, BLUE))],
  // Accounts: a cheque.
  () => [...row(50, u => box((u - .5) * 2.5, .88, 0, .036, 1.3, .06, PAPER)), ...row(10, u => box(-1.02 + u * 1.2, 1.2, .08, .1, .07, .05, PRINT, .3)), ...row(8, u => box(-1.02 + u * .9, .92, .08, .1, .07, .05, PRINT, .3)), ...row(6, u => box(.55 + u * .5, 1.05, .1, .085, .32, .09, LINE, .3)), ...row(6, (u, i) => box(.45 + u * .6, .5 + (i % 2) * .1, .08, .1, .06, .05, PRINT, .3))],
  // E-commerce: a shop on a phone.
  () => [...trace([rounded(0, 1, 1.3, 2.35, .2)], 34, .07, .2, BLUE, .96), ...row(12, (u, i) => box((u - .5) * 1.06, 1.62, .1, .082, .42, .2, i % 2 ? SOFT : PAPER, .05)), ...row(24, (_, i) => { const t = Math.floor(i / 6); return box((t % 2 ? .28 : -.28) + (i % 6 - 2.5) * .075, t < 2 ? 1.05 : .52, 0, .05, .4, .08, t % 3 ? SOFT : PAPER); }), ...row(10, u => box((u - .5) * .92, .1, .04, .085, .17, .12, BLUE, .1))],
];
/** How much larger the object is than drawn above. */
const BIG = 1.2;
const biz = (front: number): Blade[] => {
  const yaw = Math.PI / 2 - angleOf(front), sin = Math.sin(yaw), cos = Math.cos(yaw), turned = ([x, y, z]: Vector): Vector => [x * cos + z * sin, y, z * cos - x * sin];
  return [...row(280, (_, i) => { const k = Math.floor(i / 40), f = (i % 40) / 39, on = k === front, a = (k + .06 + f * .88) / 7 * TAU, h = (on ? .8 : .5) + .16 * Math.sin(f * Math.PI); return { p: [Math.cos(a) * 2.95, h / 2 - .35, Math.sin(a) * 2.95], X: [-Math.sin(a), 0, Math.cos(a)], Y: UP, s: [.024, h, on ? .72 : .5], c: on ? BLUE : mix(SOFT, PALE, .45), g: on ? .1 : 0 }; }),
    ...OBJECTS[front]().map(b => { const [x, y, z] = turned(b.p); return { ...b, p: [x * BIG, y * BIG, z * BIG] as Vector, X: turned(b.X), Y: turned(b.Y), s: [b.s[0] * BIG, b.s[1] * BIG, b.s[2] * BIG] as Vector }; })];
};

// The five stages of a project: a plot, the plan, the outline, the building site, the open shop. The first 60 blades are always the edge of the plot.
const SW = 3.7, SH = 2.35, SD = 2.3;
const flat = (b: Blade): Blade => { const turn = ([x, y, z]: Vector): Vector => [x, z, -y]; return { ...b, p: turn(b.p), X: turn(b.X), Y: turn(b.Y) }; };
/** Bars along a list of edges in space. */
const wires = (edges: readonly [Vector, Vector][], n: number, w: number, c: Vector, g = 0): Blade[] => {
  const len = edges.map(([a, b]) => Math.hypot(...sub(b, a))), all = len.reduce((a, b) => a + b, 0);
  let left = n; return edges.flatMap(([a, b], i) => { const k = i === edges.length - 1 ? left : Math.max(1, Math.min(left - (edges.length - 1 - i), Math.round(n * len[i] / all))); left -= k; const way = sub(b, a), out = Math.abs(unit(way)[2]) > .9 ? UP : FRONT; return row(k, (_, j) => slat(add(a, way, (j + .06) / k), add(a, way, (j + .94) / k), out, w, w, c, g)); });
};
const plot = (): Blade[] => trace([[[-2.7, -2, 0], [2.7, -2, 0], [2.7, 1.9, 0], [-2.7, 1.9, 0], [-2.7, -2, 0]]], 60, .09, .08, SOFT, .72).map(flat);
const grass = (n: number, cols: number): Blade[] => row(n, (_, i) => { const rows = Math.ceil(n / cols), c = i % cols, r = Math.floor(i / cols); return { p: [((c + .5) / cols - .5) * 4.9, 0, ((r + .5) / rows - .5) * 3.4], X: [0, 0, 1], Y: SIDE, s: [.035, 4.9 / cols * .5, .03], c: PALE, g: 0 }; });
const open = (): Blade[] => [...shop(0, -.15, SW, SH, SD, [36, 36, 22, 40, 24]), ...row(20, u => slat([-1.35 + u * 2.7, SH + .08, .75], [-1.35 + u * 2.7, SH + .62 + .1 * Math.sin(u * Math.PI), .75], FRONT, .1, .16, PAPER))];
const STAGES: (() => Blade[])[] = [
  // Understand: an empty plot, and a marker on it.
  () => [...plot(), ...grass(200, 20), ...row(64, (_, i) => { const a = i / 64 * TAU, low = Math.max(0, -Math.sin(a)) ** 5; return radial(a, .42, .5 + low * .95, .07, .42, i % 2 ? BLUE : PAPER, .04); }).map(b => ({ ...b, p: add(b.p, [0, 2.15, 0]) })), ...row(36, (_, i) => { const a = i / 36 * TAU, r = i % 2 ? .55 : .85; return { ...flat(radial(a, r, .14, .08, .05, LINE, .1)), p: [Math.cos(a) * r, .06, Math.sin(a) * r] }; })],
  // Agree: the plan, drawn on the ground.
  () => [...plot(), ...trace([[[-1.85, -1.1, 0], [-1.85, 1.3, 0], [1.85, 1.3, 0], [1.85, -1.1, 0], [.55, -1.1, 0]], [[-.55, -1.1, 0], [-1.85, -1.1, 0]]], 116, .15, .14, BLUE, .96).map(flat), ...trace([curve(t => [-.55 + Math.cos(t) * 1.1, -1.1 + Math.sin(t) * 1.1, 0], 0, Math.PI / 2, 20), [[-.55, -1.1, 0], [-.55, 0, 0]]], 34, .08, .1, LINE, .7).map(flat), ...trace([rounded(1.25, .1, .6, 1.5, .1), rounded(-1.2, .8, .9, .5, .1), rounded(.1, .85, .9, .45, .1)], 74, .09, .1, SOFT, .9).map(flat), ...trace([[[-1.85, -1.55, 0], [1.85, -1.55, 0]], [[-1.85, -1.42, 0], [-1.85, -1.68, 0]], [[1.85, -1.42, 0], [1.85, -1.68, 0]], [[2.3, -1.1, 0], [2.3, 1.3, 0]], [[2.17, 1.3, 0], [2.43, 1.3, 0]], [[2.17, -1.1, 0], [2.43, -1.1, 0]]], 76, .05, .07, PAPER, .8).map(flat)],
  // Design: the outline of the shop.
  () => { const x = SW / 2, b = -.15 - SD / 2, f = -.15 + SD / 2, h = SH; return [...plot(),
    ...wires([[[-x, 0, f], [-x, h, f]], [[x, 0, f], [x, h, f]], [[-x, 0, b], [-x, h, b]], [[x, 0, b], [x, h, b]], [[-x, h, f], [x, h, f]], [[-x, h, b], [x, h, b]], [[-x, h, b], [-x, h, f]], [[x, h, b], [x, h, f]], [[-x, 0, b], [x, 0, b]], [[-x, 0, b], [-x, 0, f]], [[x, 0, b], [x, 0, f]], [[-x, 0, f], [x, 0, f]]], 150, .075, BLUE),
    ...wires([...row(7, u => [[-x + u * SW, h * .8, f], [-x + u * SW, h * .56, f + SD * .42]] as [Vector, Vector]), [[-x, h * .56, f + SD * .42], [x, h * .56, f + SD * .42]]], 60, .065, SOFT),
    ...wires([[[-1.35, h + .08, .75], [1.35, h + .08, .75]], [[-1.35, h + .7, .75], [1.35, h + .7, .75]], [[-1.35, h + .08, .75], [-1.35, h + .7, .75]], [[1.35, h + .08, .75], [1.35, h + .7, .75]]], 46, .065, PAPER),
    ...wires([[[-1.5, 0, f], [-1.5, h * .4, f]], [[-1.5, h * .4, f], [.5, h * .4, f]], [[.5, 0, f], [.5, h * .55, f]], [[1.45, 0, f], [1.45, h * .55, f]]], 44, .06, PAPER)]; },
  // Build: walls and half a roof. A crane brings the rest.
  () => { const shopNow = open(), rest: Blade[] = shopNow.map((b, i) => {
      if (i < 36) return { ...b, p: [-2.25 + (i % 6) * .03, .08 + Math.floor(i / 2) * .055, 1.45], X: FRONT, Y: SIDE, s: [.5, .75, .04] }; // the awning, still in a pile
      if (i >= 72 && i < 116) { const j = (i - 72) % 22, k = i < 94 ? 1 - j / 40 : .35 + .65 * Math.max(0, 1 - j / 14), h = Math.max(.3, b.s[1] * k); return { ...b, p: [b.p[0], h / 2, b.p[2]], s: [b.s[0], h, b.s[2]] }; }
      if (i >= 138 && i < 156) return { ...b, p: [2.2, .06 + (i - 138) * .06, 1.35], X: SIDE, Y: FRONT, s: [.55, .8, .045], c: LINE }; // the other half of the roof
      if (i >= 180) return { ...b, p: [b.p[0] * .55 + 1.1, b.p[1] + .55, .2], c: LINE, g: .1 }; // the sign, on the hook
      return b; });
    return [...plot(), ...rest,
      ...wires([[[-2.45, 0, -1.6], [-2.45, 4, -1.6]], [[-2.15, 0, -1.6], [-2.15, 4, -1.6]], ...row(9, (_, i) => [[i % 2 ? -2.15 : -2.45, i * .44, -1.6], [i % 2 ? -2.45 : -2.15, (i + 1) * .44, -1.6]] as [Vector, Vector]), [[-3, 4, -1.4], [1.7, 4, .1]], [[-2.3, 4.5, -1.6], [1.4, 4.05, 0]], [[-2.3, 4, -1.6], [-2.3, 4.5, -1.6]], [[1.1, 4, 0], [1.1, 3.6, .2]], [[1.1, 3.6, .2], [.45, 3.4, .2]], [[1.1, 3.6, .2], [1.75, 3.4, .2]]], 82, .08, PAPER),
      ...row(18, (_, i) => box(-.9 + (i % 6) * .2, .1 + Math.floor(i / 6) * .17, 1.72, .17, .14, .3, i % 2 ? BLUE : SOFT))]; },
  // Launch and improve: the shop is open, with goods, lamps and flags.
  () => [...plot(), ...open(), ...row(40, (_, i) => box(-1.4 + (i % 10) * .31, .95 + Math.floor(i / 10) * .3, -.9, .22, .22, .22, i % 3 ? LINE : PRINT, .3)), ...row(24, (_, i) => { const side = i < 12 ? -1 : 1, k = (i % 12); return k < 5 ? box(side * 2.3, .2 + k * .36, 1.35, .07, .34, .07, PAPER) : { ...radial((k - 5) / 7 * TAU, .03, .2, .1, .22, PRINT, .8), p: [side * 2.3 + Math.cos((k - 5) / 7 * TAU) * .13, 2.05 + Math.sin((k - 5) / 7 * TAU) * .13, 1.35] }; }),
    ...row(12, (_, i) => box(-1.62 + (i % 3) * .4, .19 + Math.floor(i / 6) * .37, 1.75 - Math.floor((i % 6) / 3) * .38, .34, .32, .34, i % 2 ? BLUE : LINE, .05)),
    ...trace([[[-.9, 3.35, .75], [-.2, 3.75, .75], [.25, 3.6, .75], [1.15, 4.3, .75]], [[.75, 4.32, .75], [1.17, 4.33, .75], [1.15, 3.9, .75]]], 24, .1, .14, BLUE, .94)],
];
// The seal: five parts, one for each part of the letter.
const stamp = (): Blade[] => [...row(300, (_, i) => { const k = Math.floor(i / 60), f = (i % 60) / 59, on = !!seal[k], a = Math.PI / 2 - (k + .05 + f * .9) / 5 * TAU; return radial(a, 1.95, (on ? .78 : .42) + (on ? .3 : .12) * Math.abs(Math.sin(f * Math.PI * 3)), on ? .055 : .035, on ? .4 : .15, on ? (i % 2 ? BLUE : PAPER) : PALE, on ? .08 : 0); }), ...row(60, (_, i) => radial(i / 60 * TAU, 1.72, .07, .13, .1, SOFT, 0))];
const envelope = (): Blade[] => [...row(150, u => slat([-2.4 + u * 4.8, -1.5, 0], [-2.4 + u * 4.8, 1.5, 0], FRONT, .026, .16, u * 150 % 2 < 1 ? BLUE : SOFT)), ...row(110, u => { const x = -2.4 + u * 4.8; return slat([x, 1.5, .16], [x, 1.42 - 1.7 * (1 - Math.abs(x) / 2.4), .16], FRONT, .036, .08, PAPER); }),
  ...trace([[[-2.4, -1.5, .2], [2.4, -1.5, .2], [2.4, 1.5, .2], [-2.4, 1.5, .2], [-2.4, -1.5, .2]]], 60, .07, .12, LINE, .92), ...row(40, (_, i) => ({ ...radial(i / 40 * TAU, .1, .36 + (i % 4 < 2 ? .06 : 0), .06, .14, LINE, .3), p: [Math.cos(i / 40 * TAU) * .3, -.22 + Math.sin(i / 40 * TAU) * .3, .3] }))];
const fixed: Record<string, Blade[]> = {};
const still = (key: string, make: () => Blade[]) => () => (fixed[key] ??= make());
const TOWNS: readonly { fit: readonly [number, number]; up: number }[] = [
  { fit: [4.3, 3.25], up: .3 }, { fit: [5.8, 3.2], up: .28 }, { fit: [7.4, 3.4], up: .26 }, { fit: [9, 3.75], up: .26 }, { fit: [10.2, 3.9], up: .28 }, { fit: [11.2, 4], up: .3 }, { fit: [11.2, 5.1], up: .24 },
];

const ALL = {
  hero: { fit: [8.3, 5.7], up: .27, yaw: -.36, make: still('hero', poster) },
  // One part of the circle for each need. Chosen parts reach out.
  circle: { fit: [6.7, 6.7], up: 0, make: () => still('circle' + circle.map(Number).join(''), () => Array.from({ length: N }, (_, i) => { const n = circle.length || 14, u = i / N * n, k = Math.floor(u), on = circle[k], f = u - k, a = Math.PI / 2 - (k + .06 + f * .88) / n * TAU; return radial(a, 2.3, on ? .92 : .42, .03, on ? .34 : .14, on ? BLUE : PALE, on ? .06 : 0); }))() },
  // One shop that grows. Every blade keeps its place, so what was built stays; blades not needed yet lie on the ground.
  ...(Object.fromEntries(TOWNS.map((size, i) => [`town${i + 1}`, { ...size, make: still(`town${i + 1}`, () => town(i + 1)) }])) as Record<`town${1 | 2 | 3 | 4 | 5 | 6 | 7}`, Form>),
  // One shop, built in five stages.
  ...(Object.fromEntries(STAGES.map((make, i) => [`stage${i + 1}`, { fit: [6.5, 5.9], up: .38, yaw: -.5, make: still(`stage${i + 1}`, () => make().map(b => ({ ...b, p: sub(b.p, [0, 1.75, 0]) }))) }])) as unknown as Record<`stage${1 | 2 | 3 | 4 | 5}`, Form>),
  ring: { fit: [9.8, 5.6], up: .42, get yaw() { return Math.PI / 2 - angleOf(wheel.part); }, make: () => still('ring' + wheel.part, () => biz(wheel.part))() },
  // The seal on the letter, and the envelope it leaves in.
  seal: { fit: [6.5, 6.5], up: 0, make: () => still('seal' + [0, 1, 2, 3, 4].map(k => Number(!!seal[k])).join(''), stamp)() },
  mail: { fit: [6.2, 4.6], up: .16, yaw: -.42, make: still('mail', envelope) },
} satisfies Record<string, Form>;
export type FormName = keyof typeof ALL;
export const FORMS: Record<FormName, Form> = ALL;
