import { mulberry32 } from "@/components/demos/noir/stats";
import { drawBackdrop, drawGroundFront } from "./backdrop";
import {
  CROW_CARRY,
  CROW_FLY,
  DRESS_PAD,
  GOAL,
  GRANNY_GOTCHA_FRAME,
  GRANNY_SHAKE,
  GRANNY_SWAT,
  GRANNY_WALK,
  NUT,
  NUT_DIAMOND,
  NUT_GOLD,
  SQUIRREL_CLIMB,
  SQUIRREL_HAPPY,
  SQUIRREL_IDLE,
  SQUIRREL_RUN,
  WEARABLES,
  bake,
  bakeIcon,
  dressed,
  type Outfit,
  type Wear,
  type WearKind,
} from "./sprites";
import { Tree, move, perchPoint, type Perch, type TreeNode } from "./tree";
import { VIEW_H, VIEW_W, WIN_Y, layerAt, sy } from "./world";

export type NutKind = "plain" | "gold" | "diamond";

export type GameEvent =
  | { type: "catch"; perfect: boolean; kind: NutKind; combo: number }
  | { type: "miss" }
  | { type: "item"; kind: WearKind }
  | { type: "layer"; layer: number }
  | { type: "granny" }
  | { type: "safe" }
  | { type: "crow" }
  | { type: "steal" }
  | { type: "caught" }
  | { type: "won" };

// Growth per caught nut, in trunk px. About 100 plain nuts take the sapling to
// the exosphere; results.ts simulates players with these same numbers.
export const NUT_GROW = 36;
export const PERFECT_GROW = 1.3;
export const KIND_GROW: Record<NutKind, number> = { plain: 1, gold: 4, diamond: 18 };
export const GOLD_CHANCE = 0.05;
export const DIAMOND_CHANCE = 0.01;
/** Each nut in an unbroken streak adds 5% growth, up to +50%. */
export const comboBonus = (combo: number) => 1 + Math.min(Math.max(combo - 1, 0), 10) * 0.05;
export const ENDING = 2.6; // seconds of fireworks before the end screen

const RUN_SPEED = 58; // px/s along branches
const REACH = 16; // squirrel ↔ nut distance that brings up the meter
const METER_W = 44; // inner width of the catch meter, px
const MAX_NUTS = 6;
const GOAL_Y = WIN_Y + 2; // the cosmic nut's bottom: the tree touching it ends the game

// The granny walks out of the shed toward the tree; she grabs anything below
// her broom's reach. Getting the first nut and climbing away is the opening.
const GRANNY_FROM = -118;
const GRANNY_TO = -12;
const GRANNY_SPEED = 9;
const GRANNY_DELAY = 1.2;
const GRANNY_REACH_X = 32; // from her spot this covers the whole sapling
const GRANNY_REACH_Y = 46;

const CROW_SPEED = 38;

const BARK_OUT = "#2a170c";
const BARK = "#6b4226";
const BARK_LIGHT = "#8d5a34";
const BARK_SHADE = "#54321c";
const GOLD_SPARKS = ["#ffe27a", "#ffffff", "#f5a742"];
const ICE_SPARKS = ["#ffffff", "#9ff3ff", "#c9b6ff"];
const NUT_SPRITE: Record<NutKind, string[]> = { plain: NUT, gold: NUT_GOLD, diamond: NUT_DIAMOND };

interface Nut {
  node: number;
  kind: NutKind;
}
interface Item {
  node: number;
  wear: Wear;
}
interface Spark {
  x: number;
  y: number;
  vx: number;
  vy: number;
  life: number;
  color: string;
}
interface Fall {
  x: number;
  y: number;
  vy: number;
  life: number;
  kind: NutKind;
}
// The catch meter: a bar sweeps across; stop it on the green zone [zl, zr) (px).
interface Meter {
  nut: Nut;
  t0: number;
  period: number;
  zl: number;
  zr: number;
}
interface Crow {
  x: number;
  y: number;
  vx: number;
  target: Nut | null;
  carry: boolean;
}

const lerp = (a: number, b: number, k: number) => a + (b - a) * k;

