// Drawing the hazelnut tree: leaf clumps (or dead twigs) behind, then the wood
// as one outlined silhouette with bark. Pixel-crisp: integer fillRect and
// drawImage only. Bark detail is keyed to world rows/columns and node ids, so
// it stays fixed to the wood while the camera moves. Light from the upper left.
import type { BranchKind, Tree, TreeNode } from "./tree";
import { VIEW_H, VIEW_W, sy } from "./world";

// Wood ramps, outline → highlight; shadows lean cool, lights warm.
const LIVE = ["#2a170c", "#3e2216", "#54321c", "#6b4226", "#8d5a34", "#ab7746"];
const DRY = ["#26211d", "#4a433d", "#655c52", "#857a6d", "#a59a8a", "#c4bba9"];
const OUT = 0;
const DARK = 1;
const SHADE = 2;
const BASE = 3;
const LIGHT = 4;
const HI = 5;
const woodOf = (k: BranchKind) => (k === "dry" ? DRY : LIVE);

export interface TreeFx {
  /** Signed gust strength, -1..1 (+ blows right): leaf clumps lean with it. */
  wind: number;
  /** A dry branch shaking under the squirrel: its `branch` id and 0..1 strength. */
  shake: { branch: number; amount: number } | null;
}

let g: CanvasRenderingContext2D;
let fill = "";
function rect(x: number, y: number, w: number, h: number, c: string) {
  if (c !== fill) g.fillStyle = fill = c;
  g.fillRect(x, y, w, h);
}

/** Integer hash → [0, 1). */
function hash(a: number, b: number) {
  let h = Math.imul(a ^ 0x9e3779b9, 0x85ebca6b) ^ Math.imul(b + 0x632be5ab, 0xc2b2ae35);
  h = Math.imul(h ^ (h >>> 16), 0x7feb352d);
  return ((h ^ (h >>> 15)) >>> 0) / 4294967296;
}

/** Draws the visible part of the tree. (cx, cb) = integer camera; t = game time in seconds. */
export function drawTree(ctx: CanvasRenderingContext2D, tree: Tree, cx: number, cb: number, t: number, fx: TreeFx) {
  g = ctx;
  fill = "";
  const vis: TreeNode[] = [];
  for (const n of tree.nodes) {
    if (n.parent < 0) continue;
    const p = tree.nodes[n.parent];
    if (Math.max(p.y, n.y) + 12 < cb || Math.min(p.y, n.y) - 12 > cb + VIEW_H) continue;
    if (Math.max(p.x, n.x) + 12 < cx || Math.min(p.x, n.x) - 12 > cx + VIEW_W) continue;
    vis.push(n);
  }
  const jitter = (n: TreeNode) =>
    fx.shake && n.depth > 0 && n.branch === fx.shake.branch ? Math.round(Math.sin(t * 47) * fx.shake.amount * 1.6) : 0;

  // Behind the wood: a leaf clump on every leafy/blossom limb node and the young trunk top; dead twigs on dry limbs.
  for (const n of vis) {
    if (n.depth === 0 && n.y < tree.top - 40) continue;
    const age = t - n.born;
    if (age < 0.3) continue;
    ctx.globalAlpha = Math.min(1, (age - 0.3) / 0.5);
    const x = Math.round(n.x - cx) + jitter(n);
    const y = Math.round(sy(n.y, cb));
    if (n.kind === "dry") {
      if (n.depth > 0) deadTwig(x, y - (tree.thickness(n) >> 1), n.id, n.side < 0 ? -1 : 1);
      continue;
    }
    // Each clump flutters on its own phase; a gust shears its top downwind.
    const sway = (fx.wind || 0) * (0.75 + 0.35 * Math.sin(t * 9 + n.id * 1.3));
    const shear = Math.max(-2, Math.min(2, Math.round(sway * 2)));
    const img = leafClumps(n.kind === "blossom")[n.id % LEAF_ROWS.length][shear + 2];
    const j = (n.id * 7) % 5;
    ctx.drawImage(img, x - (img.width >> 1) + j - 2 + Math.round(sway), y - img.height + 3 + (j % 3) - 1);
  }
  ctx.globalAlpha = 1;

  // Wood: every outline first, then the fills from twigs to trunk, so limbs
  // tuck into the trunk and the whole tree reads as one shape.
  for (const n of vis) wood(tree, n, cx, cb, jitter, true);
  for (const d of [2, 1, 0]) for (const n of vis) if (n.depth === d) wood(tree, n, cx, cb, jitter, false);
}

