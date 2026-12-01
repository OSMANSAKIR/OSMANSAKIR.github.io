"use client";

import type { ReactElement } from "react";
import { motion, useReducedMotion } from "framer-motion";
import { NOIR } from "@/components/demos/noir/theme";

export type Mood = "idle" | "happy" | "sad" | "smug" | "angry";

export interface Look {
  hair: "messy" | "buzz" | "slick" | "bob" | "bald";
  hairColor: string;
  outfit: "shirtTie" | "jacket" | "sweater";
  outfitColor: string;
  stubble?: boolean;
  scar?: boolean;
  glasses?: boolean;
  cuffed?: boolean;
}

interface Props {
  /** Placement inside the parent scene <svg>, in scene units. */
  x: number;
  y: number;
  width: number;
  look: Look;
  mood: Mood;
  /** Prefix of the scene's NoirDefs ids (for hatch patterns). */
  defs: string;
  /** Which side of the face falls into shadow. */
  shadow: "left" | "right";
  /** Bodies are drawn behind the table, hands in front of it. */
  part: "body" | "hands";
  /** Unique key for clip-path ids. */
  uid: string;
}

// Character box: 260 × 270, face centered on x = 130, table top at y = 222.
const VB_W = 260;
const VB_H = 270;
export const PERSON_ASPECT = VB_H / VB_W;
export const TABLE_TOP_Y = 222;

const { ink: INK, paper: SKIN, light: WHITE } = NOIR;

const HEAD =
  "M88 90 C88 52 108 38 130 38 C152 38 172 52 172 90 C172 118 165 138 152 149 C144 156 116 156 108 149 C95 138 88 118 88 90 Z";
const JAW = "M92 112 C96 132 104 144 112 150 C120 156 140 156 148 150 C156 144 164 132 168 112 C160 128 146 140 130 140 C114 140 100 128 92 112 Z";
const TORSO = "M58 284 C58 204 72 178 102 168 L116 162 L144 162 L158 168 C188 178 202 204 202 284 Z";

const BROWS: Record<Mood, [string, string]> = {
  idle: ["M101 84 Q112 79 124 83", "M136 83 Q148 79 159 84"],
  happy: ["M101 81 Q112 75 124 80", "M136 80 Q148 75 159 81"],
  sad: ["M101 82 Q113 82 124 77", "M136 77 Q147 82 159 82"],
  smug: ["M101 85 Q112 82 124 85", "M136 81 Q148 72 159 78"],
  angry: ["M101 79 Q113 82 125 89", "M135 89 Q147 82 159 79"],
};

// Upper-lid cover per mood: [left eye, right eye] y of the lid's lowest point.
const LIDS: Record<Mood, [number, number]> = {
  idle: [90, 90],
  happy: [90, 90],
  sad: [94, 94],
  smug: [95, 93],
  angry: [93, 93],
};

const MOUTH: Record<Mood, ReactElement> = {
  idle: (
    <>
      <path d="M119 133 Q130 135 141 133" />
      <path d="M124 139 Q130 141 136 139" strokeWidth="1.5" opacity="0.5" />
    </>
  ),
  happy: (
    <path d="M116 129 Q130 146 144 129 Q130 135 116 129 Z" fill={INK} />
  ),
  sad: <path d="M119 138 Q130 130 141 138" />,
  smug: (
    <>
      <path d="M118 135 Q133 138 145 128" />
      <path d="M145 128 l3 -2" />
    </>
  ),
  angry: (
    <>
      <path d="M118 131 L142 131 L140 138 L120 138 Z" fill={WHITE} />
      <path d="M124 131 V138 M130 131 V138 M136 131 V138" strokeWidth="1.5" />
    </>
  ),
};

