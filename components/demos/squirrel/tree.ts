import { mulberry32 } from "@/components/demos/noir/stats";
import { LAYERS } from "./world";

// The tree is a graph of nodes; every node except the root owns the segment
// from its parent to itself. Only chain ends ("tips") grow. When a tip's
// segment reaches full length it spawns the next segment, and sometimes a
// side branch, so the tree gets taller and wider at the same time.
export interface TreeNode {
  id: number;
  parent: number; // -1 for the root
  depth: number; // 0 trunk, 1 branch, 2 twig
  x: number;
  y: number;
  dir: number; // angle of the parent→node segment (π/2 = straight up)
  len: number; // current segment length
  segLen: number; // length the segment grows to
  side: number; // -1 left, +1 right, 0 trunk
  baseY: number; // height where this branch left its parent limb
  reach: number; // distance from the branch base to this node
  cap: number; // longest this branch may ever get
  children: number[];
  desc: number; // descendants → thickness
  born: number; // game time the node appeared (leaves fade in)
  kind: BranchKind; // set per side branch; its segments and twigs share it
  branch: number; // id of the side branch's first node (a trunk node: its own id)
}

// Branch selection: blossoming limbs grow more nuts but draw the crows; dry ones
// hold the golden nuts but shake the squirrel off if it lingers (only in the troposphere, the
// hazard of that layer). Trunk is "leafy".
export type BranchKind = "leafy" | "blossom" | "dry";

const SEG = [14, 12, 8];
const SPEED = [1, 0.55, 0.4];

export class Tree {
  nodes: TreeNode[] = [];
  tips = new Set<number>();
  top = 0;
  trunkTip = 0;
  private rand: () => number;
  private lastSide = 1;

  constructor(seed = 11) {
    this.rand = mulberry32(seed);
    // The sapling: a short trunk with a twiggy branch on each side, already grown.
    const root = this.add(-1, 0, Math.PI / 2, 0, 0, -10);
    root.x = 0;
    root.y = 0;
    const t1 = this.grown(this.add(root.id, 0, Math.PI / 2 + 0.05, 12, 0, -10));
    const t2 = this.grown(this.add(t1.id, 0, Math.PI / 2 - 0.08, 12, 0, -10));
    const t3 = this.grown(this.add(t2.id, 0, Math.PI / 2 + 0.04, 10, 0, -10));
    const r1 = this.grown(this.add(t2.id, 1, 0.35, 10, 1, -10));
    this.grown(this.add(r1.id, 1, 0.2, 9, 1, -10));
    const l1 = this.grown(this.add(t3.id, 1, Math.PI - 0.3, 9, -1, -10));
    this.grown(this.add(l1.id, 1, Math.PI - 0.15, 8, -1, -10));
    this.trunkTip = t3.id;
    this.top = t3.y;
    // Grown sapling limbs stay dormant tips; they wake up as the tree gets taller.
    this.tips.add(t3.id);
    for (const n of this.nodes) if (n.children.length === 0) this.tips.add(n.id);
  }

  private add(parent: number, depth: number, dir: number, segLen: number, side: number, now: number, kind?: BranchKind) {
    const p = this.nodes[parent];
    const n: TreeNode = {
      id: this.nodes.length,
      parent,
      depth,
      x: p?.x ?? 0,
      y: p?.y ?? 0,
      dir,
      len: 0,
      segLen,
      side,
      baseY: p ? (p.depth === depth ? p.baseY : p.y) : 0,
      reach: p && p.depth === depth ? p.reach : 0,
      cap: p && p.depth === depth ? p.cap : depth === 1 ? 70 + this.rand() * 60 : 14 + this.rand() * 18,
      children: [],
      desc: 0,
      born: now,
      kind: kind ?? (p && p.depth > 0 ? p.kind : "leafy"),
      branch: p && p.depth > 0 ? p.branch : this.nodes.length,
    };
    n.reach += segLen;
    this.nodes.push(n);
    for (let a = p; a; a = this.nodes[a.parent]) a.desc++;
    p?.children.push(n.id);
    return n;
  }

  private grown(n: TreeNode) {
    n.len = n.segLen;
    this.place(n);
    return n;
  }

  private place(n: TreeNode) {
    const p = this.nodes[n.parent];
    n.x = p.x + Math.cos(n.dir) * n.len;
    n.y = p.y + Math.sin(n.dir) * n.len;
  }

  // Lower limbs get longer as the tree rises above them: the crown widens.
  private limit(n: TreeNode) {
    const below = this.top - n.baseY;
    return n.depth === 1 ? Math.min(n.cap, 12 + 0.16 * below) : Math.min(n.cap, 4 + 0.08 * below);
  }

  thickness(n: TreeNode) {
    if (n.depth === 0) return Math.min(12, Math.round(2 + Math.sqrt(n.desc) * 0.42));
    if (n.depth === 1) return Math.min(5, Math.round(1 + Math.sqrt(n.desc) * 0.5));
    return 1;
  }

  /** Extends every tip; `amount` is how far the trunk tip moves. Returns ids of segments that just finished. */
  grow(amount: number, now: number): number[] {
    const done: number[] = [];
    for (const id of [...this.tips]) {
      const n = this.nodes[id];
      if (n.len < n.segLen) {
        n.len = Math.min(n.segLen, n.len + amount * SPEED[n.depth]);
        this.place(n);
        if (n.depth === 0) this.top = n.y;
        if (n.len < n.segLen) continue;
        done.push(id);
      }
      if (n.depth === 0 || n.reach + SEG[n.depth] <= this.limit(n)) this.extend(n, now);
    }
    return done;
  }

