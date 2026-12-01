// Small stats helpers shared by the demo games.

/** Seeded PRNG so simulated baselines look the same for every visitor. */
export function mulberry32(seed: number) {
  let a = seed;
  return () => {
    a |= 0;
    a = (a + 0x6d2b79f5) | 0;
    let t = Math.imul(a ^ (a >>> 15), 1 | a);
    t = (t + Math.imul(t ^ (t >>> 7), 61 | t)) ^ t;
    return ((t ^ (t >>> 14)) >>> 0) / 4294967296;
  };
}

/** Smooth density curve (Gaussian kernel density estimate) over [lo, hi]. */
export function density(values: number[], lo: number, hi: number, steps = 150): { x: number; y: number }[] {
  const n = values.length;
  const mean = values.reduce((a, b) => a + b, 0) / n;
  const sd = Math.sqrt(values.reduce((a, b) => a + (b - mean) ** 2, 0) / n) || 0.1;
  const h = 1.06 * sd * Math.pow(n, -0.2); // Silverman's rule of thumb
  const pts: { x: number; y: number }[] = [];
  for (let i = 0; i <= steps; i++) {
    const x = lo + ((hi - lo) * i) / steps;
    let y = 0;
    for (const v of values) y += Math.exp(-0.5 * ((x - v) / h) ** 2);
    pts.push({ x, y: y / (n * h * Math.sqrt(2 * Math.PI)) });
  }
  return pts;
}

/** Share of players (0–100) whose result is strictly above `v`. */
export function betterThan(values: number[], v: number): number {
  const worse = values.filter((x) => x > v + 1e-9).length;
  return Math.round((worse / values.length) * 100);
}
