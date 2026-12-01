"use client";

import { motion, useReducedMotion } from "framer-motion";
import Person, { PERSON_ASPECT, TABLE_TOP_Y, type Look, type Mood } from "@/components/demos/noir/Person";
import { NOIR, NoirDefs } from "@/components/demos/noir/theme";
import { ENDOWMENT, PLAYERS } from "@/components/demos/pg/logic";

// Back room: four players around one long table, the shared pot in the middle.
export const SCENE_W = 1600;
export const SCENE_H = 612;
const D = "pg";
const FLOOR_Y = 528;
const TABLE_Y = 470;
const PERSON_W = 300;
const PERSON_H = PERSON_W * PERSON_ASPECT;
const PERSON_Y = TABLE_Y - (TABLE_TOP_Y / 270) * PERSON_H;
const POT_X = 800;

/** Seat centers, left to right; seat 0 is the visitor. */
export const SEATS = [230, 610, 990, 1370];

const LOOKS: Look[] = [
  { hair: "messy", hairColor: NOIR.ink, outfit: "shirtTie", outfitColor: NOIR.paper },
  { hair: "bob", hairColor: NOIR.ink, outfit: "sweater", outfitColor: NOIR.slate, glasses: true },
  { hair: "bald", hairColor: NOIR.ink, outfit: "jacket", outfitColor: NOIR.char, stubble: true, scar: true },
  { hair: "slick", hairColor: NOIR.mid, outfit: "shirtTie", outfitColor: NOIR.fog },
];

interface Props {
  moods: Mood[];
  /** Coins each player has banked so far. */
  wallets: number[];
  /** Coins currently in the pot (0 between rounds). */
  pot: number;
  /** Render final state without entry animations (cover image). */
  still?: boolean;
}

