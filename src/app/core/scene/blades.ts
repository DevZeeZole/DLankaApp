import { BLADES, FIELDS, FORMATIONS, PART, SceneState, blade, firstOf, partOf, spot } from './formations';
import { LOOKS } from './looks';

const VERTEX = `#version 300 es
in vec3 p; in vec3 n; in vec3 at; in vec2 r; in vec3 s; in float h;
uniform mat4 view; uniform vec2 shift; uniform float mirror;
out vec3 vNormal, vWorld, vBox, vSize; out float vLight;
void main() {
  vec3 q = p * s, m = n;
  float c = cos(r.y), d = sin(r.y);
  q.xy = mat2(c, d, -d, c) * q.xy; m.xy = mat2(c, d, -d, c) * m.xy;
  c = cos(r.x); d = sin(r.x);
  q.xz = mat2(c, -d, d, c) * q.xz; m.xz = mat2(c, -d, d, c) * m.xz;
  q += at; q.y *= mirror; m.y *= mirror;
  vNormal = m; vWorld = q; vLight = h; vBox = p; vSize = s;
  gl_Position = view * vec4(q, 1.); gl_Position.xy += shift * gl_Position.w;
}`;
const FRAGMENT = `#version 300 es
precision highp float;
in vec3 vNormal, vWorld, vBox, vSize; in float vLight;
uniform vec3 eye; uniform float day, mirror; out vec4 color;
void main() {
  vec3 n = normalize(vNormal), v = normalize(eye - vWorld), l = normalize(vec3(-.5, .9, .45));
  float rim = pow(1. - abs(dot(n, v)), 2.5), lit = max(dot(n, l), 0.), y = vBox.y;
  vec3 e = (.5 - abs(vec3(vBox.x, y - .5, vBox.z))) * vSize;
  float edge = 1. - smoothstep(0., .022, min(max(e.x, e.y), max(e.z, min(e.x, e.y))));
  vec3 c = mix(mix(vec3(.12, .42, .68), vec3(.10, .40, .66), day), mix(vec3(.86, .96, 1.), vec3(.62, .85, .96), day), clamp(y * .75 + lit * .45, 0., 1.));
  c += rim * .35 * (1. - day * .6);
  c = mix(c, mix(vec3(1.), vec3(.04, .25, .45), day), edge * .55);
  float live = clamp(vLight, 0., 1.);
  c = mix(c, vec3(1., .33 + .25 * y, .21 + .1 * y), live);
  float a = clamp(mix(.42, .6, y) + rim * .3 + edge * .25 + live * .4, 0., .97);
  if (mirror < 0.) a *= .24 * (1. - smoothstep(0., 1.1, -vWorld.y));
  color = vec4(c * a, a);
}`;

type Vec = [number, number, number];
const rgb = (hex: string): Vec => [1, 3, 5].map((k) => parseInt(hex.slice(k, k + 2), 16) / 255) as Vec;
const SKIES = Object.fromEntries(Object.entries(LOOKS).map(([k, v]) => [k, { top: rgb(v.top), horizon: rgb(v.horizon), day: v.day ? 1 : 0 }]));
const unit = (a: Vec): Vec => { const l = Math.hypot(...a) || 1; return [a[0] / l, a[1] / l, a[2] / l]; };
const cross = (a: Vec, b: Vec): Vec => [a[1] * b[2] - a[2] * b[1], a[2] * b[0] - a[0] * b[2], a[0] * b[1] - a[1] * b[0]];
const dot = (a: Vec, b: Vec) => a[0] * b[0] + a[1] * b[1] + a[2] * b[2];

/** Draws the 360 blades with WebGL. Everything it needs to know about the page is in `state`. */
export class Blades {
  /** Called after every frame, to place labels over the picture. */
  onFrame?: () => void;
  /** Progress of a sale around the ring, in modules (0 to 4), or null. */
  sale: number | null = null;

  private readonly gl: WebGL2RenderingContext;
  private readonly uniform: Record<string, WebGLUniformLocation | null> = {};
  private readonly now = new Float32Array(BLADES * FIELDS);
  private readonly packed = new Float32Array(BLADES * FIELDS);
  private readonly light = new Float32Array(BLADES);
  private readonly push = new Float32Array(BLADES);
  private readonly depth = new Float32Array(BLADES);
  private readonly order = Array.from({ length: BLADES }, (_, i) => i);
  private readonly matrix = new Float32Array(16);
  private readonly cam: { eye: Vec; at: Vec; top: Vec; horizon: Vec; day: number; x: number; y: number; shade: number };
  private readonly resize: ResizeObserver;
  width = 1;
  private height = 1;
  private time = 0;
  private last = 0;
  private frame = 0;
  private sky = '';
  private quality: number;
  private slow = 0;
  private counted = 0;

