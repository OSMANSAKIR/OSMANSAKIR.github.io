// Weather for the biomes (see BIOMES in world.ts): rain, wind gusts, lightning,
// meteors and aurora light. game.ts owns the hazards and passes their state in
// a WeatherView every frame; this module only draws it.
// Pixel-crisp like backdrop.ts: fillStyle + globalAlpha + integer fillRect.
// Nothing here calls Math.random: every scatter is hashed from stable values
// (drop index and cycle, the bolt's strike point, the meteor's entry point,
// integer time steps), so it never flickers at random.
import { VIEW_H, VIEW_W, sy } from "./world";

/** A lightning strike at a world point. While `strike` is false it is the telegraph (age 0..BOLT_WARN s); then the bolt itself (age 0..BOLT_LIFE s). */
export interface Bolt {
  x: number;
  y: number;
  age: number;
  strike: boolean;
}
/** A meteor in world coordinates, falling diagonally; `age` in seconds since it appeared. For age < METEOR_WARN it hangs at its entry point as a warning (not moving, harmless); then it flies along (vx, vy). */
export interface Meteor {
  x: number;
  y: number;
  vx: number;
  vy: number;
  age: number;
}
export interface WeatherView {
  biome: number; // index into BIOMES
  rain: number; // 0..1
  wind: number; // signed gust strength -1..1, + blows right
  windWarn: number; // 0..1 build-up before a gust (signed like wind)
  flash: number; // 0..1 whole-sky lightning flash
  bolts: Bolt[];
  meteors: Meteor[];
  aurora: number; // 0..1 aurora storm glow in the thermosphere
}
export const BOLT_WARN = 1.1;
export const BOLT_LIFE = 0.35;
export const METEOR_WARN = 0.8;

export const CALM: WeatherView = { biome: 0, rain: 0, wind: 0, windWarn: 0, flash: 0, bolts: [], meteors: [], aurora: 0 };

// ---------------------------------------------------------------- helpers

const clamp01 = (v: number) => (v < 0 ? 0 : v > 1 ? 1 : v);
const mod = (a: number, n: number) => ((a % n) + n) % n;
/** Integer hash → [0, 1). */
function hash(a: number, b: number) {
  let h = Math.imul(a ^ 0x2c1b3c6d, 0x297a2d39) ^ Math.imul(b + 0x6a09e667, 0x85ebca77);
  h = Math.imul(h ^ (h >>> 15), 0x2c1b3c6d);
  h = Math.imul(h ^ (h >>> 12), 0x297a2d39);
  return ((h ^ (h >>> 15)) >>> 0) / 4294967296;
}

let g: CanvasRenderingContext2D;
let fill = "";
function rect(x: number, y: number, w: number, h: number, c: string) {
  if (c !== fill) g.fillStyle = fill = c;
  g.fillRect(Math.round(x), Math.round(y), w, h);
}
const alpha = (a: number) => (g.globalAlpha = clamp01(a));
function begin(ctx: CanvasRenderingContext2D) {
  g = ctx;
  fill = "";
  ctx.globalAlpha = 1;
}

/** Pixels of a 1 px line, corner to corner, as vertical runs [x, y, h]. */
function line(x0: number, y0: number, x1: number, y1: number, out: number[]) {
  x0 = Math.round(x0);
  y0 = Math.round(y0);
  x1 = Math.round(x1);
  y1 = Math.round(y1);
  const n = Math.max(Math.abs(x1 - x0), Math.abs(y1 - y0));
  let rx = x0;
  let ry = y0;
  let rh = 1;
  for (let i = 1; i <= n; i++) {
    const x = Math.round(x0 + ((x1 - x0) * i) / n);
    const y = Math.round(y0 + ((y1 - y0) * i) / n);
    if (x === rx && y === ry + rh) rh++;
    else if (x === rx && y === ry - 1) {
      ry = y;
      rh++;
    } else {
      out.push(rx, ry, rh);
      rx = x;
      ry = y;
      rh = 1;
    }
  }
  out.push(rx, ry, rh);
}
function runs(r: number[], dx: number, dy: number, c: string) {
  for (let i = 0; i < r.length; i += 3) {
    const y = r[i + 1] + dy;
    if (y + r[i + 2] > 0 && y < VIEW_H) rect(r[i] + dx, y, 1, r[i + 2], c);
  }
}

