// Classic iterated Prisoner's Dilemma strategies (Axelrod-tournament era).
// "C" = stay silent (cooperate), "D" = confess (defect).
export type Move = "C" | "D";

export interface Round {
  you: Move;
  opp: Move;
}

export type StrategyId = "tft" | "tf2t" | "grudger" | "pavlov" | "allc" | "alld" | "random";

interface Strategy {
  /** Opponent's move given the rounds played so far. `rng` lets simulations
   *  be reproducible; the live game uses Math.random. */
  play: (history: Round[], rng?: () => number) => Move;
  name: { tr: string; en: string };
  how: { tr: string; en: string };
}

const last = (h: Round[]) => h[h.length - 1];

export const STRATEGIES: Record<StrategyId, Strategy> = {
  tft: {
    play: (h) => (h.length === 0 ? "C" : last(h).you),
    name: { tr: "Kısasa Kısas", en: "Tit for Tat" },
    how: {
      tr: "İlk turda susar, sonra hep senin bir önceki hamleni kopyalar. Robert Axelrod'un 1980'deki ünlü turnuvasını kazanan strateji: nazik, misilleme yapan ve çabuk affeden.",
      en: "Stays silent first, then copies your previous move. The strategy that won Robert Axelrod's famous 1980 tournament: nice, retaliatory and quick to forgive.",
    },
  },
  tf2t: {
    play: (h) =>
      h.length >= 2 && h[h.length - 1].you === "D" && h[h.length - 2].you === "D" ? "D" : "C",
    name: { tr: "Hoşgörülü Kısas", en: "Tit for Two Tats" },
    how: {
      tr: "Tek bir ihaneti affeder; ancak üst üste iki kez itiraf edersen o da itiraf eder. Yanlışlıkla yapılan hatalara karşı dayanıklı ama sömürülmeye açık.",
      en: "Forgives a single betrayal; only confesses after you confess twice in a row. Robust against honest mistakes, but easy to exploit.",
    },
  },
  grudger: {
    play: (h) => (h.some((r) => r.you === "D") ? "D" : "C"),
    name: { tr: "Kinci", en: "Grudger" },
    how: {
      tr: "Sen ihanet edene kadar susar. Bir kez itiraf ettin mi, oyunun geri kalanında asla affetmez.",
      en: "Stays silent until you betray it once. After that, it never forgives for the rest of the game.",
    },
  },
  pavlov: {
    play: (h) => (h.length === 0 ? "C" : last(h).you === last(h).opp ? "C" : "D"),
    name: { tr: "Pavlov", en: "Pavlov" },
    how: {
      tr: "\"Kazanınca devam, kaybedince değiştir.\" Bir önceki turda ikiniz aynı şeyi seçtiyseniz susar, farklı seçtiyseniz itiraf eder.",
      en: "\"Win-stay, lose-shift.\" If you both chose the same thing last round it stays silent; if you chose differently, it confesses.",
    },
  },
  allc: {
    play: () => "C",
    name: { tr: "Melek", en: "Always Cooperate" },
    how: {
      tr: "Ne yaparsan yap, her turda susar. Güvenilir ama kendini korumayı bilmez.",
      en: "Stays silent every single round, no matter what you do. Trustworthy, but can't protect itself.",
    },
  },
  alld: {
    play: () => "D",
    name: { tr: "Daima İhanet", en: "Always Defect" },
    how: {
      tr: "Her turda itiraf eder. Tek turluk oyunda \"rasyonel\" olan budur; ama tekrar eden oyunlarda herkesi ihanete sürükler.",
      en: "Confesses every round. That's the \"rational\" move in a one-shot game, but in repeated games it drags everyone into betrayal.",
    },
  },
  random: {
    play: (_h, rng = Math.random) => (rng() < 0.5 ? "C" : "D"),
    name: { tr: "Yazı Tura", en: "Random" },
    how: {
      tr: "Her turda yazı tura atar. Hiçbir şeye tepki vermediği için onu ikna etmek de cezalandırmak da işe yaramaz.",
      en: "Flips a coin every round. It doesn't react to anything, so neither persuading nor punishing it works.",
    },
  },
};

export const STRATEGY_IDS = Object.keys(STRATEGIES) as StrategyId[];
export const randomStrategy = (rng: () => number = Math.random): StrategyId =>
  STRATEGY_IDS[Math.floor(rng() * STRATEGY_IDS.length)];

// Length of an interrogation: never announced to the player. At least
// MIN_ROUNDS are always played; after that each round ends the game with
// END_CHANCE probability, hard-capped at MAX_ROUNDS.
export const MIN_ROUNDS = 20;
export const MAX_ROUNDS = 40;
export const END_CHANCE = 0.1;
export const gameEndsAfter = (roundsPlayed: number, rng: () => number = Math.random) =>
  roundsPlayed >= MAX_ROUNDS || (roundsPlayed >= MIN_ROUNDS && rng() < END_CHANCE);

// Years in prison for [you, opponent] — lower is better.
export function sentence(r: Round): [number, number] {
  if (r.you === "C" && r.opp === "C") return [1, 1];
  if (r.you === "D" && r.opp === "D") return [2, 2];
  return r.you === "D" ? [0, 3] : [3, 0];
}
