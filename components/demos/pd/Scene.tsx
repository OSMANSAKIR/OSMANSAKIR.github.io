"use client";

import { motion, useReducedMotion } from "framer-motion";
import Person, { PERSON_ASPECT, TABLE_TOP_Y, type Look, type Mood } from "@/components/demos/noir/Person";
import { NOIR, NoirDefs } from "@/components/demos/noir/theme";

// Two interrogation rooms side by side (1600 × 612 scene units ≈ the stage's
// top 68%). One SVG so it scales as a unit and doubles as the cover image.
export const SCENE_W = 1600;
export const SCENE_H = 612;
const D = "pd";
const FLOOR_Y = 524;
const TABLE_Y = 466;

const PERSON_W = 360;
const PERSON_H = PERSON_W * PERSON_ASPECT;
const PERSON_Y = TABLE_Y - (TABLE_TOP_Y / 270) * PERSON_H;

const YOU: Look = { hair: "messy", hairColor: NOIR.ink, outfit: "shirtTie", outfitColor: NOIR.paper, cuffed: true };
const OPP: Look = {
  hair: "buzz",
  hairColor: NOIR.mid,
  outfit: "jacket",
  outfitColor: NOIR.char,
  stubble: true,
  scar: true,
  cuffed: true,
};

interface Props {
  youMood: Mood;
  oppMood: Mood;
  /** Rounds served so far — scratched on the wall as tally marks. */
  tally: number;
}

export default function Scene({ youMood, oppMood, tally }: Props) {
  const people = [
    { cx: 400, look: YOU, mood: youMood, shadow: "left" as const, uid: "you" },
    { cx: 1200, look: OPP, mood: oppMood, shadow: "right" as const, uid: "opp" },
  ];
  return (
    <svg viewBox={`0 0 ${SCENE_W} ${SCENE_H}`} preserveAspectRatio="xMidYMid slice" className="absolute inset-0 w-full h-full" aria-hidden>
      <defs>
        <NoirDefs id={D} />
      </defs>

      {/* Concrete wall + floor */}
      <rect width={SCENE_W} height={FLOOR_Y} fill={NOIR.char} />
      <rect width={SCENE_W} height={FLOOR_Y} fill={`url(#${D}-concrete)`} />
      <rect y={FLOOR_Y} width={SCENE_W} height={SCENE_H - FLOOR_Y} fill={NOIR.coal} />
      <rect y={FLOOR_Y - 8} width={SCENE_W} height="10" fill={NOIR.slate} />
      {[...Array(17)].map((_, i) => (
        <line key={i} x1={i * 100} y1={FLOOR_Y + 2} x2={i * 100 + (i * 100 - 800) * 0.2} y2={SCENE_H} stroke={NOIR.slate} strokeWidth="2" />
      ))}

      <Room cx={400} mirrorX={630} clockX={140} tallyX={60} tally={tally} />
      <g transform={`translate(${SCENE_W} 0) scale(-1 1)`}>
        <Room cx={400} mirrorX={630} clockX={140} tallyX={60} tally={tally} mirrored />
      </g>

      {/* Dividing wall — the two suspects can't talk */}
      <rect x="780" width="40" height={SCENE_H} fill={NOIR.slate} />
      <rect x="780" width="4" height={SCENE_H} fill={NOIR.steel} />
      <rect x="814" width="6" height={SCENE_H} fill={NOIR.coal} />
      {[70, 190, 310, 430, 560].map((y) => (
        <g key={y} fill={NOIR.mid}>
          <circle cx="792" cy={y} r="3.5" />
          <circle cx="806" cy={y} r="3.5" />
        </g>
      ))}

      {people.map((p) => (
        <Person key={p.uid} part="body" x={p.cx - PERSON_W / 2} y={PERSON_Y} width={PERSON_W} defs={D} {...p} />
      ))}

      {[400, 1200].map((cx) => (
        <Table key={cx} cx={cx} />
      ))}
      <Ashtray x={560} y={TABLE_Y} />
      <Coffee x={1030} y={TABLE_Y} />

      {people.map((p) => (
        <Person key={`${p.uid}-h`} part="hands" x={p.cx - PERSON_W / 2} y={PERSON_Y} width={PERSON_W} defs={D} {...p} />
      ))}

      {[400, 1200].map((cx) => (
        <LampLight key={cx} cx={cx} />
      ))}
      <rect width={SCENE_W} height={SCENE_H} fill={`url(#${D}-vignette)`} />
    </svg>
  );
}

