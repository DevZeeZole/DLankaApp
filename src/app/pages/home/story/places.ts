import type { ModuleSlug, SolutionSlug } from '../../../content/catalog';
import { BLUE, Blade, FRONT, Form, LINE, PAPER, PRINT, SIDE, SOFT, TAU, UP, Vector, add, box, curve, radial, rounded, row, slat, trace } from './forms';
import { frame, lines, sheet, turned } from './objects';

/** The objects of the pages about Biz360, the industries, our writing and the reviews. Each has 360 blades, like all the others. */
type Name = ModuleSlug | SolutionSlug | 'journal' | 'work';

const lit = (list: Blade[], g: number): Blade[] => list.map((b) => ({ ...b, g }));
const round = (x: number, y: number, r: number, z = 0): Vector[] => curve((t) => [x + Math.cos(t) * r, y + Math.sin(t) * r, z], 0, TAU, 40);
/** Teeth and gaps around a hub. n is a multiple of twelve. */
const gear = (x: number, y: number, r: number, n: number, c: Vector, z = 0): Blade[] => row(n, (_, i) => ({ ...radial(i / n * TAU, 0, 1, TAU * r / n * .62, .6, c, .04), s: [TAU * r / n * .62, r * (i % 12 < 6 ? .62 : .42), .6], p: [x + Math.cos(i / n * TAU) * r * (i % 12 < 6 ? .74 : .64), y + Math.sin(i / n * TAU) * r * (i % 12 < 6 ? .74 : .64), z] }));
const wheel = (x: number, y: number, r: number, n: number, z: number, c: Vector): Blade[] => row(n, (_, i) => ({ ...radial(i / n * TAU, 0, r, TAU * r / n * .7, .3, c, .05), p: [x + Math.cos(i / n * TAU) * r * .55, y + Math.sin(i / n * TAU) * r * .55, z], s: [TAU * r / n * .7, r * .9, .3] }));

/** Five stars. The first ones shine. */
const stars = (shine: number): Blade[] => row(5, (_, k) => {
  const R = [.72, .84, 1.04, .84, .72][k], at: Vector = [(k - 2) * 1.34, .38 - .16 * (k - 2) ** 2, .5 - .25 * Math.abs(k - 2)], on = k < shine;
  // How far the edge of a star is from its middle, in this direction.
  const edge = (a: number): number => { const p = ((a / TAU * 5 - 1.25) % 1 + 1) % 1, f = Math.min(p, 1 - p) * 2, step = TAU / 10, inner = R * .45, t = f * step; return (R * inner * Math.sin(step)) / (R * Math.sin(t) + inner * Math.sin(step - t)); };
  return row(72, (_, i) => { const a = (i + .5) / 72 * TAU, len = edge(a); return { ...radial(a, .02, len, .055 + len * .02, on ? .4 : .22, on ? (i % 2 ? LINE : BLUE) : SOFT, on ? .2 : 0), p: add(at, [Math.cos(a) * len / 2, Math.sin(a) * len / 2, 0]) }; });
}).flat();