export class Game {
  tree: Tree;
  t = 0;
  nuts = 0;
  golds = 0;
  diamonds = 0;
  perfects = 0;
  combo = 0;
  maxCombo = 0;
  found: Wear[] = [];
  won = false;
  over = false;
  keys = { up: false, down: false, left: false, right: false };
  camX = 0;
  camB = 0;
  private outfit: Outfit = {};
  private perch: Perch;
  private face = 1;
  private moving = false;
  private headDown = false;
  private walked = 0;
  private happy = 0;
  private pending = 0; // trunk growth still owed for caught nuts
  private firstNode: number;
  private hanging: Nut[];
  private items: Item[] = [];
  private itemPlan: { at: number; kind: WearKind }[] = [];
  private falling: Fall[] = [];
  private meter: Meter | null = null;
  private flash: { at: { x: number; y: number }; m: Meter; bar: number; until: number } | null = null;
  private sparks: Spark[] = [];
  private rand: () => number;
  private spawnClock = 0;
  private layer = 0;
  private endAt = -1;
  private granny = { x: GRANNY_FROM, state: "wait" as "wait" | "walk" | "stand" | "gotcha", since: 0, swatting: false };
  private crow: Crow | null = null;
  private nextCrow = 40;

  constructor(private emit: (e: GameEvent) => void) {
    const seed = Math.floor(Math.random() * 2 ** 31);
    this.tree = new Tree(seed);
    this.rand = mulberry32(seed + 1);
    // Squirrel on the sapling's right limb, the first nut at the end of the left one.
    const nodes = this.tree.nodes;
    const right = nodes.find((n) => n.depth === 1 && n.side > 0)!;
    this.firstNode = nodes.filter((n) => n.depth === 1 && n.side < 0).at(-1)!.id;
    this.perch = { edge: right.id, s: right.len * 0.5 };
    this.hanging = [{ node: this.firstNode, kind: "plain" }];
    // 2–3 accessories per game, each turning up after some number of nuts.
    const kinds = (Object.keys(WEARABLES) as WearKind[]).sort(() => this.rand() - 0.5);
    const count = this.rand() < 0.5 ? 2 : 3;
    for (let i = 0; i < count; i++) {
      this.itemPlan.push({ at: 5 + Math.floor((80 / count) * (i + this.rand() * 0.8)), kind: kinds[i] });
    }
    const c = this.center();
    this.camX = c.x - VIEW_W / 2;
    this.camB = Math.max(-24, c.y - 80);
  }

  /** Seconds from the start until the tree touched the cosmic nut (the score). */
  get finishTime() {
    return this.endAt >= 0 ? this.endAt : this.t;
  }

  /** Space bar: stop the bar. On the green zone the nut is caught; anywhere else it drops and is lost. */
  action() {
    const m = this.meter;
    if (!m || this.endAt >= 0 || this.over) return;
    const at = this.nutPoint(m.nut);
    const bar = this.barPx(this.t, m);
    const kind = m.nut.kind;
    this.hanging = this.hanging.filter((n) => n !== m.nut);
    this.meter = null;
    if (bar + 2 <= m.zl || bar >= m.zr) {
      this.flash = { at, m, bar, until: this.t + 0.5 };
      this.falling.push({ x: at.x, y: at.y, vy: 0, life: 1.2, kind });
      this.combo = 0;
      this.emit({ type: "miss" });
      return;
    }
    const third = Math.floor((m.zr - m.zl) / 3);
    const perfect = bar >= m.zl + third && bar + 2 <= m.zr - third;
    this.nuts++;
    this.combo++;
    this.maxCombo = Math.max(this.maxCombo, this.combo);
    if (kind === "gold") this.golds++;
    if (kind === "diamond") this.diamonds++;
    if (perfect) this.perfects++;
    this.pending += NUT_GROW * KIND_GROW[kind] * (perfect ? PERFECT_GROW : 1) * comboBonus(this.combo);
    this.happy = 0.6;
    this.burst(at.x, at.y, kind === "diamond" ? 50 : kind === "gold" ? 30 : perfect ? 22 : 14, kind === "diamond" ? ICE_SPARKS : GOLD_SPARKS);
    this.emit({ type: "catch", perfect, kind, combo: this.combo });
  }