  constructor(private readonly canvas: HTMLCanvasElement, private readonly view: HTMLElement, readonly state: SceneState, private readonly calm: boolean) {
    const gl = canvas.getContext('webgl2', { alpha: true, antialias: true, powerPreference: 'low-power' });
    if (!gl) throw new Error('No WebGL');
    this.gl = gl;
    this.quality = Math.min(devicePixelRatio || 1, innerWidth > 900 ? 1.5 : 1.25);
    this.build();

    const shape = FORMATIONS[state.form], sky = SKIES[state.form];
    this.cam = { eye: shape.eye(state), at: shape.at(state), top: [...sky.top], horizon: [...sky.horizon], day: sky.day, x: 0, y: 0, shade: 0 };
    this.settle(1);
    // The first picture grows out of the floor.
    if (!calm) for (let i = 0; i < BLADES; i++) this.now[i * FIELDS + 6] = 0;
    this.resize = new ResizeObserver(() => { this.measure(); if (!this.frame) this.draw(0); });
    this.measure();
    this.resize.observe(canvas);
  }

  get wide(): boolean { return this.width > 900; }

  /** Runs while a scene is on the screen, and stops when it is not. */
  run(on: boolean): void {
    if (this.calm) { if (on) this.draw(0); return; }
    if (on && !this.frame) { this.last = 0; this.frame = requestAnimationFrame(this.loop); }
    if (!on && this.frame) { cancelAnimationFrame(this.frame); this.frame = 0; }
  }

  /** Lifts the blades of a module for a moment. */
  nudge(module: number, power: number): void {
    for (let i = firstOf(module); i < firstOf(module + 1); i++) this.push[i] = Math.max(this.push[i], power * Math.sin((i / PART - module) * Math.PI));
    if (this.calm) this.draw(0);
  }

  /** Position on the screen of a point above a module of the ring. */
  overRing(module: number): [number, number] {
    const a = (((module + 0.5) * PART) / BLADES) * Math.PI * 2 + this.time * 0.03;
    return this.project([Math.cos(a) * 3.5, 1.55, Math.sin(a) * 3.5]);
  }
  /** Position on the screen of one of the seven modules. */
  overSpot(module: number, above = false): [number, number] {
    const [x, , z] = spot(module);
    return this.project([x, above ? 2.25 : 0.9, z]);
  }

  destroy(): void {
    this.run(false);
    this.resize.disconnect();
  }

  private readonly loop = (now: number): void => {
    this.frame = requestAnimationFrame(this.loop);
    const ms = this.last ? now - this.last : 16;
    this.last = now;
    this.adapt(ms);
    this.draw(Math.min(ms / 1000, 0.05));
  };

  /** Slow device: fewer pixels first, then a still picture. */
  private adapt(ms: number): void {
    if (ms > 400) return; // the tab was away
    this.counted++;
    if (ms > 34) this.slow++;
    if (this.counted < 24) return;
    if (this.slow > 12) {
      if (this.quality > 0.8) { this.quality = Math.max(0.75, this.quality * 0.7); this.measure(); }
      else this.view.dispatchEvent(new CustomEvent('blades-too-slow'));
    }
    this.counted = this.slow = 0;
  }

  private measure(): void {
    this.width = this.canvas.clientWidth || 1;
    this.height = this.canvas.clientHeight || 1;
    this.canvas.width = this.width * this.quality;
    this.canvas.height = this.height * this.quality;
    this.gl.viewport(0, 0, this.canvas.width, this.canvas.height);
  }

  /** Moves every blade towards its place. Each has its own speed, so a change of shape flows. */
  private settle(dt: number): void {
    const { state, now, light, push, calm } = this, shape = FORMATIONS[state.form], onRing = state.form === 'ring';
    const head = this.sale === null ? -99 : (this.sale + 0.5) * PART;
    for (let i = 0; i < BLADES; i++) {
      shape.place(i, this.time, state);
      push[i] *= Math.exp(-dt * 1.6);
      const module = partOf(i);
      let live = blade[8];
      if (onRing) {
        if (module < 4 && head > 0 && head < 4 * PART - 5) {
          const d = i - head, hit = Math.exp((-d * d) / 90);
          live = Math.max(live, hit);
          if (hit > 0.3) push[i] = Math.max(push[i], hit * 0.8);
        }
        if (blade[6] > 0) blade[6] += push[i] * 0.9;
      }
      if (module === state.hover) live = Math.max(live, 0.85);
      light[i] += (live - light[i]) * (calm ? 1 : 1 - Math.exp(-dt * 7));
      const k = calm ? 1 : 1 - Math.exp(-dt * (2.4 + (2.6 * ((i * 37) % BLADES)) / BLADES)), o = i * FIELDS;
      for (let j = 0; j < 8; j++) now[o + j] += (blade[j] - now[o + j]) * k;
      now[o + 8] = light[i];
    }
  }

