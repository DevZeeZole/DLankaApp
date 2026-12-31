import { CIRCLE_CHANGED } from './circle';
import { Dive, smooth } from './dive';
import { Blade, FORMS, Form, FormName, N, REST, S, Vector, add, clamp, cross, dot, ease, mix, small, sub, unit } from './forms';
import { angleOf } from './wheel';
import { BF, BV, DF, EF, QV } from './shaders';

/** Parts along the length of a blade. */
const SEG = 3;
/** Numbers per blade: place, two directions, size, colour, glow. */
const F = 16;
/** Distance of the eye, and half the angle it sees. */
const DIST = 14, TAN = Math.tan(0.3);
/** Blades of the shop, which is the same on the first screen and in chapter one. */
const SHOP = 104;

/** A place on the page and the form that is drawn there. */
interface Spot { slot: HTMLElement; form: FormName }
interface Target { t: WebGLTexture; f: WebGLFramebuffer; w: number; h: number }
interface Screens { f: WebGLFramebuffer; c: WebGLRenderbuffer; d: WebGLRenderbuffer; full: Target; a: Target; a2: Target; b: Target; b2: Target }

export interface StoryOptions {
  /** The page. Every empty .slot[data-form] in it gets its picture. */
  page: HTMLElement;
  canvas: HTMLCanvasElement;
  /** The strip where night turns into day. */
  dawn: HTMLElement;
  /** Only the home page has one. */
  dive?: Pick<Dive, 'on' | 'at'>;
  /** Forms of this page, besides the common ones. */
  more?: Record<string, Form>;
  /** The four texts under the first words. The one whose part is lit gets the class "on". */
  labels?: readonly HTMLElement[];
  /** One picture for each section, without movement. */
  calm: boolean;
  /** The first picture is on the screen. */
  onReady(): void;
}

/**
 * Draws one picture for the whole home page: 360 blades that build what the section on the screen is about.
 * Returns a function that stops it. Throws without WebGL 2.
 */