export default function Scene({ moods, wallets, pot, still }: Props) {
  const reduced = useReducedMotion();
  const people = SEATS.map((cx, i) => ({
    cx,
    look: LOOKS[i],
    mood: moods[i] ?? "idle",
    shadow: (cx < POT_X ? "left" : "right") as "left" | "right",
    uid: `pg${i}`,
  }));

  return (
    <svg viewBox={`0 0 ${SCENE_W} ${SCENE_H}`} preserveAspectRatio="xMidYMid slice" className="absolute inset-0 w-full h-full" aria-hidden>
      <defs>
        <NoirDefs id={D} />
        <linearGradient id={`${D}-glass`} x1="0" x2="1">
          <stop offset="0%" stopColor={NOIR.light} stopOpacity="0.16" />
          <stop offset="45%" stopColor={NOIR.light} stopOpacity="0.04" />
          <stop offset="100%" stopColor={NOIR.light} stopOpacity="0.12" />
        </linearGradient>
      </defs>

      {/* Striped wallpaper, wainscoting, floor */}
      <rect width={SCENE_W} height={FLOOR_Y} fill={NOIR.char} />
      {[...Array(40)].map((_, i) => (
        <rect key={i} x={i * 40} width="14" height="360" fill={NOIR.slate} opacity="0.45" />
      ))}
      <rect y="356" width={SCENE_W} height={FLOOR_Y - 356} fill={NOIR.wood} />
      <rect y="352" width={SCENE_W} height="10" fill={NOIR.woodLight} stroke={NOIR.ink} strokeWidth="2" />
      {[...Array(10)].map((_, i) => (
        <rect key={i} x={20 + i * 160} y="382" width="120" height="120" fill="none" stroke={NOIR.ink} strokeWidth="2" opacity="0.5" />
      ))}
      <rect y={FLOOR_Y} width={SCENE_W} height={SCENE_H - FLOOR_Y} fill={NOIR.coal} />

      {/* Blind light from the right */}
      <g fill={NOIR.light} opacity="0.05">
        {[...Array(6)].map((_, i) => (
          <polygon key={i} points={`${1560 - i * 46},20 ${1532 - i * 46},20 ${1402 - i * 46},340 ${1430 - i * 46},340`} />
        ))}
      </g>

      {/* Framed paintings between the seats */}
      <Painting x={420} />
      <Painting x={1180} flip />

      {/* Smoke haze */}
      {[0, 1].map((i) => (
        <motion.path
          key={i}
          d={`M${300 + i * 700} 200 C${420 + i * 700} 150 ${560 + i * 700} 240 ${720 + i * 700} 180`}
          fill="none"
          stroke={NOIR.fog}
          strokeWidth="14"
          strokeLinecap="round"
          opacity="0.06"
          animate={reduced ? undefined : { x: [0, 40, 0] }}
          transition={{ duration: 12 + i * 3, repeat: Infinity, ease: "easeInOut" }}
        />
      ))}

      {people.map((p) => (
        <Person key={p.uid} part="body" x={p.cx - PERSON_W / 2} y={PERSON_Y} width={PERSON_W} defs={D} {...p} />
      ))}

      {/* Long table */}
      <g stroke={NOIR.ink} strokeWidth="3">
        <rect x="20" y={TABLE_Y - 6} width="1560" height="16" rx="3" fill={NOIR.woodLight} />
        <rect x="34" y={TABLE_Y + 10} width="1532" height={SCENE_H - TABLE_Y} fill={NOIR.wood} />
        <line x1="34" y1={TABLE_Y + 24} x2="1566" y2={TABLE_Y + 24} strokeWidth="1.5" opacity="0.5" />
      </g>

      {SEATS.map((cx, i) => (
        <CoinStack key={i} x={cx < POT_X ? cx - 100 : cx + 100} y={TABLE_Y} coins={wallets[i] ?? 0} />
      ))}
      <Pot pot={pot} still={still} />

      {people.map((p) => (
        <Person key={`${p.uid}-h`} part="hands" x={p.cx - PERSON_W / 2} y={PERSON_Y} width={PERSON_W} defs={D} {...p} />
      ))}

      {/* Billiard-style lamp over the pot */}
      <line x1={POT_X - 220} y1="0" x2={POT_X - 220} y2="62" stroke={NOIR.ink} strokeWidth="3" />
      <line x1={POT_X + 220} y1="0" x2={POT_X + 220} y2="62" stroke={NOIR.ink} strokeWidth="3" />
      <path d={`M${POT_X - 300} 104 L${POT_X - 250} 60 L${POT_X + 250} 60 L${POT_X + 300} 104 Z`} fill={NOIR.steel} stroke={NOIR.ink} strokeWidth="3" />
      <rect x={POT_X - 296} y="102" width="592" height="8" fill={NOIR.light} />
      <polygon points={`${POT_X - 296},110 ${POT_X + 296},110 ${POT_X + 760},${FLOOR_Y} ${POT_X - 760},${FLOOR_Y}`} fill={`url(#${D}-lamp)`} />
      <ellipse cx={POT_X} cy={TABLE_Y + 6} rx="700" ry="30" fill={`url(#${D}-pool)`} />
      <rect width={SCENE_W} height={SCENE_H} fill={`url(#${D}-vignette)`} />
    </svg>
  );
}

function Painting({ x, flip }: { x: number; flip?: boolean }) {
  return (
    <g transform={flip ? `translate(${2 * x} 0) scale(-1 1)` : undefined}>
      <rect x={x - 70} y="120" width="140" height="100" fill={NOIR.coal} stroke={NOIR.woodLight} strokeWidth="8" />
      <circle cx={x + 30} cy="148" r="14" fill={NOIR.paper} opacity="0.8" />
      <path d={`M${x - 66} 196 Q${x - 30} 180 ${x} 194 T${x + 66} 190 L${x + 66} 216 L${x - 66} 216 Z`} fill={NOIR.steel} />
      <path d={`M${x - 20} 196 l14 -30 l14 30 Z`} fill={NOIR.ink} />
    </g>
  );
}

