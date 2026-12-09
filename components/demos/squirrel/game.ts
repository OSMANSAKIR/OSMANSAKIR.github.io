import { mulberry32 } from "@/components/demos/noir/stats";
import { drawBackdrop, drawGroundFront } from "./backdrop";
import {
  CROW_CARRY,
  CROW_FLY,
  DRESS_PAD,
  GLIDE_AT,
  GOAL,
  GRANNY_GOTCHA_FRAME,
  GRANNY_SHAKE,
  GRANNY_SWAT,
  GRANNY_WALK,
  NUT,
  NUT_DIAMOND,
  NUT_GOLD,
  PORTRAIT_SIZE,
  SLIPPER,
  SQUIRREL_CLIMB,
  SQUIRREL_DIVE,
  SQUIRREL_FLARE,
  SQUIRREL_GLIDE,
  SQUIRREL_HAPPY,
  SQUIRREL_IDLE,
  SQUIRREL_RUN,
  WEARABLES,
  bake,
  bakeCoat,
  bakeIcon,
  dressed,
  pickCoat,
  portrait,
  type Coat,
  type Outfit,
  type Pose,
  type Wear,
  type WearKind,
} from "./sprites";
import { Tree, move, perchPoint, type Perch, type TreeNode } from "./tree";
import { drawTree } from "./treeArt";
import { BOLT_LIFE, BOLT_WARN, METEOR_WARN, drawWeatherBack, drawWeatherFront, type Bolt, type Meteor, type WeatherView } from "./weather";
import { VIEW_H, VIEW_W, WIN_Y, biomeAt, layerAt, sy } from "./world";

export type NutKind = "plain" | "gold" | "diamond";
export type Stage = "climb" | "boss" | "glide" | "landed";
export type Hazard = "crow" | "boss" | "granny" | "branch" | "bolt" | "meteor";

export type GameEvent =
  | { type: "catch"; perfect: boolean; kind: NutKind; combo: number }
  | { type: "miss" }
  | { type: "item"; kind: WearKind }
  | { type: "layer"; layer: number }
  | { type: "granny" }
  | { type: "safe" }
  | { type: "crow" }
  | { type: "steal" }
  | { type: "hurt"; by: Hazard }
  | { type: "biome"; biome: number }
  | { type: "tip"; tip: "dry" | "blossom" }
  | { type: "gust" }
  | { type: "zap" }
  | { type: "thunder" }
  | { type: "meteor" }
  | { type: "throw" }
  | { type: "creak" }
  | { type: "boss" }
  | { type: "shoot" }
  | { type: "bosshit"; hp: number }
  | { type: "glide" }
  | { type: "landed" }
  | { type: "caught" }
  | { type: "won" };

// Growth per caught nut, in trunk px. About 100 plain nuts take the sapling to
// the exosphere; results.ts simulates players with these same numbers.
export const NUT_GROW = 36;
export const FIRST_BOOST = 70;
export const PERFECT_GROW = 1.3;
export const KIND_GROW: Record<NutKind, number> = { plain: 1, gold: 4, diamond: 18 };
export const GOLD_CHANCE = 0.05;
export const DIAMOND_CHANCE = 0.01;
/** Each nut in an unbroken streak adds 5% growth, up to +50%. */
export const comboBonus = (combo: number) => 1 + Math.min(Math.max(combo - 1, 0), 10) * 0.05;
export const ENDING = 2.6; // seconds of fireworks before the end screen
// At the top the cosmic nut wakes up and has to be caught BOSS_HP times; then
// the squirrel glides home with it. results.ts estimates both for the baseline.
export const BOSS_HP = 4;
export const GLIDE = { fall: 150, dive: 280, brake: 70, steer: 95, tumble: 55, range: 420 }; // px/s

const RUN_SPEED = 58; // px/s along branches
const REACH = 16; // squirrel ↔ nut distance that brings up the meter
const METER_W = 44; // inner width of the catch meter, px
const MAX_NUTS = 6;
const GOAL_Y = WIN_Y + 2; // the cosmic nut's bottom: the tree touching it ends the game

// The granny walks out of the shed toward the tree; she grabs anything below
// her broom's reach. Getting the first nut and climbing away is the opening.
const GRANNY_FROM = -118;
const GRANNY_TO = -12;
const GRANNY_SPEED = 10.5;
const GRANNY_DELAY = 1;
const GRANNY_REACH_X = 32; // from her spot this covers the whole sapling
const GRANNY_REACH_Y = 50;
// Once under the tree she throws her slipper at a squirrel that's still within range.
const SLIPPER_RANGE_Y = 130;
const SLIPPER_EVERY = 2.8;

// Crows: on the way up they only snatch nuts; on the glide down they cross its path.
const CROW_SPEED = 44;
const STUN = 0.9; // seconds the squirrel is dazed after a hit

const BOSS_REACH = 34;
const BOSS_HOVER = 2.4;
const BOSS_SWOOP = 0.7;
const BOSS_ZONE = [12, 10, 9, 8]; // meter green zone (px) by hits landed
const BOSS_PERIOD = [0.95, 0.86, 0.78, 0.7];
const SHELL_G = 140;

// Branch selection: blossoming limbs grow more nuts, dry ones more golden ones.
const SPAWN_ON_GROW = { leafy: 0.07, blossom: 0.22, dry: 0.08 };
const CREAK_MAX = 1.8; // seconds on a dry limb before it shakes the squirrel off

// Weather per biome (BIOMES in world.ts), one hazard each: gust strength (0 = none),
// and the average seconds between lightning strikes and between meteors (0 = none).
const HAZARDS = [
  { wind: 0, bolt: 0, meteor: 0, rain: 0 }, // troposphere: dry branches only
  { wind: 1, bolt: 0, meteor: 0, rain: 0 }, // stratosphere: wind
  { wind: 0, bolt: 6, meteor: 0, rain: 1 }, // mesosphere: a rain storm with lightning
  { wind: 0, bolt: 0, meteor: 3.2, rain: 0 }, // thermosphere: meteors
  { wind: 0, bolt: 0, meteor: 0, rain: 0 }, // exosphere: the boss
];
// The prize hangs this far below the glider's body centre, its stem in the hind paws.
const NUT_HANG = 6;
const WIND_PUSH = 34; // px/s along a limb at full gust
const WIND_GLIDE = 120; // px/s² sideways on the glider
const GUST_WARN = 1.3;
const BOLT_REACH = 16;