function wood(tree: Tree, n: TreeNode, cx: number, cb: number, jitter: (n: TreeNode) => number, outline: boolean) {
  const p = tree.nodes[n.parent];
  const jp = jitter(p);
  const jn = jitter(n);
  if (n.depth === 0) trunk(tree, n, p, cx, cb, outline);
  else limb(n, tree.thickness(n), p.x - cx + jp, sy(p.y, cb), n.x - cx + jn, sy(n.y, cb), cx - jn, cb + VIEW_H, outline);
}

// ---------------------------------------------------------------- limbs

/** A branch or twig segment as runs of a strip `w` thick: along x when it is flat, along y when steep. */
// (wx, wy) turn screen columns/rows back into world ones: x + wx, wy - y.
function limb(n: TreeNode, w: number, ax: number, ay: number, bx: number, by: number, wx: number, wy: number, outline: boolean) {
  const c = woodOf(n.kind);
  const dx = bx - ax;
  const dy = by - ay;
  const flat = Math.abs(dx) >= Math.abs(dy);
  const major = Math.max(Math.abs(dx), Math.abs(dy)) || 1;
  // keep the thickness across the limb when it slopes
  const s = w < 3 ? w : Math.min(Math.round(w * 1.4), Math.round((w * Math.hypot(dx, dy)) / major));
  const o = outline ? 1 : 0;
  // a square at the far node rounds bends and tips, as the old stamps did
  rect(Math.round(bx - s / 2) - o, Math.round(by - s / 2) - o, s + 2 * o, s + 2 * o, c[outline ? OUT : BASE]);
  const a0 = Math.round(flat ? Math.min(ax, bx) : Math.min(ay, by));
  const a1 = Math.round(flat ? Math.max(ax, bx) : Math.max(ay, by));
  const off = (k: number) => Math.round(flat ? ay + (dx ? (dy * (k - ax)) / dx : 0) - s / 2 : ax + (dy ? (dx * (k - ay)) / dy : 0) - s / 2);
  // R draws in (along, across) coordinates
  const R = flat ? rect : (u: number, v: number, lu: number, lv: number, col: string) => rect(v, u, lv, lu, col);
  let rs = a0;
  let ro = off(a0);
  for (let k = a0 + 1; k <= a1 + 1; k++) {
    const nk = k <= a1 ? off(k) : NaN;
    if (nk === ro) continue;
    const len = k - rs;
    // run [rs, k) along the major axis at cross offset ro
    if (outline) R(rs - 1, ro - 1, len + 2, s + 2, c[OUT]);
    else {
      R(rs, ro, len, s, c[BASE]);
      // lit top (or left) edge, shaded bottom (or right) edge
      if (s >= 3) R(rs, ro, len, 1, c[LIGHT]);
      if (s >= 2) R(rs, ro + s - 1, len, 1, c[SHADE]);
      // dead wood splits along its length: short dark cracks fixed to the world
      if (n.kind === "dry" && s >= 3) {
        let cs = -1;
        for (let u = rs; u <= k; u++) {
          const wu = (flat ? u + wx : wy - u) + n.id * 3;
          const on = u < k && ((wu % 7) + 7) % 7 < 3 && hash(Math.floor(wu / 7), n.branch) < 0.6;
          if (on && cs < 0) cs = u;
          if (!on && cs >= 0) {
            R(cs, ro + (s >> 1), u - cs, 1, c[DARK]);
            cs = -1;
          }
        }
      }
    }
    rs = k;
    ro = nk;
  }
}

