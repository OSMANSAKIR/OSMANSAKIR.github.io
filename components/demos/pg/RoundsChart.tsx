"use client";

import { useState } from "react";
import { motion } from "framer-motion";
import { useLanguage } from "@/context/LanguageContext";
import { ENDOWMENT, PLAYERS, potOf, type RoundResult } from "@/components/demos/pg/logic";

// Same validated pair as the distribution chart (dataviz validator: pass).
const YOU = "#DB6E52";
const OTHERS = "#9B7FD4";

const W = 800;
const H = 250;
const PAD = { l: 34, r: 92, t: 20, b: 34 };
const PW = W - PAD.l - PAD.r;
const PH = H - PAD.t - PAD.b;

const T = {
  tr: { title: "Turlara göre katkı", you: "Sen", others: "Diğerleri (ort.)", round: "Tur", coins: "jeton" },
  en: { title: "Contribution by round", you: "You", others: "Others (avg.)", round: "Round", coins: "coins" },
};

// Two series → legend always present, plus direct labels at the line ends.
export default function RoundsChart({ history }: { history: RoundResult[] }) {
  const { lang } = useLanguage();
  const tx = T[lang];
  const n = history.length;
  const sx = (i: number) => PAD.l + (n === 1 ? PW / 2 : (i / (n - 1)) * PW);
  const sy = (v: number) => PAD.t + PH - (v / ENDOWMENT) * PH;

  const you = history.map((r) => r[0]);
  const others = history.map((r) => (potOf(r) - r[0]) / (PLAYERS - 1));
  const path = (vals: number[]) => vals.map((v, i) => `${i ? "L" : "M"}${sx(i).toFixed(1)} ${sy(v).toFixed(1)}`).join("");

  const [hover, setHover] = useState<number | null>(null);

  const series = [
    { key: "you", label: tx.you, color: YOU, vals: you },
    { key: "others", label: tx.others, color: OTHERS, vals: others },
  ];

  return (
    <motion.section
      initial={{ opacity: 0, y: 10 }}
      animate={{ opacity: 1, y: 0 }}
      className="mt-8 rounded-[20px] border border-white/10 bg-white/[0.03] p-4 md:p-6"
    >
      <div className="flex flex-wrap items-center justify-between gap-3">
        <p className="text-sm text-white/55">{tx.title}</p>
        <div className="flex gap-4 text-sm text-white/75">
          {series.map((s) => (
            <span key={s.key} className="flex items-center gap-2">
              <span className="block w-4 h-[3px] rounded-full" style={{ background: s.color }} />
              {s.label}
            </span>
          ))}
        </div>
      </div>

      <div className="relative mt-3">
        <svg viewBox={`0 0 ${W} ${H}`} className="w-full h-auto" role="img" aria-label={`${tx.title}: ${tx.you} ${you.join(", ")}`}>
          {[0, 5, 10, 15, 20].map((v) => (
            <g key={v}>
              <line x1={PAD.l} x2={W - PAD.r} y1={sy(v)} y2={sy(v)} stroke="rgba(255,255,255,0.08)" />
              <text x={PAD.l - 8} y={sy(v) + 4} textAnchor="end" fontSize="11" fill="rgba(255,255,255,0.45)">
                {v}
              </text>
            </g>
          ))}
          {history.map((_, i) => (
            <text key={i} x={sx(i)} y={H - 10} textAnchor="middle" fontSize="11" fill="rgba(255,255,255,0.45)">
              {i + 1}
            </text>
          ))}

          {hover !== null && <line x1={sx(hover)} x2={sx(hover)} y1={PAD.t} y2={PAD.t + PH} stroke="rgba(255,255,255,0.3)" strokeDasharray="3 3" />}

          {series.map((s) => (
            <g key={s.key}>
              <motion.path
                d={path(s.vals)}
                fill="none"
                stroke={s.color}
                strokeWidth={2}
                strokeLinejoin="round"
                initial={{ pathLength: 0 }}
                animate={{ pathLength: 1 }}
                transition={{ duration: 1 }}
              />
              {s.vals.map((v, i) => (
                <circle key={i} cx={sx(i)} cy={sy(v)} r={hover === i ? 6 : 4.5} fill={s.color} stroke="#000" strokeWidth={2} />
              ))}
              <text x={sx(n - 1) + 12} y={sy(s.vals[n - 1]) + 4} fontSize="12" fontWeight="600" fill="rgba(255,255,255,0.85)">
                {s.label}
              </text>
            </g>
          ))}

          {/* Per-round hit targets, wider than the marks */}
          {history.map((_, i) => (
            <rect
              key={i}
              x={sx(i) - PW / Math.max(1, n - 1) / 2}
              y={PAD.t}
              width={PW / Math.max(1, n - 1)}
              height={PH}
              fill="transparent"
              onPointerEnter={() => setHover(i)}
              onPointerLeave={() => setHover(null)}
            />
          ))}
        </svg>

        {hover !== null && (
          <div
            className="pointer-events-none absolute top-0 -translate-x-1/2 whitespace-nowrap rounded-lg bg-white px-2.5 py-1 text-xs font-medium text-black shadow"
            style={{ left: `${Math.min(85, Math.max(15, (sx(hover) / W) * 100))}%` }}
          >
            {tx.round} {hover + 1} · {tx.you} {you[hover]} · {tx.others} {others[hover].toFixed(1)} {tx.coins}
          </div>
        )}
      </div>
    </motion.section>
  );
}
