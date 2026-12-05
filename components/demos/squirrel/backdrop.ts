// Everything behind the tree (sky, sun, stars, clouds, garden, per-layer
// extras) plus the soil strip in front of its base. Pixel-crisp on purpose:
// only fillStyle + globalAlpha + integer fillRect, all placement seeded.
import { mulberry32 } from "@/components/demos/noir/stats";
import { VIEW_W, VIEW_H, sy } from "./world";

// ---------------------------------------------------------------- helpers

const clamp01 = (v: number) => (v < 0 ? 0 : v > 1 ? 1 : v);
const ss = (a: number, b: number, v: number) => {
  const u = clamp01((v - a) / (b - a));
  return u * u * (3 - 2 * u);
};
const mod = (a: number, n: number) => ((a % n) + n) % n;
const hex = (n: number) => "#" + n.toString(16).padStart(6, "0");
function mix(a: number, b: number, f: number) {
  const ch = (s: number) => Math.round(((a >> s) & 255) + (((b >> s) & 255) - ((a >> s) & 255)) * f);
  return (ch(16) << 16) | (ch(8) << 8) | ch(0);
}
const rngFor = (k: number, salt: number) => mulberry32(Math.imul(k, 0x9e3779b1) ^ salt);

// The current frame's context; set by the two exported entry points.
let g: CanvasRenderingContext2D;
let fill = "";

function rect(x: number, y: number, w: number, h: number, c: string) {
  const x0 = Math.max(0, Math.floor(x));
  const x1 = Math.min(VIEW_W, Math.floor(x + w));
  const y0 = Math.max(0, Math.floor(y));
  const y1 = Math.min(VIEW_H, Math.floor(y + h));
  if (x1 <= x0 || y1 <= y0) return;
  if (c !== fill) g.fillStyle = fill = c;
  g.fillRect(x0, y0, x1 - x0, y1 - y0);
}
const alpha = (a: number) => (g.globalAlpha = clamp01(a));

// Horizontal runs of one colour, precomputed from a char map.
type Run = { x: number; y: number; w: number; c: string };
type Sprite = { runs: Run[]; w: number; h: number };
function sprite(rows: string[], pal: Record<string, string>): Sprite {
  const runs: Run[] = [];
  rows.forEach((row, y) => {
    for (let x = 0; x < row.length; ) {
      const ch = row[x];
      let e = x + 1;
      while (e < row.length && row[e] === ch) e++;
      if (pal[ch]) runs.push({ x, y, w: e - x, c: pal[ch] });
      x = e;
    }
  });
  return { runs, w: Math.max(...rows.map((r) => r.length)), h: rows.length };
}
function blit(s: Sprite, x: number, y: number, flip = false) {
  for (const r of s.runs) rect(flip ? x + s.w - r.x - r.w : x + r.x, y + r.y, r.w, 1, r.c);
}

/** Rows of a filled pixel disc: [dy, half width]. */
function disc(r: number): [number, number][] {
  const out: [number, number][] = [];
  for (let dy = -r; dy <= r; dy++) out.push([dy, Math.floor(Math.sqrt((r + 0.5) ** 2 - dy * dy))]);
  return out;
}
const DISCS = Array.from({ length: 16 }, (_, r) => disc(r));
function fillDisc(cx: number, cy: number, r: number, c: string) {
  for (const [dy, hw] of DISCS[r]) rect(cx - hw, cy + dy, 2 * hw + 1, 1, c);
}

// World-anchored things with parallax p scroll around the view centre:
// p = 1 is the world itself, smaller p is further away.
const pY = (h: number, p: number, cc: number) => Math.round(VIEW_H / 2 - (h - cc) * p);

// ---------------------------------------------------------------- sky

// By biome: garden blue through the troposphere, clear deep cobalt in the windy
// stratosphere, a murky grey-violet storm in the mesosphere, then night-dark above.
const SKY: [number, number][] = [
  [-100, 0xa4d7f3],
  [0, 0x9dd2f2],
  [180, 0x8ecbf0],
  [650, 0x74b6ea],
  [1100, 0x5895db],
  [1400, 0x4077c6],
  [1800, 0x2f4d9e],
  [2200, 0x29317c],
  [2500, 0x262552],
  [2750, 0x1d1a42],
  [2900, 0x130f38],
  [3300, 0x0c0b23],
  [3700, 0x06060f],
  [4100, 0x020206],
  [4600, 0x000000],
];
const SKY_LO = SKY[0][0];
const skyLut: string[] = [];
for (let y = SKY_LO, i = 0; y <= SKY[SKY.length - 1][0]; y += 2) {
  while (y > SKY[i + 1][0]) i++;
  const [ya, ca] = SKY[i];
  const [yb, cb] = SKY[Math.min(i + 1, SKY.length - 1)];
  skyLut.push(hex(mix(ca, cb, clamp01((y - ya) / (yb - ya)))));
}
const skyAt = (y: number) => skyLut[Math.max(0, Math.min(skyLut.length - 1, Math.floor((y - SKY_LO) / 2)))];

function drawSky(cb: number) {
  let start = 0;
  let prev = skyAt(cb + VIEW_H - 1);
  for (let r = 1; r <= VIEW_H; r++) {
    const c = r < VIEW_H ? skyAt(cb + VIEW_H - 1 - r) : "";
    if (c !== prev) {
      rect(0, start, VIEW_W, r - start, prev);
      start = r;
      prev = c;
    }
  }
}

// ---------------------------------------------------------------- stars