function Hair({ look, defs }: { look: Look; defs: string }) {
  const c = look.hairColor;
  switch (look.hair) {
    case "messy":
      return (
        <g>
          <path d="M86 94 C78 56 100 28 132 28 C164 28 184 54 175 94 C171 76 160 66 146 63 C136 57 120 57 108 63 C98 68 90 80 86 94 Z" fill={c} stroke={INK} strokeWidth="2.5" />
          <path d="M110 62 C104 74 110 82 120 86 C116 76 118 68 124 62 Z" fill={c} stroke={INK} strokeWidth="2" />
          <g stroke={WHITE} strokeWidth="1.6" opacity="0.28" fill="none" strokeLinecap="round">
            <path d="M104 40 C116 34 130 33 142 36" />
            <path d="M96 52 C108 44 124 42 138 44" />
            <path d="M150 42 C160 48 166 56 168 66" />
          </g>
        </g>
      );
    case "buzz":
      return (
        <g>
          <path d="M89 86 C89 54 108 40 130 40 C152 40 171 54 171 86 C164 70 150 62 130 61 C110 62 96 70 89 86 Z" fill={c} stroke={INK} strokeWidth="2.5" />
          <path d="M89 86 C89 54 108 40 130 40 C152 40 171 54 171 86 C164 70 150 62 130 61 C110 62 96 70 89 86 Z" fill={`url(#${defs}-cross)`} opacity="0.35" />
        </g>
      );
    case "slick":
      return (
        <g>
          <path d="M87 90 C82 52 104 32 132 32 C160 32 180 52 173 90 C170 70 160 58 140 56 C122 54 100 60 87 90 Z" fill={c} stroke={INK} strokeWidth="2.5" />
          <g stroke={WHITE} strokeWidth="1.4" opacity="0.3" fill="none">
            <path d="M100 56 C116 44 140 42 160 52" />
            <path d="M96 66 C114 52 140 50 166 62" />
          </g>
        </g>
      );
    case "bob":
      return (
        <path
          d="M80 104 C74 54 102 30 130 30 C160 30 186 54 180 104 L178 146 C170 154 162 146 164 124 C162 90 150 66 130 64 C110 66 98 90 96 124 C98 146 90 154 82 146 Z"
          fill={c}
          stroke={INK}
          strokeWidth="2.5"
        />
      );
    default:
      return <path d="M108 50 Q120 44 134 46" stroke={WHITE} strokeWidth="3" opacity="0.5" fill="none" strokeLinecap="round" />;
  }
}

function Outfit({ look, defs, shadow }: { look: Look; defs: string; shadow: "left" | "right" }) {
  const c = look.outfitColor;
  const sideShade = shadow === "left" ? "M58 284 C58 204 72 178 102 168 L96 284 Z" : "M202 284 C202 204 188 178 158 168 L164 284 Z";
  return (
    <g strokeLinejoin="round">
      {/* Arms run down behind the table edge */}
      <path d="M70 196 C56 220 58 244 70 262 L104 262 C98 240 98 218 102 200 Z" fill={c} stroke={INK} strokeWidth="2.5" />
      <path d="M190 196 C204 220 202 244 190 262 L156 262 C162 240 162 218 158 200 Z" fill={c} stroke={INK} strokeWidth="2.5" />
      <path d={TORSO} fill={c} stroke={INK} strokeWidth="2.5" />
      {look.outfit === "shirtTie" && (
        <>
          <path d="M84 214 Q92 226 86 246 M174 214 Q166 226 172 246" stroke={INK} strokeWidth="1.5" opacity="0.4" fill="none" />
          <path d="M114 160 L123 184 L130 168 Z M146 160 L137 184 L130 168 Z" fill={WHITE} stroke={INK} strokeWidth="2" />
          <path d="M126 168 L135 168 L133 178 L128 178 Z" fill={INK} />
          <path d="M128 178 L133 178 L140 232 L131 244 L123 232 Z" fill={INK} transform="rotate(4 130 178)" />
          <path d="M98 170 L104 284 M162 170 L156 284" stroke={INK} strokeWidth="6" />
        </>
      )}
      {look.outfit === "jacket" && (
        <>
          <path d="M116 162 L130 204 L144 162 Z" fill={WHITE} stroke={INK} strokeWidth="2" />
          <path d="M112 164 L124 214 L106 236 M148 164 L136 214 L154 236" stroke={INK} strokeWidth="2.5" fill="none" />
          <path d="M80 200 Q86 230 82 260 M180 200 Q174 230 178 260" stroke={WHITE} strokeWidth="1.5" opacity="0.18" fill="none" />
        </>
      )}
      {look.outfit === "sweater" && (
        <>
          <path d="M114 162 Q130 176 146 162" stroke={INK} strokeWidth="2.5" fill="none" />
          <path d="M112 166 Q130 184 148 166" stroke={INK} strokeWidth="1.5" fill="none" opacity="0.5" />
          <g stroke={INK} strokeWidth="1" opacity="0.25">
            {[196, 214, 232, 250, 268].map((y) => (
              <path key={y} d={`M64 ${y} H196`} />
            ))}
          </g>
        </>
      )}
      <path d={sideShade} fill={`url(#${defs}-hatch-light)`} />
    </g>
  );
}

