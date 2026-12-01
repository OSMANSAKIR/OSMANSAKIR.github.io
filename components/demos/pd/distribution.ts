import {
  STRATEGIES,
  gameEndsAfter,
  randomStrategy,
  sentence,
  type Move,
  type Round,
} from "@/components/demos/pd/strategies";
import { mulberry32 } from "@/components/demos/noir/stats";

// Metric shown on the curve: average years in prison per round. Total years
// would punish long games (a 40-round game always "costs" more than 20), so
// we divide by rounds played. Range 0 (always walked free) – 3 (always the
// betrayed one). Lower is better.
export const metricOf = (history: Round[]) =>
  history.reduce((sum, r) => sum + sentence(r)[0], 0) / history.length;

// ── Synthetic baseline ──────────────────────────────────────────────────
// Until enough real visitors have played, the curve is drawn from simulated
// players. Seeded so every visitor sees the same baseline.
const SYNTHETIC_PLAYERS = 400;
const SEED = 20261130;

type Player = (history: Round[], rng: () => number) => Move;

// Three rough human archetypes.
function makePlayer(rng: () => number): Player {
  const kind = rng();
  if (kind < 0.45) {
    // Hesitant: a personal cooperation tendency, centered on ~60% silent.
    const p = Math.min(0.97, Math.max(0.05, 0.6 + (rng() + rng() + rng() - 1.5) * 0.35));
    return (_h, r) => (r() < p ? "C" : "D");
  }
  if (kind < 0.75) {
    // Reciprocator: copies the opponent's last move, with occasional slips.
    const slip = 0.05 + rng() * 0.15;
    return (h, r) => {
      const intended: Move = h.length === 0 ? "C" : h[h.length - 1].opp;
      return r() < slip ? (intended === "C" ? "D" : "C") : intended;
    };
  }
  // Opportunist: mostly confesses.
  const p = 0.1 + rng() * 0.25;
  return (_h, r) => (r() < p ? "C" : "D");
}

let cache: number[] | null = null;

export function syntheticResults(): number[] {
  if (cache) return cache;
  const rng = mulberry32(SEED);
  const out: number[] = [];
  for (let i = 0; i < SYNTHETIC_PLAYERS; i++) {
    const player = makePlayer(rng);
    const opp = STRATEGIES[randomStrategy(rng)];
    const history: Round[] = [];
    do {
      history.push({ you: player(history, rng), opp: opp.play(history, rng) });
    } while (!gameEndsAfter(history.length, rng));
    out.push(metricOf(history));
  }
  return (cache = out);
}

// ── Real results (Cloudflare Worker, not wired yet) ─────────────────────
// Once the worker exists, set its URL here: GET returns number[] of past
// results, POST stores this visitor's anonymous result.
export const RESULTS_API = "";

export async function fetchRealResults(): Promise<number[]> {
  if (!RESULTS_API) return [];
  try {
    const res = await fetch(RESULTS_API);
    return res.ok ? ((await res.json()) as number[]) : [];
  } catch {
    return [];
  }
}