  update(dt: number) {
    if (this.won || this.over) return;
    this.t += dt;
    const tree = this.tree;
    const ending = this.endAt >= 0;
    const caught = this.granny.state === "gotcha";

    // Move along the tree (frozen for a beat while munching a nut, and at the end).
    const vx = +this.keys.right - +this.keys.left;
    const vy = +this.keys.up - +this.keys.down;
    const mag = Math.hypot(vx, vy);
    this.moving = false;
    this.happy = Math.max(0, this.happy - dt);
    if (mag > 0 && this.happy < 0.3 && !ending && !caught) {
      const before = perchPoint(tree, this.perch);
      const moved = move(tree, this.perch, vx / mag, vy / mag, RUN_SPEED * dt);
      if (moved > 0) {
        const after = perchPoint(tree, this.perch);
        this.moving = true;
        this.walked += moved;
        if (Math.abs(after.x - before.x) > 0.05) this.face = after.x > before.x ? 1 : -1;
        if (Math.abs(after.y - before.y) > 0.05) this.headDown = after.y < before.y;
      }
    }
    const c = this.center();
    if (this.moving && this.combo >= 5 && this.rand() < 0.5) {
      this.sparks.push({ x: c.x, y: c.y, vx: 0, vy: 8, life: 0.5, color: GOLD_SPARKS[Math.floor(this.rand() * 3)] });
    }

    this.updateGranny(c, dt);
    if (this.granny.state === "gotcha") {
      if (this.t - this.granny.since > 1.4) {
        this.over = true;
        this.emit({ type: "caught" });
      }
      return;
    }

    // Pay out owed growth quickly at first, then easing off.
    if (this.pending > 0 && !ending) {
      const step = Math.min(this.pending, (10 + this.pending * 0.9) * dt, WIN_Y - tree.top);
      this.pending -= step;
      for (const id of tree.grow(step, this.t)) {
        if (this.rand() < 0.08) this.trySpawn(tree.nodes[id]);
      }
      const layer = layerAt(tree.top);
      if (layer > this.layer) {
        this.layer = layer;
        this.emit({ type: "layer", layer });
      }
      if (tree.top >= WIN_Y - 0.5) {
        this.endAt = this.t;
        this.pending = 0;
        this.meter = null;
      }
    }

    this.spawnClock += dt;
    if (this.spawnClock > 1 && !ending) {
      this.spawnClock = 0;
      if (this.nuts === 0) {
        // Missed the sapling's nut: it grows back.
        if (!this.hanging.length) {
          this.hanging.push({ node: this.firstNode, kind: "plain" });
          const n = tree.nodes[this.firstNode];
          this.burst(n.x, n.y - 5, 6, ["#b6f07a", "#ffffff"]);
        }
      } else {
        // Keep a couple of nuts near the top, and bring out accessories on schedule.
        if (this.hanging.filter((h) => tree.nodes[h.node].y > tree.top - 220).length < 2) {
          const n = this.pickNearTop(() => true);
          if (n) this.trySpawn(n);
        }
        const plan = this.itemPlan[0];
        if (plan && this.nuts >= plan.at) {
          const n = this.pickNearTop((n) => !this.crowded(n, 20));
          if (n) {
            this.items.push({ node: n.id, wear: { kind: plan.kind, variant: Math.floor(this.rand() * WEARABLES[plan.kind].variants.length) } });
            this.burst(n.x, n.y + 4, 10, ["#ffffff", "#b6f07a", "#9ad8ff"]);
            this.itemPlan.shift();
          }
        }
      }
    }

    // Walking into an accessory puts it on.
    for (const item of this.items) {
      const n = tree.nodes[item.node];
      if (Math.hypot(n.x - c.x, n.y + 4 - c.y) > 13) continue;
      this.items = this.items.filter((i) => i !== item);
      this.outfit = { ...this.outfit, [WEARABLES[item.wear.kind].slot]: item.wear };
      this.found.push(item.wear);
      this.happy = 0.6;
      this.burst(n.x, n.y + 4, 18, ["#ffffff", "#b6f07a", "#9ad8ff"]);
      this.emit({ type: "item", kind: item.wear.kind });
      break;
    }

    if (!ending) this.updateCrow(dt, c);

    // The meter follows whichever nut is within reach.
    let near: Nut | null = null;
    let best = REACH;
    if (!ending) {
      for (const nut of this.hanging) {
        const p = this.nutPoint(nut);
        const d = Math.hypot(p.x - c.x, p.y - c.y);
        if (d < best) [near, best] = [nut, d];
      }
    }
    if (!near) this.meter = null;
    else if (this.meter?.nut !== near) this.meter = this.newMeter(near);

    for (const s of this.sparks) {
      s.x += s.vx * dt;
      s.y += s.vy * dt;
      s.vy -= 90 * dt;
      s.life -= dt;
    }
    this.sparks = this.sparks.filter((s) => s.life > 0);
    for (const f of this.falling) {
      f.vy -= 260 * dt;
      f.y += f.vy * dt;
      f.life -= dt;
    }
    this.falling = this.falling.filter((f) => f.life > 0);

    // Camera follows the squirrel; at the end it rises to the cosmic nut.
    let tx = c.x - VIEW_W / 2;
    let tb = Math.max(-24, c.y - 80);
    if (ending) {
      tx = -VIEW_W / 2;
      tb = GOAL_Y + 14 - VIEW_H / 2;
      if (Math.floor((this.t - dt - this.endAt) / 0.3) !== Math.floor((this.t - this.endAt) / 0.3)) {
        this.burst((this.rand() - 0.5) * 60, GOAL_Y + 14 + (this.rand() - 0.5) * 40, 16, GOLD_SPARKS);
      }
      if (this.t - this.endAt > ENDING) {
        this.won = true;
        this.emit({ type: "won" });
      }
    }
    const k = 1 - Math.exp(-(ending ? 2.5 : 6) * dt);
    this.camX += (tx - this.camX) * k;
    this.camB += (tb - this.camB) * k;
  }

