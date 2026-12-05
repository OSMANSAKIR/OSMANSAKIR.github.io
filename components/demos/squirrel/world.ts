// Shared frame of reference for the squirrel demo.
//
// The game renders into a VIEW_W × VIEW_H canvas that CSS scales up with
// nearest-neighbour filtering, so one world unit = one art pixel.
// World x grows to the right (the tree's base is at x = 0). World y is the
// height above the ground (up = +); the ground surface is y = 0.
// The camera is (camX, camBottom): the world point at the view's left/bottom
// edge. A world point lands on screen at (x - camX, sy(y, camBottom)).
export const VIEW_W = 384;
export const VIEW_H = 216;

export const sy = (y: number, camBottom: number) => VIEW_H - (y - camBottom);

// Each atmosphere layer gets a slice of the climb; `km` is the real altitude
// at the layer's top, used only for the HUD readout.
export const LAYERS = [
  { key: "troposphere", top: 1400, km: 12 },
  { key: "stratosphere", top: 2200, km: 50 },
  { key: "mesosphere", top: 2900, km: 85 },
  { key: "thermosphere", top: 3700, km: 600 },
  { key: "exosphere", top: 4400, km: 10000 },
] as const;

// The tree's top reaching the exosphere ends the game.
export const WIN_Y = LAYERS[3].top;

export function layerAt(y: number): number {
  const i = LAYERS.findIndex((l) => y < l.top);
  return i === -1 ? LAYERS.length - 1 : i;
}

// Height in pixels → "real" altitude in km. Squared-ish curve near the ground
// so a sapling reads as metres, then linear inside each upper layer.
export function altitudeKm(y: number): number {
  if (y <= 0) return 0;
  const i = layerAt(y);
  const l = LAYERS[i];
  if (i === 0) return l.km * Math.pow(y / l.top, 2.5);
  const prev = LAYERS[i - 1];
  return prev.km + ((Math.min(y, l.top) - prev.top) / (l.top - prev.top)) * (l.km - prev.km);
}

// One biome per atmosphere layer, each with a single hazard of its own, so they
// never pile up: dry branches in the troposphere, wind in the stratosphere, a
// rain storm with lightning in the mesosphere, meteors in the thermosphere, then
// the boss in the exosphere. game.ts runs the hazards; weather.ts draws them.
export const BIOMES = [
  { key: "garden", from: 0 },
  { key: "wind", from: LAYERS[0].top },
  { key: "storm", from: LAYERS[1].top },
  { key: "meteor", from: LAYERS[2].top },
  { key: "space", from: LAYERS[3].top },
] as const;
export type BiomeKey = (typeof BIOMES)[number]["key"];

export function biomeAt(y: number): number {
  let i = 0;
  while (i + 1 < BIOMES.length && y >= BIOMES[i + 1].from) i++;
  return i;
}
