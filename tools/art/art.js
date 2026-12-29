// 3D pictures for the website. Each entry in ART builds one picture; render.mjs turns them into WebP files.
import * as T from 'three';
import { RoundedBoxGeometry } from 'three/examples/jsm/geometries/RoundedBoxGeometry.js';
import { RoomEnvironment } from 'three/examples/jsm/environments/RoomEnvironment.js';

// White, ice, sky, azure, deep, navy, and small warm touches.
const W = '#ffffff', I = '#d6edff', S = '#9ad2ff', A = '#3492ff', D = '#1b66cc', N = '#123a72', Y = '#ffb066', K = '#ffd3a1', G = '#2fc7ac', R = '#ff8a7a';
const mats = {};
const M = (c, r = 0.4) => (mats[c + r] ??= new T.MeshPhysicalMaterial({ color: c, roughness: r, clearcoat: 0.4, clearcoatRoughness: 0.25 }));
let scene;
const add = (g, m, x = 0, y = 0, z = 0, p = scene) => { const o = new T.Mesh(g, typeof m === 'string' ? M(m) : m); o.position.set(x, y, z); p.add(o); return o; };
const box = (w, h, d, m, x, y, z, r = 0.08, p) => add(new RoundedBoxGeometry(w, h, d, 6, Math.min(r, w / 2.01, h / 2.01, d / 2.01)), m, x, y, z, p);
const cyl = (a, b, h, m, x, y, z, p) => add(new T.CylinderGeometry(a, b, h, 56), m, x, y, z, p);
const disc = (r, h, m, x, y, z, p) => { const o = cyl(r, r, h, m, x, y, z, p); o.rotation.x = Math.PI / 2; return o; };
const ball = (r, m, x, y, z, p) => add(new T.SphereGeometry(r, 48, 32), m, x, y, z, p);
const ring = (r, t, m, x, y, z, p, arc = Math.PI * 2) => add(new T.TorusGeometry(r, t, 20, 64, arc), m, x, y, z, p);
const grp = (x = 0, y = 0, z = 0, ry = 0, s = 1, p = scene) => { const g = new T.Group(); g.position.set(x, y, z); g.rotation.y = ry; g.scale.setScalar(s); p.add(g); return g; };
const turn = (g, x = 0, y = 0, z = 0) => { g.rotation.set(x, y, z); return g; };
const solid = (pts, d, m, x, y, z, p, b = 0.05) => add(new T.ExtrudeGeometry(new T.Shape(pts.map((q) => new T.Vector2(...q))), { depth: d, bevelSize: b, bevelThickness: b, bevelSegments: 5, curveSegments: 24 }), m, x, y, z, p);
const pipe = (pts, r, m, p) => add(new T.TubeGeometry(new T.CatmullRomCurve3(pts.map((q) => new T.Vector3(...q))), 80, r, 20), m, 0, 0, 0, p);