// Bare twigs on dead limbs instead of leaves: 1 px lines from the top of the limb at a node, mirrored by side.
const TWIGS: [number, number][][] = [
  [[1, -1], [2, -2], [2, -3], [3, -4], [3, -2], [4, -2]],
  [[0, -1], [1, -2], [1, -3], [2, -4], [0, -3], [-1, -4]],
  [[1, -1], [2, -1], [3, -2], [4, -3], [4, -4]],
  [[1, 0], [2, -1], [3, -2], [3, -3], [4, -1]],
];
function deadTwig(x: number, y: number, id: number, side: number) {
  for (const [dx, dy] of TWIGS[id % TWIGS.length]) rect(x + dx * side, y + dy, 1, 1, DRY[OUT]);
}

// ---------------------------------------------------------------- trunk

// Tone of each column across a trunk w wide (round, lit from the left), merged into bands.
const bandCache = new Map<number, [number, number, number][]>();
function bands(w: number) {
  let b = bandCache.get(w);
  if (b) return b;
  const tone = (c: number) => {
    const u = (c + 0.5) / w;
    return u < 0.3 ? LIGHT : u < 0.76 ? BASE : u < 0.93 || w < 10 ? SHADE : DARK;
  };
  b = [];
  for (let c = 0; c < w; ) {
    let e = c + 1;
    while (e < w && tone(e) === tone(c)) e++;
    b.push([c, e - c, tone(c)]);
    c = e;
  }
  bandCache.set(w, b);
  return b;
}
const toneAt = (w: number, c: number) => bands(w).find(([c0, l]) => c >= c0 && c < c0 + l)![2];

/** Groove k of the bark at world row yw: whether it shows, and its column nudge (bark plates are staggered). */
function groove(k: number, yw: number): number {
  const L = 10 + ((k * 5) % 4);
  const v = yw + k * 17;
  const seg = Math.floor(v / L);
  const r = hash(seg, k);
  if (r < 0.12 || v - seg * L >= L - 1 - (r < 0.5 ? 1 : 0)) return -1;
  return r > 0.78 ? 1 : 0;
}

// Trunk node x eased toward its neighbours, so the drawn trunk bends smoothly instead of
// zigzagging node to node (stays within about a pixel of the path the squirrel climbs).
function smoothX(tree: Tree, n: TreeNode) {
  const down = n.parent >= 0 ? tree.nodes[n.parent] : null;
  const upId = n.children.find((id) => tree.nodes[id].depth === 0);
  const up = upId === undefined ? null : tree.nodes[upId];
  if (!down || !up || up.len < up.segLen) return n.x;
  return (down.x + 2 * n.x + up.x) / 4;
}

function trunk(tree: Tree, n: TreeNode, p: TreeNode, cx: number, cb: number, outline: boolean) {
  const c = LIVE;
  const ax = smoothX(tree, p) - cx;
  const ay = sy(p.y, cb);
  const bx = smoothX(tree, n) - cx;
  const by = sy(n.y, cb);
  const tip = !n.children.some((id) => tree.nodes[id].depth === 0);
  const root = p.parent < 0;
  // width eases from the node below to this one, so the trunk tapers without jogs
  const w0 = root ? tree.thickness(n) : tree.thickness(p);
  const w1 = tree.thickness(n);
  // rows [top, bottom): the bottom row belongs to the segment below; a tip gets a cap row, the root runs into the soil
  const top = Math.max(-2, Math.round(by) - (tip ? 1 + (outline ? 1 : 0) : 0));
  const bottom = Math.min(VIEW_H + 1, Math.round(ay) + (root ? 8 : 0));
  if (bottom <= top) return;
  const edges = (Y: number): [number, number] => {
    const u = Math.max(0, Math.min(1, (Y - ay) / (by - ay || -1)));
    const xc = ax + (bx - ax) * u;
    // the root flares out over the last few px above the ground
    const yw = cb + VIEW_H - Y;
    const f = root && yw < 5 ? Math.min(4, Math.round(((5 - yw) * (5 - yw)) / 7)) : 0;
    const hw = (w0 + (w1 - w0) * u) / 2 + f;
    return [Math.round(xc - hw), Math.round(xc + hw)];
  };
  let r0 = top;
  let [l0, e0] = edges(top);
  for (let Y = top + 1; Y <= bottom; Y++) {
    const [l, e] = Y < bottom ? edges(Y) : [NaN, NaN];
    if (l === l0 && e === e0) continue;
    const ww = e0 - l0;
    const h = Y - r0;
    if (outline) rect(l0 - 1, r0, ww + 2, h, c[OUT]);
    else {
      for (const [c0, len, tone] of bands(ww)) rect(l0 + c0, r0, len, h, c[tone]);
      if (ww >= 6) bark(l0, ww, r0, Y, cb);
    }
    r0 = Y;
    l0 = l;
    e0 = e;
  }
  // now and then a knot: a dark eye in a raised rim, lit on its upper left
  if (!outline && w1 >= 7 && hash(n.id, 3) < 0.3) {
    const Y = Math.round((ay + by) / 2);
    if (Y > top + 2 && Y < bottom - 3) {
      const [l, e] = edges(Y);
      const x = l + 2 + Math.floor(hash(n.id, 4) * (e - l - 5));
      const lit = toneAt(e - l, x - l) === LIGHT ? c[HI] : c[LIGHT];
      rect(x, Y - 2, 1, 1, lit);
      rect(x - 1, Y - 1, 1, 2, lit);
      rect(x, Y - 1, 1, 2, c[OUT]);
      rect(x + 1, Y - 1, 1, 2, c[SHADE]);
      rect(x, Y + 1, 1, 1, c[SHADE]);
    }
  }
}