  hud() {
    const c = this.center();
    const g = this.granny;
    return {
      nuts: this.nuts,
      golds: this.golds,
      diamonds: this.diamonds,
      perfects: this.perfects,
      combo: this.combo,
      maxCombo: this.maxCombo,
      found: this.found.map((w) => w.kind),
      top: this.endAt >= 0 ? WIN_Y : this.tree.top,
      squirrel: c.y,
      meter: this.meter !== null,
      // Granny on her way (or under the tree) while the squirrel is still low.
      danger: g.state !== "wait" && c.y < GRANNY_REACH_Y + 30 ? 1 : 0,
    };
  }

  draw(ctx: CanvasRenderingContext2D) {
    const cx = Math.round(this.camX);
    const cb = Math.round(this.camB);
    const t = this.t;
    ctx.imageSmoothingEnabled = false;
    drawBackdrop(ctx, cx, cb, t);
    this.drawGoal(ctx, cx, cb);
    this.drawTree(ctx, cx, cb);

    for (const item of this.items) {
      const n = this.tree.nodes[item.node];
      const icon = bakeIcon(item.wear);
      const x = Math.round(n.x - cx) - Math.floor(icon.width / 2);
      const y = Math.round(sy(n.y, cb) - (this.tree.thickness(n) + 2) / 2) - icon.height + 1;
      ctx.drawImage(icon, x, y);
      twinkle(ctx, x + icon.width / 2, y + icon.height / 2, icon.width / 2 + 3, t);
    }
    for (const nut of this.hanging) {
      const p = this.nutPoint(nut);
      const x = Math.round(p.x - cx);
      const y = Math.round(sy(p.y, cb));
      if (nut.kind !== "plain") {
        const ice = nut.kind === "diamond";
        const r = (ice ? 8 : 6) + Math.round(Math.sin(t * 5));
        ctx.globalAlpha = 0.22;
        disc(ctx, x, y, r + 2, ice ? "#7ff3ff" : "#ffe066");
        ctx.globalAlpha = 0.35;
        disc(ctx, x, y, r - 1, ice ? "#e8fdff" : "#fff2a8");
        ctx.globalAlpha = 1;
        twinkle(ctx, x, y, ice ? 11 : 8, t);
        if (ice) twinkle(ctx, x, y, 7, t * 1.6 + 1);
      }
      const sway = Math.round(Math.sin(t * 2 + nut.node) * 0.6);
      ctx.drawImage(bake(NUT_SPRITE[nut.kind]), x - 3 + sway, y - 5);
    }
    for (const f of this.falling) {
      ctx.globalAlpha = Math.min(1, f.life * 1.5);
      ctx.drawImage(bake(NUT_SPRITE[f.kind]), Math.round(f.x - cx) - 3, Math.round(sy(f.y, cb)) - 5);
    }
    ctx.globalAlpha = 1;

    this.drawGranny(ctx, cx, cb);
    if (this.granny.state !== "gotcha") this.drawSquirrel(ctx, cx, cb);
    drawGroundFront(ctx, cx, cb, t);
    if (this.crow) {
      const frames = this.crow.carry ? CROW_CARRY : CROW_FLY;
      const img = bake(frames[Math.floor(t * 10) % frames.length]);
      const bob = Math.round(Math.sin(t * 8));
      blit(ctx, img, Math.round(this.crow.x - cx - img.width / 2), Math.round(sy(this.crow.y, cb) - img.height / 2) + bob, this.crow.vx < 0, false);
    }
    if (this.meter) this.drawMeter(ctx, cx, cb, this.nutPoint(this.meter.nut), this.meter, this.barPx(t, this.meter), false);
    else if (this.flash && t < this.flash.until) this.drawMeter(ctx, cx, cb, this.flash.at, this.flash.m, this.flash.bar, true);
    for (const s of this.sparks) {
      ctx.globalAlpha = Math.min(1, s.life * 3);
      ctx.fillStyle = s.color;
      ctx.fillRect(Math.round(s.x - cx), Math.round(sy(s.y, cb)), 1, 1);
    }
    ctx.globalAlpha = 1;
  }