const CLOUD = new T.MeshStandardMaterial({ color: '#f3f9ff', roughness: 0.9, emissive: '#a9d6ff', emissiveIntensity: 0.2 });
const cloud = (x, y, z, s = 1, p) => { const g = grp(x, y, z, 0, s, p); [[0, 0, 0, 0.8], [-0.85, -0.12, 0.1, 0.58], [0.85, -0.08, 0.05, 0.62], [0.35, 0.38, -0.15, 0.62], [-0.4, 0.3, -0.1, 0.55], [1.42, -0.25, 0.1, 0.38], [-1.38, -0.28, 0.1, 0.35], [0.1, -0.25, 0.42, 0.55]].forEach((b) => ball(b[3], CLOUD, b[0], b[1], b[2], g)); return g; };
const crate = (x, y, z, s, m = Y, p, ry = 0) => { const g = grp(x, y, z, ry, s, p); box(1, 1, 1, m, 0, 0.5, 0, 0.07, g); box(0.22, 1.012, 1.012, W, 0, 0.5, 0, 0.02, g); box(0.26, 0.16, 0.03, I, 0.28, 0.24, 0.5, 0.02, g); return g; };
const coin = (x, y, z, s = 1, p) => { const g = grp(x, y, z, 0, s, p); disc(0.6, 0.16, Y, 0, 0, 0, g); ring(0.5, 0.05, K, 0, 0, 0.08, g); disc(0.3, 0.2, K, 0, 0, 0, g); return g; };
const tick = (x, y, z, s = 1, m = G, p) => { const g = grp(x, y, z, 0, s, p); disc(0.62, 0.2, m, 0, 0, 0, g); let k = box(0.15, 0.36, 0.16, W, -0.16, -0.08, 0.1, 0.05, g); k.rotation.z = 0.8; k = box(0.15, 0.62, 0.16, W, 0.12, 0.02, 0.1, 0.05, g); k.rotation.z = -0.7; return g; };
const tree = (x, y, z, s = 1, p) => { const g = grp(x, y, z, 0, s, p); cyl(0.06, 0.08, 0.5, '#8d6f5c', 0, 0.25, 0, g); ball(0.36, G, 0, 0.75, 0, g); ball(0.26, '#5fe0c6', 0.12, 1.05, 0.05, g); return g; };
const awning = (w, n, x, y, z, p, s = 1) => { const g = grp(x, y, z, 0, s, p), q = w / n; for (let i = 0; i < n; i++) { const m = i % 2 ? W : A, cx = -w / 2 + q * (i + 0.5); box(q, 0.1, 0.95, m, cx, 0, 0, 0.04, g).rotation.x = 0.42; const e = cyl(q / 2, q / 2, 0.1, m, cx, -0.22, 0.42, g); e.rotation.x = Math.PI / 2; } return g; };
const shop = (x, y, z, s, p) => { const g = grp(x, y, z, 0, s, p); box(2.6, 1.9, 1.8, W, 0, 0.95, 0, 0.1, g); box(2.8, 0.2, 2, D, 0, 1.95, 0, 0.1, g); awning(2.8, 7, 0, 1.5, 1.2, g); box(1.25, 0.85, 0.08, S, -0.5, 0.72, 0.9, 0.04, g); box(0.62, 1.15, 0.08, N, 0.75, 0.6, 0.9, 0.04, g); ball(0.045, Y, 0.55, 0.6, 0.97, g); box(1.5, 0.55, 0.16, A, 0, 2.36, 0.7, 0.12, g); [-0.38, 0, 0.38].forEach((a, i) => ball(0.11, i === 1 ? Y : W, a, 2.36, 0.79, g)); box(1.35, 0.1, 0.2, Y, -0.5, 0.26, 0.98, 0.04, g); return g; };
const factory = (x, y, z, s, p) => { const g = grp(x, y, z, 0, s, p); box(2.4, 1.35, 1.7, A, 0, 0.68, 0, 0.1, g); for (let i = 0; i < 3; i++) solid([[0, 0], [0.7, 0], [0, 0.55]], 1.5, W, -1.13 + i * 0.77, 1.4, -0.75, g, 0.03); cyl(0.2, 0.27, 1.9, W, 0.85, 2.3, -0.5, g); cyl(0.213, 0.225, 0.28, Y, 0.85, 2.85, -0.5, g); [[0.92, 3.5, 0.24], [1.12, 3.8, 0.32], [1.46, 4.1, 0.4]].forEach((q) => ball(q[2], M(W, 0.85), q[0], q[1], -0.5, g)); [-0.76, 0, 0.76].forEach((a) => box(0.44, 0.4, 0.06, I, a, 0.92, 0.86, 0.04, g)); box(0.8, 0.52, 0.08, N, 0, 0.28, 0.86, 0.04, g); return g; };
const wheel = (x, y, z, p) => { disc(0.25, 0.2, N, x, y, z, p); disc(0.11, 0.22, W, x, y, z, p); };
const van = (x, y, z, s, p) => { const g = grp(x, y, z, 0, s, p); box(1.85, 1.08, 0.98, A, -0.38, 0.84, 0, 0.14, g); box(0.9, 0.76, 0.95, W, 0.86, 0.66, 0, 0.17, g); box(0.36, 0.34, 0.97, N, 1.06, 0.82, 0, 0.07, g); box(2.5, 0.12, 0.9, N, 0, 0.3, 0, 0.05, g); for (const a of [-0.9, 0.78]) for (const b of [-0.43, 0.43]) wheel(a, 0.25, b, g); const c = box(0.46, 0.46, 0.1, Y, -0.4, 0.86, 0.5, 0.05, g); box(0.11, 0.47, 0.11, W, -0.4, 0.86, 0.5, 0.02, g); ball(0.07, K, 1.29, 0.46, 0.3, g); return g; };
// A small screen drawn in relief: side bar, tiles and bars.
const ui = (w, h, p, z = 0) => { box(w, h, 0.04, '#eaf6ff', 0, 0, z, 0.02, p); box(w * 0.16, h, 0.06, D, -w * 0.42, 0, z + 0.01, 0.03, p); for (let i = 0; i < 5; i++) box(w * 0.09, h * 0.07, 0.05, i ? S : W, -w * 0.42, h * (0.34 - i * 0.16), z + 0.03, 0.03, p); for (let i = 0; i < 3; i++) { box(w * 0.22, h * 0.2, 0.07, [A, W, W][i], w * (-0.19 + i * 0.255), h * 0.33, z + 0.03, 0.05, p); box(w * 0.12, h * 0.04, 0.05, [W, S, Y][i], w * (-0.215 + i * 0.255), h * 0.33, z + 0.06, 0.02, p); } box(w * 0.475, h * 0.56, 0.06, W, -w * 0.0625, -h * 0.13, z + 0.02, 0.05, p); [0.2, 0.3, 0.25, 0.38, 0.46].forEach((b, i) => box(w * 0.055, h * b, 0.09, i === 4 ? A : S, w * (-0.23 + i * 0.085), h * (-0.37 + b / 2), z + 0.05, 0.05, p)); box(w * 0.22, h * 0.56, 0.06, W, w * 0.32, -h * 0.13, z + 0.02, 0.05, p); [A, Y, G].forEach((m, i) => { ball(h * 0.045, m, w * 0.25, h * (0.05 - i * 0.17), z + 0.05, p); box(w * 0.11, h * 0.04, 0.05, I, w * 0.35, h * (0.05 - i * 0.17), z + 0.05, 0.02, p); }); };
const phone = (x, y, z, s, p) => { const g = grp(x, y, z, 0, s, p); box(1.8, 3.5, 0.24, N, 0, 0, 0, 0.12, g); box(1.6, 3.28, 0.06, W, 0, 0, 0.1, 0.03, g); box(0.5, 0.09, 0.05, N, 0, 1.5, 0.13, 0.02, g); return g; };
const bag = (x, y, z, s, p, m = A) => { const g = grp(x, y, z, 0, s, p); box(1, 0.95, 0.42, m, 0, 0, 0, 0.12, g); ring(0.26, 0.05, W, 0, 0.42, 0.1, g, Math.PI); return g; };
const page = (w, h, p, x = 0, y = 0, z = 0) => { const g = grp(x, y, z, 0, 1, p); box(w, h, 0.12, W, 0, 0, 0, 0.06, g); return g; };
const line = (w, m, x, y, z, p, h = 0.13) => box(w, h, 0.07, m, x + w / 2, y, z, 0.03, p);
const laptop = (p) => { box(10, 0.42, 6.6, '#e8f3fd', 0, -0.21, 0, 0.2, p); box(9.3, 0.05, 5.7, D, 0, 0.01, 0.1, 0.03, p); const lid = grp(0, 0.05, -3.2, 0, 1, p); lid.rotation.x = -0.2; box(10, 6.3, 0.28, '#e8f3fd', 0, 3.2, 0, 0.14, lid); box(9.56, 5.9, 0.05, N, 0, 3.2, 0.13, 0.02, lid); const s = grp(0, 3.2, 0.16, 0, 1, lid); ui(9.3, 5.65, s); return lid; };
const gear = (r, n, d, m, x, y, z, p) => { const q = []; for (let i = 0; i < n; i++) for (const [a, b] of [[-0.3, 0.8], [-0.19, 1], [0.19, 1], [0.3, 0.8]]) { const t = ((i + a) / n) * Math.PI * 2; q.push([Math.cos(t) * r * b, Math.sin(t) * r * b]); } const g = grp(x, y, z, 0, 1, p); solid(q, d, m, 0, 0, -d / 2, g, 0.06); disc(r * 0.42, d + 0.2, W, 0, 0, 0, g); disc(r * 0.2, d + 0.3, N, 0, 0, 0, g); return g; };
const star = (r, m, x, y, z, p) => { const q = []; for (let i = 0; i < 10; i++) { const t = Math.PI / 2 + (i * Math.PI) / 5, k = i % 2 ? r * 0.5 : r; q.push([Math.cos(t) * k, Math.sin(t) * k]); } return solid(q, 0.12, m, x, y, z, p, 0.06); };
const isle = (r = 2.6) => { cyl(r, r, 0.3, W, 0, -0.15, 0); cyl(r * 0.94, r * 0.7, 0.5, S, 0, -0.5, 0); cloud(-r * 0.68, -1.2, r * 0.5, 1.05); cloud(r * 0.72, -1.2, r * 0.4, 1.1); cloud(0, -1.4, r * 0.75, 1.05); };
const mug = (x, y, z, s, p, m = A) => { const g = grp(x, y, z, 0, s, p); cyl(0.4, 0.36, 0.8, m, 0, 0.4, 0, g); cyl(0.33, 0.33, 0.02, N, 0, 0.8, 0, g); ring(0.22, 0.07, m, 0.44, 0.42, 0, g); return g; };
const calendar = (x, y, z, s, p) => { const g = grp(x, y, z, 0, s, p); box(3, 2.9, 0.4, W, 0, 0, 0, 0.18, g); box(3, 0.75, 0.44, A, 0, 1.12, 0, 0.18, g); [-0.8, 0.8].forEach((a) => cyl(0.1, 0.1, 0.6, N, a, 1.55, 0, g)); for (let r = 0; r < 3; r++) for (let c = 0; c < 4; c++) box(0.44, 0.4, 0.12, r === 1 && c === 2 ? Y : I, -0.96 + c * 0.64, 0.32 - r * 0.6, 0.2, 0.06, g); return g; };