  private extend(n: TreeNode, now: number) {
    const r = this.rand;
    this.tips.delete(n.id);
    if (n.depth === 0) {
      // Trunk: sways a little, drifts back toward x = 0.
      const sway = Math.max(-0.18, Math.min(0.18, (n.dir - Math.PI / 2) * 0.6 + (r() - 0.5) * 0.24 + n.x * 0.004));
      const next = this.add(n.id, 0, Math.PI / 2 + sway, SEG[0], 0, now);
      this.tips.add(next.id);
      this.trunkTip = next.id;
      if (n.y > 30 && r() < 0.78) {
        const side = r() < 0.8 ? -this.lastSide : this.lastSide;
        this.lastSide = side;
        const lift = 0.15 + r() * 0.45;
        const k = r();
        const dry = n.y >= 160 && n.y < LAYERS[0].top;
        const kind: BranchKind = n.y < 160 ? "leafy" : dry && k < 0.25 ? "dry" : k < 0.47 ? "blossom" : "leafy";
        this.tips.add(this.add(n.id, 1, side > 0 ? lift : Math.PI - lift, SEG[1], side, now, kind).id);
      }
      return;
    }
    // Branch or twig: wander, but keep a walkable, mostly level slope.
    let lift = (n.side > 0 ? n.dir : Math.PI - n.dir) + (r() - 0.5) * 0.5;
    lift = Math.max(-0.1, Math.min(0.9, lift + (0.25 - lift) * 0.2));
    this.tips.add(this.add(n.id, n.depth, n.side > 0 ? lift : Math.PI - lift, SEG[n.depth], n.side, now).id);
    if (n.depth === 1 && r() < 0.45) {
      const up = n.side > 0 ? 1 : -1;
      const twig = this.add(n.id, 2, n.dir + up * (0.5 + r() * 0.4), SEG[2], n.side, now);
      this.tips.add(twig.id);
    }
  }
}

// ── Getting around the tree ────────────────────────────────────────────────
// The squirrel sits on a segment (`edge` = the segment's end node id) at
// distance `s` from the segment's start. Input is a unit-ish vector (x right,
// y up). At a node it takes whichever touching segment best matches the input.

export interface Perch {
  edge: number;
  s: number;
}

const SNAP = 2.5;
const ASSIST = 12;

function unit(tree: Tree, edge: number) {
  const n = tree.nodes[edge];
  const p = tree.nodes[n.parent];
  const l = Math.hypot(n.x - p.x, n.y - p.y) || 1;
  return { x: (n.x - p.x) / l, y: (n.y - p.y) / l, l };
}

// Segments touching node `id`, each with the way out of the node along it.
function exits(tree: Tree, id: number) {
  const n = tree.nodes[id];
  const out: { edge: number; s0: number; sign: number; x: number; y: number }[] = [];
  if (n.parent >= 0) {
    const u = unit(tree, id);
    out.push({ edge: id, s0: u.l, sign: -1, x: -u.x, y: -u.y });
  }
  for (const c of n.children) {
    const u = unit(tree, c);
    if (tree.nodes[c].len >= 1) out.push({ edge: c, s0: 0, sign: 1, x: u.x, y: u.y });
  }
  return out;
}

export function perchPoint(tree: Tree, at: Perch) {
  const n = tree.nodes[at.edge];
  const p = tree.nodes[n.parent];
  const u = unit(tree, at.edge);
  const s = Math.min(at.s, u.l);
  return { x: p.x + u.x * s, y: p.y + u.y * s, ux: u.x, uy: u.y };
}

/** Moves the perch up to `dist` along the tree toward input (vx, vy). Returns the distance actually moved. */
export function move(tree: Tree, at: Perch, vx: number, vy: number, dist: number): number {
  let moved = 0;
  for (let hop = 0; hop < 3 && dist > 1e-6; hop++) {
    const u = unit(tree, at.edge);
    at.s = Math.min(at.s, u.l);
    const d = vx * u.x + vy * u.y;
    const sign = d >= 0 ? 1 : -1;
    const ahead = sign > 0 ? u.l - at.s : at.s;
    let best = { edge: at.edge, s0: at.s, sign, score: ahead > 1e-6 ? Math.abs(d) : -1 };
    const ends: [number, number][] = [
      [tree.nodes[at.edge].parent, at.s],
      [at.edge, u.l - at.s],
    ];
    for (const [node, gap] of ends) {
      if (gap > SNAP) continue;
      for (const e of exits(tree, node)) {
        if (e.edge === at.edge) continue;
        const score = vx * e.x + vy * e.y;
        if (score > best.score) best = { ...e, score };
      }
    }
    if (best.score < 0.35) {
      // Nothing points that way here: walk toward a nearby fork that does.
      const near = ends.find(([node, gap]) => gap <= ASSIST && exits(tree, node).some((e) => e.edge !== at.edge && vx * e.x + vy * e.y > 0.6));
      if (!near) break;
      best = { edge: at.edge, s0: at.s, sign: near[0] === at.edge ? 1 : -1, score: 1 };
    }
    if (best.edge !== at.edge) {
      at.edge = best.edge;
      at.s = best.s0;
    }
    const room = best.sign > 0 ? unit(tree, at.edge).l - at.s : at.s;
    const step = Math.min(dist, room);
    at.s += best.sign * step;
    dist -= step;
    moved += step;
    if (step <= 0) break;
  }
  return moved;
}
