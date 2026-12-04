"use client";

import { useCallback, useEffect, useState } from "react";
import { motion, AnimatePresence } from "framer-motion";
import { useLanguage } from "@/context/LanguageContext";
import type { Mood } from "@/components/demos/noir/Person";
import { GameButton, MoveTag, OverCard, Scoreboard, Stage } from "@/components/demos/noir/Stage";
import { NOIR } from "@/components/demos/noir/theme";
import Scene from "@/components/demos/pd/Scene";
import Debrief from "@/components/demos/noir/Debrief";
import PdDistribution from "@/components/demos/pd/PdDistribution";
import { metricOf } from "@/components/demos/pd/distribution";
import {
  STRATEGIES,
  gameEndsAfter,
  randomStrategy,
  sentence,
  type Move,
  type Round,
  type StrategyId,
} from "@/components/demos/pd/strategies";

type Stats = { rounds: number; youSilent: number; oppSilent: number; you: number; opp: number; avg: number; strat: string };

// The game has no announced length (see gameEndsAfter): the "shadow of the
// future" is what makes cooperation worthwhile in the iterated dilemma.
const REVEAL_MS = 1000;

const T = {
  tr: {
    you: "Sen",
    opp: "Rakip",
    years: "yıl",
    round: "Tur",
    unknownEnd: "Sorgunun ne zaman biteceği belli değil",
    silent: "Sessiz kal",
    silentSub: "iş birliği",
    confess: "İtiraf et",
    confessSub: "ihanet",
    saidSilent: "Sustu",
    saidConfess: "İtiraf etti",
    over: "Sorgu bitti",
    oppWas: "Rakibin stratejisi",
    playAgain: "Tekrar oyna",
    win: "Daha az ceza aldın.",
    lose: "Rakip daha az ceza aldı.",
    tie: "Eşit ceza aldınız.",
    rules:
      "İkiniz de susarsanız 1'er yıl, ikiniz de itiraf ederseniz 2'şer yıl ceza alırsınız. Biri itiraf edip diğeri susarsa itiraf eden serbest kalır, susan 3 yıl yatar. Rakip klasik stratejilerden birini oynuyor; amaç en az cezayla çıkmak.",
    history: "Turlar",
    rounds: (n: number) => `${n} tur sürdü`,
    debrief: (s: Stats): [string, string, string] => [
      `Sorgu ${s.rounds} tur sürdü. ${s.youSilent} kez sustun, ${s.rounds - s.youSilent} kez itiraf ettin; rakibin (${s.strat}) ${s.oppSilent} kez sustu. Toplamda sen ${s.you} yıl, rakibin ${s.opp} yıl ceza aldı.`,
      "Tek bir turda itiraf etmek her zaman daha kârlı: rakip susarsa serbest kalırsın, o da itiraf ederse 3 yerine 2 yıl yatarsın. Ama ikiniz de böyle düşünürseniz 2'şer yıl yatarsınız, oysa ikiniz de sussaydınız 1'er yıl yatacaktınız. Bireysel olarak mantıklı olan seçim, ikinizi birden kötü bir sonuca götürüyor. Oyunun ne zaman biteceğinin belli olmaması burada devreye giriyor: bugünkü ihanetin bedelini yarın misillemeyle ödeyebileceğini bildiğin için iş birliği akılcı hâle geliyor (\"geleceğin gölgesi\").",
      `Tur başına ortalama ${s.avg.toFixed(2)} yıl ceza aldın. ${
        s.avg <= 1.3
          ? "Bu 1 yıla yakın, yani rakibinle büyük ölçüde iş birliği kurabilmişsin."
          : s.avg >= 1.7
            ? "Bu 1 yıldan epey yüksek; karşılıklı ihanet döngüsüne girmiş ya da sömürülmüş olabilirsin."
            : "İş birliği ile ihanet arasında gidip gelmişsiniz."
      } Burada amaç rakibi yenmek değil, kendi cezanı düşürmek. Axelrod'un ünlü turnuvalarında birinci olan Kısasa Kısas, hiçbir maçı rakibinden daha az cezayla bitirmedi ama ortalamada en iyi sonucu aldı. Aşağıdaki dağılımda diğer oyuncularla karşılaştırabilirsin.`,
    ],
  },
  en: {
    you: "You",
    opp: "Opponent",
    years: "yrs",
    round: "Round",
    unknownEnd: "Nobody knows when the interrogation ends",
    silent: "Stay silent",
    silentSub: "cooperate",
    confess: "Confess",
    confessSub: "defect",
    saidSilent: "Silent",
    saidConfess: "Confessed",
    over: "Interrogation over",
    oppWas: "Your opponent's strategy",
    playAgain: "Play again",
    win: "You got the lighter sentence.",
    lose: "Your opponent got the lighter sentence.",
    tie: "Equal sentences.",
    rules:
      "If you both stay silent you each get 1 year; if you both confess, 2 years each. If one confesses and the other stays silent, the confessor walks free and the silent one serves 3 years. Your opponent plays one of the classic strategies; aim for the shortest sentence.",
    history: "Rounds",
    rounds: (n: number) => `Lasted ${n} rounds`,
    debrief: (s: Stats): [string, string, string] => [
      `The interrogation lasted ${s.rounds} rounds. You stayed silent ${s.youSilent} times and confessed ${s.rounds - s.youSilent} times; your opponent (${s.strat}) stayed silent ${s.oppSilent} times. In total you got ${s.you} years and your opponent ${s.opp}.`,
      "In any single round, confessing always pays more: if your opponent stays silent you walk free, and if they confess too you serve 2 years instead of 3. But if you both reason that way you each serve 2 years, while staying silent would have cost you 1 each. The individually rational choice drags you both to a worse outcome. Not knowing when the game ends is what changes this: since betrayal today can be punished tomorrow, cooperation becomes the rational choice (the \"shadow of the future\").",
      `You averaged ${s.avg.toFixed(2)} years per round. ${
        s.avg <= 1.3
          ? "That is close to 1 year, so you largely managed to cooperate with your opponent."
          : s.avg >= 1.7
            ? "That is well above 1 year; you probably got stuck in mutual betrayal or were exploited."
            : "You went back and forth between cooperation and betrayal."
      } The goal here is not to beat your opponent but to keep your own sentence low. In Axelrod's famous tournaments, the winner Tit for Tat never finished a single match with a lighter sentence than its opponent, yet it scored best on average. Compare yourself with other players in the distribution below.`,
    ],
  },
};