/** Vertical grooves and lit plates on the trunk rows [r0, r1) whose left edge is x. */
function bark(x: number, w: number, r0: number, r1: number, cb: number) {
  const c = LIVE;
  for (let k = 0, col = 2; col <= w - 3; k++, col += 3) {
    let s = r0;
    let st = groove(k, cb + VIEW_H - r0);
    for (let Y = r0 + 1; Y <= r1; Y++) {
      const v = Y < r1 ? groove(k, cb + VIEW_H - Y) : -2;
      if (v === st) continue;
      if (st >= 0) {
        const cc = Math.min(w - 2, col + st);
        rect(x + cc, s, 1, Y - s, c[Math.max(DARK, toneAt(w, cc) - 1)]);
      }
      s = Y;
      st = v;
    }
  }
  // sunlit plates: short highlight dashes on the lit side
  if (w < 8) return;
  let s = -1;
  for (let Y = r0; Y <= r1; Y++) {
    const yw = cb + VIEW_H - Y + 5;
    const on = Y < r1 && yw % 5 < 3 && hash(Math.floor(yw / 5), 99) > 0.55;
    if (on && s < 0) s = Y;
    if (!on && s >= 0) {
      rect(x + 1, s, 1, Y - s, c[HI]);
      s = -1;
    }
  }
}

// ---------------------------------------------------------------- leaves

