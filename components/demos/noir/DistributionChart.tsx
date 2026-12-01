"use client";

import { useMemo, useRef, useState } from "react";
import { motion } from "framer-motion";
import { betterThan, density } from "@/components/demos/noir/stats";

// Validated pair on the black page (dataviz validator: all checks pass).
const CURVE = "#9B7FD4";
const YOU = "#DB6E52";

const W = 800;
const H = 260;
const PAD = { l: 12, r: 12, t: 46, b: 44 };
const PW = W - PAD.l - PAD.r;
const PH = H - PAD.t - PAD.b;
export interface DistributionText {
  title: string;
  /** Big sentence; gets the share of players strictly above `value` (0-100). */
  headline: (above: number) => string;
  metric: string;
  you: string;
  low: string;
  high: string;
  tip: (x: string, below: number) => string;
  source: string;
}

interface Props {
  values: number[];
  value: number;
  domain: [number, number];
  ticks: number[];
  text: DistributionText;
}

// Smooth density of all players' results with the visitor's own result
// marked on it. Single series → no legend box; the title names it.
export default function DistributionChart({ values, value, domain, ticks, text: tx }: Props) {
  const [X_MIN, X_MAX] = domain;
  const sx = (x: number) => PAD.l + ((x - X_MIN) / (X_MAX - X_MIN)) * PW;
  const pts = useMemo(() => density(values, X_MIN, X_MAX), [values, X_MIN, X_MAX]);
  const yMax = Math.max(...pts.map((p) => p.y));
  const sy = (y: number) => PAD.t + PH - (y / yMax) * PH;
  const line = pts.map((p, i) => `${i ? "L" : "M"}${sx(p.x).toFixed(1)} ${sy(p.y).toFixed(1)}`).join("");
  const area = `${line}L${sx(X_MAX)} ${PAD.t + PH}L${sx(X_MIN)} ${PAD.t + PH}Z`;

  const yAt = (x: number) => {
    const i = Math.round(((x - X_MIN) / (X_MAX - X_MIN)) * (pts.length - 1));
    return pts[Math.max(0, Math.min(pts.length - 1, i))].y;
  };
  const pct = betterThan(values, value);
  const youX = sx(value);
  const youY = sy(yAt(value));

  // Hover crosshair
  const svgRef = useRef<SVGSVGElement>(null);
  const [hoverX, setHoverX] = useState<number | null>(null);
  function onMove(e: React.PointerEvent) {
    const rect = svgRef.current!.getBoundingClientRect();
    const px = ((e.clientX - rect.left) / rect.width) * W;
    const x = Math.min(X_MAX, Math.max(X_MIN, X_MIN + ((px - PAD.l) / PW) * (X_MAX - X_MIN)));
    setHoverX(x);
  }
  const hoverShare = hoverX === null ? 0 : Math.round((values.filter((v) => v < hoverX).length / values.length) * 100);
  const tipLeft = hoverX === null ? 0 : (sx(hoverX) / W) * 100;

  return (
    <motion.section
      initial={{ opacity: 0, y: 10 }}
      animate={{ opacity: 1, y: 0 }}
      className="mt-8 rounded-[20px] border border-white/10 bg-white/[0.03] p-4 md:p-6"
    >
      <p className="text-sm text-white/55">{tx.title}</p>
      <p className="mt-1 text-xl md:text-2xl font-semibold text-white">
        {tx.headline(pct)}
      </p>

      <div className="relative mt-4">
        <svg
          ref={svgRef}
          viewBox={`0 0 ${W} ${H}`}
          className="w-full h-auto touch-none"
          role="img"
          aria-label={`${tx.metric}: ${tx.you} ${value.toFixed(2)}. ${tx.headline(pct)}`}
          onPointerMove={onMove}
          onPointerLeave={() => setHoverX(null)}
        >
          {/* recessive baseline + ticks */}
          <line x1={PAD.l} x2={W - PAD.r} y1={PAD.t + PH} y2={PAD.t + PH} stroke="rgba(255,255,255,0.18)" />
          {ticks.map((t) => (
            <text key={t} x={sx(t)} y={PAD.t + PH + 18} textAnchor="middle" fontSize="12" fill="rgba(255,255,255,0.45)">
              {t}
            </text>
          ))}
          <text x={PAD.l} y={H - 4} fontSize="12" fill="rgba(255,255,255,0.4)">{tx.low}</text>
          <text x={W - PAD.r} y={H - 4} fontSize="12" textAnchor="end" fill="rgba(255,255,255,0.4)">{tx.high}</text>

          <motion.path
            d={area}
            fill={CURVE}
            initial={{ opacity: 0 }}
            animate={{ opacity: 0.22 }}
            transition={{ duration: 0.8 }}
          />
          <motion.path
            d={line}
            fill="none"
            stroke={CURVE}
            strokeWidth={2}
            strokeLinejoin="round"
            initial={{ pathLength: 0 }}
            animate={{ pathLength: 1 }}
            transition={{ duration: 1.1, ease: "easeInOut" }}
          />

          {/* You */}
          <motion.g initial={{ opacity: 0 }} animate={{ opacity: 1 }} transition={{ delay: 1 }}>
            <line x1={youX} x2={youX} y1={youY} y2={PAD.t + PH} stroke={YOU} strokeWidth={2} />
            <circle cx={youX} cy={youY} r={7} fill={YOU} stroke="#000" strokeWidth={2} />
            <text
              x={youX}
              y={Math.max(16, youY - 14)}
              textAnchor={youX < 70 ? "start" : youX > W - 70 ? "end" : "middle"}
              fontSize="14"
              fontWeight="700"
              fill="#fff"
            >
              {tx.you} · {value.toFixed(2)}
            </text>
          </motion.g>

          {hoverX !== null && (
            <g pointerEvents="none">
              <line x1={sx(hoverX)} x2={sx(hoverX)} y1={PAD.t - 6} y2={PAD.t + PH} stroke="rgba(255,255,255,0.35)" strokeDasharray="3 3" />
              <circle cx={sx(hoverX)} cy={sy(yAt(hoverX))} r={4} fill={CURVE} stroke="#000" strokeWidth={2} />
            </g>
          )}
        </svg>

        {hoverX !== null && (
          <div
            className="pointer-events-none absolute top-0 -translate-x-1/2 whitespace-nowrap rounded-lg bg-white px-2.5 py-1 text-xs font-medium text-black shadow"
            style={{ left: `${Math.min(85, Math.max(15, tipLeft))}%` }}
          >
            {tx.tip(hoverX.toFixed(2), hoverShare)}
          </div>
        )}
      </div>

      <p className="mt-2 text-xs text-white/40">
        {tx.metric} · {tx.source}
      </p>
    </motion.section>
  );
}
