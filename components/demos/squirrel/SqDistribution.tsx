"use client";

import { useEffect, useMemo, useState } from "react";
import { useLanguage } from "@/context/LanguageContext";
import DistributionChart, { type DistributionText } from "@/components/demos/noir/DistributionChart";
import { fetchRealTimes, syntheticTimes } from "@/components/demos/squirrel/results";
import { possessive, possessiveAblative } from "@/lib/trNumberSuffix";

function text(lang: "tr" | "en", synthetic: number, real: number): DistributionText {
  if (lang === "tr")
    return {
      title: "Diğer oyuncular arasında neredesin?",
      // above = players who took longer than you
      headline: (above) =>
        above >= 50
          ? `Oyuncuların %${above}'${possessiveAblative(above)} daha hızlı bitirdin.`
          : `Oyuncuların %${100 - above}'${possessive(100 - above)} senden daha hızlı bitirdi.`,
      metric: "Bitiş süresi (dakika)",
      you: "Sen",
      low: "← daha hızlı",
      high: "daha yavaş →",
      tip: (x, below) => `${x} dk · oyuncuların %${below}'${possessive(below)} bundan hızlı bitirdi`,
      source:
        real > 0
          ? `${real} gerçek oyuncu + ${synthetic} simülasyon oyuncusu.`
          : `Eğri şimdilik ${synthetic} simülasyon oyuncusundan oluşuyor; gerçek oyuncular eklendikçe güncellenecek.`,
    };
  return {
    title: "Where do you stand among other players?",
    headline: (above) =>
      above >= 50 ? `You finished faster than ${above}% of players.` : `${100 - above}% of players finished faster than you.`,
    metric: "Finish time (minutes)",
    you: "You",
    low: "← faster",
    high: "slower →",
    tip: (x, below) => `${x} min · ${below}% of players were faster`,
    source:
      real > 0
        ? `${real} real players + ${synthetic} simulated players.`
        : `For now the curve is built from ${synthetic} simulated players; it will update as real players join.`,
  };
}

export default function SqDistribution({ value }: { value: number }) {
  const { lang } = useLanguage();
  const synthetic = useMemo(() => syntheticTimes(), []);
  const [real, setReal] = useState<number[]>([]);
  useEffect(() => {
    fetchRealTimes().then(setReal);
  }, []);
  const values = useMemo(() => [...synthetic, ...real], [synthetic, real]);

  return (
    <DistributionChart
      values={values}
      value={Math.min(value, 30)}
      domain={[0, 30]}
      ticks={[0, 5, 10, 15, 20, 25, 30]}
      text={text(lang, synthetic.length, real.length)}
    />
  );
}