// Lightning colours: a white core in a blue-white glow, gold sparks and warning light.
const ZAP = { core: "#ffffff", glow: "#9cc4ff", fork: "#dfe8ff", spark: "#fff3a0", spark2: "#ffffff", warn: "#ffd75e", flash: "#eef2ff" };

// ---------------------------------------------------------------- back

/** After the backdrop, before the tree: the gloom of storm clouds and other far-away weather. */
export function drawWeatherBack(ctx: CanvasRenderingContext2D, camX: number, camBottom: number, t: number, w: WeatherView): void {
  begin(ctx);
  if (w.rain > 0) {
    // storm gloom, heaviest under the cloud deck at the top
    for (let i = 0; i < 12; i++) {
      alpha((0.5 - 0.022 * i) * w.rain);
      rect(0, i * 18, VIEW_W, 18, "#18202f");
    }
    farFlicker(t, w.rain);
  }
  // the aurora comes on as a biome flag; ease it in and out so it never pops
  const dt = Math.max(0, Math.min(0.1, t - lastT));
  lastT = t;
  auroraLevel += (w.aurora - auroraLevel) * Math.min(1, dt * 0.8);
  const cc = camBottom + VIEW_H / 2;
  const s = auroraLevel * clamp01((cc - 2800) / 250) * clamp01((3950 - cc) / 250);
  if (s > 0.01) aurora(Math.round(camX), t, s);
  ctx.globalAlpha = 1;
}
let auroraLevel = 0;
let lastT = 0;

// Cloud-to-cloud lightning far away: a patch of the sky lights up for a beat, with a thin crawler.
function farFlicker(t: number, rain: number) {
  const STEP = 1.3;
  const k = Math.floor(t / STEP);
  for (const kk of [k - 1, k]) {
    if (hash(kk, 11) > 0.45 * rain + 0.1) continue;
    const a = t - kk * STEP - hash(kk, 12) * 0.9;
    if (a < 0 || a > 0.32) continue;
    // two or three quick pulses
    const on = a < 0.06 ? 1 : a < 0.1 ? 0.25 : a < 0.16 ? 0.8 : a < 0.2 ? 0.2 : (0.32 - a) / 0.12 * 0.5;
    const x = 30 + hash(kk, 13) * (VIEW_W - 60);
    const y = 12 + hash(kk, 14) * 60;
    const glow = 0.1 * on * rain;
    for (const [rx, ry, f] of [[46, 22, 0.6], [32, 15, 0.8], [18, 9, 1]]) {
      alpha(glow * f);
      for (let dy = -ry; dy <= ry; dy += 3) {
        const hw = Math.round(rx * Math.sqrt(1 - (dy / ry) ** 2));
        rect(x - hw, y + dy, 2 * hw, 3, "#dfe3ff");
      }
    }
    // the crawler: a jagged hairline running sideways inside the cloud
    const r: number[] = [];
    const dir = hash(kk, 15) < 0.5 ? -1 : 1;
    let px = x - dir * 20;
    let py = y;
    for (let i = 0; i < 6; i++) {
      const nx = px + dir * (5 + hash(kk, 20 + i) * 6);
      const ny = py + (hash(kk, 30 + i) - 0.5) * 8;
      line(px, py, nx, ny, r);
      px = nx;
      py = ny;
    }
    alpha(0.55 * on * rain);
    runs(r, 0, 0, "#f4f2ff");
  }
}

// The thermosphere's aurora: tall curtains of light that fold and ripple across the sky,
// with gaps between them so the playfield stays clear.
function aurora(cx: number, t: number, s: number) {
  const ox = Math.round(cx * 0.15);
  for (let x = 0; x < VIEW_W; x += 2) {
    const u = x + ox;
    // the curtain wanders, and folds travel along it
    const env = 0.55 * Math.sin(u * 0.013 + t * 0.21) + 0.45 * Math.sin(u * 0.031 - t * 0.37 + 2) + 0.1;
    const e = 0.75 * s * clamp01(env / 0.8);
    if (e <= 0.02) continue;
    const grain = hash(u >> 1, 77);
    const ray = 0.5 + 0.5 * (0.5 * grain + 0.5 * (0.5 + 0.5 * Math.sin(u * 0.29 + t * 1.6 + grain * 5)));
    const base = Math.round(118 + 26 * Math.sin(u * 0.011 - t * 0.25) + 9 * Math.sin(u * 0.043 + t * 0.6));
    const h = Math.round((50 + 60 * e + 30 * grain) * ray);
    alpha(0.11 * e);
    rect(x, base - h - 18, 2, h + 18, "#b76cf0");
    alpha(0.16 * e * ray);
    rect(x, base - Math.round(h * 0.7), 2, Math.round(h * 0.7), "#38f59a");
    alpha(0.22 * e * ray);
    rect(x, base - Math.round(h * 0.32), 2, Math.round(h * 0.32), "#6dffb9");
    alpha(0.5 * e * ray);
    rect(x, base - 2, 2, 2, "#e4fff1");
  }
}