export function drawStory({ page, canvas, dawn: strip, dive = { on: false, at: () => 0 }, more, labels = [], calm, onReady }: StoryOptions): () => void {
  const forms: Record<FormName, Form> = { ...FORMS, ...more };
  const gl = canvas.getContext('webgl2', { antialias: false, powerPreference: 'high-performance' })!;
  if (!gl) throw new Error('No WebGL 2');
  const float = gl.getExtension('EXT_color_buffer_float');

  const program = <U extends string>(vertex: string, fragment: string, names: readonly U[]) => {
    const p = gl.createProgram();
    for (const [kind, source] of [[gl.VERTEX_SHADER, vertex], [gl.FRAGMENT_SHADER, fragment]] as const) {
      const shader = gl.createShader(kind)!;
      gl.shaderSource(shader, source);
      gl.compileShader(shader);
      gl.attachShader(p, shader);
    }
    gl.linkProgram(p);
    if (!gl.getProgramParameter(p, gl.LINK_STATUS)) throw new Error(gl.getProgramInfoLog(p) ?? 'The picture cannot be drawn');
    const u = Object.fromEntries(names.map((name) => [name, gl.getUniformLocation(p, name)])) as Record<U, WebGLUniformLocation | null>;
    return { p, u, a: (name: string) => gl.getAttribLocation(p, name) };
  };
  const B = program(BV, BF, ['view', 'shift', 'eye', 'dawn']);
  const D = program(QV, DF, ['t', 'd', 'cut', 'H', 'dawn']);
  const E = program(QV, EF, ['t', 'a', 'b', 'heart', 'asp', 'H', 'climb', 'dawn']);

  // One blade: a box, cut into parts along its length so it can bend the light.
  const corners: number[] = [];
  const quad = (a: Vector, b: Vector, c: Vector, d: Vector, n: Vector) => { for (const v of [a, b, c, a, c, d]) corners.push(...v, ...n); };
  for (let i = 0; i < SEG; i++) {
    const a = i / SEG - 0.5, b = (i + 1) / SEG - 0.5;
    for (const [x, z, X, Z, n] of [[-0.5, 0.5, 0.5, 0.5, [0, 0, 1]], [0.5, -0.5, -0.5, -0.5, [0, 0, -1]], [0.5, 0.5, 0.5, -0.5, [1, 0, 0]], [-0.5, -0.5, -0.5, 0.5, [-1, 0, 0]]] as [number, number, number, number, Vector][]) {
      quad([x, a, z], [X, a, Z], [X, b, Z], [x, b, z], n);
    }
  }
  quad([-0.5, 0.5, 0.5], [0.5, 0.5, 0.5], [0.5, 0.5, -0.5], [-0.5, 0.5, -0.5], [0, 1, 0]);
  quad([-0.5, -0.5, 0.5], [0.5, -0.5, 0.5], [0.5, -0.5, -0.5], [-0.5, -0.5, -0.5], [0, -1, 0]);

  const buffer = (values: Float32Array, use: number = gl.STATIC_DRAW) => {
    const made = gl.createBuffer();
    gl.bindBuffer(gl.ARRAY_BUFFER, made);
    gl.bufferData(gl.ARRAY_BUFFER, values, use);
    return made;
  };
  const now = new Float32Array(N * F), data = new Float32Array(N * F);
  const bladeVao = gl.createVertexArray();
  gl.bindVertexArray(bladeVao);
  buffer(new Float32Array(corners));
  for (const [name, offset] of [['p', 0], ['n', 12]] as const) {
    gl.enableVertexAttribArray(B.a(name));
    gl.vertexAttribPointer(B.a(name), 3, gl.FLOAT, false, 24, offset);
  }
  const live = buffer(data, gl.DYNAMIC_DRAW);
  ['at', 'X', 'Y', 's', 'c', 'q'].forEach((name, i) => {
    const at = B.a(name);
    gl.enableVertexAttribArray(at);
    gl.vertexAttribPointer(at, i < 5 ? 3 : 1, gl.FLOAT, false, F * 4, i * 12);
    gl.vertexAttribDivisor(at, 1);
  });
  const sheet = buffer(new Float32Array([-0.5, -0.5, 0.5, -0.5, 0.5, 0.5, -0.5, -0.5, 0.5, 0.5, -0.5, 0.5]));
  const flat = (at: number) => {
    const vao = gl.createVertexArray();
    gl.bindVertexArray(vao);
    gl.bindBuffer(gl.ARRAY_BUFFER, sheet);
    gl.enableVertexAttribArray(at);
    gl.vertexAttribPointer(at, 2, gl.FLOAT, false, 0, 0);
    return vao;
  };
  const softVao = flat(D.a('p')), lastVao = flat(E.a('p'));

  // Everything is drawn into textures first: the blades, then their glow in two sizes.
  let W = 0, H = 0, sharp = 1.5, screens: Screens | undefined;
  const [format, kind] = float ? [gl.RGBA16F, gl.HALF_FLOAT] : [gl.RGBA8, gl.UNSIGNED_BYTE];
  const target = (w: number, h: number): Target => {
    const t = gl.createTexture(), f = gl.createFramebuffer();
    gl.bindTexture(gl.TEXTURE_2D, t);
    gl.texImage2D(gl.TEXTURE_2D, 0, format, w, h, 0, gl.RGBA, kind, null);
    for (const side of [gl.TEXTURE_MIN_FILTER, gl.TEXTURE_MAG_FILTER]) gl.texParameteri(gl.TEXTURE_2D, side, gl.LINEAR);
    for (const side of [gl.TEXTURE_WRAP_S, gl.TEXTURE_WRAP_T]) gl.texParameteri(gl.TEXTURE_2D, side, gl.CLAMP_TO_EDGE);
    gl.bindFramebuffer(gl.FRAMEBUFFER, f);
    gl.framebufferTexture2D(gl.FRAMEBUFFER, gl.COLOR_ATTACHMENT0, gl.TEXTURE_2D, t, 0);
    return { t, f, w, h };
  };
  const forget = () => {
    if (!screens) return;
    for (const { t, f } of [screens.full, screens.a, screens.a2, screens.b, screens.b2]) { gl.deleteTexture(t); gl.deleteFramebuffer(f); }
    gl.deleteRenderbuffer(screens.c);
    gl.deleteRenderbuffer(screens.d);
    gl.deleteFramebuffer(screens.f);
    screens = undefined;
  };
  const measure = () => {
    const ratio = Math.min(devicePixelRatio || 1, sharp), w = Math.round(canvas.clientWidth * ratio), h = Math.round(canvas.clientHeight * ratio);
    if ((w === W && h === H) || !w || !h) return;
    W = canvas.width = w;
    H = canvas.height = h;
    forget();
    const samples = Math.min(4, gl.getParameter(gl.MAX_SAMPLES)), f = gl.createFramebuffer(), c = gl.createRenderbuffer(), d = gl.createRenderbuffer();
    gl.bindFramebuffer(gl.FRAMEBUFFER, f);
    gl.bindRenderbuffer(gl.RENDERBUFFER, c);
    gl.renderbufferStorageMultisample(gl.RENDERBUFFER, samples, format, W, H);
    gl.framebufferRenderbuffer(gl.FRAMEBUFFER, gl.COLOR_ATTACHMENT0, gl.RENDERBUFFER, c);
    gl.bindRenderbuffer(gl.RENDERBUFFER, d);
    gl.renderbufferStorageMultisample(gl.RENDERBUFFER, samples, gl.DEPTH_COMPONENT24, W, H);
    gl.framebufferRenderbuffer(gl.FRAMEBUFFER, gl.DEPTH_ATTACHMENT, gl.RENDERBUFFER, d);
    const part = (by: number) => target(Math.max(1, W >> by), Math.max(1, H >> by));
    screens = { f, c, d, full: target(W, H), a: part(2), a2: part(2), b: part(4), b2: part(4) };
  };

  // Every section has an empty .slot. The picture is drawn exactly there, so it never lies under the words.
  const slots = page.getElementsByClassName('slot') as HTMLCollectionOf<HTMLElement>;
  const formOf = (slot: HTMLElement) => slot.dataset['form'] as FormName;
  const first = slots[0];
  const dawn = new Float32Array(2), climb = [0, 0], view = new Float32Array(16);
  let cur: Spot = { slot: first, form: formOf(first) }, old = cur;
  let part = 1, px = 0, py = 0, mx = 0, my = 0, clock = 0, last = 0, up = 0.27, yaw = -0.36, dip = 0, hover = -1, lamp = -3, top = 0;
  let shift: Vector = [0, 0], eye: Vector = [0, 0, 1];

  /** Middle and size of a box on the screen, in the measures of the picture. The canvas leaves the screen with the page. */
  const box = (x: number, y: number, w: number, h: number, fit: Form['fit']): Vector =>
    [(x / canvas.clientWidth) * 2 - 1, 1 - ((y - top) / canvas.clientHeight) * 2, Math.min(w / fit[0], h / fit[1]) / (canvas.clientHeight / (2 * DIST * TAN))];
  const plain = ({ slot, form }: Spot): Vector => {
    const r = slot.getBoundingClientRect();
    return box(r.left + r.width / 2, r.top + r.height / 2, r.width, r.height, forms[form].fit);
  };
  /** Chapter one: on the bench of a wide screen, or in the first chapter on a phone. */
  const bench = page.querySelector<HTMLElement>('.show .slot') ?? first;
  const second = () => (bench.getBoundingClientRect().width ? bench : slots[1]);
  /** Asked of the section, not of the slot in it: the browser has not laid out what is far away, and should not have to. */
  const near = (slot: HTMLElement) => {
    const r = (slot.closest('.step, .part') ?? slot).getBoundingClientRect();
    return r.width > 0 && r.bottom > -innerHeight / 2 && r.top < innerHeight * 1.5;
  };
  /** During the dive: from beside the words, to the middle of the screen, to where chapter one needs it. */
  const place = (spot: Spot): Vector => {
    if (spot.form !== 'hero' || !dive.on) return plain(spot);
    const middle = box(innerWidth / 2, innerHeight * 0.46, innerWidth * 0.9, innerHeight * 0.68, forms.town1.fit);
    return mix(mix(plain(spot), middle, smooth(dip / 0.62)), plain({ slot: second(), form: 'town1' }), smooth((dip - 0.6) / 0.32));
  };

  const choose = () => {
    const before = dip;
    dip = dive.at();
    let best = cur.slot.isConnected ? cur.slot : first, least = Infinity;
    for (const slot of slots) {
      if (!near(slot)) continue;
      const r = slot.getBoundingClientRect();
      if (!r.width || (dive.on && (slot === first) !== dip < 1)) continue;
      const away = Math.abs(r.top + r.height / 2 - innerHeight / 2);
      if (away < least) { least = away; best = slot; }
    }
    if (best === cur.slot && formOf(best) === cur.form) return;
    old = best === cur.slot ? { slot: best, form: cur.form } : cur;
    cur = { slot: best, form: formOf(best) };
    part = 0;
    // The small shop and the big one are the same picture, so the change of size cannot be seen.
    const into = old.form === 'hero' && cur.form === 'town1' && before > 0.85, back = old.form === 'town1' && cur.form === 'hero' && dip > 0.85;
    if (!into && !back) return;
    part = 1;
    for (let i = 0; i < N; i++) {
      for (let c = 0; c < 3; c++) {
        const o = i * F + c;
        now[o] = into ? (now[o] - REST[c]) / S : now[o] * S + REST[c];
        now[o + 9] *= into ? 1 / S : S;
      }
    }
  };

  /** Where the eye is, and what it sees. */
  const look = (T: number, dt: number) => {
    part = calm ? 1 : Math.min(1, part + dt / 0.95);
    const m = part * part * (3 - 2 * part), at = mix(old.slot.isConnected ? place(old) : place(cur), place(cur), m), form = forms[cur.form], home = cur.form === 'hero';
    const into = home ? smooth(dip / 0.92) : 0, k = calm ? 1 : 1 - Math.exp(-dt * (home && dip > 0 ? 12 : 4));
    up += (form.up + (forms.town1.up - form.up) * into - up) * k;
    // The short way round.
    const turn = (form.yaw ?? 0) * (1 - into) - yaw;
    yaw += (turn - Math.PI * 2 * Math.round(turn / (Math.PI * 2))) * (cur.form === 'ring' && !calm ? k * 0.7 : k);
    shift = [at[0], at[1]];
    const sx = mx * 3 + (calm ? 0 : Math.sin(T * 0.35) * 0.9), sz = DIST * Math.sqrt(1 - Math.min(0.8, up * up));
    const aim = REST.map((v) => v * (home ? smooth(dip / 0.46) : 0));
    eye = add(aim, [sx * Math.cos(yaw) + sz * Math.sin(yaw), DIST * up - my * 2, sz * Math.cos(yaw) - sx * Math.sin(yaw)], S ** into);
    const z = unit(sub(eye, aim)), x = unit(cross([0, 1, 0], z)), y = cross(z, x), f = at[2] / TAN, n = 0.5, r = 60;
    const M = [(f * H) / W, 0, 0, 0, 0, f, 0, 0, 0, 0, (r + n) / (n - r), -1, 0, 0, (2 * r * n) / (n - r), 0];
    const v = [x[0], y[0], z[0], 0, x[1], y[1], z[1], 0, x[2], y[2], z[2], 0, -dot(x, eye), -dot(y, eye), -dot(z, eye), 1];
    for (let c = 0; c < 4; c++) for (let i = 0; i < 4; i++) view[c * 4 + i] = M[i] * v[c * 4] + M[4 + i] * v[c * 4 + 1] + M[8 + i] * v[c * 4 + 2] + M[12 + i] * v[c * 4 + 3];

    const ratio = H / canvas.clientHeight, sky = strip.getBoundingClientRect(), way = scrollY + sky.top;
    dawn[0] = H - (sky.bottom - top) * ratio;
    dawn[1] = H - (sky.top - top) * ratio;
    climb[0] = clamp((scrollY + innerHeight) / way);
    climb[1] = clamp(scrollY / way);
  };

  /** The numbers of a form in one row, worked out once. This runs for every blade in every frame, so it makes no new lists. */
  const rows = new WeakMap<Blade[], Float32Array>();
  const rowOf = (list: Blade[]): Float32Array => {
    let row = rows.get(list);
    if (!row) {
      row = new Float32Array(N * F);
      list.forEach((b, i) => row!.set([...b.p, ...b.X, ...b.Y, ...b.s, ...b.c, b.g], i * F));
      rows.set(list, row);
    }
    return row;
  };
  /** Chapter one at the size of the first screen, for the dive. */
  let floorRow: Float32Array | undefined;
  const goal = new Float32Array(F);

  /** Moves every blade a little towards its place in the form. */
  const move = (T: number, dt: number) => {
    const home = cur.form === 'hero', list = forms[cur.form].make(), row = rowOf(list), pulse = calm ? -1 : (T % 6.5) / 4.4, rising = !calm && T < 3 && home;
    const melt = home ? smooth((dip - 0.42) / 0.45) : 0, floor = melt ? (floorRow ??= rowOf(forms.town1.make().map(small))) : row;
    const lit = !home || dip > 0.3 ? -2 : hover >= 0 ? hover : calm ? -2 : Math.floor(T / 2.4) % 4;
    if (lit !== lamp) { lamp = lit; labels.forEach((label, i) => label.classList.toggle('on', i === lit)); }
    for (let i = 0; i < N; i++) {
      const part = list[i].h, o = i * F, t = i / N, q = calm ? 1 : 1 - Math.exp(-dt * (3 + 3.2 * (((i * 37) % 97) / 97)));
      for (let c = 0; c < F; c++) goal[c] = row[o + c];
      if (rising) goal[10] *= ease(((T / 2) * 1.3 - t) * 4);
      if (!home) goal[15] += Math.exp(-(((t - pulse) * 20) ** 2)) * 0.28;
      if (part === lit) goal[15] += 0.16;
      if (melt) {
        // The shop grows into chapter one; everything else shrinks away where it is, large parts first.
        const shop = i < SHOP, large = Math.max(row[o + 9], row[o + 10], row[o + 11]) > 0.95, away = shop ? melt : 1 - (1 - melt) ** (large ? 26 : 9);
        for (let c = 0; c < F; c++) {
          const to = floor[o + c];
          if (c > 2 && c < 9) { if (shop || melt > 0.6) goal[c] = to; }
          else goal[c] += (to - goal[c]) * (c > 8 && c < 12 ? away : melt);
        }
      }
      if (!calm && (!home || part === 2)) goal[1] += Math.sin(t * 28 - T * 1.3) * 0.03;
      for (let c = 0; c < F; c++) data[o + c] = now[o + c] += (goal[c] - now[o + c]) * q;
      // The two directions stay at a right angle and keep their length.
      let ux = now[o + 6], uy = now[o + 7], uz = now[o + 8], l = Math.sqrt(ux * ux + uy * uy + uz * uz) || 1;
      ux /= l; uy /= l; uz /= l;
      let vx = now[o + 3], vy = now[o + 4], vz = now[o + 5];
      const lean = vx * ux + vy * uy + vz * uz;
      vx -= ux * lean; vy -= uy * lean; vz -= uz * lean;
      l = Math.sqrt(vx * vx + vy * vy + vz * vz) || 1;
      data[o + 3] = vx / l; data[o + 4] = vy / l; data[o + 5] = vz / l;
      data[o + 6] = ux; data[o + 7] = uy; data[o + 8] = uz;
    }
  };

  /** The names of the modules stand outside the ring and turn with it. */
  const pin = () => {
    if (cur.form !== 'ring') return;
    const r = cur.slot.getBoundingClientRect(), wide = canvas.clientWidth, tall = canvas.clientHeight;
    cur.slot.querySelectorAll<HTMLElement>('[data-part]').forEach((name) => {
      const a = angleOf(Number(name.dataset['part'])), ahead = Math.cos(a) * Math.sin(yaw) + Math.sin(a) * Math.cos(yaw), aside = Math.cos(a) * Math.cos(yaw) - Math.sin(a) * Math.sin(yaw);
      // Names behind the ring stand higher. All but the front one move out by half their width, and those behind make room for the object.
      const x = Math.cos(a) * 3.5, y = 0.2 - ahead * 0.62, z = Math.sin(a) * 3.5;
      const at = (row: number) => view[row] * x + view[4 + row] * y + view[8 + row] * z + view[12 + row], w = at(3), half = name.offsetWidth / 2;
      const left = ((at(0) / w + shift[0] + 1) / 2) * wide - r.left + Math.max(-1, Math.min(1, aside * 2.4)) * (half + Math.max(0, -ahead) * r.width * 0.035), down = ((1 - at(1) / w - shift[1]) / 2) * tall + top - r.top;
      name.style.translate = `${(Math.max(half, Math.min(r.width - half, left)) - half).toFixed(1)}px ${(down - name.offsetHeight / 2).toFixed(1)}px`;
    });
  };

  const draw = (T: number, dt: number) => {
    if (!screens) return;
    choose();
    look(T, dt);
    pin();
    move(T, dt);
    const { full, a, a2, b, b2 } = screens;
    gl.bindFramebuffer(gl.FRAMEBUFFER, screens.f);
    gl.viewport(0, 0, W, H);
    gl.clearColor(0, 0, 0, 0);
    gl.enable(gl.DEPTH_TEST);
    gl.clear(gl.COLOR_BUFFER_BIT | gl.DEPTH_BUFFER_BIT);
    gl.useProgram(B.p);
    gl.uniformMatrix4fv(B.u.view, false, view);
    gl.uniform2fv(B.u.shift, shift);
    gl.uniform3fv(B.u.eye, eye);
    gl.uniform2fv(B.u.dawn, dawn);
    gl.bindVertexArray(bladeVao);
    gl.bindBuffer(gl.ARRAY_BUFFER, live);
    gl.bufferSubData(gl.ARRAY_BUFFER, 0, data);
    gl.drawArraysInstanced(gl.TRIANGLES, 0, corners.length / 6, N);

    gl.disable(gl.DEPTH_TEST);
    gl.bindFramebuffer(gl.READ_FRAMEBUFFER, screens.f);
    gl.bindFramebuffer(gl.DRAW_FRAMEBUFFER, full.f);
    gl.blitFramebuffer(0, 0, W, H, 0, 0, W, H, gl.COLOR_BUFFER_BIT, gl.NEAREST);

    gl.useProgram(D.p);
    gl.bindVertexArray(softVao);
    gl.uniform1i(D.u.t, 0);
    gl.uniform1f(D.u.H, H);
    gl.uniform2fv(D.u.dawn, dawn);
    const soften = (from: Target, to: Target, dx: number, dy: number, cut = 0) => {
      gl.bindFramebuffer(gl.FRAMEBUFFER, to.f);
      gl.viewport(0, 0, to.w, to.h);
      gl.bindTexture(gl.TEXTURE_2D, from.t);
      gl.uniform2f(D.u.d, dx / to.w, dy / to.h);
      gl.uniform1f(D.u.cut, cut);
      gl.drawArrays(gl.TRIANGLES, 0, 6);
    };
    soften(full, a2, 1, 0, 0.5);
    soften(a2, a, 0, 1);
    soften(a, b2, 1.3, 0);
    soften(b2, b, 0, 1.3);

    gl.bindFramebuffer(gl.FRAMEBUFFER, null);
    gl.viewport(0, 0, W, H);
    gl.useProgram(E.p);
    gl.bindVertexArray(lastVao);
    [full, a, b].forEach((screen, i) => { gl.activeTexture(gl.TEXTURE0 + i); gl.bindTexture(gl.TEXTURE_2D, screen.t); });
    gl.uniform1i(E.u.t, 0);
    gl.uniform1i(E.u.a, 1);
    gl.uniform1i(E.u.b, 2);
    gl.uniform1f(E.u.asp, W / H);
    gl.uniform1f(E.u.H, H);
    gl.uniform2fv(E.u.climb, climb);
    gl.uniform2fv(E.u.dawn, dawn);
    gl.uniform2f(E.u.heart, shift[0] / 2 + 0.5, shift[1] / 2 + 0.5);
    gl.drawArrays(gl.TRIANGLES, 0, 6);
    gl.activeTexture(gl.TEXTURE0);
  };

  // The first frames also prepare the graphics card, so they do not count.
  let frame = 0, frames = -4, spent = 0, ready = false;
  /** A slow device gets a coarser picture, and then one that only moves with the page. */
  const judge = (ms: number) => {
    if (calm || ms > 500 || ++frames < 0) return;
    spent += ms;
    if (frames < 12) return;
    const each = spent / frames;
    if (each > 80) calm = true;
    else if (frames < 45) return;
    else if (each > 34) { if (sharp > 1) sharp = 1; else if (sharp > 0.6) sharp = 0.6; else calm = true; }
    frames = spent = 0;
  };
  const loop = (time: number) => {
    frame = 0;
    const r = canvas.getBoundingClientRect();
    top = r.top;
    // The footer has a picture of its own.
    if (document.hidden || r.bottom <= 0) { last = 0; return; }
    if (last) judge(time - last);
    const dt = last ? Math.min(0.05, (time - last) / 1000) : 0.016;
    last = time;
    clock += dt;
    mx += (px - mx) * 0.05;
    my += (py - my) * 0.05;
    measure();
    draw(clock, dt);
    if (!ready) { ready = true; onReady(); }
    if (!calm) wake();
  };
  const wake = () => { if (!frame) frame = requestAnimationFrame(loop); };

  const ended = new AbortController(), { signal } = ended;
  labels.forEach((label, i) => {
    label.addEventListener('pointerenter', () => { hover = i; wake(); }, { signal });
    label.addEventListener('pointerleave', () => { hover = -1; wake(); }, { signal });
  });
  addEventListener('pointermove', (event) => {
    if (event.pointerType !== 'mouse' || calm) return;
    px = event.clientX / innerWidth - 0.5;
    py = event.clientY / innerHeight - 0.5;
  }, { signal });
  for (const name of ['resize', CIRCLE_CHANGED]) addEventListener(name, wake, { signal });
  addEventListener('scroll', wake, { signal, passive: true });
  document.addEventListener('visibilitychange', () => { last = 0; wake(); }, { signal });
  // Sections that arrive later, and a chapter that changes the form of its slot.
  const watch = new MutationObserver(wake);
  watch.observe(page, { subtree: true, childList: true, attributes: true, attributeFilter: ['data-form'] });
  wake();

  return () => {
    ended.abort();
    watch.disconnect();
    cancelAnimationFrame(frame);
    forget();
    gl.getExtension('WEBGL_lose_context')?.loseContext();
  };
}
