"use client";

import { useEffect, useMemo, useState } from "react";
import { useLanguage } from "@/context/LanguageContext";
import DistributionChart, { type DistributionText } from "@/components/demos/noir/DistributionChart";
import { fetchRealResults, syntheticResults } from "@/components/demos/pd/distribution";
import { possessive, possessiveAblative } from "@/lib/trNumberSuffix";

function text(lang: "tr" | "en", synthetic: number, real: number): DistributionText {
  if (lang === "tr")
    return {
      title: "Diğer oyuncular arasında neredesin?",
      // above = players with a heavier sentence than you
      headline: (above) =>
        above >= 50
          ? `Oyuncuların %${above}'${possessiveAblative(above)} daha az ceza aldın.`
          : `Oyuncuların %${100 - above}'${possessive(100 - above)} senden daha az ceza aldı.`,
      metric: "Tur başına ortalama ceza (yıl)",
      you: "Sen",
      low: "← daha az ceza",
      high: "daha çok ceza →",
      tip: (x, below) => `${x} yıl/tur · oyuncuların %${below}'${possessive(below)} bundan az ceza aldı`,
      source:
        real > 0
          ? `${real} gerçek oyuncu + ${synthetic} simülasyon oyuncusu.`
          : `Eğri şimdilik ${synthetic} simülasyon oyuncusundan oluşuyor; gerçek oyuncular eklendikçe güncellenecek.`,
    };
  return {
    title: "Where do you stand among other players?",
    headline: (above) =>
      above >= 50
        ? `You got a lighter sentence than ${above}% of players.`
        : `${100 - above}% of players got a lighter sentence than you.`,
    metric: "Average sentence per round (years)",
    you: "You",
    low: "← lighter sentence",
    high: "heavier sentence →",
    tip: (x, below) => `${x} yrs/round · ${below}% of players did better`,
    source:
      real > 0
        ? `${real} real players + ${synthetic} simulated players.`
        : `For now the curve is built from ${synthetic} simulated players; it will update as real players join.`,
  };
}

export default function PdDistribution({ value }: { value: number }) {
  const { lang } = useLanguage();
  const synthetic = useMemo(() => syntheticResults(), []);
  const [real, setReal] = useState<number[]>([]);
  useEffect(() => {
    fetchRealResults().then(setReal);
  }, []);
  const values = useMemo(() => [...synthetic, ...real], [synthetic, real]);

  return (
    <DistributionChart
      values={values}
      value={value}
      domain={[0, 3]}
      ticks={[0, 0.5, 1, 1.5, 2, 2.5, 3]}
      text={text(lang, synthetic.length, real.length)}
    />
  );
}
