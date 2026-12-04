"use client";

import { useCallback, useEffect, useMemo, useState } from "react";
import { AnimatePresence, motion } from "framer-motion";
import { useLanguage } from "@/context/LanguageContext";
import { possessive } from "@/lib/trNumberSuffix";
import type { Mood } from "@/components/demos/noir/Person";
import { GameButton, MoveTag, OverCard, Stage } from "@/components/demos/noir/Stage";
import { NOIR } from "@/components/demos/noir/theme";
import Scene, { SCENE_W, SEATS } from "@/components/demos/pg/Scene";
import RoundsChart from "@/components/demos/pg/RoundsChart";
import PgDistribution from "@/components/demos/pg/PgDistribution";
import Debrief from "@/components/demos/noir/Debrief";
import {
  BOT_TYPES,
  CHOICES,
  ENDOWMENT,
  MULTIPLIER,
  PLAYERS,
  ROUNDS,
  botContribution,
  dealBots,
  earningsOf,
  potOf,
  shareOf,
  type BotType,
  type RoundResult,
} from "@/components/demos/pg/logic";

const REVEAL_MS = 1900;

const pct = (coins: number) => Math.round((coins / ENDOWMENT) * 100);

type Stats = { mine: number; others: number; first: number; last: number; total: string; best: number; worst: number };
const NAMES = { tr: ["Sen", "Ada", "Kerem", "Deniz"], en: ["You", "Ada", "Kerem", "Deniz"] };

const T = {
  tr: {
    round: (n: number) => `Tur ${n} / ${ROUNDS}`,
    note: "Kavanoza kaç jeton koyacaksın?",
    coins: "jeton",
    pot: (p: number, total: string, each: string) => `Kavanoz ${p} × ${MULTIPLIER} = ${total} → kişi başı ${each}`,
    over: "Oyun bitti",
    yourTotal: "Toplam kazancın",
    groupAvg: "Grup ortalaması",
    benchmarks: (all: number, none: number) => `Herkes hep ${ENDOWMENT} koysaydı: ${all} · Kimse koymasaydı: ${none}`,
    playAgain: "Tekrar oyna",
    whoWho: "Masadakiler kimdi?",
    rules: `Her tur herkese ${ENDOWMENT} jeton verilir. Kavanoza koyulan jetonlar ${MULTIPLIER} ile çarpılıp dördünüze eşit dağıtılır; koymadığın jeton sende kalır. Koyduğun her jeton gruba ${MULTIPLIER} olarak döner ama sana sadece ${MULTIPLIER / PLAYERS}'ü geri gelir. Tek başına bakınca hiç koymamak kârlı; herkes böyle yaparsa herkes kaybeder.`,
    debrief: (d: Stats): [string, string, string] => [
      `${ROUNDS} turda kavanoza ortalama ${fmt(d.mine)} jeton koydun (bütçenin %${pct(d.mine)}'${possessive(pct(d.mine))}), diğer üç oyuncu ortalama ${fmt(d.others)} koydu. Grubun toplam katkısı ilk turda ${d.first}, son turda ${d.last} jetondu. Toplam ${d.total} jeton kazandın; herkes hep ${ENDOWMENT} koysaydı ${d.best}, kimse koymasaydı ${d.worst} olacaktı.`,
      `Kavanoza koyduğun her jeton gruba ${MULTIPLIER} jeton olarak döner ama sana sadece ${MULTIPLIER / PLAYERS}'ü geri gelir. Yani tek başına bakınca koymamak her zaman daha kârlı: başkalarının katkısından payını alırsın, kendi jetonun da cebinde kalır. Buna "bedavacılık" denir. Ama herkes böyle düşünürse kavanoz boşalır ve herkes en kötü sonuca düşer. Çoğu insan "koşullu iş birlikçi"dir: başkaları koyarsa o da koyar. Birkaç bedavacı görünce katkısını azaltır, bu da zamanla iş birliğini çökertir.`,
      `${
        d.mine > d.others + 2
          ? "Diğerlerinden daha cömert davrandın: grubun kazancını artırdın ama bedavacılar senin katkından payını aldı."
          : d.mine < d.others - 2
            ? "Diğerlerinden daha az koydun: kısa vadede kârlıydı, ama herkes böyle davransaydı kavanoz boş kalırdı."
            : "Gruba ayak uydurdun; bu koşullu iş birlikçilerin tipik davranışıdır."
      } Laboratuvar deneylerinde insanlar genelde bütçelerinin %40-60'ını koyarak başlar ve katkılar turlar ilerledikçe belirgin biçimde düşer. Vergiler, açık kaynak projeler ya da iklim değişikliği gibi gerçek hayattaki ortak kaynak sorunları da aynı yapıya sahip.`,
    ],
  },
  en: {
    round: (n: number) => `Round ${n} / ${ROUNDS}`,
    note: "How many coins go into the jar?",
    coins: "coins",
    pot: (p: number, total: string, each: string) => `Jar ${p} × ${MULTIPLIER} = ${total} → ${each} each`,
    over: "Game over",
    yourTotal: "Your total",
    groupAvg: "Group average",
    benchmarks: (all: number, none: number) => `If everyone always gave ${ENDOWMENT}: ${all} · If nobody gave: ${none}`,
    playAgain: "Play again",
    whoWho: "Who was at the table?",
    rules: `Everyone gets ${ENDOWMENT} coins each round. Coins in the jar are multiplied by ${MULTIPLIER} and split equally between the four of you; coins you keep stay yours. Every coin you put in returns ${MULTIPLIER} to the group but only ${MULTIPLIER / PLAYERS} to you. On your own, giving nothing pays; if everyone does that, everyone loses.`,
    debrief: (d: Stats): [string, string, string] => [
      `Over ${ROUNDS} rounds you put an average of ${fmt(d.mine)} coins in the jar (${pct(d.mine)}% of your budget); the other three averaged ${fmt(d.others)}. The group gave ${d.first} coins in the first round and ${d.last} in the last. You earned ${d.total} coins in total; if everyone always gave ${ENDOWMENT} it would have been ${d.best}, if nobody gave, ${d.worst}.`,
      `Every coin you put in returns ${MULTIPLIER} coins to the group but only ${MULTIPLIER / PLAYERS} to you. So on your own, keeping your coins always pays more: you still get your share of everyone else's contributions. This is called "free riding". But if everyone thinks that way the jar stays empty and everyone ends up worst off. Most people are "conditional cooperators": they give if others give. Seeing a few free riders makes them give less, and over time cooperation unravels.`,
      `${
        d.mine > d.others + 2
          ? "You were more generous than the others: you raised the group's earnings, but free riders took a share of your contribution."
          : d.mine < d.others - 2
            ? "You gave less than the others: it paid off in the short run, but if everyone did the same the jar would stay empty."
            : "You matched the group; that is typical conditional-cooperator behavior."
      } In lab experiments people usually start by giving 40–60% of their budget, and contributions clearly decline round after round. Real-world shared-resource problems like taxes, open-source projects or climate change have the same structure.`,
    ],
  },
};