const STW = 480;
const STH = 360;
type Star = { x: number; y: number; b: number; thr: number; c: string; tw: number; big: boolean };
const STARS: Star[] = (() => {
  const r = mulberry32(1701);
  const cols = ["#ffffff", "#ffffff", "#d6e2ff", "#fff1cf", "#e8ecff"];
  const band = Array.from({ length: 420 }, (): Star => {
    const x = r() * STW;
    const off = (r() + r() + r() - 1.5) * 26;
    return { x: Math.floor(x), y: Math.floor(mod(300 - x * (STH / STW) + off, STH)), b: 0.15 + 0.35 * r(), thr: 2300 + r() * 500, c: "#dfe6ff", tw: 0, big: false };
  });
  return band.concat(Array.from({ length: 800 }, () => {
    const big = r() < 0.035;
    return {
      x: Math.floor(r() * STW),
      y: Math.floor(r() * STH),
      b: big ? 1 : 0.25 + 0.65 * r() * r(),
      // brighter stars show up first, as at dusk
      thr: 1450 + (big ? r() * 500 : r() * 1000),
      c: cols[Math.floor(r() * cols.length)],
      tw: r() * 6.283,
      big,
    };
  }));
})();

function drawStars(cx: number, cb: number, t: number) {
  if (cb + VIEW_H < 1450) return;
  const ox = Math.round(-cx * 0.05);
  const oy = Math.round(cb * 0.05);
  for (const s of STARS) {
    const x = mod(s.x + ox, STW);
    const y = mod(s.y + oy, STH);
    if (x >= VIEW_W || y >= VIEW_H) continue;
    const f = clamp01((cb + VIEW_H - y - s.thr) / 250);
    if (f <= 0) continue;
    const tw = Math.sin(t * (1.3 + s.tw * 0.4) + s.tw);
    alpha(s.b * f * (s.big ? 1 : 0.8 + 0.2 * tw));
    rect(x, y, 1, 1, s.c);
    if (s.big && tw > 0) {
      alpha(f * tw * 0.55);
      rect(x - 1, y, 3, 1, s.c);
      rect(x, y - 1, 1, 3, s.c);
    }
  }
  alpha(1);
}

// ---------------------------------------------------------------- sun

const SUN_X = VIEW_W - 54;
const SUN_Y = 34;

function drawSun(cc: number) {
  const space = ss(1200, 3200, cc); // 0 in the garden, 1 above the air
  const glow = 1 - space;
  if (glow > 0.01) {
    alpha(0.07 * glow);
    fillDisc(SUN_X, SUN_Y, 15, "#fff3b8");
    alpha(0.12 * glow);
    fillDisc(SUN_X, SUN_Y, 11, "#fff0a8");
    alpha(0.22 * glow);
    fillDisc(SUN_X, SUN_Y, 8, "#fff2b0");
  }
  const rays = ss(2000, 3300, cc);
  if (rays > 0.01) {
    alpha(0.35 * rays);
    rect(SUN_X - 13, SUN_Y, 27, 1, "#ffffff");
    rect(SUN_X, SUN_Y - 13, 1, 27, "#ffffff");
    alpha(0.6 * rays);
    rect(SUN_X - 9, SUN_Y, 19, 1, "#ffffff");
    rect(SUN_X, SUN_Y - 9, 1, 19, "#ffffff");
  }
  alpha(1);
  fillDisc(SUN_X, SUN_Y, 6, hex(mix(0xffd76a, 0xf3f4ff, space)));
  fillDisc(SUN_X, SUN_Y, 5, hex(mix(0xffeb94, 0xffffff, space)));
  fillDisc(SUN_X - 1, SUN_Y - 1, 3, hex(mix(0xfff8d6, 0xffffff, space)));
}

// ---------------------------------------------------------------- clouds

const CLOUD_PAL = { H: "#ffffff", W: "#e6eff7", S: "#d4e0ec", D: "#c3d2e2" };

/** A cumulus from overlapping puffs: lit top-left, flat grey underside. */
function puffCloud(puffs: [number, number, number][], bottom: number): Sprite {
  const w = Math.max(...puffs.map(([x, , r]) => x + r + 1));
  const grid = Array.from({ length: bottom + 1 }, () => Array<string>(w).fill("."));
  for (const [px, py, r] of puffs) {
    for (let y = Math.max(0, py - r); y <= bottom; y++) {
      for (let x = Math.max(0, px - r); x < w; x++) {
        if ((x - px) ** 2 + (y - py) ** 2 > (r + 0.4) ** 2) continue;
        const lit = (x - px + r * 0.3) ** 2 + (y - py + r * 0.35) ** 2 <= (r * 0.8) ** 2;
        grid[y][x] = lit ? "H" : "W";
      }
    }
  }
  for (let x = 0; x < w; x++) {
    if (grid[bottom][x] !== ".") grid[bottom][x] = "D";
    if (grid[bottom - 1][x] !== ".") grid[bottom - 1][x] = "S";
  }
  return sprite(
    grid.map((r) => r.join("")),
    CLOUD_PAL,
  );
}

const CUMULI = [
  puffCloud([[9, 12, 6], [20, 8, 9], [33, 10, 8], [43, 13, 5]], 17),
  puffCloud([[8, 9, 5], [17, 6, 7], [28, 9, 6]], 13),
  puffCloud([[7, 9, 5], [16, 6, 7], [27, 5, 7], [37, 9, 5], [44, 11, 3]], 14),
  puffCloud([[5, 6, 4], [12, 4, 5], [19, 6, 4]], 9),
];
const CIRRUS = [
  sprite(["......HHHHHHHHH..........", "HHHHHHHHWWWWWWHHHHHHH....", "....WWWWWWWWWWWWWWWWWWWWW"], CLOUD_PAL),
  sprite(["...HHHHHH.........", "HHHHWWWWHHHHHHHH..", ".......WWWWWWWWWWW"], CLOUD_PAL),
];

type Cloud = { h: number; x: number; v: number; p: number; s: Sprite; a: number };
const CLOUD_WRAP = 760;
const CLOUDS: Cloud[] = (() => {
  const r = mulberry32(42);
  const out: Cloud[] = [];
  for (let h = 125; h < 1350; h += 28 + r() * 20) {
    const high = h > 950;
    out.push({
      h,
      x: r() * CLOUD_WRAP,
      v: 1.5 + r() * 2.5,
      p: 0.62 + r() * 0.2,
      s: high ? CIRRUS[Math.floor(r() * 2)] : CUMULI[Math.floor(r() * (h < 500 ? 4 : 3))],
      a: 1 - 0.8 * ss(1100, 1380, h),
    });
  }
  return out;
})();

