import { mulberry32 } from "@/components/demos/noir/stats";

// Public Goods Game: 4 players, ENDOWMENT coins each round. Whatever goes into
// the pot is multiplied by MULTIPLIER and split equally. Each coin you put in
// returns only MULTIPLIER / PLAYERS = 0.4 to you, but 1.6 to the group —
// selfishly you should give nothing; if everyone does, everyone loses.
export const PLAYERS = 4;
export const ENDOWMENT = 20;
export const MULTIPLIER = 1.6;
export const ROUNDS = 10;
export const CHOICES = [0, 5, 10, 15, 20] as const;

export type BotType = "conditional" | "freeRider" | "altruist";

export const BOT_TYPES: Record<BotType, { name: { tr: string; en: string }; how: { tr: string; en: string } }> = {
  conditional: {
    name: { tr: "Koşullu iş birlikçi", en: "Conditional cooperator" },
    how: {
      tr: "Diğerleri ne kadar koyuyorsa ona yakın koyar, hep biraz daha azını. Deneylerde insanların yaklaşık yarısı böyle davranır.",
      en: "Gives roughly what the others gave last round, always a little less. About half of people behave like this in experiments.",
    },
  },
  freeRider: {
    name: { tr: "Bedavacı", en: "Free rider" },
    how: {
      tr: "Neredeyse hiçbir şey koymaz, başkalarının katkısından pay alır.",
      en: "Puts in almost nothing and lives off everyone else's contributions.",
    },
  },
  altruist: {
    name: { tr: "Cömert", en: "Altruist" },
    how: {
      tr: "Hep çok koyar; ama uzun süre sömürülürse o da geri çekilir.",
      en: "Always gives a lot — but pulls back if exploited for too long.",
    },
  },
};

/** One round: contributions in seat order (0 = you). */
export type RoundResult = number[];

export const potOf = (r: RoundResult) => r.reduce((a, b) => a + b, 0);
export const shareOf = (r: RoundResult) => (potOf(r) * MULTIPLIER) / PLAYERS;
export const earningsOf = (r: RoundResult, seat: number) => ENDOWMENT - r[seat] + shareOf(r);

const clamp = (v: number) => Math.max(0, Math.min(ENDOWMENT, Math.round(v)));

/** Bot `seat`'s contribution given previous rounds. */
export function botContribution(type: BotType, seat: number, history: RoundResult[], rng: () => number): number {
  const last = history[history.length - 1];
  const othersAvg = last ? (potOf(last) - last[seat]) / (PLAYERS - 1) : null;
  switch (type) {
    case "conditional":
      return clamp(othersAvg === null ? 9 + rng() * 6 : othersAvg - 1 + (rng() - 0.5) * 4);
    case "freeRider":
      return rng() < 0.8 ? 0 : clamp(2 + rng() * 4);
    case "altruist": {
      const exploited = history.slice(-2).filter((r) => (potOf(r) - r[seat]) / (PLAYERS - 1) < 6).length === 2;
      return clamp((exploited ? 9 : 16) + rng() * 4);
    }
  }
}

/** Three hidden bot personalities, always at least one conditional cooperator. */
export function dealBots(rng: () => number = Math.random): BotType[] {
  const pool: BotType[] = ["conditional", "freeRider", "altruist", "conditional"];
  for (let i = pool.length - 1; i > 0; i--) {
    const j = Math.floor(rng() * (i + 1));
    [pool[i], pool[j]] = [pool[j], pool[i]];
  }
  const bots = pool.slice(0, 3);
  if (!bots.includes("conditional")) bots[0] = "conditional";
  return bots;
}

// ── Synthetic baseline for the distribution curve ───────────────────────
// Metric: a player's average contribution per round (0–20).
const SYNTHETIC_PLAYERS = 400;

export function syntheticContributions(): number[] {
  const rng = mulberry32(20261201);
  const out: number[] = [];
  for (let i = 0; i < SYNTHETIC_PLAYERS; i++) {
    // Simulated "human" in seat 0 plays one of the same personalities, with
    // a personal bias so the curve isn't three spikes.
    const kind: BotType = rng() < 0.5 ? "conditional" : rng() < 0.6 ? "freeRider" : "altruist";
    const bias = (rng() - 0.5) * 6;
    const bots = dealBots(rng);
    const history: RoundResult[] = [];
    for (let r = 0; r < ROUNDS; r++) {
      const me = clamp(botContribution(kind, 0, history, rng) + bias);
      history.push([me, ...bots.map((b, k) => botContribution(b, k + 1, history, rng))]);
    }
    out.push(history.reduce((s, r) => s + r[0], 0) / ROUNDS);
  }
  return out;
}

// Real results (Cloudflare Worker, not wired yet) — same idea as the PD game.
export const RESULTS_API = "";
export async function fetchRealContributions(): Promise<number[]> {
  if (!RESULTS_API) return [];
  try {
    const res = await fetch(RESULTS_API);
    return res.ok ? ((await res.json()) as number[]) : [];
  } catch {
    return [];
  }
}
