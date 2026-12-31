import type { ServiceSlug } from '../../../content/catalog';
import { BLUE, Blade, FRONT, Form, LINE, N, PALE, PAPER, PRINT, SIDE, SOFT, TAU, UP, Vector, add, box, cross, curve, mix, radial, rounded, row, slat, trace, unit } from './forms';

/**
 * One object for each service, from the same 360 blades. Five parts of 72 blades follow each other in the list,
 * one for each thing the client receives, so an object can lie in pieces and be put together part by part.
 */
const PARTS = 5, SIZE = N / PARTS;
interface Thing { up: number; yaw: number; fit?: readonly [number, number]; make(): Blade[] }

/** A sheet of upright slats. */
export const sheet = (x: number, y: number, w: number, h: number, z: number, n: number, c: Vector, g = 0, d = .1): Blade[] => row(n, (_, i) => box(x + ((i + .5) / n - .5) * w, y, z, w / n * .62, h, d, c, g));
export const frame = (x: number, y: number, w: number, h: number, z: number, n: number, c: Vector, t = .1): Blade[] => trace([rounded(x, y, w, h, .16, z)], n, t, .18, c, .95);
export const lines = (x: number, y: number, w: number, z: number, count: number, each: number, gap: number, c: Vector, g = 0): Blade[] => row(count, (_, k) => row(each, (_, i) => box(x + ((i + .5) / each) * w * (k % 2 ? .72 : 1), y - k * gap, z, w / each * .8, .1, .1, c, g))).flat();
/** Ribs across a closed way, like the links of a chain. */
const ribs = (way: Vector[], n: number, size: number, c: (i: number) => Vector, side: Vector): Blade[] => trace([way], n, size, size, BLUE, .62).map((b, i) => ({ ...b, X: unit(cross(b.Y, side)), c: c(i) }));
export const turned = (list: Blade[], a: number, at: Vector): Blade[] => { const turn = ([x, y, z]: Vector): Vector => [x * Math.cos(a) - y * Math.sin(a), x * Math.sin(a) + y * Math.cos(a), z]; return list.map((b) => ({ ...b, p: add(turn(b.p), at), X: turn(b.X), Y: turn(b.Y) })); };

