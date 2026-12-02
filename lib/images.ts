import manifest from "./image-manifest.json";

type Entry = { src: string; srcSet: string; blur: string };

// Resized WebP variants + inline blur preview made by scripts/optimize-images.mjs.
// Paths the script didn't see (SVGs, new files before a rerun) pass through as-is.
export function optimized(src: string): { src: string; srcSet?: string; blur?: string } {
  const e = (manifest as Record<string, Entry>)[src];
  return e ? { src: e.src, srcSet: e.srcSet, blur: e.blur } : { src };
}