const GOLD_SPARKS = ["#ffe27a", "#ffffff", "#f5a742"];
const ICE_SPARKS = ["#ffffff", "#9ff3ff", "#c9b6ff"];
const FEATHERS = ["#1b1d2e", "#323c63", "#7787bd"];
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
// `nut` is null when it's aimed at the boss.
interface Meter {
  nut: Nut | null;
  t0: number;
  period: number;
  zl: number;
  zr: number;
}
interface Crow {
  x: number;
  y: number;
  vx: number; // px/s
  vy: number;
  face: number;
  mode: "steal" | "cross"; // cross: flies straight across the glide path
  state: "fly" | "leave";
  since: number;
  target: Nut | null;
  carry: boolean;
}
interface Boss {
  hp: number;
  state: "wake" | "hover" | "swoop" | "land" | "recoil" | "caught";
  since: number;
  x: number; // centre of the nut
  y: number;
  from: { x: number; y: number };
  to: { x: number; y: number };
  nextShot: number;
}
interface Shell {
  kind: "shell" | "slipper";
  x: number;
  y: number;
  vx: number;
  vy: number;
}
interface Glide {
  x: number;
  y: number; // body centre
  vx: number;
  vy: number;
  tumble: number;
  // leap off the treetop → glide → landing flare → landed
  phase: "leap" | "glide" | "flare" | "landed";
  since: number; // when the phase began
  top: number; // height where the flare began; its poses follow the way down from there
  nut: { x: number; y: number; vx: number; vy: number } | null; // the prize once it's let go for the landing (y = its bottom)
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
  readonly coat: Coat = pickCoat(Math.random);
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
  private granny = { x: GRANNY_FROM, state: "wait" as "wait" | "walk" | "stand" | "gotcha", since: 0, swatting: false, nextThrow: 0, threw: -9 };
  private crows: Crow[] = [];
  private nextCrow = 25;
  private stun = 0;
  private boss: Boss | null = null;
  private shells: Shell[] = [];
  private glide: Glide | null = null;
  private look = 0; // the camera's look-ahead while gliding, eased so it never jumps
  private low: CanvasRenderingContext2D | null = null; // the 1x world image, shifted by the camera's fraction when shown
  private creak = 0; // seconds on the current dry limb
  private creakOn = -1; // that limb's branch id
  private tips = new Set<string>();
  private biome = 0;
  private topBiome = 0;
  private gust = { phase: "calm" as "calm" | "warn" | "gust", dir: 1, until: 4, wind: 0 };
  private bolts: Bolt[] = [];
  private nextBolt = 3;
  private meteors: Meteor[] = [];
  private nextMeteor = 2;
  private rain = 0;
  private lightning = 0; // sky flash, 0..1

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

  /** Seconds from the start until the squirrel landed with the cosmic nut (the score). */
  get finishTime() {
    return this.endAt >= 0 ? this.endAt : this.t;
  }