const THINGS: Record<ServiceSlug, Thing> = {
  // A program window. The last block is just being added.
  'custom-software': { up: .16, yaw: -.5, make: () => [...frame(0, .1, 5, 3.7, 0, 72, LINE), ...sheet(0, 1.55, 4.6, .36, .06, 40, BLUE), ...row(32, (u) => box(-1.95, 1.15 - u * 2.6, .06, .72, .05, .1, SOFT)),
    ...row(72, (u) => { const h = .3 + 1.05 * u + .22 * Math.sin(u * 13); return box(-1.3 + u * 2.35, -.3 + h / 2, .12, .024, h, .2, u > .66 ? LINE : BLUE, .04); }), ...lines(-1.3, -.7, 2.3, .1, 4, 18, .27, SOFT),
    ...sheet(1.9, -.75, 1.25, 1.25, 1, 72, LINE, .16, 1.1)] },
  // The seven modules of Biz360 in one ring.
  'business-systems': { up: .42, yaw: 0, make: () => row(N, (_, i) => { const k = Math.floor(i / N * 7), f = i / N * 7 - k, a = (k + .06 + f * .88) / 7 * TAU, h = [1.1, 1.6, 1.25, 1.9, 1.35, 1, 1.7][k] + .18 * Math.sin(f * Math.PI); return { p: [Math.cos(a) * 2.45, h / 2 - .8, Math.sin(a) * 2.45], X: [-Math.sin(a), 0, Math.cos(a)], Y: UP, s: [.03, h, .62], c: [BLUE, LINE, SOFT][k % 3], g: .04 }; }) },
  // A product in a box, the months that come round, and the people who subscribe.
  'saas-products': { up: .3, yaw: -.45, make: () => [...sheet(0, .15, 1.8, 1.6, 0, 108, BLUE, .02, 1.8), ...row(36, (u) => box(-.9 + u * 1.8, 1.02, 0, .032, .14, .5, PRINT, .3)),
    ...trace([curve((t) => [Math.cos(t) * 2.55, -1.15, Math.sin(t) * 1.75], .35, TAU - .25, 90)], 132, .16, .16, LINE, .8), ...row(12, (u, i) => box(2.5 + (i % 2 ? .22 : -.22) * (1 - u), -1.15, -.55 + u * .34, .3 * (1 - u) + .06, .12, .1, PRINT, .3)),
    ...row(6, (_, k) => { const a = k / 6 * TAU + .5, x = Math.cos(a) * 2.55, z = Math.sin(a) * 1.75; return [...row(5, (_, i) => ({ ...radial(i / 5 * TAU, .02, .12, .13, .2, PRINT, .25), p: [x + Math.cos(i / 5 * TAU) * .08, -.28 + Math.sin(i / 5 * TAU) * .08, z] })), ...row(7, (u) => box(x - .2 + u * .4, -.78, z, .045, .62 - .3 * Math.abs(u - .5), .2, SOFT, .06))]; }).flat()] },
  // A megaphone, and how far it carries.
  'digital-marketing': { up: .12, yaw: -.35, make: () => [...row(144, (_, i) => { const a = i / 144 * TAU, out = [0, Math.cos(a), Math.sin(a)]; return slat(add([-1.5, 0, 0], out, .34), add([.55, 0, 0], out, 1.45), out, .055, .07, i % 2 ? BLUE : PAPER, .05); }),
    ...row(40, (_, i) => { const a = i / 40 * TAU, out = [0, Math.cos(a), Math.sin(a)]; return slat(add([-2.2, 0, 0], out, .42), add([-1.5, 0, 0], out, .42), out, .05, .08, LINE, .06); }), ...row(32, (u) => slat([-1.75 + u * .45, -.4, 0], [-1.95 + u * .45, -1.7, 0], FRONT, .016, .4, SOFT)),
    ...[1.05, 1.6, 2.15].flatMap((r, k) => trace([curve((t) => [.45 + Math.cos(t) * r, Math.sin(t) * r * 1.05, 0], -.72, .72, 30)], [34, 48, 62][k], .14, .22, k > 1 ? LINE : PRINT, .74).map((b) => ({ ...b, g: .3 - k * .08 })))].map((b) => ({ ...b, p: add(b.p, [-.1, .2, 0]) })) },
  // Five colour cards that open like a fan.
  'brand-identity': { up: .1, yaw: -.3, make: () => [PAPER, BLUE, SOFT, LINE, PRINT].flatMap((c, k) => turned(row(72, (u) => box(0, .55 + u * 3.3, k * .14, 1.15, .03, .1, u < .2 && u > .06 ? (k > 2 ? PAPER : PRINT) : c, .05)), (2 - k) * .36, [0, -2.25, 0])) },
  // One idea that reaches every channel.
  'creative-campaigns': { up: .1, yaw: -.25, make: () => [...row(18, (_, m) => row(8, (_, k) => { const at = (t: number): Vector => { const y = 1.55 - t * 2.35, r = t < .55 ? 1.18 * Math.sqrt(Math.max(.02, 1 - ((t - .5) / .5) ** 2)) : 1.18 - (t - .55) * 1.5, a = m / 18 * TAU; return [Math.cos(a) * r, y, Math.sin(a) * r]; }; return slat(at(k / 8), at((k + .9) / 8), [Math.cos(m / 18 * TAU), 0, Math.sin(m / 18 * TAU)], .1, .05, m % 2 ? LINE : PRINT, .16); })).flat(),
    ...row(72, (_, i) => { const k = i % 6, a = Math.floor(i / 6) / 12 * TAU; return { p: [Math.cos(a) * .46, -.95 - k * .15, Math.sin(a) * .46], X: UP, Y: [-Math.sin(a), 0, Math.cos(a)], s: [.09, .24, .1], c: k % 2 ? BLUE : PAPER, g: 0 }; }),
    ...row(144, (_, i) => { const k = Math.floor(i / 12), a = -.42 + k / 11 * (Math.PI + .84), f = i % 12; return radial(a, 1.65 + f * .085, .07, .2 - f * .008, .16, f > 7 ? LINE : BLUE, .1 + f * .015); }).map((b) => ({ ...b, p: add(b.p, [0, .4, 0]) }))] },
  // A shop window in the browser.
  'websites-and-stores': { up: .16, yaw: -.45, make: () => [...frame(0, -.1, 4.8, 3.7, 0, 72, LINE), ...row(72, (_, i) => { const x = -2.4 + (i + .5) / 72 * 4.8, dark = Math.floor(i / 6) % 2; return slat([x, 1.75, .1], [x, 1.05, 1], [0, .8, .6], .052, .06, dark ? BLUE : PRINT, dark ? .02 : .16); }),
    ...[-1.45, 0, 1.45].flatMap((x, k) => sheet(x, .05, 1.15, 1.25, .1, 36, [BLUE, SOFT, PAPER][k], .03, .16)), ...[-1.45, 0, 1.45].flatMap((x) => lines(x - .55, -.85, 1.1, .1, 2, 6, .2, SOFT)),
    ...sheet(1.1, -1.5, 1.85, .46, .35, 44, LINE, .25, .22), ...trace([[[1.75, -1.55, .9], [2.55, -1.85, .9], [2.15, -1.98, .9], [2.0, -2.35, .9], [1.75, -1.55, .9]]], 28, .12, .2, PRINT, .95).map((b) => ({ ...b, g: .3 }))] },
  // An app, and the messages it sends.
  'mobile-apps': { up: .14, yaw: -.5, make: () => [...sheet(0, 0, 2.05, 4.1, -.1, 72, PAPER, 0, .12), ...trace([rounded(0, 0, 2.25, 4.3, .34)], 72, .12, .34, LINE, .96), ...sheet(0, 1.2, 1.7, .95, .12, 48, BLUE, .05, .14), ...row(24, (u) => box(-.75 + u * 1.5, .32 + .18 * Math.sin(u * 8), .14, .05, .2 + u * .25, .1, LINE, .1)),
    ...lines(-.78, -.25, 1.55, .12, 6, 12, .28, SOFT), ...sheet(-2, .85, 1.35, .7, .8, 36, LINE, .2, .16), ...sheet(2, -.35, 1.35, .7, .8, 36, PRINT, .2, .16)] },
  // From the sketch to the finished screen, sheet behind sheet.
  'ui-ux-design': { up: .2, yaw: -.6, fit: [6.9, 5.4], make: () => [...frame(-.75, .65, 3.5, 2.5, -1.3, 72, SOFT, .07), ...frame(-.1, .1, 3.5, 2.5, 0, 72, BLUE, .09), ...frame(.55, -.45, 3.5, 2.5, 1.3, 72, LINE, .11),
    ...sheet(-.25, -.2, 1.45, 1.1, 1.35, 36, BLUE, .05), ...lines(.75, .15, 1.2, 1.35, 4, 6, .3, SOFT), ...sheet(-.45, -1.25, 1, .34, 1.4, 12, PRINT, .2),
    ...trace([[[1.35, -.95, 1.9], [2.75, -1.45, 1.9], [2.1, -1.7, 1.9], [1.8, -2.35, 1.9], [1.35, -.95, 1.9]]], 48, .13, .24, PRINT, .96).map((b) => ({ ...b, g: .3 })), ...row(24, (u) => box(1.6 + u * .6, -1.4 - u * .12, 1.9, .03, .42 - u * .3, .16, PRINT, .3))] },
  // Three links of one chain.
  'integrations-and-automation': { up: .2, yaw: -.45, make: () => [...ribs(rounded(-1.7, 0, 2.6, 1.7, .8), 120, .34, (i) => i % 2 ? BLUE : PAPER, FRONT), ...ribs(rounded(0, 0, 2.4, 1.7, .8).map(([x, y]) => [x, 0, y]), 120, .34, (i) => i % 2 ? LINE : PRINT, UP).map((b) => ({ ...b, g: .1 })), ...ribs(rounded(1.7, 0, 2.6, 1.7, .8), 120, .34, (i) => i % 2 ? BLUE : SOFT, FRONT)] },
  // A compass.
  'technology-consulting': { up: .12, yaw: -.4, make: () => [...row(144, (_, i) => radial(i / 144 * TAU, 1.95, .34, .05, .5, i % 2 ? BLUE : PAPER, .03)), ...row(72, (_, i) => radial(i / 72 * TAU, i % 9 ? 1.6 : 1.38, i % 9 ? .16 : .38, i % 9 ? .035 : .09, .1, i % 9 ? SOFT : LINE, i % 9 ? 0 : .15)),
    ...turned(row(72, (u, i) => box(0, -1.35 + u * 2.7, .25, .5 * (1 - Math.abs(u - .5) * 2) + .03, .03, .12, i > 35 ? PRINT : SOFT, i > 35 ? .3 : .02)), -.6, [0, 0, 0]), ...row(24, (_, i) => radial(i / 24 * TAU, .02, .2, .05, .4, PAPER, 0, .3)),
    ...row(4, (_, k) => row(12, (u) => { const a = k * Math.PI / 2; return { ...radial(a, 2.42 + u * .3, .03, .34 * (1 - u) + .03, .3, LINE, .15) }; })).flat()] },
  // Figures as a landscape, and the line that explains them.
  'ai-and-data': { up: .38, yaw: -.55, make: () => [...row(288, (_, i) => { const c = i % 24, r = Math.floor(i / 24), x = (c - 11.5) * .2, z = (r - 5.5) * .27, h = .22 + 2.1 * Math.exp(-((x - .9) ** 2 + (z + .3) ** 2) / .75) + 1.15 * Math.exp(-((x + 1.35) ** 2 + (z - .35) ** 2) / .45) + .12 * Math.sin(c * 1.7 + r); return box(x, h / 2 - 1.5, z, .115, h, .17, mix(PAPER, LINE, Math.min(1, h / 2.1)), h > 1.7 ? .16 : .02); }),
    ...trace([[[-2.5, -.35, .4], [-1.35, .45, .4], [-.4, -.1, .4], [.9, 1.45, .4], [2.4, 2, .4]]], 72, .1, .14, PRINT, .8).map((b) => ({ ...b, g: .32 }))] },
  // A cloud, and the lock in front of it.
  'cloud-and-security': { up: .14, yaw: -.4, make: () => { const puffs = [[-1.55, 0, .75], [-.45, .5, 1.15], [.85, .25, .95], [1.75, -.1, .6]];
    return [...[-.5, 0, .5].flatMap((z, k) => row(72, (u) => { const x = -2.3 + u * 4.6, top = Math.max(...puffs.map(([c, y, r]) => Math.abs(x - c) < r ? y + Math.sqrt(r * r - (x - c) ** 2) : -.6)), s = 1 - Math.abs(z) * .3; return slat([x * s, -.1, z], [x * s, .55 + Math.max(-.3, top) * s, z], FRONT, .04, .2, [PAPER, BLUE, LINE][k], .05); })),
      ...sheet(0, -1.25, 1.7, 1.3, 1, 60, PRINT, .12, .5), ...row(12, (_, i) => box((i % 2 ? .05 : -.05), -1.1 - Math.floor(i / 2) * .07, 1.3, .1 - Math.floor(i / 6) * .03, .06, .1, PAPER)), ...trace([curve((t) => [Math.cos(t) * .55, -.55 + Math.sin(t) * .7, 1], 0, Math.PI, 30)], 72, .17, .3, LINE, .8).map((b) => ({ ...b, g: .1 }))]; } },
  // A shield, and someone who keeps coming round.
  'support-and-care': { up: .14, yaw: -.4, fit: [6, 5.5], make: () => { const low = (x: number) => -1.95 + 2.5 * (Math.abs(x) / 1.6) ** 2.4, high = (x: number) => 1.55 + .22 * Math.cos(x / 1.6 * Math.PI);
    return [...row(144, (u, i) => { const x = -1.55 + u * 3.1; return slat([x, low(x), 0], [x, high(x), 0], FRONT, .0145, .26, i % 2 ? BLUE : PAPER, .02); }), ...trace([[...curve((x) => [x, high(x), .1], -1.6, 1.6, 30), ...curve((x) => [-x, low(x), .1], -1.6, 1.6, 40), [-1.6, high(-1.6), .1]]], 72, .13, .34, LINE, .95),
      ...trace([[[-.75, .05, .35], [-.2, -.5, .35], [.85, .75, .35]]], 72, .26, .2, PRINT, 1).map((b) => ({ ...b, g: .32 })), ...[0, 1].flatMap((k) => trace([curve((t) => [Math.cos(t) * 2.4, -.15 + Math.sin(t) * 2.4, 0], k * Math.PI + .35, k * Math.PI + 2.6, 40)], 36, .16, .2, LINE, .76))]; } },
};