// name: [width, height, camera direction, build]
const V = [-0.42, 0.42, 1];
const ART = {
  hero: [1500, 1240, [-0.36, 0.4, 1], () => {
    laptop(scene);
    box(9, 0.16, 5.3, W, 0, 0.1, 0.15, 0.08); box(8.7, 0.05, 0.95, S, 0, 0.2, 2.05, 0.02);
    for (let i = 0; i < 7; i++) box(0.55, 0.03, 0.08, W, -3.7 + i * 1.23, 0.24, 2.05, 0.01);
    shop(-2.75, 0.18, -0.35, 0.95); factory(0.4, 0.18, -0.75, 0.95); van(0.4, 0.22, 2.1, 0.95);
    box(2.1, 0.14, 1.6, D, 3, 0.25, -0.6, 0.05); crate(2.5, 0.32, -0.6, 0.92); crate(3.5, 0.32, -0.55, 0.92, S); crate(3, 1.24, -0.6, 0.85, K, scene, 0.2);
    [[-4.15, -1.6, 1], [-1.15, -1.7, 0.9], [4.15, 1, 0.8], [-4.15, 1.15, 0.75]].forEach(([a, b, s]) => tree(a, 0.18, b, s));
    const p = phone(6.5, 2.35, 1.7, 1.08); turn(p, 0, -0.35, -0.06); awning(1.9, 5, 0, 1.45, 0.35, p, 1); bag(0, 0.42, 0.3, 0.75, p, Y); line(1.1, N, -0.65, -0.45, 0.14, p); line(0.7, S, -0.65, -0.72, 0.14, p); box(1.3, 0.38, 0.14, A, 0, -1.2, 0.14, 0.08, p);
    turn(coin(-5.9, 4.6, 0.4, 1.15), 0, 0.5, 0.1); turn(tick(6, 5.5, -0.8, 1.15), 0, -0.3, 0.06); turn(crate(-6.5, 1.5, 1.6, 0.95), 0.15, 0.5, 0.2);
    cloud(-4.6, -1.65, 2.9, 1.5); cloud(-1.2, -1.75, 3.7, 1.3); cloud(2.4, -1.75, 3.6, 1.5); cloud(5.7, -1.55, 2.3, 1.45); cloud(-6.4, -0.9, -0.6, 1.3); cloud(6.7, -0.7, -1.3, 1.25); cloud(0.5, -1.9, 1, 1.9); cloud(-5.6, 6.2, -3.4, 0.8); cloud(4.9, 7.2, -4, 0.65);
  }],
  'point-of-sale': [760, 680, V, () => {
    box(3.4, 0.7, 2.6, W, 0, 0.35, 0, 0.16); box(3.1, 0.42, 0.1, I, 0, 0.34, 1.3, 0.05); box(0.7, 0.1, 0.12, A, 0, 0.36, 1.37, 0.04);
    cyl(0.28, 0.4, 0.9, S, 0, 1.05, -0.2); const s = grp(0, 2.2, 0.05); s.rotation.x = -0.22; box(3.5, 2.3, 0.26, N, 0, 0, 0, 0.13, s); box(3.26, 2.06, 0.05, '#eaf6ff', 0, 0, 0.12, 0.02, s);
    for (let i = 0; i < 6; i++) { const x = -1.2 + (i % 3) * 0.66, y = 0.45 - Math.floor(i / 3) * 0.86; box(0.56, 0.72, 0.09, W, x, y, 0.16, 0.06, s); ball(0.17, [Y, A, G, S, R, D][i], x, y + 0.08, 0.2, s); }
    box(0.92, 1.8, 0.08, W, 1.02, 0, 0.16, 0.05, s); [0.65, 0.42, 0.19].forEach((y) => line(0.6, I, 0.72, y, 0.21, s, 0.09)); box(0.74, 0.36, 0.12, A, 1.02, -0.62, 0.2, 0.06, s);
    box(1.1, 0.8, 1.2, D, 2.35, 0.4, 0.1, 0.14); const r = box(0.78, 1.5, 0.05, W, 2.35, 1.42, 0, 0.02); r.rotation.x = -0.1; [1.85, 1.62, 1.39, 1.16].forEach((y, i) => line(i === 3 ? 0.5 : 0.36, i === 3 ? A : S, 2.08, y, 0.06 - (y - 1.42) * 0.1, scene, 0.07));
    const c = box(1.15, 0.75, 0.06, Y, -2.3, 0.55, 1.4, 0.03); turn(c, -0.9, 0.4, 0.15);
  }],
  inventory: [760, 680, V, () => {
    box(4.2, 0.16, 2.8, D, 0, 0.3, 0, 0.05); [-1.7, 0, 1.7].forEach((x) => box(0.4, 0.24, 2.7, N, x, 0.12, 0, 0.05));
    crate(-1.2, 0.38, -0.1, 1.45); crate(0.4, 0.38, -0.2, 1.45, S); crate(1.55, 0.38, 0.6, 0.85, K, scene, 0.2); crate(-0.35, 1.83, -0.15, 1.35, K, scene, 0.12); crate(-0.6, 0.38, 1.05, 0.6, A, scene, -0.2);
    const g = turn(page(1.7, 2.3, scene, 2.5, 1.7, 0.7), 0, -0.3, -0.1); box(0.7, 0.24, 0.2, A, 0, 1.15, 0.03, 0.08, g); [0.6, 0.1, -0.4].forEach((y, i) => { tick(-0.5, y, 0.08, 0.27, i === 2 ? S : G, g); line(0.75, I, -0.2, y, 0.07, g); });
  }],
  sales: [760, 680, V, () => {
    const g = turn(page(2.7, 3.5, scene, -0.9, 1.9, 0), 0, 0.12, 0.04); box(0.6, 0.6, 0.12, A, -0.85, 1.2, 0.06, 0.12, g); line(1.1, N, -0.3, 1.32, 0.07, g); line(0.7, I, -0.3, 1.05, 0.07, g); [0.5, 0.15, -0.2].forEach((y) => { line(1.2, I, -1.1, y, 0.07, g); line(0.5, S, 0.6, y, 0.07, g); }); box(2.2, 0.5, 0.1, A, 0, -1.05, 0.06, 0.08, g); line(0.7, W, 0.2, -1.05, 0.11, g);
    [0.8, 1.3, 1.9, 2.6].forEach((h, i) => box(0.5, h, 0.5, [I, S, A, D][i], 0.75 + i * 0.68, h / 2 + 0.1, 1.1, 0.1));
    pipe([[0.4, 1.4, 1.35], [1.3, 1.75, 1.4], [1.9, 2.5, 1.4], [2.95, 3.35, 1.4]], 0.09, Y); const a = add(new T.ConeGeometry(0.28, 0.5, 40), Y, 3.1, 3.5, 1.4); a.rotation.z = -0.85;
    for (let i = 0; i < 3; i++) { cyl(0.42, 0.42, 0.13, i % 2 ? K : Y, -1.9, 0.12 + i * 0.15, 1.5); } box(6, 0.14, 3.2, W, 0.4, 0, 0.5, 0.06);
  }],
  production: [760, 680, V, () => {
    gear(1.25, 10, 0.4, A, -0.8, 2.6, -0.7); gear(0.85, 8, 0.4, S, 1.07, 3.05, -0.7).rotation.z = 0.2;
    box(5.4, 0.36, 1.5, N, 0, 0.75, 0.6, 0.18); box(5.2, 0.05, 1.3, S, 0, 0.95, 0.6, 0.02); for (let i = 0; i < 6; i++) disc(0.13, 1.54, W, -2.3 + i * 0.92, 0.75, 0.6); [-2, 2].forEach((x) => box(0.3, 0.8, 1.2, D, x, 0.2, 0.6, 0.06));
    mug(-1.8, 0.97, 0.6, 0.95, scene, W); mug(-0.4, 0.97, 0.6, 0.95, scene, Y); mug(1, 0.97, 0.6, 0.95, scene, A); crate(2.2, 0.97, 0.6, 0.85);
  }],
  payroll: [760, 680, V, () => {
    const b = turn(page(2.5, 3.2, scene, -0.8, 1.75, 0), 0, 0.1, 0.05); box(2.5, 1, 0.16, A, 0, 1.12, 0, 0.08, b); disc(0.62, 0.12, W, 0, 0.75, 0.08, b); ball(0.22, Y, 0, 0.88, 0.14, b); const h = ball(0.36, D, 0, 0.42, 0.12, b); h.scale.set(1, 0.55, 0.35); line(1.4, N, -0.7, -0.15, 0.07, b); [-0.5, -0.8].forEach((y) => { line(0.9, I, -0.9, y, 0.07, b); line(0.45, S, 0.45, y, 0.07, b); }); box(1.9, 0.38, 0.1, I, 0, -1.2, 0.06, 0.07, b); line(0.6, A, 0.2, -1.2, 0.11, b);
    [[1.1, 1.3, 5], [2.05, 1.05, 3], [1.55, 2, 2]].forEach(([x, z, n]) => { for (let i = 0; i < n; i++) cyl(0.46, 0.46, 0.15, i % 2 ? K : Y, x + Math.sin(i * 2) * 0.03, 0.2 + i * 0.17, z); });
    const c = grp(1.75, 2.75, 0.1, -0.25); disc(0.95, 0.28, D, 0, 0, 0, c); disc(0.78, 0.32, W, 0, 0, 0, c); box(0.1, 0.55, 0.06, N, 0, 0.22, 0.19, 0.03, c); const k = box(0.1, 0.42, 0.06, A, 0.15, -0.08, 0.19, 0.03, c); k.rotation.z = 1.1; ball(0.08, Y, 0, 0, 0.2, c);
    box(5.4, 0.14, 3.4, W, 0.2, 0.05, 0.6, 0.06);
  }],
  'e-commerce': [760, 680, V, () => {
    const p = turn(phone(-0.3, 2, 0, 1.12), -0.06, 0.12, 0.05); awning(2.1, 5, 0, 1.4, 0.4, p); [[-0.38, 0.35, A], [0.38, 0.35, Y], [-0.38, -0.45, G], [0.38, -0.45, S]].forEach(([x, y, m]) => { box(0.66, 0.7, 0.08, I, x, y, 0.14, 0.07, p); ball(0.18, m, x, y + 0.03, 0.2, p); }); box(1.42, 0.4, 0.14, A, 0, -1.25, 0.15, 0.09, p);
    turn(bag(2, 0.75, 1, 1.35), 0, -0.25, 0.04); crate(-2.2, 0.1, 0.9, 1.1, Y, scene, 0.3); turn(tick(1.75, 3.4, 0.3, 0.75), 0, -0.25, 0); cloud(0, -0.9, 0.5, 1.35); cloud(2, -0.5, 0.6, 0.9); cloud(-2.1, -0.45, 0.6, 0.95);
  }],
  retail: [1000, 820, V, () => { isle(3); shop(-0.1, 0, -0.3, 1.45); tree(-2.35, 0, 0.2, 1.2); tree(2.35, 0, -0.5, 1.4); crate(1.95, 0, 1.4, 0.6); crate(1.4, 0, 1.75, 0.48, S, scene, 0.3); turn(coin(-2.7, 3.7, 0.5, 0.8), 0, 0.5, 0.1); }],
  manufacturing: [1000, 820, V, () => { isle(3); factory(-0.3, 0, -0.5, 1.45); crate(1.75, 0, 1.1, 0.75); crate(1.1, 0, 1.75, 0.6, S, scene, 0.3); crate(1.7, 0.75, 1.1, 0.55, K, scene, 0.2); gear(0.75, 9, 0.26, D, -2.6, 3.4, 0.3); gear(0.5, 8, 0.26, Y, -1.75, 4.25, 0.3); tree(-2.4, 0, 0.9, 1); }],
  distribution: [1000, 820, V, () => { isle(3); box(5.6, 0.05, 1.7, S, 0, 0.01, 0.6, 0.02); [-1.9, -0.6, 0.7, 2].forEach((x) => box(0.6, 0.04, 0.1, W, x, 0.04, 1.2, 0.01)); van(-0.1, 0.04, 0.5, 1.75); tree(-1.9, 0, -1.6, 1.5); tree(0.2, 0, -2, 1.7); tree(2, 0, -1.4, 1.3); const p = grp(2.3, 3.1, -0.4, -0.2); ball(0.62, R, 0, 0.55, 0, p); const c = add(new T.ConeGeometry(0.55, 1.05, 48), R, 0, -0.18, 0, p); c.rotation.x = Math.PI; ball(0.26, W, 0, 0.6, 0.45, p); }],
  'online-stores': [1000, 820, V, () => { const g = grp(0, 0.2, 0, 0, 0.5); laptop(g); awning(10.2, 9, 0, 6.2, -3.2, g, 1).scale.set(1, 2.2, 2); crate(-1.2, 0.25, 0.45, 0.85); crate(-0.25, 0.25, 0.75, 0.62, S, scene, 0.2); turn(bag(0.95, 0.75, 0.6, 1.05, scene, Y), 0, -0.2, 0); van(3, -0.5, 1.7, 0.85); cloud(-1.6, -0.6, 1.7, 1.05); cloud(0.6, -0.75, 1.8, 1.05); cloud(2.9, -0.9, 1.6, 1.05); cloud(-2.8, -0.5, 0, 0.85); cloud(0, -0.8, 0, 1.5); }],
  'custom-software': [760, 680, V, () => { const g = grp(0, 2, 0); box(4.4, 3.2, 0.3, W, 0, 0, 0, 0.18, g); box(4.4, 0.6, 0.34, A, 0, 1.32, 0, 0.16, g); [W, K, S].forEach((m, i) => ball(0.11, m, -1.85 + i * 0.34, 1.32, 0.18, g)); const b = (x, y, r) => { const o = box(0.22, 0.95, 0.24, D, x, y, 0.2, 0.09, g); o.rotation.z = r; }; b(-0.95, 0.12, -0.75); b(-0.95, -0.48, 0.75); b(0.95, 0.12, 0.75); b(0.95, -0.48, -0.75); const s = box(0.22, 1.6, 0.24, Y, 0, -0.18, 0.2, 0.09, g); s.rotation.z = -0.3; box(1.2, 1.2, 1.2, S, -2, 0.45, 1.2, 0.16); disc(0.3, 0.3, S, -2, 0.45, 1.85); box(1.2, 1.2, 1.2, A, -0.65, 0.45, 1.2, 0.16); box(1.2, 1.2, 1.2, Y, 2, 0.45, 1.2, 0.16).rotation.y = 0.3; [-1.95, -0.65].forEach((x) => cyl(0.3, 0.3, 0.3, x < -1 ? S : A, x, 1.15, 1.2)); }],
  'web-and-mobile-apps': [760, 680, V, () => { box(5, 3.3, 0.3, N, -0.3, 2.6, 0, 0.16); const s = grp(-0.3, 2.6, 0.16); ui(4.7, 3, s); box(0.7, 1, 0.3, S, -0.3, 0.6, -0.1, 0.08); box(2.2, 0.18, 1.3, W, -0.3, 0.1, 0, 0.08); const p = turn(phone(2.3, 1.55, 1.1, 0.85), 0, -0.25, -0.04); disc(0.5, 0.1, I, 0, 0.7, 0.14, p); ring(0.36, 0.1, A, 0, 0.7, 0.2, p, 4.4); [-0.1, -0.5].forEach((y) => line(1.2, I, -0.6, y, 0.14, p, 0.22)); box(1.3, 0.4, 0.14, Y, 0, -1.15, 0.15, 0.09, p); }],
  integrations: [760, 680, V, () => { pipe([[-2, 1, 0], [-1, 2.6, 0], [0, 2.2, 0]], 0.13, S); pipe([[2, 1, 0], [1.2, 2.8, 0], [0, 2.2, 0]], 0.13, S); pipe([[-2, 0.9, 0.3], [0, 0.1, 1.2], [2, 0.9, 0.3]], 0.13, K); box(1.9, 1.9, 1.9, A, 0, 2.5, 0, 0.3); gear(0.62, 8, 0.2, W, 0, 2.5, 0.98); const l = grp(-2.1, 0.9, 0.2); box(1.6, 1.6, 1.6, W, 0, 0, 0, 0.26, l); bag(0, -0.05, 0.85, 0.75, l, Y); const r = grp(2.1, 0.9, 0.2); box(1.6, 1.6, 1.6, D, 0, 0, 0, 0.26, r); [0.3, 0.5, 0.75].forEach((h, i) => box(0.2, h, 0.16, [S, W, Y][i], -0.32 + i * 0.32, -0.35 + h / 2, 0.84, 0.06, r)); [[-1.3, 2.25, 0], [1.4, 2.35, 0], [0, 0.2, 1.2]].forEach((q) => ball(0.24, Y, ...q)); }],
  reviews: [760, 680, V, () => { const g = grp(0, 1.8, 0); box(4.6, 2.5, 0.6, A, 0, 0, 0, 0.5, g).geometry; solid([[0, 0], [0.9, 0], [0.1, -0.85]], 0.4, A, -1.3, -1.15, -0.2, g, 0.08); for (let i = 0; i < 5; i++) star(0.36, Y, -1.56 + i * 0.78, 0.25, 0.32, g); line(2.4, W, -1.7, -0.5, 0.33, g, 0.2); const b = turn(grp(1.5, 0.35, 1.4), 0, -0.15, 0); box(2.6, 1.4, 0.5, W, 0, 0, 0, 0.4, b); solid([[0, 0], [0.6, 0], [0.55, -0.6]], 0.3, W, 0.4, -0.62, -0.15, b, 0.08); [-0.6, 0, 0.6].forEach((x) => ball(0.17, S, x, 0, 0.28, b)); turn(tick(2.5, 3.2, 0.3, 0.75), 0, -0.2, 0); }],
  blog: [760, 680, [-0.35, 0.75, 1], () => { const g = grp(0, 0, 0); box(5, 0.24, 3.5, D, 0, -0.05, 0, 0.1, g); [-1, 1].forEach((s) => { const q = grp(s * 1.2, 0.2, 0, 0, 1, g); q.rotation.z = s * 0.06; box(2.35, 0.24, 3.2, W, 0, 0, 0, 0.08, q); for (let i = 0; i < 6; i++) { if (s > 0 && i < 3) continue; box(i % 3 === 2 ? 1 : 1.6, 0.04, 0.12, i ? I : A, i % 3 === 2 ? -0.3 : 0, 0.14, -1.15 + i * 0.42, 0.02, q); } if (s > 0) box(1.7, 0.08, 1.2, S, 0, 0.14, -0.75, 0.04, q); }); const p = turn(grp(1.5, 1.15, 1, 0, 1), 0.5, 0, -0.75); cyl(0.17, 0.17, 2.4, Y, 0, 0.6, 0, p); cyl(0.175, 0.175, 0.25, W, 0, 1.75, 0, p); cyl(0.17, 0.17, 0.2, R, 0, 1.95, 0, p); const c = add(new T.ConeGeometry(0.17, 0.42, 40), K, 0, -0.8, 0, p); c.rotation.x = Math.PI; mug(-2.9, 0, -1.9, 1.1, scene, A); }],
  'case-studies': [760, 680, V, () => { [0.7, 1.4, 2.2, 3].forEach((h, i) => box(1.15, h, 1.6, [I, S, A, D][i], -1.8 + i * 1.18, h / 2, 0, 0.14)); cyl(0.06, 0.06, 1.9, W, 1.75, 3.9, 0); solid([[0, 0], [1.2, 0.35], [0, 0.75]], 0.06, Y, 1.82, 4, -0.03, scene, 0.05); const p = grp(-0.62, 1.4, 0.1); ball(0.27, K, 0, 1.15, 0, p); add(new T.CapsuleGeometry(0.26, 0.45, 12, 32), N, 0, 0.55, 0, p); crate(-1.8, 0.7, 0.1, 0.6); cloud(-1.6, -0.2, 1, 0.8); cloud(0.6, -0.3, 1.1, 0.95); cloud(2.4, -0.2, 0.8, 0.75); }],
  demo: [900, 780, V, () => { calendar(-0.5, 1.9, 0, 1.15); const c = grp(1.9, 1.1, 1, -0.2); disc(1, 0.3, D, 0, 0, 0, c); disc(0.82, 0.34, W, 0, 0, 0, c); box(0.11, 0.58, 0.07, N, 0, 0.24, 0.2, 0.03, c); const k = box(0.11, 0.42, 0.07, A, 0.16, 0.08, 0.2, 0.03, c); k.rotation.z = -1.1; ball(0.09, Y, 0, 0, 0.22, c); const b = turn(grp(2, 3.4, 0.2), 0, -0.2, 0.05); box(1.9, 1.15, 0.45, A, 0, 0, 0, 0.35, b); solid([[0, 0], [0.5, 0], [0, -0.5]], 0.25, A, -0.5, -0.5, -0.12, b, 0.07); [-0.45, 0, 0.45].forEach((x) => ball(0.13, W, x, 0, 0.24, b)); cloud(-1.8, -0.25, 0.9, 1); cloud(0.4, -0.45, 1.3, 1.1); cloud(2.5, -0.35, 0.9, 0.9); }],
  target: [900, 780, [-0.55, 0.3, 1], () => { const g = grp(0, 2, 0); [[2, A], [1.55, W], [1.1, A], [0.66, W], [0.28, Y]].forEach(([r, m], i) => disc(r, 0.36 + i * 0.07, m, 0, 0, 0, g)); const a = grp(0, 2, 0.3); a.rotation.set(-0.35, 0.62, 0); const s = cyl(0.07, 0.07, 2.9, N, 0, 0, 1.45, a); s.rotation.x = Math.PI / 2; for (const r of [0, 1.57, 3.14, 4.71]) { const f = grp(0, 0, 2.45, 0, 1, a); f.rotation.z = r; box(0.07, 0.42, 0.75, Y, 0, 0.26, 0.15, 0.03, f); } cloud(-1.5, -0.1, 0.7, 1.1); cloud(1, -0.3, 1, 1.25); cloud(2.6, 0, 0.2, 0.8); turn(coin(2.6, 3.4, 0.2, 0.7), 0, -0.4, 0); }],
  lost: [760, 680, V, () => { const g = turn(grp(0, 1.5, 0), 0, 0.35, -0.18); box(2.4, 1.8, 2.2, Y, 0, 0, 0, 0.1, g); box(2.1, 0.06, 1.9, '#b8763c', 0, 0.89, 0, 0.02, g); [-1, 1].forEach((s) => { const f = box(1.15, 0.09, 2.2, K, s * 1.65, 1.2, 0, 0.04, g); f.rotation.z = s * 0.6; }); box(0.5, 1.82, 2.22, W, 0, -0.01, 0, 0.02, g); const q = turn(grp(0.35, 3.75, 0), 0, 0.1, 0.1); ring(0.5, 0.17, A, 0, 0.4, 0, q, 4.4).rotation.z = -1.3; cyl(0.17, 0.17, 0.4, A, 0.05, -0.3, 0, q); ball(0.2, A, 0.05, -0.85, 0, q); cloud(-1.4, -0.1, 0.8, 1.2); cloud(1.2, -0.2, 0.9, 1.3); cloud(0, -0.4, 0, 1.5); }],
  van: [360, 240, [0.12, 0.18, 1], () => { van(0, 0, 0, 1); }],
  cloud: [700, 420, [0, 0.12, 1], () => { cloud(0, 0, 0, 1); }],
};
window.ART = Object.fromEntries(Object.entries(ART).map(([k, v]) => [k, [v[0], v[1]]]));