export default function Person({ x, y, width, look, mood, defs, shadow, part, uid }: Props) {
  const reduced = useReducedMotion();

  if (part === "hands") {
    return (
      <svg x={x} y={y} width={width} height={width * PERSON_ASPECT} viewBox={`0 0 ${VB_W} ${VB_H}`} overflow="visible">
        <Hands cuffed={look.cuffed} sleeve={look.outfitColor} />
      </svg>
    );
  }

  const [lidL, lidR] = LIDS[mood];
  const clip = `head-${uid}`;
  const shadeX = shadow === "left" ? 80 : 150;

  return (
    <svg x={x} y={y} width={width} height={width * PERSON_ASPECT} viewBox={`0 0 ${VB_W} ${VB_H}`} overflow="visible">
      <defs>
        <clipPath id={clip}>
          <path d={HEAD} />
        </clipPath>
      </defs>
      <motion.g
        animate={
          reduced
            ? undefined
            : mood === "happy"
              ? { y: [0, -6, 0] }
              : mood === "angry"
                ? { x: [0, -4, 4, -3, 0] }
                : mood === "sad"
                  ? { y: [0, 4, 4] }
                  : { y: [0, -1.5, 0] }
        }
        transition={mood === "idle" ? { duration: 3, repeat: Infinity, ease: "easeInOut" } : { duration: 0.5 }}
      >
        <Outfit look={look} defs={defs} shadow={shadow} />

        {/* Neck with chin shadow */}
        <path d="M114 140 L114 166 Q130 172 146 166 L146 140 Z" fill={SKIN} stroke={INK} strokeWidth="2.5" />
        <path d="M114 140 L146 140 L146 156 Q130 160 114 156 Z" fill={`url(#${defs}-hatch)`} opacity="0.6" />

        {/* Ears */}
        <path d="M90 86 C78 82 76 106 92 112" fill={SKIN} stroke={INK} strokeWidth="2.5" />
        <path d="M89 92 C84 94 85 102 90 104" fill="none" stroke={INK} strokeWidth="1.4" />
        <path d="M170 86 C182 82 184 106 168 112" fill={SKIN} stroke={INK} strokeWidth="2.5" />
        <path d="M171 92 C176 94 175 102 170 104" fill="none" stroke={INK} strokeWidth="1.4" />

        {/* Head with side + jaw shadow */}
        <path d={HEAD} fill={SKIN} stroke={INK} strokeWidth="2.5" />
        <g clipPath={`url(#${clip})`}>
          <rect x={shadeX} y="30" width="30" height="130" fill={`url(#${defs}-hatch-light)`} />
          {look.stubble && <path d={JAW} fill={`url(#${defs}-cross)`} opacity="0.16" />}
        </g>
        <path d={HEAD} fill="none" stroke={INK} strokeWidth="2.5" />

        <g fill="none" stroke={INK} strokeLinecap="round" strokeLinejoin="round">
          {/* Eyes: whites, pupils, lids, bags */}
          {mood === "happy" ? (
            <g strokeWidth="3">
              <path d="M104 97 Q113 89 122 97" />
              <path d="M138 97 Q147 89 156 97" />
            </g>
          ) : (
            <>
              {[113, 147].map((cx, i) => (
                <g key={cx}>
                  <path d={`M${cx - 10} 96 Q${cx} 89 ${cx + 10} 96 Q${cx} 101 ${cx - 10} 96 Z`} fill={WHITE} strokeWidth="1.8" />
                  <circle cx={cx + (mood === "smug" ? 2 : 0)} cy="96" r={mood === "angry" ? 2.6 : 3.6} fill={INK} stroke="none" />
                  <path
                    d={`M${cx - 11} 95 Q${cx} ${(i ? lidR : lidL) - 2} ${cx + 11} 95 L${cx + 11} 86 L${cx - 11} 86 Z`}
                    fill={SKIN}
                    stroke="none"
                  />
                  <path d={`M${cx - 11} 95 Q${cx} ${(i ? lidR : lidL) - 2} ${cx + 11} 95`} strokeWidth="2.8" />
                  <path d={`M${cx - 7} 103 Q${cx} 106 ${cx + 7} 103`} strokeWidth="1" opacity="0.5" />
                </g>
              ))}
            </>
          )}
          {/* Brows */}
          <g strokeWidth="4.2">
            <path d={BROWS[mood][0]} />
            <path d={BROWS[mood][1]} />
          </g>
          {/* Nose, folds */}
          <path d="M130 98 L127 116" strokeWidth="1.8" />
          <path d="M123 118 Q129 123 136 118" strokeWidth="2" />
          <path d="M117 116 Q113 126 116 133 M143 116 Q147 126 144 133" strokeWidth="1.3" opacity="0.45" />
          {/* Mouth */}
          <g strokeWidth="2.6">{MOUTH[mood]}</g>
        </g>

        {look.scar && <path d="M106 76 L114 92 M107 81 l4 -2 M110 87 l4 -2" stroke={INK} strokeWidth="1.8" fill="none" />}
        {look.glasses && (
          <g fill="none" stroke={INK} strokeWidth="2.4">
            <rect x="100" y="87" width="26" height="18" rx="5" />
            <rect x="134" y="87" width="26" height="18" rx="5" />
            <path d="M126 94 Q130 91 134 94 M100 93 L90 90 M160 93 L170 90" />
          </g>
        )}

        <Hair look={look} defs={defs} />

        {/* Mood extras */}
        {mood === "sad" && <path d="M106 104 Q103 113 107 118" stroke={WHITE} strokeWidth="2.5" fill="none" opacity="0.9" />}
        {mood === "idle" && !reduced && (
          <motion.path
            d="M166 74 Q162 82 166 85 Q170 82 166 74 Z"
            fill={WHITE}
            stroke={INK}
            strokeWidth="1.2"
            animate={{ opacity: [0, 0, 1, 1, 0], y: [0, 0, 0, 8, 12] }}
            transition={{ duration: 6, repeat: Infinity, times: [0, 0.5, 0.6, 0.9, 1] }}
          />
        )}
        {mood === "angry" && <path d="M160 58 l6 -4 M164 64 l8 -1 M154 54 l2 -7" stroke={INK} strokeWidth="2.2" />}
      </motion.g>
    </svg>
  );
}

