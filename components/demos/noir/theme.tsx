// Shared "film noir" language for the demo games: near-black greys, paper
// white, a single red accent reserved for betrayal / selfish moves, hard lamp
// light, ink hatching and film grain.
export const NOIR = {
  ink: "#0E0E10",
  coal: "#151518",
  char: "#1C1C20",
  slate: "#26262B",
  steel: "#34343A",
  mid: "#55555C",
  fog: "#8E8B86",
  paper: "#ECE8DF",
  light: "#F7F3EA",
  accent: "#C9352B",
  wood: "#2E2824",
  woodLight: "#3D352F",
  metal: "#9A9AA2",
} as const;

/**
 * Pattern / gradient defs every noir scene uses. Ids are prefixed so two
 * scenes on one page can't collide.
 */
export function NoirDefs({ id }: { id: string }) {
  return (
    <>
      {/* Ink hatching for shadows */}
      <pattern id={`${id}-hatch`} width="8" height="8" patternUnits="userSpaceOnUse" patternTransform="rotate(45)">
        <line x1="0" y1="0" x2="0" y2="8" stroke={NOIR.ink} strokeWidth="2.2" />
      </pattern>
      <pattern id={`${id}-hatch-light`} width="10" height="10" patternUnits="userSpaceOnUse" patternTransform="rotate(-40)">
        <line x1="0" y1="0" x2="0" y2="10" stroke={NOIR.ink} strokeWidth="1.2" opacity="0.55" />
      </pattern>
      <pattern id={`${id}-cross`} width="9" height="9" patternUnits="userSpaceOnUse" patternTransform="rotate(45)">
        <path d="M0 0 V9 M0 0 H9" stroke={NOIR.ink} strokeWidth="1.6" />
      </pattern>
      {/* Concrete speckle */}
      <pattern id={`${id}-concrete`} width="90" height="90" patternUnits="userSpaceOnUse">
        <circle cx="12" cy="18" r="1.4" fill={NOIR.mid} opacity="0.5" />
        <circle cx="56" cy="9" r="1" fill={NOIR.mid} opacity="0.4" />
        <circle cx="74" cy="47" r="1.6" fill={NOIR.mid} opacity="0.35" />
        <circle cx="31" cy="66" r="1.1" fill={NOIR.mid} opacity="0.45" />
        <circle cx="83" cy="81" r="0.9" fill={NOIR.mid} opacity="0.4" />
        <path d="M40 30 l6 4 l-2 6" stroke={NOIR.mid} strokeWidth="1" fill="none" opacity="0.3" />
      </pattern>
      <radialGradient id={`${id}-lamp`} cx="50%" cy="0%" r="100%">
        <stop offset="0%" stopColor={NOIR.light} stopOpacity="0.32" />
        <stop offset="55%" stopColor={NOIR.light} stopOpacity="0.08" />
        <stop offset="100%" stopColor={NOIR.light} stopOpacity="0" />
      </radialGradient>
      <radialGradient id={`${id}-pool`}>
        <stop offset="0%" stopColor={NOIR.light} stopOpacity="0.28" />
        <stop offset="100%" stopColor={NOIR.light} stopOpacity="0" />
      </radialGradient>
      <radialGradient id={`${id}-vignette`} cx="50%" cy="45%" r="75%">
        <stop offset="55%" stopColor="#000" stopOpacity="0" />
        <stop offset="100%" stopColor="#000" stopOpacity="0.75" />
      </radialGradient>
      <linearGradient id={`${id}-mirror`} x1="0" y1="0" x2="1" y2="1">
        <stop offset="0%" stopColor="#15171C" />
        <stop offset="100%" stopColor="#0B0C0F" />
      </linearGradient>
    </>
  );
}

// Film grain as a tiny tiled SVG noise image. Used as an HTML overlay so the
// browser rasterizes it once instead of re-running the filter every frame.
export const GRAIN_URL =
  "url(\"data:image/svg+xml;utf8,<svg xmlns='http://www.w3.org/2000/svg' width='160' height='160'><filter id='n'><feTurbulence type='fractalNoise' baseFrequency='0.9' numOctaves='2' stitchTiles='stitch'/><feColorMatrix values='0 0 0 0 1  0 0 0 0 1  0 0 0 0 1  0 0 0 0.55 0'/></filter><rect width='100%' height='100%' filter='url(%23n)'/></svg>\")";