function drawClouds(cx: number, cc: number, t: number) {
  if (cc > 1700) return;
  for (const c of CLOUDS) {
    const y = pY(c.h, c.p, cc);
    if (y > VIEW_H || y + c.s.h < 0) continue;
    const x = Math.round(mod(c.x + c.v * t - cx * c.p, CLOUD_WRAP)) - 220;
    if (x >= VIEW_W || x + c.s.w <= 0) continue;
    alpha(c.a);
    blit(c.s, x, y);
  }
  alpha(1);
}

// ---------------------------------------------------------------- garden

// Garden layers line up at the resting camera (ground at screen row 176)
// and scroll by their own factor p as the camera climbs.
const REST_GROUND = sy(0, -24);
const layerBase = (p: number, cb: number) => Math.round(REST_GROUND + (cb + 24) * p);

/** A filled silhouette from a height profile, merged into column runs. */
function ridge(base: number, off: number, height: (u: number) => number, c: string, rim?: string) {
  let start = 0;
  let top = Math.round(base - height(off));
  for (let x = 1; x <= VIEW_W; x++) {
    const nt = x < VIEW_W ? Math.round(base - height(x + off)) : NaN;
    if (nt === top) continue;
    rect(start, top, x - start, VIEW_H - top, c);
    if (rim) rect(start, top, x - start, 1, rim);
    start = x;
    top = nt;
  }
}

const farHill = (u: number) => 54 + 14 * Math.sin(u * 0.011 + 1) + 8 * Math.sin(u * 0.027 + 2) + 3 * Math.sin(u * 0.063);
const nearHill = (u: number) => 36 + 9 * Math.sin(u * 0.017 + 3) + 6 * Math.sin(u * 0.041 + 1);

// Distant tree line: round crowns per 64 px tile, on top of a low hedge.
type Crown = { x: number; y: number; r: number };
const crownCache = new Map<number, Crown[]>();
function crowns(k: number): Crown[] {
  let c = crownCache.get(k);
  if (!c) {
    const r = rngFor(k, 0x7ee);
    c = Array.from({ length: 2 + Math.floor(r() * 3) }, () => {
      const rad = 7 + Math.floor(r() * 8);
      return { x: k * 64 + r() * 64, y: 16 + rad * 0.5 + r() * 12, r: rad };
    });
    crownCache.set(k, c);
  }
  return c;
}
function treeLine(u: number) {
  let h = 19;
  const k = Math.floor(u / 64);
  for (let i = k - 1; i <= k + 1; i++) {
    for (const c of crowns(i)) {
      const d = c.r * c.r - (u - c.x) ** 2;
      if (d > 0) h = Math.max(h, c.y + Math.sqrt(d));
    }
  }
  return h;
}

const G = {
  far: "#a8d0c0",
  near: "#93c59e",
  nearRim: "#a0cea9",
  trees: "#69a46c",
  treesRim: "#7db77a",
  lawn: "#84bf62",
  lawnDark: "#74ad55",
  bush: "#5e9a58",
  bushLit: "#70ab66",
  picket: "#ece2c9",
  picketSh: "#cfc2a3",
  rail: "#c2b292",
  wall: "#b58d68",
  plank: "#a17a58",
  roof: "#8e5446",
  roofLit: "#a5675a",
  door: "#7b5a42",
  glass: "#cfe2ea",
  frame: "#eee3cc",
  pole: "#8a6c4f",
  stem: "#5d9a4a",
};
const FLOWERS: [string, string][] = [
  ["#e07a7f", "#f6d27a"],
  ["#f2d461", "#b07a3a"],
  ["#f6f2ea", "#f2c94c"],
  ["#ad8ddb", "#f6e3a0"],
  ["#f29bbd", "#fbe7ef"],
];

// Props on the near lawn come in 320 px tiles; tile 0 (x ∈ [-160, 160)) is
// laid out by hand so the opening shot is composed, with x ≈ 0 kept clear.
const TILE = 320;
type Props = {
  shed: number | null;
  birdhouse: number | null;
  bushes: [number, number][];
  flowers: [number, number, number][]; // x, stem height, palette index
  blades: [number, number][];
};
const propCache = new Map<number, Props>();
function props(k: number): Props {
  let p = propCache.get(k);
  if (p) return p;
  const r = rngFor(k, 0x9a4d);
  const x0 = k * TILE - TILE / 2;
  const flowers: Props["flowers"] = [];
  const clusters: number[] = k === 0 ? [-92, -38, 30, 74, 128] : Array.from({ length: 4 + Math.floor(r() * 3) }, () => x0 + r() * TILE);
  for (const cx of clusters) {
    const pal = Math.floor(r() * FLOWERS.length);
    for (let i = 0, n = 4 + Math.floor(r() * 5); i < n; i++) {
      flowers.push([Math.round(cx + (r() - 0.5) * 26), 2 + Math.floor(r() * 6), r() < 0.75 ? pal : Math.floor(r() * FLOWERS.length)]);
    }
  }
  const blades = Array.from({ length: 40 }, (): [number, number] => [Math.round(x0 + r() * TILE), 1 + Math.floor(r() * 9)]);
  p =
    k === 0
      ? { shed: -134, birdhouse: 100, bushes: [[-84, 8], [-64, 6], [58, 9], [140, 7]], flowers, blades }
      : {
          shed: r() < 0.4 ? Math.round(x0 + 20 + r() * (TILE - 70)) : null,
          birdhouse: r() < 0.4 ? Math.round(x0 + r() * TILE) : null,
          bushes: Array.from({ length: 2 + Math.floor(r() * 3) }, (): [number, number] => [Math.round(x0 + r() * TILE), 5 + Math.floor(r() * 5)]),
          flowers,
          blades,
        };
  propCache.set(k, p);
  return p;
}