// ---------------------------------------------------------------- front

/** After everything in the world: rain, wind streaks, lightning and meteors, then the flash. */
export function drawWeatherFront(ctx: CanvasRenderingContext2D, camX: number, camBottom: number, t: number, w: WeatherView): void {
  begin(ctx);
  const cx = Math.round(camX);
  const cb = Math.round(camBottom);
  if (w.rain > 0) rain(cx, cb, t, w.rain, w.wind);
  if (Math.abs(w.windWarn) > 0.02) windHint(cb, t, w.windWarn);
  if (Math.abs(w.wind) > 0.04) gust(cb, t, w.wind);
  const zap = ZAP;
  for (const b of w.bolts) {
    const x = Math.round(b.x - cx);
    const y = Math.round(sy(b.y, cb));
    if (b.strike) strike(b, x, y, zap);
    else telegraph(b, x, y, t, zap);
  }
  for (const m of w.meteors) meteor(m, cx, cb, t);
  if (w.flash > 0) {
    alpha(0.6 * w.flash);
    rect(0, 0, VIEW_W, VIEW_H, zap.flash);
  }
  ctx.globalAlpha = 1;
}

// ---------------------------------------------------------------- rain

// Two sheets of rain: far drops are short, dim and slower; near ones are longer, brighter and
// splash where they land. ~9 m/s at roughly 35 px/m is about 330 px/s for the near sheet.
const RAIN = [
  { n: 100, v: 200, len: 3, a: 0.32, c: "#8ea2c6", p: 0.5, splash: false },
  { n: 130, v: 330, len: 6, a: 0.5, c: "#bccbe8", p: 1, splash: true },
];
const RAIN_SPAN = VIEW_H + 40;

function rain(cx: number, cb: number, t: number, amount: number, wind: number) {
  const slope = Math.max(-1, Math.min(1, 0.14 + 0.85 * wind)); // px sideways per px down
  for (let L = 0; L < RAIN.length; L++) {
    const s = RAIN[L];
    alpha(s.a * Math.min(1, amount * 1.4));
    const n = Math.round(s.n * amount);
    for (let i = 0; i < n; i++) {
      const travel = hash(i, L * 7 + 1) * RAIN_SPAN + t * s.v * (0.9 + 0.2 * hash(i, L * 7 + 2)) + cb * s.p;
      const cyc = Math.floor(travel / RAIN_SPAN);
      const y = travel - cyc * RAIN_SPAN - 20;
      const x = mod(hash(i + cyc * 977, L * 7 + 3) * (VIEW_W + 60) + y * slope - cx * s.p, VIEW_W + 60) - 30;
      // some near drops land on something below the middle of the view and splash
      const land = s.splash && hash(i + cyc * 131, L * 7 + 4) < 0.45 ? VIEW_H * (0.45 + 0.55 * hash(i + cyc * 57, L * 7 + 5)) : Infinity;
      if (y > land) {
        const k = Math.floor((y - land) / 7);
        if (k > 1) continue;
        const lx = Math.round(x - (y - land) * slope);
        const ly = Math.round(land);
        if (k === 0) {
          rect(lx - 1, ly - 1, 1, 1, s.c);
          rect(lx + 1, ly - 1, 1, 1, s.c);
          rect(lx, ly, 1, 1, s.c);
        } else {
          rect(lx - 2, ly - 2, 1, 1, s.c);
          rect(lx + 2, ly - 2, 1, 1, s.c);
        }
        continue;
      }
      // the streak: rows from its tail down to its head, leaning back along its path
      const hy = Math.round(y);
      let r0 = hy - s.len + 1;
      let rx = Math.round(x - (hy - r0) * slope);
      for (let r = r0 + 1; r <= hy + 1; r++) {
        const nx = r <= hy ? Math.round(x - (hy - r) * slope) : NaN;
        if (nx === rx) continue;
        rect(rx, r0, 1, r - r0, s.c);
        r0 = r;
        rx = nx;
      }
    }
  }
}

