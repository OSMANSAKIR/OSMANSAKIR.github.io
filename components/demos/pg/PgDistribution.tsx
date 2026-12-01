"use client";

import { useEffect, useMemo, useState } from "react";
import { useLanguage } from "@/context/LanguageContext";
import DistributionChart, { type DistributionText } from "@/components/demos/noir/DistributionChart";
import { ENDOWMENT, fetchRealContributions, syntheticContributions } from "@/components/demos/pg/logic";
import { possessive, possessiveAblative } from "@/lib/trNumberSuffix";

function text(lang: "tr" | "en", synthetic: number, real: number): DistributionText {
  if (lang === "tr")
    return {
      title: "Diğer oyuncular arasında neredesin?",
      // above = players who gave more than you
      headline: (above) =>
        above >= 50
          ? `Oyuncuların %${above}'${possessive(above)} senden daha cömertti.`
          : `Oyuncuların %${100 - above}'${possessiveAblative(100 - above)} daha cömertsin.`,
      metric: "Tur başına ortalama katkı (jeton)",
      you: "Sen",
      low: "← daha az katkı",
      high: "daha çok katkı →",
      tip: (x, below) => `${x} jeton · oyuncuların %${below}'${possessive(below)} bundan az koydu`,
      source:
        real > 0
          ? `${real} gerçek oyuncu + ${synthetic} simülasyon oyuncusu.`
          : `Eğri şimdilik ${synthetic} simülasyon oyuncusundan oluşuyor; gerçek oyuncular eklendikçe güncellenecek.`,
    };
  return {
    title: "Where do you stand among other players?",
    headline: (above) =>
      above >= 50 ? `${above}% of players were more generous than you.` : `You were more generous than ${100 - above}% of players.`,
    metric: "Average contribution per round (coins)",
    you: "You",
    low: "← gave less",
    high: "gave more →",
    tip: (x, below) => `${x} coins · ${below}% of players gave less`,
    source:
      real > 0
        ? `${real} real players + ${synthetic} simulated players.`
        : `For now the curve is built from ${synthetic} simulated players; it will update as real players join.`,
  };
}

export default function PgDistribution({ value }: { value: number }) {
  const { lang } = useLanguage();
  const synthetic = useMemo(() => syntheticContributions(), []);
  const [real, setReal] = useState<number[]>([]);
  useEffect(() => {
    fetchRealContributions().then(setReal);
  }, []);
  const values = useMemo(() => [...synthetic, ...real], [synthetic, real]);

  return (
    <DistributionChart
      values={values}
      value={value}
      domain={[0, ENDOWMENT]}
      ticks={[0, 5, 10, 15, 20]}
      text={text(lang, synthetic.length, real.length)}
    />
  );
}