let viewX = 0;
let gnd = 0; // screen row just below world y = 0
/** Rect in world coords: x, bottom y, width, height. */
const wrect = (x: number, y: number, w: number, h: number, c: string) => rect(x - viewX, gnd - y - h, w, h, c);

function drawShed(x: number) {
  const b = 6; // sits a little behind the fence
  wrect(x, b, 30, 21, G.wall);
  for (let i = 3; i < 30; i += 5) wrect(x + i, b, 1, 21, G.plank);
  for (let i = 0; i < 8; i++) wrect(x - 3 + i, b + 21 + i, 36 - 2 * i, 1, i === 7 ? G.roofLit : G.roof);
  wrect(x - 3, b + 21, 36, 1, G.roofLit);
  wrect(x + 17, b, 8, 14, G.door);
  wrect(x + 23, b + 6, 1, 1, G.frame);
  wrect(x + 4, b + 8, 9, 8, G.frame);
  wrect(x + 5, b + 9, 7, 6, G.glass);
  wrect(x + 8, b + 9, 1, 6, G.frame);
  wrect(x + 5, b + 12, 7, 1, G.frame);
}

function drawBirdhouse(x: number) {
  wrect(x, 0, 2, 28, G.pole);
  wrect(x - 4, 28, 10, 9, G.wall);
  wrect(x - 4, 28, 1, 9, G.plank);
  wrect(x, 32, 2, 2, G.door);
  wrect(x - 5, 37, 12, 1, G.roof);
  wrect(x - 4, 38, 10, 1, G.roof);
  wrect(x - 2, 39, 6, 1, G.roofLit);
}

function drawBush(x: number, r: number) {
  const cy = gnd - 5 - r;
  fillDisc(x - viewX, cy, r, G.bush);
  fillDisc(x - viewX - 1, cy - 1, r - 2, G.bushLit);
}

function drawFlower(x: number, h: number, i: number) {
  const [petal, eye] = FLOWERS[i];
  wrect(x, 0, 1, h, G.stem);
  wrect(x - 1, h + 1, 3, 1, petal);
  wrect(x, h, 1, 3, petal);
  wrect(x, h + 1, 1, 1, eye);
}

function drawGarden(cx: number, cb: number) {
  if (layerBase(0.25, cb) - 80 >= VIEW_H) return;
  ridge(layerBase(0.25, cb), Math.round(cx * 0.25), farHill, G.far);
  if (layerBase(0.45, cb) - 52 < VIEW_H) ridge(layerBase(0.45, cb), Math.round(cx * 0.45) + 500, nearHill, G.near, G.nearRim);
  if (layerBase(0.65, cb) - 60 < VIEW_H) {
    ridge(layerBase(0.65, cb), Math.round(cx * 0.65), treeLine, G.trees, G.treesRim);
    rect(0, layerBase(0.65, cb), VIEW_W, VIEW_H, G.lawn); // meadow under the trees, same green as the lawn so layers meet seamlessly
  }

  viewX = cx;
  gnd = sy(0, cb);
  if (gnd - 45 >= VIEW_H) return;
  wrect(cx, -40, VIEW_W, 52, G.lawn);
  const k0 = Math.floor((cx - 60 + TILE / 2) / TILE);
  const k1 = Math.floor((cx + VIEW_W + 60 + TILE / 2) / TILE);
  const tiles: Props[] = [];
  for (let k = k0; k <= k1; k++) tiles.push(props(k));

  for (const p of tiles) for (const [x, y] of p.blades) wrect(x, y, 1, 1, G.lawnDark);
  for (const p of tiles) {
    if (p.shed !== null) drawShed(p.shed);
    for (const [x, r] of p.bushes) drawBush(x, r);
  }
  // Picket fence: rails, then 4 px pickets every 7 px with a shaded edge.
  wrect(cx, 2, VIEW_W, 1, G.lawnDark);
  wrect(cx, 6, VIEW_W, 2, G.rail);
  wrect(cx, 14, VIEW_W, 2, G.rail);
  for (let i = Math.floor((cx - 7) / 7); i * 7 < cx + VIEW_W; i++) {
    const x = i * 7;
    wrect(x, 3, 4, 15, G.picket);
    wrect(x + 1, 18, 2, 1, G.picket);
    wrect(x + 3, 3, 1, 15, G.picketSh);
  }
  for (const p of tiles) {
    if (p.birdhouse !== null) drawBirdhouse(p.birdhouse);
    for (const [x, h, i] of p.flowers) drawFlower(x, h, i);
  }
}

// ---------------------------------------------------------------- layer extras

const PLANE = sprite(["W.........", "WW...w....", "WWWWWWWWWW", "....ww...."], { W: "#eef2f6", w: "#b6c2ce" });

function drawPlane(cc: number, t: number) {
  if (cc < 900 || cc > 1650) return;
  const PERIOD = 17;
  const k = Math.floor(t / PERIOD);
  const r = rngFor(k, 0x91a);
  const h = 1150 + r() * 200;
  const dir = r() < 0.5 ? 1 : -1;
  const age = t - k * PERIOD;
  const y = pY(h, 0.8, cc);
  if (y < -4 || y > VIEW_H) return;
  const head = -20 + age * 34; // px travelled from the entry edge
  const x = dir > 0 ? head : VIEW_W - head;
  // contrail: widening, fading puffs behind the tail
  for (let i = 0; i < 10; i++) {
    const d0 = 2 + i * 8;
    if (d0 > head + 20) break;
    alpha(0.5 * (1 - i / 10));
    const cxs = dir > 0 ? x - d0 - 8 : x + 10 + d0;
    rect(cxs, y + 2 - (i > 3 ? 1 : 0), 8, i > 3 ? 2 : 1, "#ffffff");
  }
  alpha(0.9);
  blit(PLANE, Math.round(x), y, dir < 0);
  alpha(1);
}

