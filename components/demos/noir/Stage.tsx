"use client";

import type { CSSProperties, ReactNode } from "react";
import { AnimatePresence, motion } from "framer-motion";
import { GRAIN_URL, NOIR } from "@/components/demos/noir/theme";

// 16:9 game stage shared by the demos: scene on top, a round strip, and a
// control bar at the bottom. Everything inside sizes in cqw (percent of the
// stage width), so the layout shrinks as one piece on phones.
export function Stage({
  scene,
  round,
  roundNote,
  controls,
}: {
  scene: ReactNode;
  round: ReactNode;
  roundNote?: string;
  controls: ReactNode;
}) {
  return (
    <div
      className="relative w-full aspect-[16/9] overflow-hidden flex flex-col select-none [container-type:inline-size]"
      style={{
        borderRadius: "clamp(14px, 1.8vw, 32px)",
        // @ts-expect-error -- corner-shape isn't in TS CSS typings yet
        cornerShape: "squircle",
        color: NOIR.paper,
        background: NOIR.coal,
        boxShadow: `inset 0 0 0 1px ${NOIR.slate}`,
      }}
    >
      <div className="relative h-[68%] overflow-hidden">{scene}</div>

      <div
        className="h-[11%] flex items-center justify-center gap-[1.2cqw] border-t"
        style={{ background: NOIR.coal, borderColor: NOIR.slate }}
      >
        <AnimatePresence mode="popLayout">
          <motion.span
            key={String(round)}
            initial={{ y: "60%", opacity: 0 }}
            animate={{ y: 0, opacity: 1 }}
            exit={{ y: "-60%", opacity: 0 }}
            className="font-clash font-bold uppercase tracking-[0.16em] text-[max(12px,2.2cqw)]"
          >
            {round}
          </motion.span>
        </AnimatePresence>
        {roundNote && (
          <span className="hidden sm:inline text-[max(9px,1.15cqw)]" style={{ color: NOIR.fog }}>
            · {roundNote}
          </span>
        )}
      </div>

      <div className="h-[21%] flex gap-[1.4cqw] px-[2cqw] pb-[1.8cqw] pt-[0.4cqw]" style={{ background: NOIR.coal }}>
        {controls}
      </div>

      {/* Film grain over the whole stage */}
      <div
        aria-hidden
        className="pointer-events-none absolute inset-0 mix-blend-overlay"
        style={{ backgroundImage: GRAIN_URL, opacity: 0.22 }}
      />
    </div>
  );
}

type Variant = "ghost" | "accent" | "paper";

const VARIANT: Record<Variant, { bg: string; fg: string; border: string }> = {
  ghost: { bg: "transparent", fg: NOIR.paper, border: NOIR.paper },
  accent: { bg: NOIR.accent, fg: NOIR.light, border: NOIR.accent },
  paper: { bg: NOIR.paper, fg: NOIR.ink, border: NOIR.paper },
};

export function GameButton({
  variant,
  label,
  sub,
  onClick,
  disabled,
}: {
  variant: Variant;
  label: string;
  sub?: string;
  onClick: () => void;
  disabled?: boolean;
}) {
  const v = VARIANT[variant];
  return (
    <motion.button
      type="button"
      onClick={onClick}
      disabled={disabled}
      whileHover={disabled ? undefined : { y: -2 }}
      whileTap={disabled ? undefined : { y: 1, scale: 0.99 }}
      className="flex-1 h-full rounded-[1.2cqw] flex flex-col items-center justify-center border-[0.18cqw] transition-opacity disabled:opacity-35 disabled:cursor-not-allowed"
      style={{ background: v.bg, color: v.fg, borderColor: v.border }}
    >
      <span className="font-clash font-semibold uppercase tracking-[0.08em] leading-tight text-[max(11px,1.9cqw)]">
        {label}
      </span>
      {sub && <span className="hidden sm:block text-[max(9px,1.05cqw)] opacity-60">{sub}</span>}
    </motion.button>
  );
}

export function Scoreboard({
  side,
  label,
  value,
  unit,
  pos,
}: {
  side: "left" | "right";
  label: string;
  value: number;
  unit: string;
  /** Extra placement (top/bottom) inside the scene. */
  pos?: CSSProperties;
}) {
  return (
    <div
      className={`absolute ${side === "left" ? "left-[2.2cqw] text-left" : "right-[2.2cqw] text-right"}`}
      style={{ top: "5%", ...pos }}
    >
      <p className="uppercase tracking-[0.18em] text-[max(9px,1.1cqw)]" style={{ color: NOIR.fog }}>
        {label}
      </p>
      <p className="font-clash font-bold leading-none text-[max(16px,3.2cqw)]">
        <motion.span key={value} initial={{ scale: 1.3, color: NOIR.light }} animate={{ scale: 1 }} className="inline-block">
          {value}
        </motion.span>{" "}
        <span className="text-[max(10px,1.3cqw)] font-medium" style={{ color: NOIR.fog }}>
          {unit}
        </span>
      </p>
    </div>
  );
}

/** Speech-tag that pops up next to a character with its move. */
export function MoveTag({
  style,
  label,
  sub,
  accent,
}: {
  style: CSSProperties;
  label: string;
  sub?: string;
  accent?: boolean;
}) {
  return (
    <motion.div
      className="absolute flex flex-col items-center gap-[0.4cqw]"
      style={style}
      // Centering lives in the motion transform (a Tailwind translate would be overwritten).
      initial={{ opacity: 0, scale: 0.6, y: 8, x: "-50%" }}
      animate={{ opacity: 1, scale: 1, y: 0, x: "-50%" }}
      exit={{ opacity: 0, scale: 0.8, x: "-50%" }}
      transition={{ type: "spring", stiffness: 420, damping: 22 }}
    >
      <span
        className="px-[1.2cqw] py-[0.5cqw] font-clash font-semibold uppercase tracking-[0.06em] whitespace-nowrap text-[max(10px,1.45cqw)]"
        style={{
          background: accent ? NOIR.accent : NOIR.paper,
          color: accent ? NOIR.light : NOIR.ink,
          boxShadow: "0 0.4cqw 0 rgba(0,0,0,0.5)",
        }}
      >
        {label}
      </span>
      {sub && (
        <span className="font-semibold text-[max(10px,1.3cqw)]" style={{ color: NOIR.paper }}>
          {sub}
        </span>
      )}
    </motion.div>
  );
}

/** Dimmed overlay + centered card shown when a game ends. */
export function OverCard({ show, children }: { show: boolean; children: ReactNode }) {
  return (
    <AnimatePresence>
      {show && (
        <motion.div
          className="absolute inset-0 flex items-center justify-center"
          style={{ background: "rgba(8,8,10,0.72)", backdropFilter: "blur(2px)" }}
          initial={{ opacity: 0 }}
          animate={{ opacity: 1 }}
          exit={{ opacity: 0 }}
        >
          <motion.div
            initial={{ scale: 0.9, y: 10 }}
            animate={{ scale: 1, y: 0 }}
            className="text-center px-[3.2cqw] py-[2.2cqw] border"
            style={{ background: NOIR.ink, borderColor: NOIR.steel }}
          >
            {children}
          </motion.div>
        </motion.div>
      )}
    </AnimatePresence>
  );
}