function Room({
  cx,
  mirrorX,
  clockX,
  tallyX,
  tally,
  mirrored,
}: {
  cx: number;
  mirrorX: number;
  clockX: number;
  tallyX: number;
  tally: number;
  mirrored?: boolean;
}) {
  const reduced = useReducedMotion();
  return (
    <g>
      {/* Light through venetian blinds, slanting across the wall */}
      <g fill={NOIR.light} opacity="0.055">
        {[...Array(6)].map((_, i) => (
          <polygon key={i} points={`${40 + i * 46},30 ${68 + i * 46},30 ${198 + i * 46},420 ${170 + i * 46},420`} />
        ))}
      </g>

      {/* One-way mirror */}
      <rect x={mirrorX - 110} y="70" width="220" height="170" fill={`url(#${D}-mirror)`} stroke={NOIR.steel} strokeWidth="8" />
      <g stroke={NOIR.light} opacity="0.08" strokeWidth="10">
        <line x1={mirrorX - 70} y1="236" x2={mirrorX + 10} y2="74" />
        <line x1={mirrorX - 30} y1="236" x2={mirrorX + 30} y2="114" />
      </g>

      {/* Wall clock — same time in both rooms: they decide simultaneously */}
      <g transform={`translate(${clockX} 120)`}>
        <circle r="42" fill={NOIR.paper} stroke={NOIR.steel} strokeWidth="6" />
        {[...Array(12)].map((_, i) => (
          <line key={i} x1="0" y1="-34" x2="0" y2={i % 3 ? -30 : -27} stroke={NOIR.ink} strokeWidth={i % 3 ? 1.5 : 3} transform={`rotate(${i * 30})`} />
        ))}
        <line x1="0" y1="0" x2="0" y2="-20" stroke={NOIR.ink} strokeWidth="4" strokeLinecap="round" transform={`rotate(${mirrored ? -110 : 110})`} />
        <line x1="0" y1="0" x2="0" y2="-29" stroke={NOIR.ink} strokeWidth="3" strokeLinecap="round" transform={`rotate(${mirrored ? -240 : 240})`} />
        <motion.line
          x1="0"
          y1="6"
          x2="0"
          y2="-32"
          stroke={NOIR.accent}
          strokeWidth="1.5"
          animate={reduced ? undefined : { rotate: mirrored ? [0, -360] : [0, 360] }}
          transition={{ duration: 60, repeat: Infinity, ease: "linear" }}
          style={{ transformOrigin: "0px 0px" }}
        />
        <circle r="3" fill={NOIR.ink} />
      </g>

      <Tally x={tallyX} y={222} count={tally} />

      {/* Lamp fixture (light cone drawn later, over everything) */}
      <line x1={cx} y1="0" x2={cx} y2="96" stroke={NOIR.ink} strokeWidth="3" />
      <path d={`M${cx - 54} 136 L${cx - 22} 96 L${cx + 22} 96 L${cx + 54} 136 Z`} fill={NOIR.steel} stroke={NOIR.ink} strokeWidth="3" />
      <path d={`M${cx - 18} 100 L${cx - 40} 130`} stroke={NOIR.fog} strokeWidth="2" opacity="0.5" />
      <ellipse cx={cx} cy="137" rx="50" ry="7" fill={NOIR.light} />
    </g>
  );
}

function LampLight({ cx }: { cx: number }) {
  return (
    <g pointerEvents="none">
      <polygon points={`${cx - 50},138 ${cx + 50},138 ${cx + 300},${FLOOR_Y} ${cx - 300},${FLOOR_Y}`} fill={`url(#${D}-lamp)`} />
      <ellipse cx={cx} cy={TABLE_Y + 6} rx="230" ry="26" fill={`url(#${D}-pool)`} />
    </g>
  );
}