// ---------------------------------------------------------------- wind

// Gust lines: thin streaks racing downwind with a small kink, plus torn leaves tumbling along.
function gust(cb: number, t: number, wind: number) {
  const dir = wind > 0 ? 1 : -1;
  const s = Math.abs(wind);
  const n = Math.round(6 + 18 * s);
  for (let j = 0; j < n; j++) {
    const P = 0.7 + hash(j, 1) * 0.6;
    const ph = t / P + hash(j, 2);
    const cyc = Math.floor(ph);
    const u = ph - cyc;
    const v = 260 + 360 * s; // px/s
    const len = Math.round(10 + hash(j + cyc * 31, 3) * 26 * (0.5 + s));
    const x0 = hash(j + cyc * 31, 4) * (VIEW_W + 120) - 60;
    const x = Math.round(x0 + dir * (u - 0.5) * P * v);
    const y = Math.round(mod(hash(j + cyc * 31, 5) * VIEW_H + cb * 0.7, VIEW_H));
    const a = Math.sin(Math.PI * u) * (0.18 + 0.42 * s);
    const tail = dir > 0 ? x - len : x;
    const third = Math.round(len / 3);
    const kink = hash(j + cyc * 31, 6) < 0.5 ? -1 : 1;
    alpha(a * 0.45);
    rect(dir > 0 ? tail : tail + len - third, y, third, 1, "#ffffff");
    alpha(a);
    rect(dir > 0 ? tail + third : tail + third, y, len - 2 * third, 1, "#ffffff");
    rect(dir > 0 ? tail + len - third : tail, y + kink, third, 1, "#ffffff");
  }
  // debris: leaves and petals torn off the tree, in pairs of (lit, shaded)
  const LEAVES = ["#6aa84f", "#2b5e2e", "#d9b84a", "#a0782c", "#ffc4d8", "#ec8fb1"];
  const m = Math.round(2 + 6 * s);
  for (let j = 0; j < m; j++) {
    const P = 1.3 + hash(j, 21) * 0.9;
    const ph = t / P + hash(j, 22);
    const cyc = Math.floor(ph);
    const u = ph - cyc;
    const x = Math.round(dir > 0 ? -12 + u * (VIEW_W + 24) : VIEW_W + 12 - u * (VIEW_W + 24));
    const y0 = hash(j + cyc * 17, 23) * VIEW_H * 0.85;
    const y = Math.round(mod(y0 + cb * 0.9, VIEW_H) + u * 26 + 5 * Math.sin(u * 9 + j));
    const c = (Math.floor(hash(j + cyc * 17, 24) * (LEAVES.length / 2)) * 2) % LEAVES.length;
    alpha(Math.min(1, s * 2.2) * Math.min(1, u * 8, (1 - u) * 8));
    // tumbling: a leaf seen flat, edge-on, then flat the other way
    const f = Math.floor(t * 11 + j * 1.7) % 4;
    if (f === 0) {
      rect(x, y, 2, 1, LEAVES[c]);
      rect(x + (dir > 0 ? 0 : 1), y + 1, 1, 1, LEAVES[c + 1]);
    } else if (f === 1) rect(x, y, 1, 1, LEAVES[c]);
    else if (f === 2) {
      rect(x, y, 1, 2, LEAVES[c]);
      rect(x + 1, y + 1, 1, 1, LEAVES[c + 1]);
    } else rect(x, y, 1, 1, LEAVES[c + 1]);
  }
}

// Before a gust: a few faint streaks slipping in from the side it will come from.
function windHint(cb: number, t: number, warn: number) {
  const dir = warn > 0 ? 1 : -1;
  const s = Math.abs(warn);
  const n = Math.round(3 + 7 * s);
  const reach = (0.2 + 0.4 * s) * VIEW_W;
  for (let j = 0; j < n; j++) {
    const P = 0.55 + hash(j, 41) * 0.4;
    const ph = t / P + hash(j, 42);
    const cyc = Math.floor(ph);
    const u = ph - cyc;
    const d = u * reach; // distance in from the upwind edge
    const x = dir > 0 ? d : VIEW_W - d;
    const y = Math.round(mod(hash(j + cyc * 13, 43) * VIEW_H + cb * 0.7, VIEW_H));
    const len = Math.round(6 + 10 * s * hash(j + cyc * 13, 44));
    const a = (0.2 + 0.4 * s) * Math.sin(Math.PI * u);
    alpha(a * 0.5);
    rect(dir > 0 ? x - len : x, y, len, 1, "#ffffff");
    alpha(a);
    rect(dir > 0 ? x - 3 : x, y, 3, 1, "#ffffff"); // brighter leading end shows which way it goes
  }
}