const BALLOON = sprite(
  ["..HHH..", ".HHWWW.", "HHWWWWS", "HWWWWWS", "WWWWWSS", ".WWWSS.", "..WSS..", "...S...", "...l...", "...l...", "...l...", "..bbb..", "..bbb.."],
  { H: "#ffffff", W: "#ece6dc", S: "#c9c0b2", l: "#9aa0ab", b: "#d39a52" },
);

function drawBalloon(cx: number, cc: number, t: number) {
  const a = ss(1400, 1580, cc) * (1 - ss(2150, 2350, cc));
  if (a <= 0) return;
  const x = Math.round(mod(70 + t * 2.2 - cx * 0.15, 420)) - 50;
  const y = Math.round(78 + 5 * Math.sin(t * 0.45) + (cc - 1850) * 0.12);
  alpha(a);
  blit(BALLOON, x, y);
  alpha(1);
}

// A meteor shower: streaks radiating from one point off the upper left, most faint and
// quick, now and then a bright one that leaves a glowing train hanging for a moment.
function drawMeteors(cc: number, t: number) {
  const a = ss(2800, 3000, cc) * (1 - ss(3650, 3850, cc));
  if (a <= 0) return;
  const RX = -70;
  const RY = -50;
  const STEP = 0.32;
  const k1 = Math.floor(t / STEP);
  for (let k = k1 - 8; k <= k1; k++) {
    const r = rngFor(k, 0x3e7);
    if (r() > 0.5) continue;
    const bright = r() < 0.18;
    const life = bright ? 0.5 : 0.22 + r() * 0.15;
    const age = t - k * STEP - r() * STEP;
    const train = bright ? 1.4 : 0;
    if (age < 0 || age > life + train) continue;
    const x0 = 10 + r() * (VIEW_W - 20);
    const y0 = 6 + r() * 120;
    const dx = x0 - RX;
    const dy = y0 - RY;
    const dl = Math.hypot(dx, dy);
    const ux = dx / dl;
    const uy = dy / dl;
    const v = 300 + r() * 200;
    const head = Math.min(age, life) * v;
    const len = bright ? 22 : 8 + r() * 8;
    if (bright && age > 0.1) {
      // the train: a faint glowing wisp left along the end of the path, fading over a second or so
      alpha(a * 0.2 * clamp01(1 - (age - 0.1) / (life + train - 0.1)));
      for (let s2 = Math.round(head * 0.45); s2 < head; s2 += 1) rect(x0 + ux * s2, y0 + uy * s2 + Math.round(Math.sin(s2 * 0.15)), 1, 1, "#7fd8c4");
    }
    if (age > life) continue;
    const fade = a * Math.sqrt(1 - age / life);
    for (let i = 0; i < len; i++) {
      const s2 = head - i;
      if (s2 < 0) break;
      alpha(fade * (1 - i / len));
      rect(x0 + ux * s2, y0 + uy * s2, 1, 1, i < (bright ? 3 : 1) ? "#ffffff" : bright ? "#ffe7b5" : "#e8eeff");
    }
  }
  alpha(1);
}

// Noctilucent wisps: thin tapered bands with fine diagonal billows.
const WISPS = (() => {
  const r = mulberry32(2860);
  return Array.from({ length: 6 }, (_, i) => {
    const w = 110 + Math.floor(r() * 80);
    const ph = r() * 6;
    const rows: string[] = [];
    for (let y = 0; y < 7; y++) {
      let row = "";
      for (let x = 0; x < w; x++) {
        const env = Math.sin((Math.PI * x) / w);
        const band = 1 - Math.abs(y - 3 - Math.sin(x * 0.04 + ph) * 1.8) / 3;
        const v = env * band + 0.3 * Math.sin(x * 0.45 + y * 1.2 + ph);
        row += v > 0.72 ? "B" : v > 0.42 ? "b" : ".";
      }
      rows.push(row);
    }
    return { h: 2770 + i * 24 + r() * 12, x: r() * 900, v: 0.6 + r() * 0.8, s: sprite(rows, { B: "#d8ecff", b: "#8fb2e6" }) };
  });
})();

function drawNoctilucent(cx: number, cc: number, t: number) {
  if (cc < 2500 || cc > 3150) return;
  for (const w of WISPS) {
    const y = pY(w.h, 0.8, cc);
    if (y < -7 || y > VIEW_H) continue;
    const x = Math.round(mod(w.x + w.v * t - cx * 0.8, 900)) - 300;
    if (x >= VIEW_W || x + w.s.w <= 0) continue;
    alpha(0.42 + 0.08 * Math.sin(t * 0.6 + w.h));
    blit(w.s, x, y);
  }
  alpha(1);
}

// Aurora curtains hang around y ≈ 3250 and slide below as the camera climbs.
function drawAurora(cx: number, cc: number, t: number) {
  // fades in entering the thermosphere and out once it has slid far below
  const fade = ss(2850, 3100, cc) * (1 - ss(3650, 3850, cc));
  if (fade <= 0) return;
  const base = VIEW_H / 2 - (3250 - cc) * 0.25;
  if (base - 80 > VIEW_H) return;
  const ox = Math.round(cx * 0.1);
  for (let x = 0; x < VIEW_W; x += 2) {
    const u = x + ox;
    const env = 0.6 * Math.sin(u * 0.017 + t * 0.08) + 0.5 * Math.sin(u * 0.041 - t * 0.17 + 1) + 0.2;
    const e = fade * ss(0.05, 0.75, env);
    if (e <= 0.01) continue;
    // streaky rays: fixed per-column grain plus a slow shimmer
    const grain = mulberry32(u * 7 + 3)();
    const ray = 0.55 + 0.45 * (0.5 * grain + 0.5 * (0.5 + 0.5 * Math.sin(u * 0.37 + t * 1.1 + grain * 4)));
    const b = Math.round(base + 12 * Math.sin(u * 0.018 + t * 0.4) + 4 * Math.sin(u * 0.05 - t * 0.7));
    const h = Math.round((18 + 34 * ss(0.05, 0.9, env) + 22 * grain * ray) * (0.4 + 0.6 * e / fade));
    // overlapping layers from the lower edge up: violet haze, green body, bright rim
    alpha(0.14 * e);
    rect(x, b - h, 2, h, "#d77cf2");
    alpha(0.2 * e * ray);
    rect(x, b - Math.round(h * 0.62), 2, Math.round(h * 0.62), "#38f59a");
    alpha(0.28 * e * ray);
    rect(x, b - Math.round(h * 0.3), 2, Math.round(h * 0.3), "#5cffb0");
    alpha(0.75 * e * ray);
    rect(x, b - 2, 2, 2, "#e2fff0");
  }
  alpha(1);
}