  // ── helpers ──────────────────────────────────────────────────────────────

  private updateGranny(c: { x: number; y: number }, dt: number) {
    const g = this.granny;
    if (g.state === "gotcha") return;
    if (g.state === "wait") {
      if (this.t < GRANNY_DELAY) return;
      g.state = "walk";
      this.emit({ type: "granny" });
    }
    if (g.state === "walk") {
      g.x = Math.min(GRANNY_TO, g.x + GRANNY_SPEED * dt);
      if (g.x >= GRANNY_TO) {
        g.state = "stand";
        if (c.y >= GRANNY_REACH_Y) this.emit({ type: "safe" });
      }
    }
    // She swings at a squirrel that's close; anything under her broom is caught.
    g.swatting = Math.abs(c.x - g.x) < GRANNY_REACH_X + 20 && c.y < GRANNY_REACH_Y + 30;
    if (Math.abs(c.x - g.x) < GRANNY_REACH_X && c.y < GRANNY_REACH_Y) {
      g.state = "gotcha";
      g.since = this.t;
      this.meter = null;
    }
  }

  private updateCrow(dt: number, c: { x: number; y: number }) {
    const view = (x: number, y: number) => x > this.camX && x < this.camX + VIEW_W && y > this.camB && y < this.camB + VIEW_H;
    const nearestNut = (from: { x: number; y: number }) => {
      let best: Nut | null = null;
      let bd = Infinity;
      for (const nut of this.hanging) {
        const p = this.nutPoint(nut);
        const d = Math.hypot(p.x - from.x, p.y - from.y);
        if (view(p.x, p.y) && d < bd) [best, bd] = [nut, d];
      }
      return best;
    };

    if (!this.crow) {
      if (this.nuts < 4 || this.t < this.nextCrow) return;
      const target = nearestNut(c);
      if (!target) {
        this.nextCrow = this.t + 3;
        return;
      }
      // Enter from the side farther from the nut, so the player has a chance.
      const p = this.nutPoint(target);
      const fromRight = p.x - this.camX < VIEW_W / 2;
      this.crow = { x: fromRight ? this.camX + VIEW_W + 10 : this.camX - 10, y: p.y + 30, vx: fromRight ? -1 : 1, target, carry: false };
      this.nextCrow = this.t + 30 + this.rand() * 25;
      this.emit({ type: "crow" });
      return;
    }

    const crow = this.crow;
    if (crow.target && !this.hanging.includes(crow.target)) {
      crow.target = nearestNut(crow);
      if (crow.target) crow.vx = Math.sign(this.nutPoint(crow.target).x - crow.x) || crow.vx;
    }
    if (!crow.target || crow.carry) {
      // Off it goes, sideways and up.
      crow.x += crow.vx * 60 * dt;
      crow.y += 25 * dt;
      if (crow.x < this.camX - 40 || crow.x > this.camX + VIEW_W + 40) this.crow = null;
      return;
    }
    const p = this.nutPoint(crow.target);
    const dx = p.x - crow.vx * 10 - crow.x; // beak, not body, meets the nut
    const dy = p.y + 2 - crow.y;
    const d = Math.hypot(dx, dy);
    if (d < 3) {
      // Snatched.
      this.hanging = this.hanging.filter((n) => n !== crow.target);
      if (this.meter?.nut === crow.target) this.meter = null;
      crow.carry = true;
      this.emit({ type: "steal" });
      return;
    }
    const step = Math.min(d, CROW_SPEED * dt);
    crow.x += (dx / d) * step;
    crow.y += (dy / d) * step;
  }

  // Higher up: a narrower green zone and a faster bar. Golden nuts are harder,
  // and the diamond one is barely a sliver at full speed.
  private newMeter(nut: Nut): Meter {
    const p = Math.min(1, this.tree.top / WIN_Y);
    let width = Math.round(METER_W * lerp(0.34, 0.15, p));
    let period = lerp(1.5, 0.8, p);
    if (nut.kind === "gold") {
      width = Math.round(width * 0.75);
      period *= 0.8;
    } else if (nut.kind === "diamond") {
      width = 4;
      period = 0.55;
    }
    width = Math.max(4, width);
    const zl = 3 + Math.floor(this.rand() * (METER_W - width - 6));
    // Start the bar on the side away from the zone so there's always a run-up.
    const fromRight = zl + width / 2 < METER_W / 2;
    return { nut, t0: this.t - (fromRight ? period / 2 : 0), period, zl, zr: zl + width };
  }