// Leaf clumps, lit from the upper left: greens a (shadow, blue-green) .. e (sunlit, yellow-green);
// the blossom set adds p..s pinks. Generated offline from lobes with a leaf-cell texture.
const LEAF_PAL: Record<string, string> = {
  a: "#1b3d2e",
  b: "#2b5e2e",
  c: "#3f7f35",
  d: "#6aa84f",
  e: "#a5c95c",
  p: "#c0587f",
  q: "#ec8fb1",
  r: "#ffc4d8",
  s: "#fff4f7",
};
const LEAF_ROWS: string[][] = [
  ["....eb.......", "..eeddebedb..", ".eddddddbdbb.", "edddddddcbbb.", "edbdddddbbbb.", "bccddddcbbbb.", "dbbcbcbbbbaa.", "baabcbbbbaaa.", "aaabbbbaaaa..", "....aaaaaa..."],
  ["...eeb.....", "..edddedb..", "eedddddbbb.", "ebdddddcbbb", "ebdddddbbaa", "bcbddccbbaa", ".bbccbbbaaa", "..bbbbbaaa.", "...aaaaaa.."],
  ["......eb...", "..eeeedbb..", ".edddddbbb.", "eddddddbbbb", "eddddddcbba", "cbbdddccbaa", "bbbcccbbaaa", ".aabbbbaaaa", "...aaaaaaa."],
  ["....eeb.....", "..eedddedb..", ".edddddbbcb.", "edcddddcbbba", "edddddcbbaba", "bbbddcbbbaba", "dbbccbbbaaa.", "bbbbbbbaaaa.", "aaaaaaaaaa.."],
  ["....eb...", ".eeeddcb.", "eddddbbb.", "eddddcbb.", "cdddbbbb.", "bccccbaa.", "bbbbbaaa.", ".aaaaaa.."],
  ["....eeb....", "..eeddddb..", ".edddddbbb.", "eddddddcbbb", "eddddddcbbb", "bbddddbbbbb", ".bcbbbcbbaa", "..bccbbbaa.", "..bbbbaaaa.", "...aaaaaa.."],
  [".....eeb.....", "..eeedddedb..", ".edddddcbbbb.", "eddddddbbbcba", "edcddddcbbbba", "bbbcddccbabba", ".bbccbbbbabaa", "..abbbbaaaaa.", "....aaaaaaa.."],
  ["...eeb....", ".eedddedb.", "eddddbbbbb", "edddddbbba", "bcdddcbbba", "bbccccbaa.", ".bbbbbaaa.", "..aaaaaa.."],
];
const BLOSSOM_ROWS: string[][] = [
  ["....eb.......", "..erdderrsq..", ".ersqdrsqqbb.", "eddqdddqqbbb.", "edrddddqrpbb.", "brsqdddcpqbb.", "dbqcbcbbqrpa.", "baabcqbbbpaa.", "aaabqrpaaaa..", "....apaaaa..."],
  ["...eeb.....", "..rddrsqb..", "ersqrdqbbb.", "ebqrsqdcbqb", "erddqddbqrp", "rsqddcqbbpa", ".qbccqrpaaa", "..bbbbpaaa.", "...aaaaaa.."],
  ["......eb...", "..ereedrb..", ".ersqrrsqb.", "eddqrsqqbbb", "eddddqdcbba", "cbbdddccbaa", "brbcccqbaqa", ".sqbbqrpqrp", "...aaapaap."],
  ["....eer.....", "..rsqrsqdb..", ".edqddqrbqr.", "edcdddrsqbpa", "edddrdcqbaba", "brbrsqbbbaba", "rsqcqbbqaaa.", "bqbbbbqrpaa.", "aaaaaaapaa.."],
  ["....rb...", ".errsqcq.", "ersqqrqr.", "edqdrsqp.", "cdddbqbb.", "brcccbaq.", "rsqbbaqr.", ".qaaaaa.."],
  ["....eeb....", "..eerddrb..", ".sqrsqrsqb.", "eqddqddqbbb", "eddddqdcbbb", "bbrdqrpbbbb", ".rsqbpcbqaa", "..qccbbqrp.", "..bbbbaapa.", "...aaaaaa.."],
  [".....eeb.....", "..eeedddrsq..", ".edddddcbqqb.", "edrddddbqqrpa", "ersqdddqrppba", "brqcddccpabba", ".sqccbbqbaqaa", "..abbbqrpqrp.", "....aaapaap.."],
  ["...erb....", ".eersqrsq.", "eddrqbbqbb", "edrsqdbbba", "bcrqdqbbqa", "brsqqrpqr.", ".bqbbpaap.", "..aaaaaa.."],
];

// Baked once per set: every clump in five wind shears (-2..2 px at the top row, 0 at the bottom).
const clumpCache = new Map<boolean, HTMLCanvasElement[][]>();
function leafClumps(blossom: boolean) {
  const hit = clumpCache.get(blossom);
  if (hit) return hit;
  const sets = (blossom ? BLOSSOM_ROWS : LEAF_ROWS).map((rows) =>
    [-2, -1, 0, 1, 2].map((shear) => {
      const c = document.createElement("canvas");
      c.width = rows[0].length + 4;
      c.height = rows.length;
      const cg = c.getContext("2d")!;
      rows.forEach((row, y) => {
        const dx = 2 + Math.round(shear * (1 - y / (rows.length - 1)));
        for (let x = 0; x < row.length; x++) {
          const col = LEAF_PAL[row[x]];
          if (!col) continue;
          cg.fillStyle = col;
          cg.fillRect(x + dx, y, 1, 1);
        }
      });
      return c;
    }),
  );
  clumpCache.set(blossom, sets);
  return sets;
}