function drawSatellite(cc: number, t: number) {
  const a = ss(2950, 3200, cc);
  if (a <= 0) return;
  const x = Math.round(mod(t * 4.5 + 120, 440)) - 60;
  const y = Math.round(24 + x * 0.09);
  alpha(a * 0.7);
  rect(x - 2, y, 5, 1, "#8fa3c4");
  alpha(a);
  rect(x, y, 1, 1, mod(t, 1.4) < 0.15 ? "#ff8a7a" : "#e6ecf5");
  alpha(1);
}

// ---------------------------------------------------------------- baked layers

// Big soft shapes (storm towers, jet streaks) are baked into canvases once, on first
// use (so only in the browser), and drawn with drawImage at whole pixels.
const BAYER = [0, 8, 2, 10, 12, 4, 14, 6, 3, 11, 1, 9, 15, 7, 13, 5];
/** 0..1 → one of n steps: flat bands, dithered only in a thin strip where two meet. */
function band(v: number, n: number, x: number, y: number) {
  const f = clamp01(v) * (n - 1);
  const k = Math.floor(f);
  const th = (BAYER[(y & 3) * 4 + (x & 3)] + 0.5) / 16;
  return Math.min(n - 1, k + (th < clamp01((f - k - 0.5) / 0.28 + 0.5) ? 1 : 0));
}
/** Bakes an index grid (−1 = empty) with per-pixel alpha into a canvas, in runs. */
function bakeGrid(w: number, h: number, idx: Int8Array, alphaOf: Float32Array | null, pal: string[]) {
  const c = document.createElement("canvas");
  c.width = w;
  c.height = h;
  const cg = c.getContext("2d")!;
  for (let y = 0; y < h; y++) {
    let x0 = 0;
    for (let x = 1; x <= w; x++) {
      const i = y * w + x0;
      const j = y * w + x;
      if (x < w && idx[j] === idx[i] && (!alphaOf || alphaOf[j] === alphaOf[i])) continue;
      if (idx[i] >= 0) {
        cg.globalAlpha = alphaOf ? alphaOf[i] : 1;
        cg.fillStyle = pal[idx[i]];
        cg.fillRect(x0, y, x - x0, 1);
      }
      x0 = x;
    }
  }
  return c;
}

// ---------------------------------------------------------------- storm band

// Cumulonimbus: cauliflower puffs stacked from a flat dark base, each higher puff in front
// of the one below; full sun only on the upper-left silhouette, the right side and the base
// in shade; mature ones flatten into an anvil wedge and trail rain shafts. A night palette
// for the dark mesosphere: shades lean violet, lights cool white.
const CB_RAMP = ["#2e2b4c", "#45416b", "#625f8c", "#8786ae", "#b1b2d0", "#dcdeef"];
const RAIN_SHAFT = 34;

function cumulonimbus(seed: number, W: number, H: number, anvil: boolean) {
  const r = mulberry32(seed);
  const CH = H + (anvil ? RAIN_SHAFT : 0);
  const base = H - 1;
  const top = anvil ? Math.round(H * 0.17) : 2;
  const cx = (f: number) => W * (0.4 + 0.08 * f); // leans a little downwind
  const hw = (f: number) => W * (anvil ? 0.24 + 0.06 * f * f : 0.34 - 0.12 * f); // half width, base (0) .. top (1)
  const puffs: [number, number, number][] = [];
  const rows = anvil ? 9 : 6;
  for (let k = 0; k < rows; k++) {
    const f = k / (rows - 1);
    const R = W * (anvil ? 0.11 : 0.15) * (1 - 0.25 * f);
    const y = base - R * 0.6 - (base - R * 0.6 - top - R * (anvil ? 0.1 : 0.8)) * f;
    const n = Math.max(2, Math.round((2 * hw(f)) / (R * 1.1)));
    const bulge = (r() - 0.4) * R * 0.9; // rows swell out unevenly
    puffs.push([cx(f), y + R * 0.3, R]); // a core puff, so no sky shows through the middle
    for (let i = 0; i < n; i++) {
      const u = i / (n - 1) - 0.5;
      puffs.push([cx(f) + u * 2 * (hw(f) - R * 0.7 + bulge) + (r() - 0.5) * R * 0.7, y + (r() - 0.5) * R * 0.7, R * (0.75 + r() * 0.45)]);
    }
  }
  // which puff is in front at each pixel (later puffs cover earlier ones)
  const owner = new Int16Array(W * H).fill(-1);
  puffs.forEach(([px, py, pr], i) => {
    for (let y = Math.max(0, Math.floor(py - pr - 1)); y <= Math.min(base, Math.ceil(py + pr + 1)); y++)
      for (let x = Math.max(0, Math.floor(px - pr - 1)); x <= Math.min(W - 1, Math.ceil(px + pr + 1)); x++)
        if ((x - px) ** 2 + (y - py) ** 2 <= (pr + 0.4) ** 2) owner[y * W + x] = i;
  });
  const inside = (x: number, y: number) => x >= 0 && y >= 0 && x < W && y <= base && owner[y * W + x] >= 0;
  const idx = new Int8Array(W * CH).fill(-1);
  const al = new Float32Array(W * CH).fill(1);
  const ax0 = W * 0.04;
  const ax1 = W * 0.99;
  for (let y = 0; y <= base; y++) {
    for (let x = 0; x < W; x++) {
      let v = -1;
      const own = owner[y * W + x];
      if (own >= 0) {
        const [px, py, pr] = puffs[own];
        const lit = (x - px + pr * 0.32) ** 2 + (y - py + pr * 0.38) ** 2 <= (pr * 0.78) ** 2;
        const rim = lit && (!inside(x - 3, y - 3) || !inside(x, y - 4) || !inside(x - 4, y));
        const hf = clamp01((base - y) / (base - top));
        const gx = (x - cx(hf)) / hw(hf);
        v = (rim ? 0.92 : lit ? 0.74 : 0.64) - 0.3 * clamp01(gx) + 0.06 * clamp01(-gx) - 0.38 * Math.pow(1 - hf, 1.6);
        if (base - y < 4) v = Math.min(v, 0.08 + 0.05 * (base - y)); // the flat dark base
      }
      if (anvil && x >= ax0 && x <= ax1 && y < top + 20) {
        // anvil: flat top at the ceiling of the storm, a wedge thinning downwind, a short stub upwind
        const u = (x - ax0) / (ax1 - ax0);
        const thick = (u < 0.3 ? 4 + (u / 0.3) * (top - 2) : (top - 2) * (1 - (u - 0.3) / 0.7) + 3) * 1.05;
        const yt = 2 + (u < 0.12 ? (0.12 - u) * 30 : 0) + Math.sin(x * 0.5 + seed) * 0.6;
        const yb = yt + thick + Math.sin(x * 0.31 + seed) * 1.3;
        if (y >= yt && y <= yb) v = Math.max(v, 0.94 - 0.5 * ((y - yt) / Math.max(1, yb - yt)) - 0.08 * u + 0.05 * Math.sin(y * 2.3 + x * 0.09));
      }
      if (v >= 0) idx[y * W + x] = band(v, CB_RAMP.length, x, y);
    }
  }
  if (anvil) {
    // rain shafts hanging from the base, streaky, slanting and fading as they fall
    for (let x = Math.round(W * 0.2); x < W * 0.66; x++) {
      const s = 0.5 + 0.5 * Math.sin(x * 0.33 + seed) * Math.sin(x * 0.09 + seed * 3);
      if (s < 0.35 || idx[base * W + x] < 0) continue;
      for (let dy = 1; dy < RAIN_SHAFT; dy++) {
        const i = (base + dy) * W + x - Math.floor(dy / 6);
        idx[i] = 1;
        al[i] = Math.round(0.32 * s * (1 - dy / RAIN_SHAFT) * 20) / 20;
      }
    }
  }
  return bakeGrid(W, CH, idx, al, CB_RAMP);
}