// ---------------------------------------------------------------- lightning

type BoltPath = { main: number[]; forks: number[] };
const pathCache = new Map<number, BoltPath>();

/** The bolt's jagged channel from the strike point up past the top of the view, plus a few forks; relative pixels, cached per strike point. */
function boltPath(b: Bolt): BoltPath {
  const key = Math.round(b.x) * 92821 + Math.round(b.y);
  const hit = pathCache.get(key);
  if (hit) return hit;
  const main: number[] = [];
  const forks: number[] = [];
  const pts: [number, number][] = [[0, 0]];
  let x = 0;
  let y = 0;
  let drift = (hash(key, 1) - 0.5) * 0.6;
  for (let i = 0; y > -300; i++) {
    const ny = y - (4 + hash(key, 10 + i) * 8);
    const nx = x + (hash(key, 400 + i) - 0.5) * 12 + drift * 4;
    line(x, y, nx, ny, main);
    pts.push([nx, ny]);
    x = nx;
    y = ny;
    if (i % 6 === 5) drift = (hash(key, 800 + i) - 0.5) * 0.8;
  }
  // forks leave the channel and reach down and out
  for (let f = 0; f < 4; f++) {
    const at = pts[6 + Math.floor(hash(key, 900 + f) * Math.min(pts.length - 7, 22))];
    let fx = at[0];
    let fy = at[1];
    const side = hash(key, 910 + f) < 0.5 ? -1 : 1;
    const steps = 3 + Math.floor(hash(key, 920 + f) * 4);
    for (let i = 0; i < steps; i++) {
      const nx = fx + side * (3 + hash(key, 930 + f * 10 + i) * 6);
      const ny = fy + 2 + hash(key, 960 + f * 10 + i) * 6;
      line(fx, fy, nx, ny, forks);
      fx = nx;
      fy = ny;
    }
  }
  if (pathCache.size > 24) pathCache.clear();
  const p = { main, forks };
  pathCache.set(key, p);
  return p;
}