  // Left pixel of the 2px bar inside the meter, sweeping back and forth.
  private barPx(at: number, m: Meter) {
    const x = (((at - m.t0) / m.period) * 2) % 2;
    return Math.round((x < 1 ? x : 2 - x) * (METER_W - 2));
  }

  // Where the squirrel's body is (for reaching things and aiming the camera).
  private center() {
    const p = perchPoint(this.tree, this.perch);
    if (Math.abs(p.uy) > 0.75) return { x: p.x, y: p.y };
    return { x: p.x, y: p.y + this.tree.thickness(this.tree.nodes[this.perch.edge]) / 2 + 7 };
  }

  // Middle of a hanging nut: it dangles just under its node.
  private nutPoint(nut: Nut) {
    const n = this.tree.nodes[nut.node];
    return { x: n.x, y: n.y - this.tree.thickness(n) / 2 - 5 };
  }

  private crowded(n: TreeNode, gap: number) {
    const near = (id: number) => Math.hypot(this.tree.nodes[id].x - n.x, this.tree.nodes[id].y - n.y) < gap;
    return this.hanging.some((h) => near(h.node)) || this.items.some((i) => near(i.node));
  }

  private trySpawn(n: TreeNode) {
    if (n.depth === 0 || n.len < n.segLen || n.y < 20 || this.crowded(n, 28)) return false;
    if (this.hanging.length >= MAX_NUTS) {
      // Full: forget the lowest nut, but only once it's out of sight below.
      const low = this.hanging.reduce((a, b) => (this.tree.nodes[a.node].y < this.tree.nodes[b.node].y ? a : b));
      if (this.tree.nodes[low.node].y > this.camB - 20) return false;
      this.hanging = this.hanging.filter((h) => h !== low);
    }
    const r = this.rand();
    const kind: NutKind = r < DIAMOND_CHANCE ? "diamond" : r < DIAMOND_CHANCE + GOLD_CHANCE ? "gold" : "plain";
    this.hanging.push({ node: n.id, kind });
    this.burst(n.x, n.y - 5, kind === "plain" ? 6 : 12, kind === "diamond" ? ICE_SPARKS : kind === "gold" ? GOLD_SPARKS : ["#b6f07a", "#ffffff"]);
    return true;
  }

  // A random finished limb node among the newest ones near the top.
  private pickNearTop(ok: (n: TreeNode) => boolean) {
    const nodes = this.tree.nodes;
    const picks: TreeNode[] = [];
    for (let i = nodes.length - 1; i >= 0 && picks.length < 40; i--) {
      const n = nodes[i];
      if (n.depth > 0 && n.len >= n.segLen && n.y > this.tree.top - 160 && n.y > 20 && ok(n)) picks.push(n);
    }
    return picks.length ? picks[Math.floor(this.rand() * picks.length)] : null;
  }

  private burst(x: number, y: number, count: number, colors: string[]) {
    for (let i = 0; i < count; i++) {
      const a = this.rand() * Math.PI * 2;
      const v = 20 + this.rand() * 40;
      this.sparks.push({
        x,
        y,
        vx: Math.cos(a) * v,
        vy: Math.sin(a) * v + 30,
        life: 0.4 + this.rand() * 0.4,
        color: colors[i % colors.length],
      });
    }
  }

  private drawGranny(ctx: CanvasRenderingContext2D, cx: number, cb: number) {
    const g = this.granny;
    const ground = Math.round(sy(0, cb));
    if (ground - 40 > VIEW_H) return;
    const frame =
      g.state === "gotcha"
        ? GRANNY_GOTCHA_FRAME
        : g.swatting && g.state !== "wait"
          ? GRANNY_SWAT[Math.floor(this.t * 6) % GRANNY_SWAT.length]
          : g.state === "walk"
            ? GRANNY_WALK[Math.floor((g.x - GRANNY_FROM) / 3) % GRANNY_WALK.length]
            : g.state === "stand"
              ? GRANNY_SHAKE[Math.floor(this.t * 3) % GRANNY_SHAKE.length]
              : GRANNY_WALK[0];
    ctx.drawImage(bake(frame), Math.round(g.x - cx) - 14, ground - 36);
  }

