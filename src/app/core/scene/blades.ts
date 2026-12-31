import { BLADES, FIELDS, FORMATIONS, SceneState, blade } from './formations';
import { LOOKS } from './looks';

const VERTEX = `#version 300 es
in vec3 p; in vec3 n; in vec3 at; in vec2 r; in vec3 s; in float h;
uniform mat4 view; uniform vec2 shift;
out vec3 vNormal, vWorld, vBox, vSize; out float vLight;
void main() {
  vec3 q = p * s, m = n;
  float c = cos(r.y), d = sin(r.y);
  q.xy = mat2(c, d, -d, c) * q.xy; m.xy = mat2(c, d, -d, c) * m.xy;
  c = cos(r.x); d = sin(r.x);
  q.xz = mat2(c, -d, d, c) * q.xz; m.xz = mat2(c, -d, d, c) * m.xz;
  q += at;
  vNormal = m; vWorld = q; vLight = h; vBox = p; vSize = s;
  gl_Position = view * vec4(q, 1.); gl_Position.xy += shift * gl_Position.w;
}`;
const FRAGMENT = `#version 300 es
precision highp float;
in vec3 vNormal, vWorld, vBox, vSize; in float vLight;
uniform vec3 eye; out vec4 color;
void main() {
  vec3 n = normalize(vNormal), v = normalize(eye - vWorld), l = normalize(vec3(-.5, .9, .45));
  float rim = pow(1. - abs(dot(n, v)), 2.5), lit = max(dot(n, l), 0.), y = vBox.y;
  vec3 e = (.5 - abs(vec3(vBox.x, y - .5, vBox.z))) * vSize;
  float edge = 1. - smoothstep(0., .022, min(max(e.x, e.y), max(e.z, min(e.x, e.y))));
  vec3 c = mix(vec3(.10, .20, .62), vec3(.42, .56, 1.), clamp(y * .7 + lit * .4, 0., 1.)) + rim * .2 + edge * .16;
  float live = clamp(vLight, 0., 1.);
  c = mix(c, vec3(.86, .92, 1.), live);
  float a = clamp(mix(.42, .6, y) + .35 + rim * .3 + edge * .25 + live * .4, 0., .97);
  color = vec4(c * a, a);
}`;

type Vec = [number, number, number];
const rgb = (hex: string): Vec => [1, 3, 5].map((k) => parseInt(hex.slice(k, k + 2), 16) / 255) as Vec;
const SKIES = Object.fromEntries(Object.entries(LOOKS).map(([k, v]) => [k, { top: rgb(v.top), horizon: rgb(v.horizon) }]));
const unit = (a: Vec): Vec => { const l = Math.hypot(...a) || 1; return [a[0] / l, a[1] / l, a[2] / l]; };
const cross = (a: Vec, b: Vec): Vec => [a[1] * b[2] - a[2] * b[1], a[2] * b[0] - a[0] * b[2], a[0] * b[1] - a[1] * b[0]];
const dot = (a: Vec, b: Vec) => a[0] * b[0] + a[1] * b[1] + a[2] * b[2];

/** Draws the 360 blades with WebGL. Everything it needs to know about the page is in `state`. */
export class Blades {
  private readonly gl: WebGL2RenderingContext;
  private readonly uniform: Record<string, WebGLUniformLocation | null> = {};
  private readonly now = new Float32Array(BLADES * FIELDS);
  private readonly packed = new Float32Array(BLADES * FIELDS);
  private readonly light = new Float32Array(BLADES);
  private readonly depth = new Float32Array(BLADES);
  private readonly order = Array.from({ length: BLADES }, (_, i) => i);
  private readonly matrix = new Float32Array(16);
  private readonly cam: { eye: Vec; at: Vec };
  private readonly resize: ResizeObserver;
  private width = 1;
  private height = 1;
  private time = 0;
  private last = 0;
  private frame = 0;
  private quality: number;
  private slow = 0;
  private counted = 0;

