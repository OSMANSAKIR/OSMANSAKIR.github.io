"use client";

import { useEffect, useRef, useState } from "react";

// Shared liquid-wobble easing. Given an `active` flag (usually hover), it eases
// an SVG feDisplacementMap's `scale` attribute from 0 → max and back, driving
// the value directly on the DOM node via rAF (CSS can't transition filter-
// primitive attributes). Returns the ref to attach to the <feDisplacementMap>
// and a `filterActive` flag so the caller only attaches the (costly) filter
// while it's actually doing something.
export function useWobble(
  active: boolean,
  max: number,
  ease = 0.12,
  reduced = false
) {
  const dispRef = useRef<SVGFEDisplacementMapElement>(null);
  const [filterActive, setFilterActive] = useState(false);

  useEffect(() => {
    if (reduced) return;
    if (active) setFilterActive(true);
    const target = active ? max : 0;
    let raf = 0;
    const step = () => {
      const el = dispRef.current;
      if (!el) return;
      const cur = parseFloat(el.getAttribute("scale") || "0");
      const next = cur + (target - cur) * ease;
      if (Math.abs(target - next) < 0.15) {
        el.setAttribute("scale", String(target));
        if (target === 0) setFilterActive(false);
        return;
      }
      el.setAttribute("scale", next.toFixed(2));
      raf = requestAnimationFrame(step);
    };
    raf = requestAnimationFrame(step);
    return () => cancelAnimationFrame(raf);
  }, [active, max, ease, reduced]);

  return { dispRef, filterActive };
}

// RGB variant: eases a single base displacement and derives three per-channel
// scales (red pushed more, blue less) so the target both waves and splits into
// chromatic fringes. Returns the three refs to attach to the R/G/B
// <feDisplacementMap>s plus a `filterActive` flag. Pair with <ChromaFilter />.
export function useChromaWobble(
  active: boolean,
  max: number,
  chromaHi = 1.45,
  chromaLo = 0.55,
  ease = 0.12,
  reduced = false
) {
  const rRef = useRef<SVGFEDisplacementMapElement>(null);
  const gRef = useRef<SVGFEDisplacementMapElement>(null);
  const bRef = useRef<SVGFEDisplacementMapElement>(null);
  const [filterActive, setFilterActive] = useState(false);

  useEffect(() => {
    if (reduced) return;
    if (active) setFilterActive(true);
    const target = active ? max : 0;
    let raf = 0;
    const step = () => {
      const g = gRef.current;
      const r = rRef.current;
      const b = bRef.current;
      if (!g || !r || !b) return;
      const cur = parseFloat(g.getAttribute("scale") || "0");
      const next = cur + (target - cur) * ease;
      const settled = Math.abs(target - next) < 0.12;
      const v = settled ? target : next;
      r.setAttribute("scale", (v * chromaHi).toFixed(2));
      g.setAttribute("scale", v.toFixed(2));
      b.setAttribute("scale", (v * chromaLo).toFixed(2));
      if (settled) {
        if (target === 0) setFilterActive(false);
        return;
      }
      raf = requestAnimationFrame(step);
    };
    raf = requestAnimationFrame(step);
    return () => cancelAnimationFrame(raf);
  }, [active, max, chromaHi, chromaLo, ease, reduced]);

  return { rRef, gRef, bRef, filterActive };
}