type Tower = { x: number; h: number; p: number; a: number; seed: number; w: number; ht: number; anvil: boolean };
// Storm towers in the mesosphere: far ones (slow parallax, hazed by transparency) and nearer congestus.
const TOWERS: Tower[] = [
  { x: 30, h: 2160, p: 0.26, a: 0.6, seed: 7, w: 170, ht: 190, anvil: true },
  { x: 430, h: 2200, p: 0.26, a: 0.6, seed: 19, w: 150, ht: 170, anvil: true },
  { x: 700, h: 2120, p: 0.26, a: 0.6, seed: 23, w: 190, ht: 205, anvil: true },
  { x: 230, h: 2420, p: 0.42, a: 0.75, seed: 31, w: 100, ht: 100, anvil: false },
  { x: 560, h: 2560, p: 0.42, a: 0.75, seed: 37, w: 86, ht: 90, anvil: false },
];
const TOWER_WRAP = 900;
const towerImgs: HTMLCanvasElement[] = [];

function drawStormClouds(cx: number, cc: number, t: number) {
  // bake one tower per frame from the first frames on, so climbing into the storm never hitches
  const next = towerImgs.length;
  if (next < TOWERS.length) towerImgs.push(cumulonimbus(TOWERS[next].seed, TOWERS[next].w, TOWERS[next].ht, TOWERS[next].anvil));
  const fade = ss(2050, 2280, cc) * (1 - ss(3000, 3250, cc));
  if (fade <= 0) return;
  TOWERS.forEach((tw, i) => {
    const img = (towerImgs[i] ??= cumulonimbus(tw.seed, tw.w, tw.ht, tw.anvil));
    const y = pY(tw.h, tw.p, cc) - (tw.ht - 1);
    if (y > VIEW_H || y + img.height < 0) return;
    const x = Math.round(mod(tw.x + t * 0.8 * tw.p - cx * tw.p * 0.5, TOWER_WRAP)) - 240;
    if (x >= VIEW_W || x + img.width <= 0) return;
    g.globalAlpha = tw.a * fade;
    g.drawImage(img, x, y);
  });
  alpha(1);
}

// ---------------------------------------------------------------- jet stream

// Long jet-stream cirrus: thin fibrous streaks stretched along the wind, tapered at both
// ends, racing sideways; far ones slower and fainter.
function jetStrip(seed: number, w: number, h: number) {
  const r = mulberry32(seed);
  const ph = Array.from({ length: h }, () => r() * 60);
  const idx = new Int8Array(w * h).fill(-1);
  for (let y = 0; y < h; y++) {
    const prof = 1 - Math.abs((y - (h - 1) / 2) / ((h + 1) / 2));
    for (let x = 0; x < w; x++) {
      const u = x / w;
      const env = Math.min(1, u * 3.5) * Math.min(1, (1 - u) * 6); // wispy tail on the left, crisp head on the right
      const streak = Math.sin(x * 0.05 + ph[y]) * Math.sin(x * 0.017 + ph[y] * 1.3);
      const v = env * (0.3 + 0.7 * prof) * (0.55 + 0.45 * streak);
      // rows lean: each row starts a little further downwind than the one above
      const xi = x + Math.round((h - y) * 1.5);
      if (xi < w && v > 0.3) idx[y * w + xi] = v > 0.52 ? 1 : 0;
    }
  }
  return bakeGrid(w, h, idx, null, ["#b9c9ec", "#f3f7ff"]);
}
type Streak = { h: number; x: number; v: number; p: number; a: number; w: number; ht: number; seed: number };
const JET: Streak[] = (() => {
  const r = mulberry32(1450);
  return Array.from({ length: 9 }, (_, i) => {
    const far = i % 3 !== 2;
    return { h: 1440 + i * 80 + r() * 40, x: r() * 1400, v: far ? 9 + r() * 6 : 26 + r() * 12, p: far ? 0.38 + r() * 0.15 : 0.75 + r() * 0.1, a: far ? 0.32 : 0.55, w: 220 + Math.floor(r() * 260), ht: far ? 4 + Math.floor(r() * 3) : 6 + Math.floor(r() * 3), seed: 900 + i };
  });
})();
const jetImgs: HTMLCanvasElement[] = [];