  // The finish: a dashed line at the exosphere and the cosmic nut floating on it.
  private drawGoal(ctx: CanvasRenderingContext2D, cx: number, cb: number) {
    const row = Math.round(sy(WIN_Y, cb));
    if (row < -60 || row > VIEW_H + 2) return;
    const pulse = 0.65 + 0.35 * Math.sin(this.t * 3);
    ctx.fillStyle = "#ffe27a";
    for (const [dy, a] of [[-1, 0.25], [0, 1], [1, 0.25]]) {
      ctx.globalAlpha = a * pulse;
      for (let wx = Math.floor(cx / 8) * 8; wx < cx + VIEW_W; wx += 8) ctx.fillRect(wx - cx, row + dy, 5, 1);
    }
    const img = bake(GOAL);
    const gx = Math.round(-cx);
    const gy = Math.round(sy(GOAL_Y, cb));
    const mid = gy - Math.round(img.height / 2);
    ctx.globalAlpha = 0.12 * pulse;
    disc(ctx, gx, mid, img.height, "#ffe066");
    ctx.globalAlpha = 0.18 * pulse;
    disc(ctx, gx, mid, Math.round(img.height * 0.75), "#fff2a8");
    ctx.globalAlpha = 1;
    ctx.drawImage(img, gx - Math.floor(img.width / 2), gy - img.height);
    twinkle(ctx, gx, mid, img.height, this.t);
  }

  private drawTree(ctx: CanvasRenderingContext2D, cx: number, cb: number) {
    const tree = this.tree;
    const vis: TreeNode[] = [];
    for (const n of tree.nodes) {
      if (n.parent < 0) continue;
      const p = tree.nodes[n.parent];
      if (Math.max(p.y, n.y) + 12 < cb || Math.min(p.y, n.y) - 12 > cb + VIEW_H) continue;
      if (Math.max(p.x, n.x) + 12 < cx || Math.min(p.x, n.x) - 12 > cx + VIEW_W) continue;
      vis.push(n);
    }

    // Leaves behind the wood: a clump on every limb node and the young trunk top.
    const clumps = leafClumps();
    for (const n of vis) {
      if (n.depth === 0 && n.y < tree.top - 40) continue;
      const age = this.t - n.born;
      if (age < 0.3) continue;
      ctx.globalAlpha = Math.min(1, (age - 0.3) / 0.5);
      const j = (n.id * 7) % 5;
      ctx.drawImage(clumps[n.id % clumps.length], Math.round(n.x - cx) - 5 + j - 2, Math.round(sy(n.y, cb)) - 6 + (j % 3) - 1);
    }
    ctx.globalAlpha = 1;

    // Wood in two passes (outline, then fill) so limbs merge into one silhouette.
    for (const pass of [0, 1]) {
      for (const n of vis) {
        const p = tree.nodes[n.parent];
        const w = tree.thickness(n);
        stamp(ctx, p.x - cx, sy(p.y, cb), n.x - cx, sy(n.y, cb), pass ? w : w + 2, pass ? BARK : BARK_OUT, n.depth === 0 && pass ? w : 0);
      }
    }
  }

  private drawSquirrel(ctx: CanvasRenderingContext2D, cx: number, cb: number) {
    const p = perchPoint(this.tree, this.perch);
    const step = Math.floor(this.walked / 5);
    const P = DRESS_PAD;
    if (Math.abs(p.uy) > 0.75 && this.happy === 0) {
      const frame = SQUIRREL_CLIMB[this.moving ? step % SQUIRREL_CLIMB.length : 0];
      // Paws (right columns) on the trunk's middle; mirrored when facing left.
      const x = Math.round(p.x - cx);
      const y = Math.round(sy(p.y, cb)) - 10;
      blit(ctx, dressed(frame, this.outfit), (this.face > 0 ? x - 14 : x - 1) - P, y - P, this.face < 0, this.headDown);
      return;
    }
    const frame = this.happy > 0 ? SQUIRREL_HAPPY : this.moving ? SQUIRREL_RUN[step % SQUIRREL_RUN.length] : SQUIRREL_IDLE[Math.floor(this.t * 1.5) % SQUIRREL_IDLE.length];
    const w = this.tree.thickness(this.tree.nodes[this.perch.edge]);
    const top = Math.round(sy(p.y, cb) - (w + 2) / 2) - 15;
    blit(ctx, dressed(frame, this.outfit), Math.round(p.x - cx) - 10 - P, top - P, this.face < 0, false);
  }