  private draw(dt: number): void {
    const { gl, state, cam, packed, now, depth, order, uniform } = this, shape = FORMATIONS[state.form], sky = SKIES[state.form], wide = this.wide;
    this.time += dt;
    this.settle(dt);

    const k = this.calm ? 1 : 1 - Math.exp(-dt * 2.6);
    const ease = (from: Vec, to: Vec) => { for (let j = 0; j < 3; j++) from[j] += (to[j] - from[j]) * k; };
    const eye = shape.eye(state), form = state.layout === 'form', far = (wide ? state.zoom : (shape.far ?? 1.55)) * (form ? 1.4 : !wide && state.layout === 'ends' ? 1.25 : 1), lean = this.calm ? 0 : 1;
    ease(cam.eye, [eye[0] + state.px * 1.2 * lean, eye[1] - state.py * 0.7 * lean, eye[2] * far]);
    ease(cam.at, shape.at(state));
    ease(cam.top, sky.top);
    ease(cam.horizon, sky.horizon);
    cam.day += (sky.day - cam.day) * k;
    cam.x += ((wide ? (form ? -shape.shift : shape.shift) : this.width > 600 && shape.shift ? 0.16 : 0) - cam.x) * k;
    cam.y += ((wide ? (form ? (state.form === 'fan' ? -0.9 : -0.6) : (shape.lift ?? -0.12)) : state.form === 'skyline' ? -0.24 : state.form === 'fan' ? -0.95 : { side: -0.4, middle: -0.08, ends: 0.42, list: -0.75, form: -0.5 }[state.layout]) - cam.y) * k;
    const shaded = wide ? !sky.day && shape.shift > 0 && !form : state.layout === 'ends';
    cam.shade += ((shaded ? 1 : 0) - cam.shade) * k;
    this.paintSky();
    this.aim();

    // Far blades first, because they are see-through.
    const z = unit([cam.eye[0] - cam.at[0], cam.eye[1] - cam.at[1], cam.eye[2] - cam.at[2]]);
    for (let i = 0; i < BLADES; i++) { const o = i * FIELDS; depth[i] = now[o] * z[0] + (now[o + 1] + now[o + 6] * 0.5) * z[1] + now[o + 2] * z[2]; }
    order.sort((a, b) => depth[a] - depth[b]);
    for (let j = 0; j < BLADES; j++) { const o = order[j] * FIELDS; for (let c = 0; c < FIELDS; c++) packed[j * FIELDS + c] = now[o + c]; }

    gl.bufferSubData(gl.ARRAY_BUFFER, 0, packed);
    gl.clear(gl.COLOR_BUFFER_BIT);
    gl.uniformMatrix4fv(uniform['view'], false, this.matrix);
    gl.uniform2f(uniform['shift'], cam.x, cam.y);
    gl.uniform3f(uniform['eye'], ...cam.eye);
    gl.uniform1f(uniform['day'], cam.day);
    if (shape.floor !== false) this.pass(-1, gl.CW); // reflection
    this.pass(1, gl.CCW);
    this.onFrame?.();
  }

  private pass(mirror: number, front: number): void {
    this.gl.uniform1f(this.uniform['mirror'], mirror);
    this.gl.frontFace(front);
    this.gl.drawArraysInstanced(this.gl.TRIANGLES, 0, 36, BLADES);
  }

  private paintSky(): void {
    const { top, horizon, shade } = this.cam, style = this.view.style;
    const css = (f: (i: number) => number) => [0, 1, 2].map((i) => Math.round(f(i) * 255)).join(' ');
    const sky = `linear-gradient(rgb(${css((i) => top[i])}), rgb(${css((i) => horizon[i])}) 72%, rgb(${css((i) => (top[i] + horizon[i]) / 2)}))`, key = sky + shade.toFixed(2);
    if (key === this.sky) return; // a change of style costs time, also when nothing changes
    this.sky = key;
    style.setProperty('--shade', css((i) => top[i] * 0.7 + horizon[i] * 0.3));
    style.setProperty('--shade-on', shade.toFixed(2));
    style.background = sky;
  }