function drawJetStream(cx: number, cc: number, t: number) {
  const fade = ss(1250, 1480, cc) * (1 - ss(2150, 2400, cc));
  if (fade <= 0) return;
  JET.forEach((j, i) => {
    const y = pY(j.h, j.p, cc);
    if (y > VIEW_H || y + j.ht < 0) return;
    const img = (jetImgs[i] ??= jetStrip(j.seed, j.w, j.ht));
    const x = Math.round(mod(j.x + j.v * t - cx * j.p, 1400)) - 500;
    if (x >= VIEW_W || x + img.width <= 0) return;
    g.globalAlpha = j.a * fade;
    g.drawImage(img, x, y);
  });
  alpha(1);
}

// ---------------------------------------------------------------- mesosphere

// Airglow: the faint green band oxygen gives off at the top of the mesosphere, rippled by
// slow gravity waves; seen edge-on as a thin line across the sky.
function drawAirglow(cx: number, cc: number, t: number) {
  const fade = ss(2350, 2600, cc) * (1 - ss(3300, 3600, cc));
  if (fade <= 0) return;
  const y0 = pY(2880, 0.5, cc);
  if (y0 < -8 || y0 > VIEW_H + 8) return;
  const ox = Math.round(cx * 0.5);
  for (let x = 0; x < VIEW_W; x += 4) {
    const u = x + ox;
    const y = y0 + Math.round(2 * Math.sin(u * 0.021 + t * 0.05) + Math.sin(u * 0.057 - t * 0.04));
    const k = 0.75 + 0.25 * Math.sin(u * 0.013 + 1);
    alpha(0.07 * fade * k);
    rect(x, y - 3, 4, 7, "#57e39a");
    alpha(0.1 * fade * k);
    rect(x, y - 1, 4, 3, "#8cf5c0");
  }
  alpha(1);
}

// ---------------------------------------------------------------- API

/** Fills the whole view: sky, sun, stars, clouds, garden, layer extras. Called first every frame. t = seconds since start. */
export function drawBackdrop(ctx: CanvasRenderingContext2D, camX: number, camBottom: number, t: number): void {
  g = ctx;
  fill = "";
  ctx.globalAlpha = 1;
  const cx = Math.round(camX);
  const cb = Math.round(camBottom);
  const cc = cb + VIEW_H / 2;
  drawSky(cb);
  drawStars(cx, cb, t);
  drawAirglow(cx, cc, t);
  drawAurora(cx, cc, t);
  drawSun(cc);
  drawSatellite(cc, t);
  drawMeteors(cc, t);
  drawNoctilucent(cx, cc, t);
  drawJetStream(cx, cc, t);
  drawStormClouds(cx, cc, t);
  drawBalloon(cx, cc, t);
  drawPlane(cc, t);
  drawClouds(cx, cc, t);
  drawGarden(cx, cb);
  ctx.globalAlpha = 1;
}

const SOIL = { base: "#7a5538", dark: "#654530", pebble: "#977253", grass: "#6aaf4c", grassLit: "#86c862", grassDark: "#57923f" };

/** Called after the tree and squirrel are drawn: the soil/ground strip at y<=0 plus a few grass tufts overlapping the tree base, so the tree looks planted. Must draw nothing when the ground is off-screen. */
export function drawGroundFront(ctx: CanvasRenderingContext2D, camX: number, camBottom: number, _t: number): void {
  const cx = Math.round(camX);
  const cb = Math.round(camBottom);
  gnd = sy(0, cb);
  if (gnd - 4 >= VIEW_H) return;
  g = ctx;
  fill = "";
  ctx.globalAlpha = 1;
  viewX = cx;
  rect(0, gnd, VIEW_W, VIEW_H - gnd, SOIL.base);
  wrect(cx, -7, VIEW_W, 3, SOIL.dark);
  // speckles and pebbles on a 6 × 4 world grid so they stay put
  for (let gx = Math.floor(cx / 6); gx * 6 < cx + VIEW_W; gx++) {
    for (let gy = 1; gy < 10; gy++) {
      const r = rngFor(gx * 31 + gy, 0x5011);
      const v = r();
      if (v < 0.5) wrect(gx * 6 + Math.floor(r() * 5), -gy * 4 - 1, v < 0.1 ? 2 : 1, 1, v < 0.1 ? SOIL.pebble : SOIL.dark);
    }
  }
  wrect(cx, -3, VIEW_W, 1, SOIL.grassDark);
  wrect(cx, -2, VIEW_W, 2, SOIL.grass);
  wrect(cx, -1, VIEW_W, 1, SOIL.grassLit);
  // tufts along the edge, plus a fixed clump hugging the trunk
  for (let x = cx - 1; x <= cx + VIEW_W; x++) {
    const r = rngFor(x, 0x7af);
    if (r() < 0.12) wrect(x, 0, 1, 1 + Math.floor(r() * 2), r() < 0.5 ? SOIL.grass : SOIL.grassLit);
  }
  for (const [x, h] of [[-9, 2], [-7, 3], [-6, 2], [-3, 4], [-2, 2], [1, 3], [3, 2], [4, 4], [6, 2], [8, 3]]) {
    wrect(x, 0, 1, h, h > 2 ? SOIL.grassLit : SOIL.grass);
  }
  ctx.globalAlpha = 1;
}
