import { mulberry32 } from "@/components/demos/noir/stats";
import { BOSS_HP, DIAMOND_CHANCE, FIRST_BOOST, GLIDE, GOLD_CHANCE, KIND_GROW, NUT_GROW, PERFECT_GROW, comboBonus } from "./game";
import { WIN_Y } from "./world";

// Metric: minutes from the start until the squirrel lands with the cosmic nut. Lower is better.

// ── Synthetic baseline ──────────────────────────────────────────────────
// Until enough real visitors have finished, the curve comes from simulated
// players run through the game's own growth rules. Seeded so every visitor
// sees the same baseline.
// shortcut: player skill/pace ranges are guesses, retune once real times come in.
const SYNTHETIC_PLAYERS = 400;
const SEED = 20261204;
const SAPLING_TOP = 34;

let cache: number[] | null = null;

export function syntheticTimes(): number[] {
  if (cache) return cache;
  const r = mulberry32(SEED);
  const out: number[] = [];
  for (let i = 0; i < SYNTHETIC_PLAYERS; i++) {
    const hit = 0.47 + r() * 0.34; // share of attempts that land in the green zone
    const perfect = 0.1 + r() * 0.4; // share of hits that are bullseyes
    const pace = 4 + r() * 5; // seconds per nut: walking to it plus aiming
    let top = SAPLING_TOP;
    let t = 6; // dodging the granny before the first nut
    let combo = 0;
    let boosted = false;
    while (top < WIN_Y) {
      t += pace * (0.6 + r() * 0.8);
      // Above the garden the weather knocks it back now and then (a gust, a bolt, a meteor, a dry limb).
      if (top > 650 && r() < 0.1) t += 3 + r() * 3;
      const k = r();
      const kind = k < DIAMOND_CHANCE ? "diamond" : k < DIAMOND_CHANCE + GOLD_CHANCE ? "gold" : "plain";
      const p = kind === "diamond" ? hit * 0.3 : kind === "gold" ? hit * 0.8 : hit;
      if (r() < p) {
        combo++;
        top += NUT_GROW * KIND_GROW[kind] * (r() < perfect ? PERFECT_GROW : 1) * comboBonus(combo);
        if (!boosted) top += FIRST_BOOST; // the first nut's extra lift, as in the game
        boosted = true;
      } else combo = 0;
    }
    // The boss: it wakes, then every swoop is one chance to land a hit.
    t += 1.5 + 1.6;
    for (let hp = BOSS_HP; hp > 0; ) {
      t += 5 + r() * 3;
      if (r() < hit * 0.85) hp--;
    }
    // The glide home: mostly cruising, some diving, a crow tumble or two.
    t += 1.5 + WIN_Y / (GLIDE.fall + r() * 0.6 * (GLIDE.dive - GLIDE.fall)) + r() * 3;
    out.push(t / 60);
  }
  return (cache = out);
}

// ── Real results (Cloudflare Worker, not wired yet) ─────────────────────
// Same contract as the other demos: GET returns number[] of past finish
// times (minutes), POST stores this visitor's anonymous time.
export const RESULTS_API = "";

export async function fetchRealTimes(): Promise<number[]> {
  if (!RESULTS_API) return [];
  try {
    const res = await fetch(RESULTS_API);
    return res.ok ? ((await res.json()) as number[]) : [];
  } catch {
    return [];
  }
}

export function submitTime(minutes: number) {
  if (!RESULTS_API) return;
  fetch(RESULTS_API, { method: "POST", headers: { "Content-Type": "application/json" }, body: JSON.stringify(minutes) }).catch(() => {});
}