  private drawMeter(ctx: CanvasRenderingContext2D, cx: number, cb: number, at: { x: number; y: number }, m: Meter, bar: number, missed: boolean) {
    const x = Math.max(1, Math.min(VIEW_W - METER_W - 3, Math.round(at.x - cx) - METER_W / 2 - 1));
    const y = Math.max(1, Math.round(sy(at.y + 36, cb)));
    const frame = { plain: "#ffffff", gold: "#ffd24a", diamond: "#7ff3ff" }[m.nut.kind];
    ctx.fillStyle = missed ? "#ff4d4d" : frame;
    ctx.fillRect(x, y, METER_W + 2, 11);
    ctx.fillStyle = "#000000";
    ctx.fillRect(x + 1, y + 1, METER_W, 9);
    const third = Math.floor((m.zr - m.zl) / 3);
    ctx.fillStyle = "#2f9e44";
    ctx.fillRect(x + 1 + m.zl, y + 1, m.zr - m.zl, 9);
    ctx.fillStyle = "#7be07b";
    ctx.fillRect(x + 1 + m.zl + third, y + 1, m.zr - m.zl - 2 * third, 9);
    ctx.fillStyle = missed ? "#ff4d4d" : "#ffffff";
    ctx.fillRect(x + 1 + bar, y + 1, 2, 9);
  }
}

// A thick pixel line: square stamps along the segment. `shade` > 0 adds the
// trunk's lit left edge and shadowed right edge.
function stamp(ctx: CanvasRenderingContext2D, ax: number, ay: number, bx: number, by: number, size: number, color: string, shade: number) {
  const steps = Math.max(1, Math.ceil(Math.max(Math.abs(bx - ax), Math.abs(by - ay))));
  const h = size / 2;
  for (let i = 0; i <= steps; i++) {
    const x = Math.round(ax + ((bx - ax) * i) / steps - h);
    const y = Math.round(ay + ((by - ay) * i) / steps - h);
    ctx.fillStyle = color;
    ctx.fillRect(x, y, size, size);
    if (shade >= 4) {
      ctx.fillStyle = BARK_LIGHT;
      ctx.fillRect(x + 1, y, 1, size);
      ctx.fillStyle = BARK_SHADE;
      ctx.fillRect(x + size - 2, y, 2, size);
    }
  }
}

function disc(ctx: CanvasRenderingContext2D, cx: number, cy: number, r: number, color: string) {
  ctx.fillStyle = color;
  for (let dy = -r; dy <= r; dy++) {
    const h = Math.floor(Math.sqrt(r * r - dy * dy));
    ctx.fillRect(cx - h, cy + dy, 2 * h + 1, 1);
  }
}

// Two little star glints circling a point, for things worth grabbing.
function twinkle(ctx: CanvasRenderingContext2D, cx: number, cy: number, r: number, t: number) {
  ctx.fillStyle = "#ffffff";
  for (let i = 0; i < 2; i++) {
    const a = t * 1.7 + i * Math.PI;
    if (Math.sin(t * 6 + i * 2) < 0) continue;
    const x = Math.round(cx + Math.cos(a) * r);
    const y = Math.round(cy + Math.sin(a) * r * 0.7);
    ctx.fillRect(x - 1, y, 3, 1);
    ctx.fillRect(x, y - 1, 1, 3);
  }
}

function blit(ctx: CanvasRenderingContext2D, img: HTMLCanvasElement, x: number, y: number, flipX: boolean, flipY: boolean) {
  if (!flipX && !flipY) {
    ctx.drawImage(img, x, y);
    return;
  }
  ctx.save();
  ctx.translate(x + (flipX ? img.width : 0), y + (flipY ? img.height : 0));
  ctx.scale(flipX ? -1 : 1, flipY ? -1 : 1);
  ctx.drawImage(img, 0, 0);
  ctx.restore();
}

// A handful of baked leaf clumps (11×9), lit from the upper left.
let clumpCache: HTMLCanvasElement[] | null = null;
function leafClumps() {
  if (clumpCache) return clumpCache;
  const r = mulberry32(99);
  const W = 11;
  const H = 9;
  clumpCache = Array.from({ length: 6 }, () => {
    const mask = Array.from({ length: W * H }, (_, i) => {
      const dx = ((i % W) - 5) / 5.4;
      const dy = (Math.floor(i / W) - 4) / 4.4;
      return dx * dx + dy * dy < 0.72 + r() * 0.4;
    });
    const on = (x: number, y: number) => x >= 0 && y >= 0 && x < W && y < H && mask[y * W + x];
    const c = document.createElement("canvas");
    c.width = W;
    c.height = H;
    const g = c.getContext("2d")!;
    for (let y = 0; y < H; y++) {
      for (let x = 0; x < W; x++) {
        if (!on(x, y)) continue;
        g.fillStyle =
          !on(x, y + 1) || !on(x + 1, y) ? "#2d5a27" : !on(x, y - 1) || !on(x - 1, y) || r() < 0.12 ? "#6aa84f" : "#3f7f35";
        g.fillRect(x, y, 1, 1);
      }
    }
    return c;
  });
  return clumpCache;
}