const noise = (i: number, k: number): number => { const v = Math.sin(i * 12.9898 + k * 78.233) * 43758.5453; return v - Math.floor(v); };
/** The same blade, dropped on the floor. */
const loose = (b: Blade, i: number): Blade => { const a = noise(i, 1) * TAU; return { p: [(noise(i, 2) + noise(i, 3) - 1) * 3, -1.95 + (i % 5) * .07, (noise(i, 4) + noise(i, 5) - 1) * 1.9], X: [Math.cos(a), (noise(i, 6) - .5) * .5, Math.sin(a)], Y: [-Math.sin(a), (noise(i, 7) - .5) * .4, Math.cos(a)], s: [Math.max(.05, Math.min(.3, b.s[0])), Math.max(.25, Math.min(.9, b.s[1])), .05], c: i % 3 ? SOFT : PALE, g: 0 }; };

const made: Record<string, Blade[]> = {};
/** "name" is the whole object. "name-0" lies in pieces, and "name-3" has its first three parts, the third one lit. */
export const OBJECTS: Record<string, Form> = Object.fromEntries((Object.keys(THINGS) as ServiceSlug[]).flatMap((slug) => {
  const { up, yaw, fit = [6, 5], make } = THINGS[slug], whole = () => (made[slug] ??= make());
  return [
    [slug, { fit, up, yaw, make: whole }],
    ...Array.from({ length: PARTS + 1 }, (_, step) => [`${slug}-${step}`, { fit, up: step ? up : .3, yaw, make: () => (made[`${slug}-${step}`] ??= whole().map((b, i) => { const part = Math.floor(i / SIZE); return part >= step ? loose(b, i) : part === step - 1 ? { ...b, g: b.g + .16 } : b; })) }]),
  ] as [string, Form][];
}));