const THINGS: Record<Name, { up: number; yaw: number; fit?: readonly [number, number]; make(): Blade[] }> = {
  // A till: the drawer, the keys, a screen, and the receipt on its way out.
  'point-of-sale': { up: .24, yaw: -.45, make: () => [...sheet(0, -1.35, 3.6, 1, 0, 60, BLUE, .02, 1.6), ...row(24, (_, i) => box(-1.45 + (i % 6) * .3, -.98 - Math.floor(i / 6) * .22, .86, .22, .15, .16, i % 6 === 5 ? PRINT : LINE, .16)),
    ...sheet(0, -2.1, 3.9, .34, .15, 36, SOFT, 0, 1.8), ...sheet(.95, .85, 1.75, 3.2, -.1, 72, PAPER, .02, .12), ...lines(.25, 2.15, 1.4, .02, 8, 9, .32, PRINT, .3),
    ...frame(-1.15, .5, 1.7, 1.25, .1, 48, LINE), ...sheet(-1.15, .5, 1.4, .95, .1, 36, BLUE, .1), ...row(12, (u) => box(-1.15, -.8 + u * .6, .1, .3, .05, .2, SOFT))] },
  // A rack in the store room, with room for the next delivery.
  inventory: { up: .22, yaw: -.55, make: () => [...[-2.35, 2.35].flatMap((x) => [-.6, .6].flatMap((z) => row(12, (u) => box(x, -2.1 + u * 4.2, z, .13, .34, .13, LINE, .05)))), ...[-2.15, -.65, .85].flatMap((y) => row(24, (u) => box(-2.2 + u * 4.4, y, 0, .15, .08, 1.35, SOFT))),
    ...row(20, (_, i) => { const [k, y] = i < 9 ? [i, -2.1] : i < 16 ? [i - 9, -.6] : [i - 16, .9], c = k % 5, up = Math.floor(k / 5); return sheet(-1.8 + c * .9 + (i > 15 ? .45 : 0), y + .33 + up * .63, .76, .58, .05, 12, [BLUE, PAPER, LINE][(i + up) % 3], i % 3 === 2 ? .12 : .03, 1); }).flat()] },
  // Bars that rise, and the way they point.
  sales: { up: .24, yaw: -.5, make: () => [...row(8, (_, k) => { const h = .55 + k * .34 + .3 * Math.sin(k * 1.9); return row(3, (_, d) => sheet(-2.3 + k * .64, h / 2 - 2.1, .5, h, (d - 1) * .42, 12, k > 5 ? LINE : k % 2 ? PAPER : BLUE, k > 5 ? .12 : .03, .3)).flat(); }).flat(),
    ...lit(trace([[[-2.5, -.5, .5], [-1.1, .35, .5], [0, .1, .5], [2.35, 2.15, .5]]], 58, .14, .2, PRINT, .92), .3), ...lit(trace([[[1.6, 2.28, .5], [2.45, 2.25, .5], [2.42, 1.4, .5]]], 14, .16, .2, PRINT, 1), .3)] },
  // Two gears turn a belt.
  production: { up: .14, yaw: -.45, make: () => [...gear(-1, .75, 1.75, 168, BLUE), ...gear(1.55, 1.2, 1.1, 108, LINE, .1), ...trace([rounded(0, -2.05, 5.4, .6, .29)], 60, .16, 1.1, SOFT, .8), ...[-1.5, 1.1].flatMap((x, k) => sheet(x, -1.35, .8, .72, .1, 12, k ? PAPER : PRINT, k ? .04 : .22, .8))] },
  // A month with one pay day in it, and what is paid.
  payroll: { up: .16, yaw: -.45, make: () => [...row(35, (_, d) => { const day = d === 24; return sheet((d % 7 - 3) * .7, 1.05 - Math.floor(d / 7) * .62, .56, .48, day ? .42 : 0, 8, day ? PRINT : d % 7 > 4 ? SOFT : PAPER, day ? .34 : .03, day ? .3 : .16); }).flat(),
    ...sheet(0, 1.9, 4.9, .55, .04, 44, BLUE, .05, .3), ...[0, 1, 2].flatMap((k) => row(12, (_, i) => i < 5 + k * 3 || k === 2 ? box(1.2 + k * .72, -2.2 + i * .1, 1.15, .6, .07, .6, LINE, .14) : box(1.2 + (i % 2) * .72, -2.24, 1.8 + (i % 3) * .2, .3, .05, .12, SOFT)))] },
  // Three cheques, and the day each may go to the bank.
  accounts: { up: .16, yaw: -.45, make: () => [...[0, 1, 2].flatMap((k) => { const x = -.55 + k * .45, y = .95 - k * .85, z = -.9 + k * .9; return [...sheet(x, y, 3.8, 1.75, z, 60, [SOFT, BLUE, PAPER][k], .02), ...lines(x - 1.6, y + .5, 2, z + .1, 3, 8, .32, PRINT, .28), ...row(10, (u) => box(x + .95 + u * .7, y + .15, z + .1, .065, .42, .1, LINE, .28)), ...row(6, (u, i) => box(x + .7 + u * .95, y - .5 + (i % 2) * .1, z + .1, .16, .07, .1, PRINT, .28))]; }),
    ...lit(trace([round(2.05, 1.45, .82, .6)], 44, .16, .3, LINE, .9), .1), ...lit(trace([[[2.05, 1.98, .7], [2.05, 1.45, .7], [2.42, 1.3, .7]]], 16, .12, .2, PRINT, 1), .3)] },
  // The shop on a phone, and the parcel it sends.
  'e-commerce': { up: .16, yaw: -.5, make: () => [...sheet(-.75, 0, 2.2, 4.2, -.12, 60, PAPER, 0, .12), ...trace([rounded(-.75, 0, 2.4, 4.4, .34)], 72, .13, .34, LINE, .96), ...row(24, (u, i) => slat([-1.8 + u * 2.1, 1.75, .1], [-1.8 + u * 2.1, 1.15, .75], [0, .8, .6], .075, .06, i % 4 < 2 ? BLUE : PRINT, i % 4 < 2 ? .04 : .18)),
    ...[[-1.25, .45], [-.25, .45], [-1.25, -.6], [-.25, -.6]].flatMap(([x, y], k) => sheet(x, y, .84, .86, .1, 24, k % 3 ? SOFT : BLUE, .05, .16)), ...sheet(-.75, -1.6, 1.85, .4, .15, 24, LINE, .24, .2), ...sheet(1.75, -1.35, 1.75, 1.45, .8, 60, BLUE, .06, 1.4), ...row(24, (u) => box(1.75, -2.06 + u * 1.42, 1.54, .34, .05, .08, PRINT, .3))] },

  // A shop with its goods on show.
  retail: { up: .24, yaw: -.5, make: () => [...row(36, (u, i) => slat([-2.45 + u * 4.9, 1.55, .3], [-2.45 + u * 4.9, .75, 1.6], [0, .8, .6], .105, .07, i % 4 < 2 ? BLUE : PRINT, i % 4 < 2 ? .03 : .16)), ...[-2.4, 2.4].flatMap((x) => row(12, (u) => box(x, -2.05 + u * 2.75, 1.55, .12, .22, .12, LINE, .06))),
    ...sheet(0, -1.6, 3.9, .95, 1.2, 48, PAPER, .02, .5), ...[-.75, 0, .72].flatMap((y) => row(16, (u) => box(-2.2 + u * 4.4, y, -.75, .23, .07, .5, SOFT))), ...[-.75, 0, .72].flatMap((y, r) => row(20, (u, i) => box(-2.1 + u * 4.2, y + .26 + (i % 3) * .03, -.72, .16, .4 + (i % 3) * .06, .3, [LINE, BLUE, PRINT][(Math.floor(i / 4) + r) % 3], .12))),
    ...row(24, (_, i) => box(-1.55 + Math.floor(i / 4) * .62, -1.02 + (i % 4) * .08, 1.2, .46, .06, .4, i % 8 < 4 ? LINE : PRINT, .14)), ...sheet(0, 2, 2.9, .62, .35, 36, LINE, .18, .2), ...row(36, (u) => box(-2.4 + u * 4.8, -2.15, .4, .09, .05, 2.6, SOFT)), ...[-2.4, 2.4].flatMap((x) => row(24, (u) => slat([x, -2.05, -.95 + u * 2.2], [x, 1.5 - u * .5, -.95 + u * 2.2], SIDE, .05, .06, SOFT)))] },
  // A factory, and what comes out of it.
  manufacturing: { up: .24, yaw: -.5, make: () => [...row(108, (u) => { const k = Math.min(2.999, u * 3), f = k % 1; return slat([-2.6 + u * 4.1, -1.9, -.2], [-2.6 + u * 4.1, .25 + f * .95, -.2], FRONT, .025, .2, Math.floor(k) % 2 ? PAPER : BLUE, .03); }), ...row(60, (_, i) => { const k = Math.floor(i / 20), f = (i % 20) / 19, x = -2.6 + (k + f * .97) * 1.37; return slat([x, .28 + f * .95, -.25], [x, .28 + f * .95, -1.7], UP, .05, .06, LINE, .05); }),
    ...[-2.1, -1.3].flatMap((x, k) => row(18, (u) => box(x, .7 + u * (1.5 - k * .35), -1.1, .4, .06, .4, k ? SOFT : PRINT, k ? .04 : .14))), ...trace([rounded(.95, -1.95, 4, .4, .19, 1.05)], 60, .12, .8, SOFT, .8), ...[-.5, .5, 1.5, 2.5].flatMap((x, k) => sheet(x, -1.42, .62, .56, 1.05, 12, [PRINT, LINE, BLUE, PRINT][k], k === 2 ? .06 : .2, .6)),
    ...gear(-1.25, -.7, .85, 48, LINE, .25)] },
  // A van on its route, and the shop it goes to.
  distribution: { up: .2, yaw: -.5, make: () => [...sheet(-.75, -.45, 3, 2.1, 0, 108, BLUE, .03, 1.5), ...row(60, (u) => { const x = .85 + u * 1.35, h = u < .45 ? 1.65 : 1.65 - (u - .45) * 1.35; return slat([x, -1.5, 0], [x, -1.5 + h, 0], FRONT, .018, 1.4, LINE, .06); }), ...row(12, (u) => slat([1.05 + u * .5, -.6, .76], [1.05 + u * .5, -.05, .76], FRONT, .036, .06, PAPER)),
    ...[-1.45, -.45, 1.55].flatMap((x) => wheel(x, -1.62, .44, 24, .78, PRINT)), ...trace([[[-2.9, -2.15, 1], [2.9, -2.15, 1]], [[-2.9, -2.15, -.9], [2.9, -2.15, -.9]]], 60, .1, .16, SOFT, .6),
    ...row(48, (_, i) => { const a = i / 48 * TAU, low = Math.max(0, -Math.sin(a)) ** 5; return { ...radial(a, .24, .36 + low * .7, .055, .3, i % 2 ? PRINT : LINE, .28), p: add(radial(a, .24, .36 + low * .7, 0, 0, LINE, 0).p, [2.05, 1.55, 0]) }; })] },
  // A cart, full.
  'online-stores': { up: .22, yaw: -.5, make: () => { const at = (u: number, y: number): number => (y > 0 ? -1.75 : -1.3) + u * (y > 0 ? 3.7 : 2.95);
    return [...[-.75, .75].flatMap((z) => row(36, (u) => slat([at(u, -1), -1.05, z * .85], [at(u, 1), .75, z], FRONT, .04, .07, BLUE, .04))), ...[0, 1].flatMap((u) => row(18, (v) => slat([at(u, -1), -1.05, (v - .5) * 1.25], [at(u, 1), .75, (v - .5) * 1.5], SIDE, .04, .07, PAPER, .04))),
      ...lit(trace([[[-2.75, 1.3, .75], [-2.1, 1.3, .75], [-1.35, -1.35, .75], [1.7, -1.35, .75]]], 36, .13, .18, LINE, .94), .12), ...trace([[[at(0, 1), .8, .78], [at(1, 1), .8, .78]], [[at(0, 1), .8, -.78], [at(1, 1), .8, -.78]]], 36, .1, .14, LINE, .95), ...[-.85, 1.25].flatMap((x) => wheel(x, -1.8, .36, 18, .7, PRINT)),
      ...[[-1.05, .75, 1], [-.02, 1, 1.5], [1.05, .7, 1.1], [.45, .55, .7]].flatMap(([x, w, h], k) => sheet(x, h / 2 + .1, w, h, k === 3 ? .5 : -.1, 18, [PRINT, LINE, SOFT, PRINT][k], k === 2 ? .06 : .2, .7)), ...row(36, (u) => slat([at(u, -1), -1.08, -.6], [at(u, -1), -1.08, .6], UP, .05, .06, SOFT)),
      ...[.45, .8, 1.15].flatMap((r) => lit(trace([curve((t) => [2.05 + Math.cos(t) * r, 1.15 + Math.sin(t) * r, 0], -.1, 1.5, 20)], 12, .13, .16, LINE, .9), .28))]; } },

  // An open book, and a pen.
  journal: { up: .3, yaw: -.35, make: () => { const bend = (x: number): number => .62 * Math.sin(Math.min(1, Math.abs(x) / 2.6) * Math.PI) - Math.abs(x) * .12;
    return [...row(180, (u) => { const x = -2.6 + u * 5.2; return { ...box(x, 0, bend(x), .02, 3.3, .2, Math.abs(x) < .07 ? LINE : u < .5 ? BLUE : PAPER, .02) }; }), ...row(108, (_, i) => { const page = i < 54 ? -1 : 1, k = Math.floor((i % 54) / 9), f = (i % 9) / 8, x = page < 0 ? -2.3 + f * 1.8 * (k % 3 === 2 ? .6 : 1) : .5 + f * 1.8 * (k % 3 === 1 ? .7 : 1); return box(x, (page < 0 ? 1.15 : .05) - k * (page < 0 ? .42 : .26), bend(x) + .16, .18, .09, .08, PRINT, .26); }),
      ...row(36, (u) => { const x = .5 + u * 1.75; return box(x, .85, bend(x) + .16, .032, 1.05 * (.5 + .5 * Math.abs(Math.sin(u * 5))), .1, LINE, .2); }), ...lit(turned(row(36, (u) => box(0, -1.4 + u * 2.8, 0, u < .16 ? .04 + u : .2, .07, .2, u < .16 ? PRINT : u > .85 ? SOFT : LINE)), -.55, [2.15, -.75, 1.5]), .16)]; } },
  // A case with the papers of the last project looking out.
  work: { up: .2, yaw: -.5, make: () => [...sheet(0, -.65, 4.7, 2.7, 0, 120, BLUE, .02, 1.3), ...frame(0, -.65, 4.9, 2.9, .68, 72, LINE, .13), ...sheet(0, -.45, 4.6, .24, .7, 36, PRINT, .22), ...lit(trace([[[-.85, .75, .1], [-.85, 1.35, .1], [-.7, 1.5, .1], [.7, 1.5, .1], [.85, 1.35, .1], [.85, .75, .1]]], 36, .2, .34, LINE, .95), .08),
    ...[-1.35, 1.35].flatMap((x) => sheet(x, -.45, .5, .62, .82, 12, PAPER, .05, .14)), ...turned(sheet(0, 0, 1.5, 1.9, -.35, 36, PAPER, .05), .16, [-1.55, 1.2, 0]), ...turned(sheet(0, 0, 1.5, 1.6, -.35, 36, PRINT, .16), -.14, [1.6, 1.15, 0])] },
};

const made: Record<string, Blade[]> = {};
const still = (name: string, make: () => Blade[]) => () => (made[name] ??= make());

/** "stars-3" is a rating of three. */
export const PLACES: Record<string, Form> = Object.fromEntries([
  ...(Object.keys(THINGS) as Name[]).map((name): [string, Form] => { const { fit = [6.2, 5.2], up, yaw, make } = THINGS[name]; return [name, { fit, up, yaw, make: still(name, make) }]; }),
  ...row(6, (_, k): [string, Form] => [`stars-${k}`, { fit: [7, 3.4], up: .1, yaw: -.2, make: still(`stars-${k}`, () => stars(k)) }]),
]);