  /** Camera matrix. */
  private aim(): void {
    const { eye, at } = this.cam, m = this.matrix;
    const z = unit([eye[0] - at[0], eye[1] - at[1], eye[2] - at[2]]), x = unit(cross([0, 1, 0], z)), y = cross(z, x);
    const g = 1 / Math.tan(0.36), n = 0.1, f = 60;
    const look = [x[0], y[0], z[0], 0, x[1], y[1], z[1], 0, x[2], y[2], z[2], 0, -dot(x, eye), -dot(y, eye), -dot(z, eye), 1];
    const lens = [(g * this.height) / this.width, 0, 0, 0, 0, g, 0, 0, 0, 0, (f + n) / (n - f), -1, 0, 0, (2 * f * n) / (n - f), 0];
    for (let c = 0; c < 4; c++) for (let r = 0; r < 4; r++) { let v = 0; for (let j = 0; j < 4; j++) v += lens[j * 4 + r] * look[c * 4 + j]; m[c * 4 + r] = v; }
  }

  private project(p: Vec): [number, number] {
    const m = this.matrix, w = m[3] * p[0] + m[7] * p[1] + m[11] * p[2] + m[15];
    const x = (m[0] * p[0] + m[4] * p[1] + m[8] * p[2] + m[12]) / w + this.cam.x, y = (m[1] * p[0] + m[5] * p[1] + m[9] * p[2] + m[13]) / w + this.cam.y;
    return [((x + 1) / 2) * this.width, ((1 - y) / 2) * this.height];
  }

  private build(): void {
    const gl = this.gl, program = gl.createProgram();
    for (const [type, source] of [[gl.VERTEX_SHADER, VERTEX], [gl.FRAGMENT_SHADER, FRAGMENT]] as const) {
      const shader = gl.createShader(type)!;
      gl.shaderSource(shader, source);
      gl.compileShader(shader);
      gl.attachShader(program, shader);
    }
    ['p', 'n', 'at', 'r', 's', 'h'].forEach((name, i) => gl.bindAttribLocation(program, i, name));
    gl.linkProgram(program);
    if (!gl.getProgramParameter(program, gl.LINK_STATUS)) throw new Error('Shader: ' + gl.getProgramInfoLog(program));
    gl.useProgram(program);
    for (const name of ['view', 'shift', 'mirror', 'eye', 'day']) this.uniform[name] = gl.getUniformLocation(program, name);

    // One box, standing on the floor.
    const box: number[] = [];
    for (const [axis, side] of [[0, 1], [0, -1], [1, 1], [1, -1], [2, 1], [2, -1]]) {
      const u = (axis + 1) % 3, w = (axis + 2) % 3;
      const corners = side > 0 ? [[-1, -1], [1, -1], [1, 1], [-1, -1], [1, 1], [-1, 1]] : [[-1, -1], [1, 1], [1, -1], [-1, -1], [-1, 1], [1, 1]];
      for (const [a, b] of corners) {
        const p = [0, 0, 0], n = [0, 0, 0];
        p[axis] = side * 0.5; p[u] = a * 0.5; p[w] = b * 0.5; n[axis] = side; p[1] += 0.5;
        box.push(...p, ...n);
      }
    }
    gl.bindBuffer(gl.ARRAY_BUFFER, gl.createBuffer());
    gl.bufferData(gl.ARRAY_BUFFER, new Float32Array(box), gl.STATIC_DRAW);
    for (const i of [0, 1]) { gl.enableVertexAttribArray(i); gl.vertexAttribPointer(i, 3, gl.FLOAT, false, 24, i * 12); }
    gl.bindBuffer(gl.ARRAY_BUFFER, gl.createBuffer());
    gl.bufferData(gl.ARRAY_BUFFER, this.packed.byteLength, gl.DYNAMIC_DRAW);
    for (const [i, size, offset] of [[2, 3, 0], [3, 2, 12], [4, 3, 20], [5, 1, 32]]) {
      gl.enableVertexAttribArray(i); gl.vertexAttribPointer(i, size, gl.FLOAT, false, FIELDS * 4, offset); gl.vertexAttribDivisor(i, 1);
    }
    gl.enable(gl.BLEND);
    gl.blendFunc(gl.ONE, gl.ONE_MINUS_SRC_ALPHA);
    gl.enable(gl.CULL_FACE);
  }
}