/**
 * Draws one picture. A few hundred frames are averaged, each lit from slightly different directions, which gives soft
 * shadows and dark corners without the grain or the long wait of ray tracing.
 */
window.draw = async (name, frames) => {
  const [w, h, dir, build] = ART[name], v = new T.Vector3();
  scene = new T.Scene(); build(); scene.updateMatrixWorld(true);
  const pts = []; // points of everything drawn, to place the camera and the lights
  scene.traverse((o) => { if (!o.isMesh) return; o.castShadow = o.receiveShadow = true; const a = o.geometry.attributes.position; for (let i = 0; i < a.count; i += 5) pts.push(v.fromBufferAttribute(a, i).applyMatrix4(o.matrixWorld).clone()); });
  const all = new T.Box3().setFromPoints(pts), mid = all.getCenter(new T.Vector3()), R0 = all.getSize(new T.Vector3()).length() / 2;
  const cam = new T.PerspectiveCamera(22, w / h, 1, 400), d = new T.Vector3(...dir).normalize(), at = mid.clone(); let dist = 30;
  const place = () => { cam.position.copy(at).addScaledVector(d, dist); cam.lookAt(at); cam.updateMatrixWorld(); };
  for (let n = 0; n < 12; n++) {
    place(); const b = new T.Box2(); for (const q of pts) { v.copy(q).project(cam); b.expandByPoint(new T.Vector2(v.x, v.y)); }
    const c = b.getCenter(new T.Vector2()), s = b.getSize(new T.Vector2()), hh = Math.tan((11 * Math.PI) / 180) * dist;
    at.addScaledVector(new T.Vector3().setFromMatrixColumn(cam.matrixWorld, 0), c.x * hh * (w / h)).addScaledVector(new T.Vector3().setFromMatrixColumn(cam.matrixWorld, 1), c.y * hh);
    dist *= Math.max(s.x, s.y) / 1.94;
  }
  place();

  const r = new T.WebGLRenderer({ alpha: true, preserveDrawingBuffer: true }); r.setClearColor(0, 0); r.setSize(w, h);
  r.getContext().getExtension('EXT_float_blend'); r.shadowMap.enabled = true; r.shadowMap.type = T.PCFShadowMap;
  const pm = new T.PMREMGenerator(r); scene.environment = pm.fromScene(new RoomEnvironment(), 0.04).texture; scene.environmentIntensity = 0.22;
  scene.add(new T.HemisphereLight('#ffffff', '#7cc4ff', 0.8));
  const light = (color, power) => { const l = new T.DirectionalLight(color, power), c = l.shadow.camera; l.castShadow = true; l.shadow.mapSize.set(2048, 2048); l.shadow.normalBias = 0.025; l.shadow.bias = -0.0004; c.left = c.bottom = -R0; c.right = c.top = R0; c.near = 0.1; c.far = R0 * 4; l.target.position.copy(mid); scene.add(l, l.target); return l; };
  const key = light('#fff8ee', 1.75), sky = light('#e3f3ff', 1.9), kd = new T.Vector3(-0.62, 0.95, 0.72).normalize();
  const one = new T.WebGLRenderTarget(w, h, { type: T.HalfFloatType }), sum = new T.WebGLRenderTarget(w, h, { type: T.FloatType, depthBuffer: false });
  const quad = new T.Mesh(new T.PlaneGeometry(2, 2)), qs = new T.Scene(), qc = new T.OrthographicCamera(-1, 1, 1, -1, 0, 1); quad.frustumCulled = false; qs.add(quad);
  const vert = 'varying vec2 u; void main() { u = uv; gl_Position = vec4(position.xy, 0., 1.); }';
  const addUp = new T.ShaderMaterial({ uniforms: { t: { value: one.texture }, k: { value: 1 / frames } }, vertexShader: vert, fragmentShader: 'varying vec2 u; uniform sampler2D t; uniform float k; void main() { gl_FragColor = texture2D(t, u) * k; }', blending: T.CustomBlending, blendSrc: T.OneFactor, blendDst: T.OneFactor, depthTest: false, depthWrite: false, toneMapped: false });
  const show = new T.ShaderMaterial({ uniforms: { t: { value: sum.texture } }, vertexShader: vert, fragmentShader: 'varying vec2 u; uniform sampler2D t; void main() { vec4 c = texture2D(t, u); gl_FragColor = vec4(c.rgb / max(c.a, 1e-4), c.a);\n#include <tonemapping_fragment>\n#include <colorspace_fragment>\ngl_FragColor.rgb *= c.a; }', blending: T.NoBlending, depthTest: false });
  const halton = (i, b) => { let f = 1, x = 0; while (i) { f /= b; x += f * (i % b); i = Math.floor(i / b); } return x; };
  r.autoClear = false; r.setRenderTarget(sum); r.clear();
  for (let i = 1; i <= frames; i++) {
    const a = halton(i, 2), b = halton(i, 3), t = b * Math.PI * 2, y = 1 - 1.12 * a, q = Math.sqrt(Math.max(0, 1 - y * y));
    sky.position.set(Math.cos(t) * q, y, Math.sin(t) * q).multiplyScalar(R0 * 2).add(mid);
    v.set(halton(i, 5) - 0.5, halton(i, 7) - 0.5, halton(i, 11) - 0.5).multiplyScalar(0.55); key.position.copy(kd).add(v).normalize().multiplyScalar(R0 * 2).add(mid);
    cam.setViewOffset(w, h, halton(i, 13) - 0.5, halton(i, 17) - 0.5, w, h);
    r.setRenderTarget(one); r.clear(); r.render(scene, cam);
    quad.material = addUp; r.setRenderTarget(sum); r.render(qs, qc);
    if (i % 16 === 0) await new Promise((k) => setTimeout(k)); // keep the computer responsive
  }
  r.toneMapping = T.NeutralToneMapping; r.toneMappingExposure = 1.1; quad.material = show; r.setRenderTarget(null); r.clear(); r.render(qs, qc);
  const url = r.domElement.toDataURL('image/png'); r.dispose(); r.forceContextLoss(); return url;
};