  /** Space bar: stop the bar. On the green zone the nut is caught; anywhere else it drops and is lost. */
  action() {
    const m = this.meter;
    if (!m || this.over) return;
    const bar = this.barPx(this.t, m);
    const missed = bar + 2 <= m.zl || bar >= m.zr;
    this.meter = null;
    if (!m.nut) return this.strikeBoss(m, bar, missed);
    const at = this.nutPoint(m.nut);
    const kind = m.nut.kind;
    this.hanging = this.hanging.filter((n) => n !== m.nut);
    if (missed) {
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
    // The first nut lifts the tree clear of the broom at once, so the next nuts can hang out of granny's reach.
    if (this.nuts === 1) this.pending += FIRST_BOOST;
    this.happy = 0.6;
    this.burst(at.x, at.y, kind === "diamond" ? 50 : kind === "gold" ? 30 : perfect ? 22 : 14, kind === "diamond" ? ICE_SPARKS : GOLD_SPARKS);
    this.emit({ type: "catch", perfect, kind, combo: this.combo });
  }

  update(dt: number) {
    if (this.won || this.over) return;
    this.t += dt;
    if (this.glide) this.updateGlide(dt);
    else if (!this.updateClimb(dt) && this.over) return;
    this.updateHazards(dt);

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

    // Camera: follows the squirrel; keeps the boss in frame; looks ahead while gliding.
    // It moves in fractions of a pixel; draw() shows those as a sub-pixel shift.
    const c = this.center();
    const b = this.boss;
    const gl = this.glide;
    let tx = c.x - VIEW_W / 2;
    let tb = Math.max(-24, c.y - 80);
    let rateX = 6;
    let rateY = 6;
    const ahead = gl && (gl.phase === "leap" || gl.phase === "glide") ? gl.vx * 0.4 : 0;
    this.look += (ahead - this.look) * (1 - Math.exp(-1.8 * dt));
    if (gl) {
      tx += this.look;
      tb = Math.max(-24, c.y - VIEW_H * 0.68);
      rateY = 10;
    } else if (b && b.state !== "caught") {
      // Both in frame (and the meter above the boss), the squirrel never too close to an edge.
      tx = (c.x + b.x) / 2 - VIEW_W / 2;
      tb = Math.min(c.y - 40, Math.max(c.y - 150, (c.y + b.y) / 2 + 10 - VIEW_H / 2));
      rateX = rateY = 4;
    }
    this.camX += (tx - this.camX) * (1 - Math.exp(-rateX * dt));
    this.camB += (tb - this.camB) * (1 - Math.exp(-rateY * dt));
  }

  hud() {
    const c = this.center();
    const g = this.granny;
    const b = this.boss;
    const stage: Stage = this.glide ? (this.glide.phase === "landed" ? "landed" : "glide") : b ? "boss" : "climb";
    return {
      nuts: this.nuts,
      golds: this.golds,
      diamonds: this.diamonds,
      perfects: this.perfects,
      combo: this.combo,
      mult: comboBonus(this.combo),
      maxCombo: this.maxCombo,
      found: this.found.map((w) => w.kind),
      top: b || this.glide ? WIN_Y : this.tree.top,
      squirrel: c.y,
      meter: this.meter !== null,
      // Granny on her way (or under the tree) while the squirrel is still low, or the boss fight.
      danger: (g.state !== "wait" && !this.glide && c.y < GRANNY_REACH_Y + 30) || (b && b.state !== "caught") ? 1 : 0,
      stage,
      bossHp: b?.hp ?? 0,
      biome: this.biome,
    };
  }

  /** Paints a frame into `out`, a canvas VIEW_W·S × VIEW_H·S for a whole-number scale S. */
  draw(out: CanvasRenderingContext2D) {
    // The world is painted at 1x with the camera on whole pixels, then shown at
    // the display scale shifted by the camera's fraction: scrolling glides
    // instead of stepping a pixel at a time, and the art stays on its grid.
    const ctx = (this.low ??= lowCanvas());
    const cx = Math.floor(this.camX);
    const cb = Math.floor(this.camB);
    const t = this.t;
    const weather = this.weather();
    drawBackdrop(ctx, cx, cb, t);
    drawWeatherBack(ctx, cx, cb, t, weather);
    this.drawGoal(ctx, cx, cb);
    drawTree(ctx, this.tree, cx, cb, t, {
      wind: this.gust.wind,
      shake: this.creak > 0.05 ? { branch: this.creakOn, amount: this.creak / CREAK_MAX } : null,
    });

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
    if (this.boss) this.drawBoss(ctx, cx, cb);
    if (this.granny.state !== "gotcha") this.drawSquirrel(ctx, cx, cb);
    drawGroundFront(ctx, cx, cb, t);
    for (const s of this.shells) {
      const x = Math.round(s.x - cx);
      const y = Math.round(sy(s.y, cb));
      if (s.kind === "slipper") {
        const img = bake(SLIPPER);
        ctx.save();
        ctx.translate(x, y);
        ctx.rotate((Math.floor(t * 12) % 4) * (Math.PI / 2) * Math.sign(s.vx || 1));
        ctx.drawImage(img, -Math.floor(img.width / 2), -Math.floor(img.height / 2));
        ctx.restore();
        continue;
      }
      ctx.fillStyle = "#c8323c";
      ctx.fillRect(x - Math.sign(s.vx) * 3, y - 1, 2, 2);
      ctx.fillStyle = "#f5a742";
      ctx.fillRect(x - 2, y - 2, 4, 4);
      ctx.fillStyle = "#fff2a8";
      ctx.fillRect(x - 1, y - 1, 2, 2);
    }
    for (const crow of this.crows) {
      const frames = crow.carry ? CROW_CARRY : CROW_FLY;
      const img = bake(frames[Math.floor(t * 10) % frames.length]);
      const x = Math.round(crow.x - cx);
      const y = Math.round(sy(crow.y, cb)) + Math.round(Math.sin(t * 8 + crow.since));
      blit(ctx, img, x - img.width / 2, y - img.height / 2, crow.face < 0, false);
    }
    if (this.meter) this.drawMeter(ctx, cx, cb, this.meterPoint(this.meter), this.meter, this.barPx(t, this.meter), false);
    else if (this.flash && t < this.flash.until) this.drawMeter(ctx, cx, cb, this.flash.at, this.flash.m, this.flash.bar, true);
    for (const s of this.sparks) {
      ctx.globalAlpha = Math.min(1, s.life * 3);
      ctx.fillStyle = s.color;
      ctx.fillRect(Math.round(s.x - cx), Math.round(sy(s.y, cb)), 1, 1);
    }
    ctx.globalAlpha = 1;
    drawWeatherFront(ctx, cx, cb, t, weather);
    ctx.globalAlpha = 1;

    const S = out.canvas.width / VIEW_W;
    const W = VIEW_W * S;
    const H = VIEW_H * S;
    const ox = -Math.round((this.camX - cx) * S);
    const oy = Math.round((this.camB - cb) * S);
    const img = ctx.canvas;
    out.setTransform(1, 0, 0, 1, 0, 0);
    out.imageSmoothingEnabled = false;
    out.drawImage(img, ox, oy, W, H);
    // The sliver the shift uncovers (under one art pixel) repeats the edge pixels.
    if (ox < 0) out.drawImage(img, VIEW_W - 1, 0, 1, VIEW_H, W + ox, oy, -ox, H);
    if (oy > 0) out.drawImage(img, 0, 0, VIEW_W, 1, ox, 0, W, oy);
    if (ox < 0 && oy > 0) out.drawImage(img, VIEW_W - 1, 0, 1, 1, W + ox, 0, -ox, oy);
    out.setTransform(S, 0, 0, S, 0, 0);
    this.drawPortrait(out);
    out.setTransform(1, 0, 0, 1, 0, 0);
  }

  private weather(): WeatherView {
    const w = this.gust;
    return {
      biome: this.biome,
      rain: this.rain,
      wind: w.wind,
      windWarn: w.phase === "warn" ? w.dir * (1 - Math.max(0, w.until) / GUST_WARN) : 0,
      flash: this.lightning,
      bolts: this.bolts,
      meteors: this.meteors,
      aurora: this.biome === 3 ? 1 : 0,
    };
  }

  // ── helpers ──────────────────────────────────────────────────────────────

  // Climbing and the boss fight. Returns false once the granny has the squirrel.
  private updateClimb(dt: number) {
    const tree = this.tree;
    const boss = this.boss;
    const caught = this.granny.state === "gotcha";

    // Move along the tree (frozen for a beat while munching a nut, while dazed, and while hugging the prize).
    const vx = +this.keys.right - +this.keys.left;
    const vy = +this.keys.up - +this.keys.down;
    const mag = Math.hypot(vx, vy);
    this.moving = false;
    this.happy = Math.max(0, this.happy - dt);
    this.stun = Math.max(0, this.stun - dt);
    if (mag > 0 && this.happy < 0.3 && this.stun === 0 && !caught && boss?.state !== "caught") {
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
    // Branch selection: a dry limb creaks under the squirrel and soon shakes it off.
    const on = tree.nodes[this.perch.edge];
    if (on.depth > 0 && on.kind !== "leafy" && !this.tips.has(on.kind)) {
      this.tips.add(on.kind);
      this.emit({ type: "tip", tip: on.kind });
    }
    if (on.depth > 0 && on.kind === "dry" && !boss && !caught && this.stun === 0) {
      const before = this.creak;
      this.creak += dt;
      this.creakOn = on.branch;
      if (Math.floor(before / 0.45) !== Math.floor(this.creak / 0.45)) this.emit({ type: "creak" });
      if (this.creak >= CREAK_MAX) {
        this.creak = 0;
        const p = perchPoint(tree, this.perch);
        this.burst(p.x, p.y, 14, ["#a59a8a", "#655c52", "#d6cfc2"]);
        this.hurt(24, "branch");
      }
    } else this.creak = Math.max(0, this.creak - dt * 1.5);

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
      return false;
    }

    if (boss) this.updateBoss(dt, c);
    else this.updateGrowth(dt, c);
    this.updateCrows(dt, c);
    this.updateShots(dt);

    // The meter follows whichever nut is within reach, or the boss once it lands.
    if (this.stun > 0 || boss?.state === "caught") this.meter = null;
    else if (boss) {
      if (boss.state !== "land" || Math.hypot(boss.x - c.x, boss.y - c.y) > BOSS_REACH) this.meter = null;
      else if (!this.meter) this.meter = this.newMeter(null);
    } else {
      let near: Nut | null = null;
      let best = REACH;
      for (const nut of this.hanging) {
        const p = this.nutPoint(nut);
        const d = Math.hypot(p.x - c.x, p.y - c.y);
        if (d < best) [near, best] = [nut, d];
      }
      if (!near) this.meter = null;
      else if (this.meter?.nut !== near) this.meter = this.newMeter(near);
    }
    return true;
  }

  private updateGrowth(dt: number, c: { x: number; y: number }) {
    const tree = this.tree;
    // Pay out owed growth quickly at first, then easing off.
    if (this.pending > 0) {
      const step = Math.min(this.pending, (10 + this.pending * 0.9) * dt, WIN_Y - tree.top);
      this.pending -= step;
      for (const id of tree.grow(step, this.t)) {
        if (this.rand() < SPAWN_ON_GROW[tree.nodes[id].kind]) this.trySpawn(tree.nodes[id]);
      }
      const layer = layerAt(tree.top);
      if (layer > this.layer) {
        this.layer = layer;
        this.emit({ type: "layer", layer });
      }
      if (tree.top >= WIN_Y - 0.5) {
        this.wakeBoss();
        return;
      }
    }

    this.spawnClock += dt;
    if (this.spawnClock > 1) {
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
          // No limb up there has finished growing yet: nudge the tree on until one has, or the run stalls.
          else if (!this.hanging.length) this.pending += 8;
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
  }

  // The tree touched the cosmic nut: it shakes the crown bare and wakes up.
  private wakeBoss() {
    this.pending = 0;
    this.meter = null;
    for (const nut of this.hanging) {
      const p = this.nutPoint(nut);
      this.falling.push({ x: p.x, y: p.y, vy: 0, life: 1.2, kind: nut.kind });
    }
    this.hanging = [];
    this.items = [];
    for (const crow of this.crows) this.leave(crow);
    const at = { x: 0, y: GOAL_Y + 16 };
    this.boss = { hp: BOSS_HP, state: "wake", since: this.t, x: at.x, y: at.y, from: at, to: at, nextShot: 0 };
    this.emit({ type: "boss" });
  }

  // Hover over the crown lobbing burning shells, swoop down to a branch, sit
  // there for a few seconds (the chance to strike), fly back up. It gets
  // quicker and the meter gets meaner with every hit.
  private updateBoss(dt: number, c: { x: number; y: number }) {
    const b = this.boss!;
    const age = this.t - b.since;
    const rage = (BOSS_HP - b.hp) / (BOSS_HP - 1);
    const to = (state: Boss["state"]) => {
      b.state = state;
      b.since = this.t;
      if (state === "hover") b.nextShot = this.t + 0.6;
    };
    switch (b.state) {
      case "wake":
        if (age > 1.6) to("hover");
        break;
      case "hover": {
        const [lo, hi] = this.crownSpan();
        const tx = (lo + hi) / 2 + Math.sin(this.t * 1.3) * ((hi - lo) / 2 + 10);
        const ty = WIN_Y + 40 + Math.sin(this.t * 3) * 3;
        const k = 1 - Math.exp(-3 * dt);
        b.x += (tx - b.x) * k;
        b.y += (ty - b.y) * k;
        if (this.t >= b.nextShot) {
          b.nextShot = this.t + lerp(1.05, 0.72, rage);
          // Lobbed to land where the squirrel is now: keep moving. Hurt, it throws a
          // second one beside the first, so the dodge has to go the right way.
          const T = 1 + this.rand() * 0.3;
          const y = b.y - 12;
          const side = this.rand() < 0.5 ? -1 : 1;
          for (const dx of b.hp <= 2 ? [0, side * 22] : [0]) {
            this.shells.push({ kind: "shell", x: b.x, y, vx: (c.x + dx - b.x) / T, vy: (c.y - y + 0.5 * SHELL_G * T * T) / T });
          }
          this.emit({ type: "shoot" });
        }
        if (age > lerp(BOSS_HOVER, BOSS_HOVER * 0.7, rage)) {
          b.from = { x: b.x, y: b.y };
          b.to = this.bossSpot(c);
          to("swoop");
        }
        break;
      }
      case "swoop": {
        const k = 1 - Math.pow(1 - Math.min(1, age / BOSS_SWOOP), 3);
        b.x = lerp(b.from.x, b.to.x, k);
        b.y = lerp(b.from.y, b.to.y, k);
        if (age >= BOSS_SWOOP) to("land");
        break;
      }
      case "land":
        b.y = b.to.y + Math.sin(this.t * 4) * 1.5;
        if (age > lerp(4.6, 3.3, rage)) to("hover");
        break;
      case "recoil":
        b.y += 60 * dt;
        if (age > 0.7) to("hover");
        break;
      case "caught": {
        // Into the squirrel's arms, with fireworks.
        const k = 1 - Math.exp(-8 * dt);
        b.x += (c.x - b.x) * k;
        b.y += (c.y - 10 - b.y) * k;
        if (Math.floor((age - dt) / 0.25) !== Math.floor(age / 0.25)) {
          this.burst(c.x + (this.rand() - 0.5) * 80, c.y + 20 + this.rand() * 50, 16, GOLD_SPARKS);
        }
        if (age > 1.5) this.startGlide();
        return;
      }
    }
  }

  // The boss's burning shells and the granny's slippers: lobbed, they fall with gravity.
  private updateShots(dt: number) {
    for (const s of this.shells) {
      s.vy -= SHELL_G * dt;
      s.x += s.vx * dt;
      s.y += s.vy * dt;
      const c = this.center();
      if (Math.hypot(s.x - c.x, s.y - c.y) < 5) {
        s.y = -Infinity;
        // A slipper only dazes: a knock-down here would drop the squirrel straight into the broom's reach.
        if (s.kind === "slipper") this.hurt(0, "granny");
        else this.hurt(14, "boss");
      }
    }
    this.shells = this.shells.filter((s) => s.y > this.camB - 30);
  }

  private strikeBoss(m: Meter, bar: number, missed: boolean) {
    const b = this.boss!;
    b.since = this.t;
    if (missed) {
      // It body-slams the squirrel off its branch and flies back up.
      this.flash = { at: { x: b.x, y: b.y }, m, bar, until: this.t + 0.5 };
      b.state = "recoil";
      this.emit({ type: "miss" });
      this.hurt(20, "boss");
      return;
    }
    b.hp--;
    this.burst(b.x, b.y, 30, GOLD_SPARKS);
    this.emit({ type: "bosshit", hp: b.hp });
    if (b.hp > 0) {
      b.state = "recoil";
      return;
    }
    b.state = "caught";
    this.shells = [];
    this.happy = 1.5;
  }

  // A finished node in the crown to land on, a short run from the squirrel. It hovers just over the branch, head height.
  private bossSpot(c: { x: number; y: number }) {
    const spots = this.tree.nodes.filter((n) => n.parent >= 0 && n.y > WIN_Y - 150 && n.len >= n.segLen);
    const near = spots.filter((n) => Math.abs(Math.hypot(n.x - c.x, n.y - c.y) - 60) < 35);
    const pool = near.length ? near : spots;
    const n = pool[Math.floor(this.rand() * pool.length)];
    return { x: n.x, y: n.y + 30 };
  }

  private crownSpan(): [number, number] {
    let lo = Infinity;
    let hi = -Infinity;
    for (const n of this.tree.nodes) {
      if (n.y < WIN_Y - 150) continue;
      lo = Math.min(lo, n.x);
      hi = Math.max(hi, n.x);
    }
    return lo <= hi ? [lo, hi] : [-20, 20];
  }

  // Hit while climbing: dazed for a moment, combo gone, slid down the tree.
  private hurt(knock: number, by: Hazard) {
    if (this.stun > 0) return;
    this.stun = STUN;
    this.combo = 0;
    this.meter = null;
    this.creak = 0;
    move(this.tree, this.perch, 0, -1, knock);
    const c = this.center();
    this.burst(c.x, c.y + 6, 12, ["#ffffff", "#ffe27a"]);
    this.emit({ type: "hurt", by });
  }

  // A hazard hit, wherever the squirrel is: knocked down the tree, or sent tumbling in the air.
  private hit(by: Hazard, knock: number) {
    const gl = this.glide;
    if (!gl) return this.hurt(knock, by);
    if (gl.phase !== "glide" || gl.tumble > 0) return;
    gl.tumble = 1.1;
    this.burst(gl.x, gl.y, 12, by === "crow" ? FEATHERS : ["#ffffff", "#ffe27a"]);
    this.emit({ type: "hurt", by });
  }

  // Flying squirrel: off the treetop with the prize, all the way down to the grass.
  private startGlide() {
    const c = this.center();
    this.glide = { x: c.x, y: c.y, vx: this.face * 45, vy: 120, tumble: 0, phase: "leap", since: this.t, top: 0, nut: null };
    this.boss = null;
    this.shells = [];
    this.meter = null;
    this.stun = 0;
    this.happy = 0;
    for (const crow of this.crows) this.leave(crow);
    this.nextCrow = this.t + 1.5;
    this.emit({ type: "glide" });
  }

  private updateGlide(dt: number) {
    const gl = this.glide!;
    const age = this.t - gl.since;
    const nut = gl.nut;
    if (nut) {
      // The prize, let go just before touchdown, thumps down ahead and bounces once or twice.
      nut.vy -= 420 * dt;
      nut.x += nut.vx * dt;
      nut.y += nut.vy * dt;
      if (nut.y <= 0) {
        nut.y = 0;
        if (nut.vy < -70) {
          this.burst(nut.x, 2, 10, ["#c9a27a", "#86c862", "#ffffff"]);
          nut.vy *= -0.3;
          nut.vx *= 0.6;
        } else {
          nut.vy = 0;
          nut.vx *= Math.exp(-8 * dt);
        }
      }
    }
    if (gl.phase === "landed") {
      // A short skid, then it shuffles clear of the prize and sits down beside it.
      gl.vx *= Math.exp(-7 * dt);
      gl.x += gl.vx * dt;
      if (nut && age > 0.3 && Math.abs(nut.x - gl.x) < 26) gl.x -= Math.sign(nut.x - gl.x || this.face) * 40 * dt;
      for (const crow of this.crows) {
        crow.x += crow.vx * dt;
        crow.y += crow.vy * dt;
      }
      if (Math.floor((age - dt) / 0.3) !== Math.floor(age / 0.3)) {
        this.burst(gl.x + (this.rand() - 0.5) * 160, 50 + this.rand() * 90, 16, GOLD_SPARKS);
      }
      if (age > ENDING) {
        this.won = true;
        this.emit({ type: "won" });
      }
      return;
    }
    // A/D steer, S dives, W floats. A crow, a bolt or a meteor knocks it into a slow tumble.
    const steer = +this.keys.right - +this.keys.left;
    gl.tumble = Math.max(0, gl.tumble - dt);
    const tumbling = gl.tumble > 0;
    if (steer && !tumbling) this.face = steer;
    if (gl.phase === "leap") {
      // A hop up off the treetop; the flaps snap open as it starts to fall.
      gl.vy -= 320 * dt;
      gl.vx += (steer * GLIDE.steer - gl.vx) * (1 - Math.exp(-2 * dt));
      if (gl.vy < -40) {
        gl.phase = "glide";
        gl.since = this.t;
      }
    } else if (gl.phase === "flare") {
      // Like a parachutist: pitch up, brake the fall, swing the feet under.
      gl.vy += (-55 - gl.vy) * (1 - Math.exp(-4 * dt));
      gl.vx *= Math.exp(-3.5 * dt);
    } else {
      const fall = tumbling ? GLIDE.tumble : this.keys.down ? GLIDE.dive : this.keys.up ? GLIDE.brake : GLIDE.fall;
      const before = gl.vy;
      gl.vy += (-fall - gl.vy) * (1 - Math.exp(-(this.keys.up ? 3 : 2) * dt));
      // Pulling out of a dive turns the speed it sheds into a forward swoop.
      if (this.keys.up && !tumbling && before < -GLIDE.fall) gl.vx += this.face * (gl.vy - before) * 0.7;
      const fast = Math.abs(gl.vx) > GLIDE.steer + 5;
      gl.vx += ((tumbling ? 0 : steer * GLIDE.steer) - gl.vx) * (1 - Math.exp(-(fast ? 1.2 : 3) * dt));
      // Low enough: steady out of any tumble, let go of the prize and flare. Faster falls start it higher.
      if (gl.y < 60 + Math.abs(gl.vy) * 0.12) {
        gl.tumble = 0;
        gl.phase = "flare";
        gl.since = this.t;
        gl.top = gl.y;
        gl.nut = { x: gl.x, y: gl.y - NUT_HANG - 32, vx: gl.vx + this.face * 60, vy: Math.min(0, gl.vy * 0.6) };
      }
    }
    gl.x = Math.max(-GLIDE.range, Math.min(GLIDE.range, gl.x + gl.vx * dt));
    if (Math.abs(gl.x) >= GLIDE.range && Math.sign(gl.vx) === Math.sign(gl.x)) gl.vx = 0; // at the side limit: no phantom speed for the camera and hazards to aim at
    gl.y += gl.vy * dt;

    // Crows cross the glide path below, more of them higher up. Each is
    // launched to meet the squirrel's current course, so it has to swerve.
    const live = this.crows.filter((k) => k.state !== "leave").length;
    if (gl.phase === "glide" && gl.y > 220 && this.t >= this.nextCrow && live < Math.min(4, 1 + Math.floor((gl.y / WIN_Y) * 4))) {
      this.nextCrow = this.t + 0.75 + this.rand() * 0.75;
      const y = this.camB - 14;
      const T = (gl.y - y) / Math.max(60, -gl.vy);
      const face = this.rand() < 0.5 ? 1 : -1;
      const speed = 50 + this.rand() * 38;
      const x = gl.x + gl.vx * T * 0.6 - face * speed * T + (this.rand() - 0.5) * 36;
      this.crows.push({ x, y, vx: face * speed, vy: 0, face, mode: "cross", state: "fly", since: this.t, target: null, carry: false });
    }
    for (const crow of this.crows) {
      crow.x += crow.vx * dt;
      crow.y += crow.vy * dt;
      if (crow.state === "fly" && gl.phase === "glide" && !tumbling && Math.hypot(crow.x - gl.x, crow.y - gl.y) < 10) {
        this.leave(crow);
        this.hit("crow", 0);
      }
    }
    this.crows = this.crows.filter((k) => k.y < this.camB + VIEW_H + 60 && Math.abs(k.x - gl.x) < VIEW_W);

    // Touchdown on both hind feet (a tumble that reaches the grass lands too).
    const feet = SQUIRREL_FLARE[2];
    if (gl.y <= feet.rows.length - feet.at[1]) {
      gl.y = feet.rows.length - feet.at[1];
      gl.vy = gl.tumble = 0;
      gl.nut ??= { x: gl.x + this.face * 6, y: 4, vx: this.face * 40, vy: 0 };
      gl.phase = "landed";
      gl.since = this.t;
      this.endAt = this.t;
      this.burst(gl.x, 2, 18, ["#c9a27a", "#86c862", "#ffffff"]);
      this.burst(gl.x, 30, 14, GOLD_SPARKS);
      for (const crow of this.crows) this.leave(crow);
      this.emit({ type: "landed" });
    }
  }

  // Weather by biome: gusts push the squirrel along its limb (or the glider
  // sideways), lightning strikes a marked spot after a warning, meteors fly at
  // where the squirrel was. The boss arena and the landing are calm.
  private updateHazards(dt: number) {
    const c = this.center();
    const gl = this.glide;
    const flying = gl?.phase === "leap" || gl?.phase === "glide";
    this.biome = biomeAt(c.y);
    if (!gl && !this.boss && this.biome > this.topBiome) {
      this.topBiome = this.biome;
      this.emit({ type: "biome", biome: this.biome });
    }
    const hz = this.boss || (gl && !flying) || this.granny.state === "gotcha" ? HAZARDS[0] : HAZARDS[this.biome];
    this.rain += (hz.rain - this.rain) * (1 - Math.exp(-0.8 * dt));
    this.lightning = Math.max(0, this.lightning - dt * 4);

    // Gusts: calm → a warning → a few seconds of wind from one side.
    const w = this.gust;
    w.until -= dt;
    if (hz.wind === 0) {
      if (w.phase !== "calm") w.phase = "calm";
      w.until = Math.max(w.until, 1.5);
    } else if (w.phase === "calm" && w.until <= 0) {
      w.phase = "warn";
      w.until = GUST_WARN;
      w.dir = this.rand() < 0.5 ? -1 : 1;
      this.emit({ type: "gust" });
    } else if (w.phase === "warn" && w.until <= 0) {
      w.phase = "gust";
      w.until = 2.2 + this.rand() * 1.3;
    } else if (w.phase === "gust" && w.until <= 0) {
      w.phase = "calm";
      w.until = 4.5 + this.rand() * 4;
    }
    w.wind += ((w.phase === "gust" ? w.dir * hz.wind : 0) - w.wind) * (1 - Math.exp(-4 * dt));
    if (Math.abs(w.wind) > 0.05) {
      if (gl) {
        if (flying) gl.vx += w.wind * WIND_GLIDE * dt;
      } else if (this.stun === 0 && Math.abs(perchPoint(this.tree, this.perch).uy) < 0.75) {
        move(this.tree, this.perch, Math.sign(w.wind), 0, WIND_PUSH * Math.abs(w.wind) * dt);
      }
    }

    // Lightning: mostly right where the squirrel is (so it has to move), sometimes a
    // limb nearby; for the glider, the spot it's heading for.
    if (hz.bolt === 0) this.nextBolt = Math.max(this.nextBolt, this.t + 2);
    else if (this.t >= this.nextBolt) {
      this.nextBolt = this.t + hz.bolt * (0.7 + this.rand() * 0.6);
      let at = { x: c.x, y: c.y };
      if (gl) at = { x: gl.x + gl.vx * BOLT_WARN + (this.rand() - 0.5) * 30, y: gl.y + gl.vy * BOLT_WARN };
      else if (this.rand() < 0.35) {
        const near = this.tree.nodes.filter((n) => n.depth > 0 && n.len >= n.segLen && Math.hypot(n.x - c.x, n.y - c.y) < 70);
        if (near.length) at = near[Math.floor(this.rand() * near.length)];
      }
      this.bolts.push({ x: at.x, y: at.y, age: 0, strike: false });
      this.emit({ type: "zap" });
    }
    for (const b of this.bolts) {
      b.age += dt;
      if (b.strike || b.age < BOLT_WARN) continue;
      b.strike = true;
      b.age = 0;
      this.lightning = 1;
      this.emit({ type: "thunder" });
      this.burst(b.x, b.y, 14, ["#ffffff", "#fff27a", "#9fdcf5"]);
      const now = this.center();
      if (Math.hypot(now.x - b.x, now.y - b.y) < BOLT_REACH) this.hit("bolt", 24);
      // Nuts hanging by the strike are burnt off their stems.
      const burnt = this.hanging.filter((nut) => {
        const p = this.nutPoint(nut);
        return Math.hypot(p.x - b.x, p.y - b.y) < BOLT_REACH;
      });
      for (const nut of burnt) {
        const p = this.nutPoint(nut);
        this.falling.push({ x: p.x, y: p.y, vy: 0, life: 1.2, kind: nut.kind });
      }
      this.hanging = this.hanging.filter((nut) => !burnt.includes(nut));
    }
    this.bolts = this.bolts.filter((b) => !b.strike || b.age < BOLT_LIFE);

    // Meteors: they enter at the top of the view on a line through where the squirrel is now.
    if (hz.meteor === 0 || gl) this.nextMeteor = Math.max(this.nextMeteor, this.t + 2);
    else if (this.t >= this.nextMeteor) {
      this.nextMeteor = this.t + hz.meteor * (0.6 + this.rand() * 0.8);
      const vx = (this.rand() < 0.5 ? -1 : 1) * (55 + this.rand() * 35);
      const vy = -(140 + this.rand() * 50);
      const T = (this.camB + VIEW_H - 6 - c.y) / -vy; // enters just inside the top edge, so its warning glint shows
      this.meteors.push({ x: c.x - vx * T, y: c.y - vy * T, vx, vy, age: 0 });
      this.emit({ type: "meteor" });
    }
    for (const m of this.meteors) {
      m.age += dt;
      if (m.age < METEOR_WARN) continue;
      m.x += m.vx * dt;
      m.y += m.vy * dt;
      const now = this.center();
      if (Math.hypot(m.x - now.x, m.y - now.y) < 7) {
        m.age = Infinity;
        this.burst(m.x, m.y, 16, ["#ffb347", "#fff2a8", "#ff6b3d"]);
        this.hit("meteor", 18);
      }
    }
    this.meteors = this.meteors.filter((m) => m.age < 8 && m.y > this.camB - 30);
  }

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
        g.nextThrow = this.t + 1.5;
        if (c.y >= GRANNY_REACH_Y) this.emit({ type: "safe" });
      }
    }
    // Out of her broom's reach but not out of range: off comes a slipper, lobbed at where the squirrel is.
    if (g.state === "stand" && c.y >= GRANNY_REACH_Y && c.y < SLIPPER_RANGE_Y && this.t >= g.nextThrow) {
      g.nextThrow = this.t + SLIPPER_EVERY * (0.85 + this.rand() * 0.3);
      g.threw = this.t;
      const T = 0.95 + this.rand() * 0.2;
      const x = g.x + 8;
      const y = 30;
      this.shells.push({ kind: "slipper", x, y, vx: (c.x - x) / T, vy: (c.y - y + 0.5 * SHELL_G * T * T) / T });
      this.emit({ type: "throw" });
    }
    // She swings at a squirrel that's close; anything under her broom is caught.
    g.swatting = Math.abs(c.x - g.x) < GRANNY_REACH_X + 20 && c.y < GRANNY_REACH_Y + 30;
    if (Math.abs(c.x - g.x) < GRANNY_REACH_X && c.y < GRANNY_REACH_Y) {
      g.state = "gotcha";
      g.since = this.t;
      this.meter = null;
    }
  }

  // More thieves the higher the tree (one per quarter of the climb, up to four), coming more often.
  private updateCrows(dt: number, c: { x: number; y: number }) {
    const p = Math.min(1, this.tree.top / WIN_Y);
    const live = this.crows.filter((k) => k.state !== "leave").length;
    if (!this.boss && this.nuts >= 4 && this.t >= this.nextCrow && live < Math.min(4, 1 + Math.floor(p * 4))) {
      const nut = this.freeNut(c);
      this.nextCrow = this.t + (nut ? lerp(13, 5, p) + this.rand() * 5 : 3);
      if (nut) {
        // Enter from the side farther from the nut, so the player has a chance.
        const fromRight = this.nutPoint(nut).x - this.camX < VIEW_W / 2;
        this.crows.push({
          x: fromRight ? this.camX + VIEW_W + 12 : this.camX - 12,
          y: this.nutPoint(nut).y + 30,
          vx: 0,
          vy: 0,
          face: fromRight ? -1 : 1,
          mode: "steal",
          state: "fly",
          since: this.t,
          target: nut,
          carry: false,
        });
        this.emit({ type: "crow" });
      }
    }
    const speed = CROW_SPEED * (1 + 0.5 * p);
    for (const crow of this.crows) {
      if (crow.state === "leave") {
        crow.vx = crow.face * 60;
        crow.vy = 25;
      } else {
        if (crow.target && !this.hanging.includes(crow.target)) {
          crow.target = this.freeNut(crow);
          if (crow.target) crow.face = Math.sign(this.nutPoint(crow.target).x - crow.x) || crow.face;
        }
        if (!crow.target) this.leave(crow);
        else {
          // Beak, not body, meets the nut; `face` only changes on retarget so it can't dither.
          const n = this.nutPoint(crow.target);
          const dx = n.x - crow.face * 10 - crow.x;
          const dy = n.y + 2 - crow.y;
          const d = Math.hypot(dx, dy);
          if (d < 3) {
            this.hanging = this.hanging.filter((h) => h !== crow.target);
            if (this.meter?.nut === crow.target) this.meter = null;
            crow.carry = true;
            this.leave(crow);
            this.emit({ type: "steal" });
          } else {
            const v = Math.min(d / dt, speed) / d; // never overshoot
            crow.vx = dx * v;
            crow.vy = dy * v;
          }
        }
      }
      crow.x += crow.vx * dt;
      crow.y += crow.vy * dt;
    }
    this.crows = this.crows.filter(
      (k) => k.state !== "leave" || (k.x > this.camX - 50 && k.x < this.camX + VIEW_W + 50 && k.y < this.camB + VIEW_H + 50),
    );
  }

  private leave(crow: Crow) {
    crow.state = "leave";
    crow.target = null;
    crow.face = Math.sign(crow.vx) || crow.face;
    crow.vx = crow.face * 60;
    crow.vy = 25;
  }

  // The on-screen nut nearest `from` that no other crow is after.
  private freeNut(from: { x: number; y: number }) {
    let best: Nut | null = null;
    let bd = Infinity;
    for (const nut of this.hanging) {
      if (this.crows.some((k) => k.target === nut)) continue;
      const p = this.nutPoint(nut);
      // Blossom limbs draw the crows first.
      const d = Math.hypot(p.x - from.x, p.y - from.y) * (this.tree.nodes[nut.node].kind === "blossom" ? 0.5 : 1);
      const seen = p.x > this.camX && p.x < this.camX + VIEW_W && p.y > this.camB && p.y < this.camB + VIEW_H;
      if (seen && d < bd) [best, bd] = [nut, d];
    }
    return best;
  }

  // Higher up: a narrower green zone and a faster bar. Golden nuts are harder,
  // the diamond one is barely a sliver at full speed, and the boss gets meaner per hit.
  private newMeter(nut: Nut | null): Meter {
    const p = Math.min(1, this.tree.top / WIN_Y);
    let width = Math.round(METER_W * lerp(0.3, 0.132, p));
    let period = lerp(1.4, 0.75, p);
    if (!nut) {
      const i = BOSS_HP - this.boss!.hp;
      width = BOSS_ZONE[i];
      period = BOSS_PERIOD[i];
    } else if (nut.kind === "gold") {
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

  private meterPoint(m: Meter) {
    return m.nut ? this.nutPoint(m.nut) : { x: this.boss!.x, y: this.boss!.y };
  }

  // Where the squirrel's body is (for reaching things and aiming the camera).
  private center() {
    if (this.glide) return { x: this.glide.x, y: this.glide.y };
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
    if (n.depth === 0 || n.len < n.segLen || n.y < GRANNY_REACH_Y || this.crowded(n, 28)) return false;
    if (this.hanging.length >= MAX_NUTS) {
      // Full: forget the lowest nut, but only once it's out of sight below.
      const low = this.hanging.reduce((a, b) => (this.tree.nodes[a.node].y < this.tree.nodes[b.node].y ? a : b));
      if (this.tree.nodes[low.node].y > this.camB - 20) return false;
      this.hanging = this.hanging.filter((h) => h !== low);
    }
    const r = this.rand();
    const [diamond, gold] = n.kind === "dry" ? [0.05, 0.35] : [DIAMOND_CHANCE, GOLD_CHANCE];
    const kind: NutKind = r < diamond ? "diamond" : r < diamond + gold ? "gold" : "plain";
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
      if (n.depth > 0 && n.len >= n.segLen && n.y > this.tree.top - 160 && n.y >= GRANNY_REACH_Y && ok(n)) {
        picks.push(n);
        if (n.kind === "blossom") picks.push(n, n); // blossoms bear more
      }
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
    if (g.state === "gotcha") {
      // The squirrel dangling from her hand wears this run's coat (her own colours stay put).
      ctx.drawImage(bakeCoat(GRANNY_GOTCHA_FRAME, this.coat, "drlh"), Math.round(g.x - cx) - 14, ground - 36);
      return;
    }
    const frame =
      this.t - g.threw < 0.3
        ? GRANNY_SWAT[1]
        : g.swatting && g.state !== "wait"
        ? GRANNY_SWAT[Math.floor(this.t * 6) % GRANNY_SWAT.length]
        : g.state === "walk"
          ? GRANNY_WALK[Math.floor((g.x - GRANNY_FROM) / 3) % GRANNY_WALK.length]
          : g.state === "stand"
            ? GRANNY_SHAKE[Math.floor(this.t * 3) % GRANNY_SHAKE.length]
            : GRANNY_WALK[0];
    ctx.drawImage(bake(frame), Math.round(g.x - cx) - 14, ground - 36);
  }

  // The finish: a dashed line at the exosphere and the cosmic nut floating on it (until it wakes up).
  private drawGoal(ctx: CanvasRenderingContext2D, cx: number, cb: number) {
    const row = Math.round(sy(WIN_Y, cb));
    if (row < -60 || row > VIEW_H + 2) return;
    const pulse = 0.65 + 0.35 * Math.sin(this.t * 3);
    ctx.fillStyle = "#ffe27a";
    for (const [dy, a] of [[-1, 0.25], [0, 1], [1, 0.25]]) {
      ctx.globalAlpha = a * pulse;
      for (let wx = Math.floor(cx / 8) * 8; wx < cx + VIEW_W; wx += 8) ctx.fillRect(wx - cx, row + dy, 5, 1);
    }
    ctx.globalAlpha = 1;
    if (this.boss || this.glide) return;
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

  private drawSquirrel(ctx: CanvasRenderingContext2D, cx: number, cb: number) {
    const P = DRESS_PAD;
    const c = this.center();
    if (this.coat.key === "gold") twinkle(ctx, Math.round(c.x - cx), Math.round(sy(c.y, cb)), 12, this.t);
    // Dazed: blink in and out.
    if (this.stun > 0 && Math.floor(this.t * 16) % 2) return;
    const gl = this.glide;
    if (gl) {
      const x = Math.round(gl.x - cx);
      const y = Math.round(sy(gl.y, cb));
      const age = this.t - gl.since;
      const nut = bake(GOAL);
      const left = this.face < 0;
      // A frame placed by its body-centre pixel (mirrored along with the frame).
      const pose = (rows: string[], at: readonly [number, number], flipX = left, flipY = false) => {
        const ax = flipX ? rows[0].length - 1 - at[0] : at[0];
        const ay = flipY ? rows.length - 1 - at[1] : at[1];
        blit(ctx, dressed(rows, this.outfit, this.coat), x - ax - P, y - ay - P, flipX, flipY);
      };
      if (gl.nut) ctx.drawImage(nut, Math.round(gl.nut.x - cx) - 14, Math.round(sy(gl.nut.y, cb)) - 32);
      if (gl.phase === "landed") {
        // Knees bent from the touchdown, then home on the grass, sitting by the prize.
        if (age < 0.45) return pose(SQUIRREL_FLARE[2].rows, SQUIRREL_FLARE[2].at);
        const ground = Math.round(sy(0, cb));
        const toNut = gl.nut ? gl.nut.x < gl.x : left;
        blit(ctx, dressed(SQUIRREL_HAPPY, this.outfit, this.coat), x - (toNut ? 9 : 10) - P, ground - 16 - P, toNut, false);
        return;
      }
      if (gl.phase === "flare") {
        const f: Pose = SQUIRREL_FLARE[gl.y > gl.top * 0.62 ? 0 : gl.y > gl.top * 0.3 ? 1 : 2];
        return pose(f.rows, f.at);
      }
      if (gl.phase === "leap") return pose(SQUIRREL_RUN[0], [10, 8]);
      // The prize hangs under the glider in its hind paws; a tumble spins it in quarter turns.
      const spin = gl.tumble > 0 ? Math.floor(this.t * 14) % 4 : 0;
      ctx.drawImage(nut, x - 14 + (spin ? Math.round(Math.sin(this.t * 40)) : 0), y + NUT_HANG);
      if (this.keys.down && !spin) {
        const d = SQUIRREL_DIVE[Math.floor(this.t * 8) % SQUIRREL_DIVE.length];
        return pose(d.rows, d.at);
      }
      // The flaps flutter faster the faster it falls.
      const frame = SQUIRREL_GLIDE[Math.floor(this.t * (5 + Math.abs(gl.vy) / 50)) % SQUIRREL_GLIDE.length];
      return pose(frame, GLIDE_AT, left !== (spin === 2 || spin === 3), spin === 1 || spin === 2);
    }
    const p = perchPoint(this.tree, this.perch);
    const step = Math.floor(this.walked / 5);
    if (Math.abs(p.uy) > 0.75 && this.happy === 0) {
      const frame = SQUIRREL_CLIMB[this.moving ? step % SQUIRREL_CLIMB.length : 0];
      // Paws (right columns) on the trunk's middle; mirrored when facing left.
      const x = Math.round(p.x - cx);
      const y = Math.round(sy(p.y, cb)) - 10;
      blit(ctx, dressed(frame, this.outfit, this.coat), (this.face > 0 ? x - 14 : x - 1) - P, y - P, this.face < 0, this.headDown);
      return;
    }
    const frame = this.happy > 0 ? SQUIRREL_HAPPY : this.moving ? SQUIRREL_RUN[step % SQUIRREL_RUN.length] : SQUIRREL_IDLE[Math.floor(this.t * 1.5) % SQUIRREL_IDLE.length];
    const w = this.tree.thickness(this.tree.nodes[this.perch.edge]);
    const top = Math.round(sy(p.y, cb) - (w + 2) / 2) - 15;
    blit(ctx, dressed(frame, this.outfit, this.coat), Math.round(p.x - cx) - 10 - P, top - P, this.face < 0, false);
  }

  // The cosmic nut as a boss: the goal sprite with an angry face that watches the squirrel.
  private drawBoss(ctx: CanvasRenderingContext2D, cx: number, cb: number) {
    const b = this.boss!;
    const img = bake(GOAL);
    const shaking = b.state === "wake" || b.state === "recoil";
    const x = Math.round(b.x - cx) - 14 + (shaking ? Math.round(Math.sin(this.t * 60) * 1.5) : 0);
    const y = Math.round(sy(b.y, cb)) - 16;
    const pulse = 0.65 + 0.35 * Math.sin(this.t * 3);
    ctx.globalAlpha = 0.14 * pulse;
    disc(ctx, x + 14, y + 16, 30, b.state === "land" ? "#ff8a5a" : "#ffe066");
    ctx.globalAlpha = 0.2 * pulse;
    disc(ctx, x + 14, y + 16, 22, "#fff2a8");
    ctx.globalAlpha = 1;
    ctx.drawImage(img, x, y);
    if (b.state === "land") twinkle(ctx, x + 14, y + 16, 20, this.t);
    if (b.state === "caught") return;
    const c = this.center();
    const lx = Math.max(-1, Math.min(1, Math.round((c.x - b.x) / 12)));
    const ly = c.y < b.y - 10 ? 1 : 0;
    const ink = "#3b1d10";
    for (const ex of [x + 7, x + 16]) {
      ctx.fillStyle = "#ffffff";
      ctx.fillRect(ex, y + 18, 5, 4);
      ctx.fillStyle = ink;
      ctx.fillRect(ex + 2 + lx, y + 19 + ly, 2, 2);
    }
    // Brows slanting down to the middle, and a frown (an "O" while it's rattled).
    ctx.fillRect(x + 6, y + 16, 2, 1);
    ctx.fillRect(x + 8, y + 17, 3, 1);
    ctx.fillRect(x + 17, y + 17, 3, 1);
    ctx.fillRect(x + 20, y + 16, 2, 1);
    if (shaking) {
      ctx.fillRect(x + 12, y + 24, 4, 4);
      ctx.fillStyle = "#c8323c";
      ctx.fillRect(x + 13, y + 25, 2, 2);
    } else {
      ctx.fillRect(x + 11, y + 25, 6, 1);
      ctx.fillRect(x + 10, y + 26, 1, 1);
      ctx.fillRect(x + 17, y + 26, 1, 1);
    }
  }

  // Bottom-left character card: the squirrel's bust in this run's coat and outfit.
  // The backdrop flashes red while something's coming for it.
  private drawPortrait(ctx: CanvasRenderingContext2D) {
    const S = PORTRAIT_SIZE;
    const x = 4;
    const y = VIEW_H - S - 6;
    const c = this.center();
    const alarm =
      (this.granny.state !== "wait" && !this.boss && !this.glide && c.y < GRANNY_REACH_Y + 30) ||
      this.shells.some((s) => Math.hypot(s.x - c.x, s.y - c.y) < 50) ||
      this.bolts.some((b) => !b.strike && Math.hypot(b.x - c.x, b.y - c.y) < BOLT_REACH * 2) ||
      this.meteors.some((m) => Math.hypot(m.x - c.x, m.y - c.y) < 60) ||
      this.creak > CREAK_MAX * 0.5 ||
      this.stun > 0 ||
      (this.glide?.tumble ?? 0) > 0;
    ctx.fillStyle = this.coat.key === "gold" ? "#ffd24a" : "#ffffff";
    ctx.fillRect(x - 2, y - 2, S + 4, S + 4);
    ctx.fillStyle = "#000000";
    ctx.fillRect(x - 1, y - 1, S + 2, S + 2);
    ctx.fillStyle = alarm && Math.sin(this.t * 12) > -0.3 ? "#7e2553" : "#1d2b53";
    ctx.fillRect(x, y, S, S);
    const blink = this.t % 3.6 < 0.12 || this.happy > 0 || this.stun > 0 || (this.glide?.tumble ?? 0) > 0;
    ctx.drawImage(portrait(this.coat, this.outfit, blink), x, y);
  }

  private drawMeter(ctx: CanvasRenderingContext2D, cx: number, cb: number, at: { x: number; y: number }, m: Meter, bar: number, missed: boolean) {
    const x = Math.max(1, Math.min(VIEW_W - METER_W - 3, Math.round(at.x - cx) - METER_W / 2 - 1));
    const y = Math.max(1, Math.round(sy(at.y + 36, cb)));
    const frame = m.nut ? { plain: "#ffffff", gold: "#ffd24a", diamond: "#7ff3ff" }[m.nut.kind] : "#ff7a3d";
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

function lowCanvas() {
  const c = document.createElement("canvas");
  c.width = VIEW_W;
  c.height = VIEW_H;
  const ctx = c.getContext("2d")!;
  ctx.imageSmoothingEnabled = false;
  return ctx;
}
