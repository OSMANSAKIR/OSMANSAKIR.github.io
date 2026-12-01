import type { RefObject } from "react";

interface Props {
  id: string;
  rRef: RefObject<SVGFEDisplacementMapElement | null>;
  gRef: RefObject<SVGFEDisplacementMapElement | null>;
  bRef: RefObject<SVGFEDisplacementMapElement | null>;
  /** Noise cell size, e.g. "0.012 0.02". Smaller = larger, smoother waves. */
  baseFrequency?: string;
  /** Flow speed of the noise animation. */
  dur?: string;
  seed?: number;
}

// Hidden SVG defs for the RGB liquid-wobble effect. One flowing fractal-noise
// field drives three per-channel displacement maps (wired via the refs, scaled
// by useChromaWobble); recombining them with `screen` rebuilds the original
// color where they align and leaves red/green/blue fringes on displaced edges.
export default function ChromaFilter({
  id,
  rRef,
  gRef,
  bRef,
  baseFrequency = "0.012 0.02",
  dur = "14s",
  seed = 11,
}: Props) {
  const [fx, fy] = baseFrequency.split(/\s+/);
  // Swap x/y frequencies at the midpoint so the field visibly flows.
  const animateValues = `${fx} ${fy}; ${fy} ${fx}; ${fx} ${fy}`;

  return (
    <svg aria-hidden className="absolute w-0 h-0 pointer-events-none">
      <filter
        id={id}
        x="-20%"
        y="-50%"
        width="140%"
        height="200%"
        colorInterpolationFilters="sRGB"
      >
        <feTurbulence
          type="fractalNoise"
          baseFrequency={baseFrequency}
          numOctaves={2}
          seed={seed}
          result="noise"
        >
          <animate
            attributeName="baseFrequency"
            dur={dur}
            values={animateValues}
            repeatCount="indefinite"
          />
        </feTurbulence>

        {/* Red channel only, displaced most */}
        <feColorMatrix
          in="SourceGraphic"
          type="matrix"
          values="1 0 0 0 0  0 0 0 0 0  0 0 0 0 0  0 0 0 1 0"
          result="rSrc"
        />
        <feDisplacementMap
          ref={rRef}
          in="rSrc"
          in2="noise"
          scale="0"
          xChannelSelector="R"
          yChannelSelector="G"
          result="rDisp"
        />

        {/* Green channel only — carries the base wave */}
        <feColorMatrix
          in="SourceGraphic"
          type="matrix"
          values="0 0 0 0 0  0 1 0 0 0  0 0 0 0 0  0 0 0 1 0"
          result="gSrc"
        />
        <feDisplacementMap
          ref={gRef}
          in="gSrc"
          in2="noise"
          scale="0"
          xChannelSelector="R"
          yChannelSelector="G"
          result="gDisp"
        />

        {/* Blue channel only, displaced least */}
        <feColorMatrix
          in="SourceGraphic"
          type="matrix"
          values="0 0 0 0 0  0 0 0 0 0  0 0 1 0 0  0 0 0 1 0"
          result="bSrc"
        />
        <feDisplacementMap
          ref={bRef}
          in="bSrc"
          in2="noise"
          scale="0"
          xChannelSelector="R"
          yChannelSelector="G"
          result="bDisp"
        />

        {/* Additively recombine the three channels */}
        <feBlend in="rDisp" in2="gDisp" mode="screen" result="rg" />
        <feBlend in="rg" in2="bDisp" mode="screen" />
      </filter>
    </svg>
  );
}