  constructor(private readonly canvas: HTMLCanvasElement, private readonly view: HTMLElement, readonly state: SceneState, private readonly calm: boolean) {
    const gl = canvas.getContext('webgl2', { alpha: true, antialias: true, powerPreference: 'low-power' });
    if (!gl) throw new Error('No WebGL');
    this.gl = gl;
    this.quality = Math.min(devicePixelRatio || 1, innerWidth > 900 ? 1.5 : 1.25);
    this.build();

    const shape = FORMATIONS[state.form], { top, horizon } = SKIES[state.form];
    this.cam = { eye: [...shape.eye], at: [...shape.at] };
    const css = (f: (i: number) => number) => [0, 1, 2].map((i) => Math.round(f(i) * 255)).join(' ');
    view.style.background = `linear-gradient(rgb(${css((i) => top[i])}), rgb(${css((i) => horizon[i])}) 72%, rgb(${css((i) => (top[i] + horizon[i]) / 2)}))`;
    this.settle(1);
    // The first picture grows out of the floor.
    if (!calm) for (let i = 0; i < BLADES; i++) this.now[i * FIELDS + 6] = 0;
    this.resize = new ResizeObserver(() => { this.measure(); if (!this.frame) this.draw(0); });
    this.measure();
    this.resize.observe(canvas);
  }

  /** Runs while a scene is on the screen, and stops when it is not. */
  run(on: boolean): void {
    if (this.calm) { if (on) this.draw(0); return; }
    if (on && !this.frame) { this.last = 0; this.frame = requestAnimationFrame(this.loop); }
    if (!on && this.frame) { cancelAnimationFrame(this.frame); this.frame = 0; }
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
    const { state, now, light, calm } = this, shape = FORMATIONS[state.form];
    for (let i = 0; i < BLADES; i++) {
      shape.place(i, this.time, state);
      light[i] += (blade[8] - light[i]) * (calm ? 1 : 1 - Math.exp(-dt * 7));
      const k = calm ? 1 : 1 - Math.exp(-dt * (2.4 + (2.6 * ((i * 37) % BLADES)) / BLADES)), o = i * FIELDS;
      for (let j = 0; j < 8; j++) now[o + j] += (blade[j] - now[o + j]) * k;
      now[o + 8] = light[i];
    }
  }

  private draw(dt: number): void {
    const { gl, state, cam, packed, now, depth, order, uniform } = this, { eye, at } = FORMATIONS[state.form];
    this.time += dt;
    this.settle(dt);

    const k = this.calm ? 1 : 1 - Math.exp(-dt * 2.6), lean = this.calm ? 0 : 1;
    const ease = (from: Vec, to: Vec) => { for (let j = 0; j < 3; j++) from[j] += (to[j] - from[j]) * k; };
    ease(cam.eye, [eye[0] + state.px * 1.2 * lean, eye[1] - state.py * 0.7 * lean, eye[2]]);
    ease(cam.at, at);
    this.aim();

    // Far blades first, because they are see-through.
    const z = unit([cam.eye[0] - cam.at[0], cam.eye[1] - cam.at[1], cam.eye[2] - cam.at[2]]);
    for (let i = 0; i < BLADES; i++) { const o = i * FIELDS; depth[i] = now[o] * z[0] + (now[o + 1] + now[o + 6] * 0.5) * z[1] + now[o + 2] * z[2]; }
    order.sort((a, b) => depth[a] - depth[b]);
    for (let j = 0; j < BLADES; j++) { const o = order[j] * FIELDS; for (let c = 0; c < FIELDS; c++) packed[j * FIELDS + c] = now[o + c]; }

    gl.bufferSubData(gl.ARRAY_BUFFER, 0, packed);
    gl.clear(gl.COLOR_BUFFER_BIT);
    gl.uniformMatrix4fv(uniform['view'], false, this.matrix);
    gl.uniform2f(uniform['shift'], 0, (this.width > 900 ? 0.01 : 0.21) - (state.below * 2) / this.height);
    gl.uniform3f(uniform['eye'], ...cam.eye);
    gl.drawArraysInstanced(gl.TRIANGLES, 0, 36, BLADES);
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
    for (const name of ['view', 'shift', 'eye']) this.uniform[name] = gl.getUniformLocation(program, name);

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
