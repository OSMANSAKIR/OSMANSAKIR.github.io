"use client";

import { useEffect, useRef } from "react";
import { usePathname } from "next/navigation";
import Lenis from "lenis";

// Eased, gliding mouse-wheel scroll for the whole site. Every wheel tick sets
// a target and the page glides toward it, so one hard flick can't slam the
// visitor to the bottom. Touch devices keep their native momentum scroll, and
// visitors with "reduce motion" enabled get plain scrolling (Lenis default).
//
// Lerp = fraction of the remaining distance covered per frame: lower is
// softer/slower. wheelMultiplier < 1 shortens how far one tick travels.
const LERP = 0.08;
const WHEEL_MULTIPLIER = 0.85;

export default function SmoothScroll() {
  const lenisRef = useRef<Lenis | null>(null);
  const pathname = usePathname();

  useEffect(() => {
    const lenis = new Lenis({
      lerp: LERP,
      wheelMultiplier: WHEEL_MULTIPLIER,
      autoRaf: true,
      anchors: true,
      // Clicking a link to another page kills leftover glide, so the new page
      // opens at the top instead of drifting.
      stopInertiaOnNavigate: true,
      // ScrollRowPicker owns the wheel while it can still move rows; only
      // smooth the page when the picker would release the gesture anyway.
      virtualScroll: ({ deltaY, event }) => {
        const picker = (event.target as Element | null)?.closest?.("[data-scroll-picker]");
        if (!picker) return true;
        const canMove =
          deltaY > 0 ? picker.hasAttribute("data-can-next") : picker.hasAttribute("data-can-prev");
        return !canMove;
      },
    });
    lenisRef.current = lenis;
    return () => {
      lenis.destroy();
      lenisRef.current = null;
    };
  }, []);

  // Back/forward navigation restores scroll natively — drop any in-flight
  // glide so Lenis doesn't drag the page back toward its old target.
  // (stop + start is Lenis's public way to reset its internal target.)
  useEffect(() => {
    lenisRef.current?.stop();
    lenisRef.current?.start();
  }, [pathname]);

  return null;
}