function moodsFor(r: Round): [Mood, Mood] {
  if (r.you === "C" && r.opp === "C") return ["happy", "happy"];
  if (r.you === "D" && r.opp === "D") return ["angry", "angry"];
  return r.you === "C" ? ["sad", "smug"] : ["smug", "sad"];
}

type Phase = "choose" | "reveal" | "over";

export default function PrisonersDilemma() {
  const { lang } = useLanguage();
  const tx = T[lang];

  const [strategy, setStrategy] = useState<StrategyId>("tft");
  const [history, setHistory] = useState<Round[]>([]);
  const [phase, setPhase] = useState<Phase>("choose");

  // Pick the hidden opponent on the client only (keeps SSR markup stable).
  useEffect(() => setStrategy(randomStrategy()), []);

  const totals = history.reduce(
    (acc, r) => {
      const [y, o] = sentence(r);
      return [acc[0] + y, acc[1] + o] as [number, number];
    },
    [0, 0] as [number, number]
  );
  const current = history[history.length - 1];
  const showing = phase !== "choose" && current;
  const [youMood, oppMood]: [Mood, Mood] = showing ? moodsFor(current) : ["idle", "idle"];
  const roundNo = phase === "choose" ? history.length + 1 : history.length;

  const choose = useCallback(
    (you: Move) => {
      if (phase !== "choose") return;
      const opp = STRATEGIES[strategy].play(history);
      const next = [...history, { you, opp }];
      setHistory(next);
      setPhase("reveal");
      const ends = gameEndsAfter(next.length);
      setTimeout(() => setPhase(ends ? "over" : "choose"), REVEAL_MS);
    },
    [phase, strategy, history]
  );

  const restart = useCallback(() => {
    setHistory([]);
    setStrategy(randomStrategy());
    setPhase("choose");
  }, []);

  useEffect(() => {
    function onKey(e: KeyboardEvent) {
      if (e.target instanceof HTMLInputElement || e.target instanceof HTMLTextAreaElement) return;
      if (phase === "choose" && e.key === "ArrowLeft") choose("C");
      else if (phase === "choose" && e.key === "ArrowRight") choose("D");
      else if (phase === "over" && e.key === "Enter") restart();
    }
    window.addEventListener("keydown", onKey);
    return () => window.removeEventListener("keydown", onKey);
  }, [phase, choose, restart]);

  const verdict = totals[0] < totals[1] ? tx.win : totals[0] > totals[1] ? tx.lose : tx.tie;
  const strat = STRATEGIES[strategy];

  return (
    // Whole stage (buttons included) always fits on screen without scrolling.
    <div className="font-cabinet mx-auto" style={{ maxWidth: "calc((100svh - 200px) * 16 / 9)" }}>
      <Stage
        scene={
          <>
            <Scene youMood={youMood} oppMood={oppMood} tally={history.length} />
            <Scoreboard side="left" label={tx.you} value={totals[0]} unit={tx.years} pos={{ top: "auto", bottom: "3%" }} />
            <Scoreboard
              side="right"
              label={phase === "over" ? strat.name[lang] : `${tx.opp} ?`}
              value={totals[1]}
              unit={tx.years}
              pos={{ top: "auto", bottom: "3%" }}
            />
            <AnimatePresence>
              {showing && phase === "reveal" && (
                <>
                  <MoveTag
                    key={`y${history.length}`}
                    style={{ left: "37%", bottom: "52%" }}
                    label={current.you === "C" ? tx.saidSilent : tx.saidConfess}
                    sub={`+${sentence(current)[0]} ${tx.years}`}
                    accent={current.you === "D"}
                  />
                  <MoveTag
                    key={`o${history.length}`}
                    style={{ left: "63%", bottom: "52%" }}
                    label={current.opp === "C" ? tx.saidSilent : tx.saidConfess}
                    sub={`+${sentence(current)[1]} ${tx.years}`}
                    accent={current.opp === "D"}
                  />
                </>
              )}
            </AnimatePresence>
            <OverCard show={phase === "over"}>
              <p className="uppercase tracking-[0.22em] text-[max(9px,1.1cqw)]" style={{ color: NOIR.fog }}>{tx.over}</p>
              <p className="mt-[0.6cqw] text-[max(11px,1.4cqw)]" style={{ color: NOIR.fog }}>{tx.oppWas}</p>
              <p className="font-clash font-bold uppercase leading-none text-[max(20px,3.8cqw)]">{strat.name[lang]}</p>
              <p className="mt-[1cqw] font-semibold text-[max(11px,1.6cqw)]">
                {tx.you} {totals[0]} {tx.years} · {tx.opp} {totals[1]} {tx.years}
              </p>
              <p className="text-[max(10px,1.3cqw)]" style={{ color: NOIR.fog }}>{verdict}</p>
            </OverCard>
          </>
        }
        round={`${tx.round} ${roundNo}`}
        roundNote={tx.unknownEnd}
        controls={
          phase === "over" ? (
            <GameButton variant="paper" onClick={restart} label={tx.playAgain} sub="↵" />
          ) : (
            <>
              <GameButton variant="ghost" onClick={() => choose("C")} disabled={phase !== "choose"} label={tx.silent} sub={`${tx.silentSub} · ←`} />
              <GameButton variant="accent" onClick={() => choose("D")} disabled={phase !== "choose"} label={tx.confess} sub={`${tx.confessSub} · →`} />
            </>
          )
        }
      />

      {history.length > 0 && (
        <div className="mt-5 flex flex-wrap items-center gap-1.5">
          <span className="mr-2 text-sm text-white/50">{tx.history}</span>
          {history.map((r, i) => (
            <div key={i} className="flex flex-col gap-1 p-1 rounded-md bg-white/5" title={`${i + 1}`}>
              {[r.you, r.opp].map((m, j) => (
                <span
                  key={j}
                  className="block w-3 h-3 rounded-full border"
                  style={{ background: m === "C" ? "transparent" : NOIR.accent, borderColor: m === "C" ? NOIR.paper : NOIR.accent }}
                />
              ))}
            </div>
          ))}
        </div>
      )}

      {phase === "over" && (
        <motion.div initial={{ opacity: 0, y: 8 }} animate={{ opacity: 1, y: 0 }} className="mt-5">
          <p className="text-white text-lg font-semibold">
            {strat.name[lang]} <span className="text-white/45 font-normal">· {tx.rounds(history.length)}</span>
          </p>
          <p className="mt-1 text-white/70 leading-relaxed">{strat.how[lang]}</p>
        </motion.div>
      )}

      {phase === "over" && (
        <Debrief
          sections={tx.debrief({
            rounds: history.length,
            youSilent: history.filter((r) => r.you === "C").length,
            oppSilent: history.filter((r) => r.opp === "C").length,
            you: totals[0],
            opp: totals[1],
            avg: metricOf(history),
            strat: strat.name[lang],
          })}
        />
      )}
      {phase === "over" && <PdDistribution value={metricOf(history)} />}

      <p className="mt-5 text-sm text-white/50 leading-relaxed">{tx.rules}</p>
    </div>
  );
}