function moodFor(r: RoundResult, seat: number): Mood {
  const c = r[seat];
  const others = (potOf(r) - c) / (PLAYERS - 1);
  if (c <= 2 && others >= 8) return "smug";
  if (c >= 10 && c >= others + 7) return "angry";
  if (c >= 10 && others >= 10) return "happy";
  if (c <= 5 && others <= 5) return "sad";
  return "idle";
}

const fmt = (n: number) => (Number.isInteger(n) ? String(n) : n.toFixed(1));

type Phase = "choose" | "reveal" | "over";

export default function PublicGoods() {
  const { lang } = useLanguage();
  const tx = T[lang];
  const names = NAMES[lang];

  const [bots, setBots] = useState<BotType[]>(["conditional", "freeRider", "altruist"]);
  const [history, setHistory] = useState<RoundResult[]>([]);
  const [phase, setPhase] = useState<Phase>("choose");

  // Hidden personalities are dealt on the client only (stable SSR markup).
  useEffect(() => setBots(dealBots()), []);

  const wallets = useMemo(
    () => SEATS.map((_, seat) => history.reduce((s, r) => s + earningsOf(r, seat), 0)),
    [history]
  );
  const current = history[history.length - 1];
  const revealing = phase === "reveal" && current;
  const moods: Mood[] = revealing ? SEATS.map((_, i) => moodFor(current, i)) : SEATS.map(() => "idle");
  const roundNo = phase === "choose" ? history.length + 1 : history.length;

  const choose = useCallback(
    (amount: number) => {
      if (phase !== "choose") return;
      const round = [amount, ...bots.map((b, k) => botContribution(b, k + 1, history, Math.random))];
      const next = [...history, round];
      setHistory(next);
      setPhase("reveal");
      setTimeout(() => setPhase(next.length >= ROUNDS ? "over" : "choose"), REVEAL_MS);
    },
    [phase, bots, history]
  );

  const restart = useCallback(() => {
    setHistory([]);
    setBots(dealBots());
    setPhase("choose");
  }, []);

  useEffect(() => {
    function onKey(e: KeyboardEvent) {
      if (e.target instanceof HTMLInputElement || e.target instanceof HTMLTextAreaElement) return;
      const idx = ["1", "2", "3", "4", "5"].indexOf(e.key);
      if (phase === "choose" && idx >= 0) choose(CHOICES[idx]);
      else if (phase === "over" && e.key === "Enter") restart();
    }
    window.addEventListener("keydown", onKey);
    return () => window.removeEventListener("keydown", onKey);
  }, [phase, choose, restart]);

  const groupAvg = wallets.reduce((a, b) => a + b, 0) / PLAYERS;
  const best = ROUNDS * ENDOWMENT * MULTIPLIER;
  const worst = ROUNDS * ENDOWMENT;
  const myAvgContribution = history.length ? history.reduce((s, r) => s + r[0], 0) / history.length : 0;

  return (
    <div className="font-cabinet mx-auto" style={{ maxWidth: "calc((100svh - 200px) * 16 / 9)" }}>
      <Stage
        scene={
          <>
            <Scene moods={moods} wallets={wallets} pot={revealing ? potOf(current) : 0} />

            {SEATS.map((cx, i) => (
              <div
                key={i}
                className="absolute bottom-[2.5%] -translate-x-1/2 text-center whitespace-nowrap"
                style={{ left: `${(cx / SCENE_W) * 100}%` }}
              >
                <span className="uppercase tracking-[0.16em] text-[max(9px,1.05cqw)]" style={{ color: i === 0 ? NOIR.light : NOIR.fog }}>
                  {names[i]}
                </span>{" "}
                <motion.span key={Math.round(wallets[i])} initial={{ scale: 1.25 }} animate={{ scale: 1 }} className="inline-block font-clash font-bold text-[max(12px,1.9cqw)]">
                  {fmt(wallets[i])}
                </motion.span>
              </div>
            ))}

            <AnimatePresence>
              {revealing && (
                <>
                  {SEATS.map((cx, i) => (
                    <MoveTag
                      key={`${history.length}-${i}`}
                      style={{ left: `${(cx / SCENE_W) * 100}%`, bottom: "63%" }}
                      label={`${current[i]} ${tx.coins}`}
                      accent={current[i] === 0}
                    />
                  ))}
                  <motion.div
                    key={`pot-${history.length}`}
                    className="absolute left-1/2 bottom-[12%] whitespace-nowrap px-[1cqw] py-[0.4cqw] font-semibold text-[max(10px,1.3cqw)]"
                    style={{ background: NOIR.ink, color: NOIR.paper, border: `1px solid ${NOIR.steel}` }}
                    initial={{ opacity: 0, y: 6, x: "-50%" }}
                    animate={{ opacity: 1, y: 0, x: "-50%" }}
                    exit={{ opacity: 0, x: "-50%" }}
                    transition={{ delay: 0.35 }}
                  >
                    {tx.pot(potOf(current), fmt(potOf(current) * MULTIPLIER), fmt(shareOf(current)))}
                  </motion.div>
                </>
              )}
            </AnimatePresence>

            <OverCard show={phase === "over"}>
              <p className="uppercase tracking-[0.22em] text-[max(9px,1.1cqw)]" style={{ color: NOIR.fog }}>{tx.over}</p>
              <p className="mt-[0.6cqw] text-[max(11px,1.4cqw)]" style={{ color: NOIR.fog }}>{tx.yourTotal}</p>
              <p className="font-clash font-bold leading-none text-[max(22px,4.2cqw)]">
                {fmt(wallets[0])} <span className="text-[max(11px,1.6cqw)] font-medium" style={{ color: NOIR.fog }}>{tx.coins}</span>
              </p>
              <p className="mt-[0.8cqw] font-semibold text-[max(11px,1.5cqw)]">
                {tx.groupAvg}: {fmt(groupAvg)}
              </p>
              <p className="text-[max(10px,1.2cqw)]" style={{ color: NOIR.fog }}>{tx.benchmarks(best, worst)}</p>
            </OverCard>
          </>
        }
        round={tx.round(roundNo)}
        roundNote={tx.note}
        controls={
          phase === "over" ? (
            <GameButton variant="paper" onClick={restart} label={tx.playAgain} sub="↵" />
          ) : (
            CHOICES.map((c, i) => (
              <GameButton
                key={c}
                variant={c === 0 ? "accent" : "ghost"}
                onClick={() => choose(c)}
                disabled={phase !== "choose"}
                label={String(c)}
                sub={`${tx.coins} · ${i + 1}`}
              />
            ))
          )
        }
      />

      {phase === "over" && (
        <motion.div initial={{ opacity: 0, y: 8 }} animate={{ opacity: 1, y: 0 }} className="mt-6">
          <p className="text-sm text-white/55">{tx.whoWho}</p>
          <div className="mt-2 grid sm:grid-cols-3 gap-4">
            {bots.map((b, k) => (
              <div key={k}>
                <p className="text-white font-semibold">
                  {names[k + 1]} <span className="text-white/45 font-normal">· {BOT_TYPES[b].name[lang]}</span>
                </p>
                <p className="mt-1 text-sm text-white/65 leading-relaxed">{BOT_TYPES[b].how[lang]}</p>
              </div>
            ))}
          </div>
        </motion.div>
      )}

      {phase === "over" && (
        <Debrief
          sections={tx.debrief({
            mine: myAvgContribution,
            others: history.reduce((s, r) => s + potOf(r) - r[0], 0) / history.length / (PLAYERS - 1),
            first: potOf(history[0]),
            last: potOf(history[history.length - 1]),
            total: fmt(wallets[0]),
            best,
            worst,
          })}
        />
      )}
      {phase === "over" && <RoundsChart history={history} />}
      {phase === "over" && <PgDistribution value={myAvgContribution} />}

      <p className="mt-5 text-sm text-white/50 leading-relaxed">{tx.rules}</p>

    </div>
  );
}