function Table({ cx }: { cx: number }) {
  return (
    <g stroke={NOIR.ink} strokeWidth="3" strokeLinejoin="round">
      <rect x={cx - 240} y={TABLE_Y - 6} width="480" height="16" rx="3" fill={NOIR.woodLight} />
      <rect x={cx - 228} y={TABLE_Y + 10} width="456" height={SCENE_H - TABLE_Y} fill={NOIR.wood} />
      <line x1={cx - 228} y1={TABLE_Y + 24} x2={cx + 228} y2={TABLE_Y + 24} strokeWidth="1.5" opacity="0.5" />
      <line x1={cx - 236} y1={TABLE_Y - 4} x2={cx + 236} y2={TABLE_Y - 4} stroke={NOIR.fog} strokeWidth="1.5" opacity="0.4" />
    </g>
  );
}

function Ashtray({ x, y }: { x: number; y: number }) {
  const reduced = useReducedMotion();
  return (
    <g>
      <ellipse cx={x} cy={y - 2} rx="30" ry="9" fill={NOIR.steel} stroke={NOIR.ink} strokeWidth="2.5" />
      <ellipse cx={x} cy={y - 4} rx="20" ry="5" fill={NOIR.coal} />
      <line x1={x - 4} y1={y - 6} x2={x + 34} y2={y - 14} stroke={NOIR.light} strokeWidth="5" strokeLinecap="round" />
      <circle cx={x + 35} cy={y - 14} r="3" fill={NOIR.accent} />
      <motion.path
        d={`M${x + 36} ${y - 20} C${x + 26} ${y - 44} ${x + 50} ${y - 60} ${x + 38} ${y - 90} C${x + 30} ${y - 110} ${x + 50} ${y - 124} ${x + 42} ${y - 146}`}
        fill="none"
        stroke={NOIR.fog}
        strokeWidth="3"
        strokeLinecap="round"
        animate={reduced ? { opacity: 0.35 } : { opacity: [0.15, 0.45, 0.15], x: [0, 6, 0] }}
        transition={{ duration: 4, repeat: Infinity, ease: "easeInOut" }}
      />
    </g>
  );
}

function Coffee({ x, y }: { x: number; y: number }) {
  const reduced = useReducedMotion();
  return (
    <g stroke={NOIR.ink} strokeWidth="2.5">
      <ellipse cx={x} cy={y} rx="28" ry="7" fill={NOIR.steel} />
      <path d={`M${x - 18} ${y - 34} L${x - 15} ${y - 2} L${x + 15} ${y - 2} L${x + 18} ${y - 34} Z`} fill={NOIR.paper} />
      <path d={`M${x + 18} ${y - 28} C${x + 32} ${y - 28} ${x + 32} ${y - 10} ${x + 16} ${y - 10}`} fill="none" />
      <ellipse cx={x} cy={y - 34} rx="18" ry="4" fill={NOIR.wood} />
      <motion.path
        d={`M${x - 4} ${y - 42} C${x - 12} ${y - 60} ${x + 6} ${y - 70} ${x - 2} ${y - 88}`}
        fill="none"
        stroke={NOIR.fog}
        strokeWidth="2.5"
        strokeLinecap="round"
        animate={reduced ? { opacity: 0.3 } : { opacity: [0.1, 0.4, 0.1], y: [0, -6, 0] }}
        transition={{ duration: 3.4, repeat: Infinity, ease: "easeInOut" }}
      />
    </g>
  );
}

// Scratched tally: four strokes and a slash per group, four groups a row.
function Tally({ x, y, count }: { x: number; y: number; count: number }) {
  const groups = Math.ceil(count / 5);
  return (
    <g stroke={NOIR.paper} strokeWidth="3.5" strokeLinecap="round" opacity="0.4">
      {[...Array(groups)].map((_, g) => {
        const gx = x + (g % 4) * 54;
        const gy = y + Math.floor(g / 4) * 58;
        const inGroup = Math.min(5, count - g * 5);
        return (
          <g key={g}>
            {[...Array(Math.min(4, inGroup))].map((_, i) => (
              <line key={i} x1={gx + i * 10} y1={gy} x2={gx + i * 10 + 2} y2={gy + 40} />
            ))}
            {inGroup === 5 && <line x1={gx - 6} y1={gy + 32} x2={gx + 40} y2={gy + 8} />}
          </g>
        );
      })}
    </g>
  );
}