// Bank in front of each player: one disc per ENDOWMENT coins, capped.
function CoinStack({ x, y, coins }: { x: number; y: number; coins: number }) {
  const discs = Math.min(14, Math.ceil(coins / ENDOWMENT));
  return (
    <g stroke={NOIR.ink} strokeWidth="2">
      {[...Array(discs)].map((_, i) => (
        <motion.g key={i} initial={{ opacity: 0, y: -12 }} animate={{ opacity: 1, y: 0 }}>
          <ellipse cx={x} cy={y - 2 - i * 7} rx="22" ry="6" fill={i % 2 ? NOIR.fog : NOIR.paper} />
        </motion.g>
      ))}
    </g>
  );
}

// Glass jar on the table; the coin level shows this round's pot.
function Pot({ pot, still }: { pot: number; still?: boolean }) {
  const maxPot = ENDOWMENT * PLAYERS;
  const level = (pot / maxPot) * 104;
  return (
    <g>
      <ellipse cx={POT_X} cy={TABLE_Y} rx="70" ry="9" fill="#000" opacity="0.4" />
      <clipPath id={`${D}-jar`}>
        <path d={`M${POT_X - 56} ${TABLE_Y - 2} L${POT_X - 56} ${TABLE_Y - 110} Q${POT_X - 56} ${TABLE_Y - 124} ${POT_X - 40} ${TABLE_Y - 126} L${POT_X + 40} ${TABLE_Y - 126} Q${POT_X + 56} ${TABLE_Y - 124} ${POT_X + 56} ${TABLE_Y - 110} L${POT_X + 56} ${TABLE_Y - 2} Z`} />
      </clipPath>
      <g clipPath={`url(#${D}-jar)`}>
        <motion.rect
          x={POT_X - 60}
          width="120"
          fill={NOIR.paper}
          opacity="0.85"
          // attrY = the SVG y attribute (plain `y` would become a CSS transform)
          initial={still ? false : { attrY: TABLE_Y - 2, height: 0 }}
          animate={{ attrY: TABLE_Y - 2 - level, height: level }}
          transition={{ type: "spring", stiffness: 120, damping: 18 }}
        />
        <motion.g initial={still ? false : { y: 0 }} animate={{ y: -level }} transition={{ type: "spring", stiffness: 120, damping: 18 }}>
          {[-36, -12, 12, 36].map((dx) => (
            <ellipse key={dx} cx={POT_X + dx} cy={TABLE_Y - 2} rx="13" ry="4" fill={NOIR.fog} stroke={NOIR.ink} strokeWidth="1.5" />
          ))}
        </motion.g>
      </g>
      <path
        d={`M${POT_X - 56} ${TABLE_Y - 2} L${POT_X - 56} ${TABLE_Y - 110} Q${POT_X - 56} ${TABLE_Y - 124} ${POT_X - 40} ${TABLE_Y - 126} L${POT_X + 40} ${TABLE_Y - 126} Q${POT_X + 56} ${TABLE_Y - 124} ${POT_X + 56} ${TABLE_Y - 110} L${POT_X + 56} ${TABLE_Y - 2} Z`}
        fill={`url(#${D}-glass)`}
        stroke={NOIR.paper}
        strokeWidth="3"
        opacity="0.9"
      />
      <rect x={POT_X - 44} y={TABLE_Y - 140} width="88" height="16" rx="4" fill={NOIR.steel} stroke={NOIR.ink} strokeWidth="2.5" />
      <line x1={POT_X - 40} y1={TABLE_Y - 100} x2={POT_X - 40} y2={TABLE_Y - 30} stroke={NOIR.light} strokeWidth="5" opacity="0.25" strokeLinecap="round" />
      {/* "× 1.6" label tied to the jar */}
      <rect x={POT_X - 34} y={TABLE_Y - 72} width="68" height="30" fill={NOIR.ink} stroke={NOIR.paper} strokeWidth="2" />
      <text x={POT_X} y={TABLE_Y - 51} textAnchor="middle" fontSize="20" fontWeight="700" fill={NOIR.paper} fontFamily="monospace">
        ×1.6
      </text>
    </g>
  );
}