function Hands({ cuffed, sleeve }: { cuffed?: boolean; sleeve: string }) {
  const hand =
    "M78 214 C78 205 90 203 100 205 C109 207 111 216 107 222 C103 229 87 231 81 227 C76 224 76 219 78 214 Z";
  return (
    <g strokeLinejoin="round" strokeLinecap="round">
      <ellipse cx="94" cy="228" rx="22" ry="5" fill="#000" opacity="0.35" />
      <ellipse cx="166" cy="228" rx="22" ry="5" fill="#000" opacity="0.35" />
      {/* Cuffs of the sleeves peeking over the table edge */}
      <path d="M84 222 L104 222 L106 214 L86 212 Z" fill={sleeve} stroke={INK} strokeWidth="2" />
      <path d="M176 222 L156 222 L154 214 L174 212 Z" fill={sleeve} stroke={INK} strokeWidth="2" />
      {[0, 1].map((i) => (
        <g key={i} transform={i ? "translate(260 0) scale(-1 1)" : undefined}>
          <path d={hand} fill={SKIN} stroke={INK} strokeWidth="2.4" />
          <path d="M88 207 L87 216 M95 206 L94 217 M101 208 L100 217" stroke={INK} strokeWidth="1.3" opacity="0.6" />
          {cuffed && <ellipse cx="96" cy="205" rx="12" ry="5" fill="none" stroke={NOIR.metal} strokeWidth="3" />}
        </g>
      ))}
      {cuffed && (
        <g fill="none" stroke={NOIR.metal} strokeWidth="2">
          <path d="M108 206 Q119 216 130 220 Q141 216 152 206" strokeDasharray="4 3" />
          <circle cx="130" cy="221" r="5" strokeWidth="2.5" />
        </g>
      )}
    </g>
  );
}