// Telegraph: a column of charge from the sky that thickens, a faint leader feeling its way down
// along the path the bolt will take, a glowing target that pulses faster and faster, and static
// crackling around the strike point.
function telegraph(b: Bolt, x: number, y: number, t: number, zap: typeof ZAP) {
  if (y < -20 || y > VIEW_H + 20) return;
  const p = clamp01(b.age / BOLT_WARN);
  const key = Math.round(b.x) * 92821 + Math.round(b.y);
  const step = Math.floor(t * (12 + 28 * p)); // flickers faster as the strike nears
  const blink = step % 2 ? 1 : 0.55;
  // the column of charge
  if (y > 0) {
    const hw = Math.round(2 * p);
    alpha((0.06 + 0.12 * p) * blink);
    rect(x - hw - 1, 0, 2 * hw + 3, y, zap.glow);
    alpha((0.08 + 0.2 * p) * blink);
    rect(x, 0, 1, y, zap.fork);
  }
  // the stepped leader: the real path, drawn down to how far it has got
  const path = boltPath(b);
  const reach = -y + (0.2 + 0.8 * p * p) * (y - 4); // lowest relative row it has reached (0 = the point, -y = top of view)
  alpha((0.25 + 0.5 * p) * blink);
  const m = path.main;
  for (let i = 0; i < m.length; i += 3) {
    const r0 = Math.max(m[i + 1], -y);
    const r1 = Math.min(m[i + 1] + m[i + 2] - 1, reach);
    if (r1 >= r0) rect(x + m[i], y + r0, 1, Math.floor(r1 - r0) + 1, zap.fork);
  }
  // the target: a glow that swells, and a ring that closes in on the point again and again
  const beat = (b.age * (1.5 + 5 * p)) % 1;
  const gr = 3 + Math.round(4 * p);
  alpha((0.12 + 0.3 * p) * (1 - 0.5 * beat));
  rect(x - gr, y - 1, 2 * gr + 1, 3, zap.warn);
  rect(x - 1, y - gr + 1, 3, 2 * gr - 1, zap.warn);
  rect(x - gr + 2, y - gr + 2, 2 * gr - 3, 2 * gr - 3, zap.warn);
  const r = 4 + Math.round(12 * (1 - beat));
  alpha((0.4 + 0.6 * p) * (0.4 + 0.6 * beat));
  for (let k = 0; k < 12; k++) {
    const a = (k / 12) * Math.PI * 2;
    rect(x + Math.round(Math.cos(a) * r), y + Math.round(Math.sin(a) * r * 0.7), 1, 1, zap.warn);
  }
  // crackling static: little zigzag arcs jumping around the point
  const sparks = 3 + Math.round(9 * p);
  for (let k = 0; k < sparks; k++) {
    const h = key + step * 31;
    const a = hash(h, k) * Math.PI * 2;
    const d = 2 + hash(h, k + 50) * (4 + 8 * p);
    let sx = Math.round(x + Math.cos(a) * d);
    let sy2 = Math.round(y + Math.sin(a) * d * 0.8);
    alpha(0.7 + 0.3 * p);
    const c = k % 3 === 0 ? zap.spark2 : zap.spark;
    for (let i = 0; i < 4; i++) {
      rect(sx, sy2, 1, 1, c);
      // step outward, bending left or right: a 1 px zigzag
      const turn = hash(h, k * 7 + i + 100) < 0.5 ? -1 : 1;
      const ox = Math.round(Math.cos(a) + (i % 2 ? turn * Math.sin(a) : 0));
      const oy = Math.round(Math.sin(a) - (i % 2 ? turn * Math.cos(a) : 0));
      sx += ox || 1;
      sy2 += oy;
    }
  }
  // the marked spot itself, blinking
  alpha(1);
  rect(x - 1, y, 3, 1, blink > 0.8 ? zap.spark2 : zap.warn);
  rect(x, y - 1, 1, 3, blink > 0.8 ? zap.spark2 : zap.warn);
}

// The strike: blinding for two or three frames, a return stroke, then it fades; sparks burst from the point.
function strike(b: Bolt, x: number, y: number, zap: typeof ZAP) {
  const a = b.age;
  const I = a < 0.05 ? 1 : a < 0.09 ? 0.4 : a < 0.14 ? 0.9 : clamp01((BOLT_LIFE - a) / (BOLT_LIFE - 0.14)) * 0.75;
  if (I <= 0) return;
  const path = boltPath(b);
  const key = Math.round(b.x) * 92821 + Math.round(b.y);
  // glow around the channel, wider while it is at full strength
  if (I > 0.85) {
    alpha(0.16);
    runs(path.main, x - 2, y, zap.glow);
    runs(path.main, x + 2, y, zap.glow);
  }
  alpha(0.45 * I);
  runs(path.main, x - 1, y, zap.glow);
  runs(path.main, x + 1, y, zap.glow);
  alpha(0.75 * I);
  runs(path.forks, x, y, zap.fork);
  alpha(I);
  runs(path.main, x, y, zap.core);
  // impact: a bright spot and a burst of sparks thrown out and falling
  alpha(0.45 * I);
  rect(x - 4, y - 2, 9, 5, zap.glow);
  rect(x - 2, y - 4, 5, 9, zap.glow);
  alpha(I);
  rect(x - 1, y - 1, 3, 3, zap.core);
  const life = clamp01(1 - a / BOLT_LIFE);
  for (let k = 0; k < 12; k++) {
    const ang = -Math.PI * (0.05 + 0.9 * hash(key, 200 + k));
    const v = 70 + 110 * hash(key, 220 + k);
    const sx = x + Math.cos(ang) * v * a;
    const sy2 = y + Math.sin(ang) * v * a + 0.5 * 420 * a * a;
    alpha(life);
    rect(sx, sy2, 1, 1, k % 3 ? zap.spark : zap.spark2);
    alpha(life * 0.5);
    rect(sx - Math.cos(ang) * 2, sy2 - Math.sin(ang) * 2, 1, 1, zap.spark);
  }
}

// ---------------------------------------------------------------- meteors

const TRAIL = ["#fffbe8", "#ffe08a", "#ffb347", "#f0702c", "#b8362a", "#6e2430"];

function meteor(m: Meteor, cx: number, cb: number, t: number) {
  const fly = Math.max(0, m.age - METEOR_WARN);
  // the entry point is fixed for the meteor's whole life: a stable seed
  const ex = m.x - m.vx * fly;
  const ey = m.y - m.vy * fly;
  const key = Math.round(ex) * 7349 + Math.round(ey);
  const sp = Math.hypot(m.vx, m.vy) || 1;
  const ux = m.vx / sp;
  const uy = -m.vy / sp; // screen y grows downward
  const x = Math.round(m.x - cx);
  const y = Math.round(sy(m.y, cb));
  if (m.age < METEOR_WARN) {
    const p = m.age / METEOR_WARN;
    // the path it will take: short dashes marching along it, fading with distance
    const len = Math.min(170, sp * 1.4);
    const march = (t * 30) % 7;
    for (let d = 5 + march; d < len; d += 7) {
      alpha((0.4 + 0.5 * p) * (1 - d / len));
      const c = d < 30 ? "#ffe08a" : "#ffa04f";
      rect(x + ux * d, y + uy * d, 1, 1, c);
      rect(x + ux * (d + 1.4), y + uy * (d + 1.4), 1, 1, c);
    }
    // the glint where it will appear: a star that swells and twinkles
    const arm = 1 + Math.round(3 * p) + (Math.floor(t * 16) % 2);
    alpha(0.25 + 0.25 * p);
    rect(x - 2, y - 1, 5, 3, "#ffcf6b");
    rect(x - 1, y - 2, 3, 5, "#ffcf6b");
    alpha(0.5 + 0.5 * p);
    rect(x - arm, y, 2 * arm + 1, 1, "#ffcf6b");
    rect(x, y - arm, 1, 2 * arm + 1, "#ffcf6b");
    alpha(1);
    rect(x - 1, y, 3, 1, "#fff6dc");
    rect(x, y - 1, 1, 3, "#fff6dc");
    return;
  }
  // embers peel off the head and drift, cooling from gold to red
  const EMBER_DT = 0.05;
  const EMBER_LIFE = 0.5;
  for (let k = Math.max(0, Math.floor((fly - EMBER_LIFE) / EMBER_DT)); k <= Math.floor(fly / EMBER_DT); k++) {
    const born = k * EMBER_DT;
    const age = fly - born;
    if (age < 0 || age > EMBER_LIFE) continue;
    const side = hash(key, k) - 0.5;
    const bx = m.x - m.vx * age - cx + (-uy * side * 30 + ux * 10) * age;
    const by = sy(m.y - m.vy * age, cb) + (ux * side * 30 + uy * 10) * age + 40 * age * age;
    const heat = age / EMBER_LIFE;
    alpha(1 - heat);
    rect(bx, by, 1, 1, TRAIL[Math.min(TRAIL.length - 1, 1 + Math.floor(heat * 4))]);
  }
  // the trail, hot at the head and cooling behind it, two pixels wide near the head
  const L = Math.max(12, Math.min(34, sp * 0.22));
  const px = Math.abs(ux) > Math.abs(uy) ? 0 : 1; // thicken across the motion
  for (let d = L; d >= 1; d--) {
    const f = d / L;
    const c = TRAIL[Math.min(TRAIL.length - 1, Math.floor(f * TRAIL.length))];
    const tx = Math.round(x - ux * d);
    const ty = Math.round(y - uy * d);
    alpha(Math.min(1, 1.25 - f));
    rect(tx, ty, 1, 1, c);
    if (f < 0.4) rect(tx + px, ty + 1 - px, 1, 1, c);
  }
  // the burning head with its glow, flickering
  const fl = hash(key, Math.floor(t * 20)) < 0.5 ? 1 : 0;
  alpha(0.4);
  rect(x - 2 - fl, y, 5 + 2 * fl, 1, "#ffcf6b");
  rect(x, y - 2 - fl, 1, 5 + 2 * fl, "#ffcf6b");
  rect(x - 1, y - 1, 3, 3, "#ffcf6b");
  alpha(1);
  rect(x - 1, y, 3, 1, "#ffe08a");
  rect(x, y - 1, 1, 3, "#ffe08a");
  rect(x, y, 1, 1, "#ffffff");
}
