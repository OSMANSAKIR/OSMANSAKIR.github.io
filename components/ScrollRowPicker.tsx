"use client";

import {
  useCallback,
  useEffect,
  useLayoutEffect,
  useRef,
  useState,
  type ReactNode,
} from "react";
import useEmblaCarousel from "embla-carousel-react";
import type { EmblaCarouselType } from "embla-carousel";

// Desktop column count is exact; below that we step down responsively so the
// touch-fallback grid doesn't cram 4 cards into a 375px phone.
const GRID_COLS_CLASS: Record<number, string> = {
  1: "grid-cols-1",
  2: "grid-cols-2",
  3: "grid-cols-3",
  4: "grid-cols-4",
};
const MOBILE_COLS_CLASS: Record<number, string> = {
  1: "grid-cols-1",
  2: "grid-cols-1 sm:grid-cols-2",
  3: "grid-cols-1 sm:grid-cols-2 lg:grid-cols-3",
  4: "grid-cols-1 sm:grid-cols-2 lg:grid-cols-4",
};

interface Props {
  items: ReactNode[];
  cols: 1 | 2 | 3 | 4;
  rowGapClassName?: string;
}

// Pixels of neighbor row revealed above and below the active row. Also acts
// as the headroom for hover lifts on the active row's cards — too small and
// the hovered card's top edge gets clipped by the viewport's overflow:hidden.
const PEEK = 200;
// Cumulative wheel deltaY (px) the user must scroll past before the picker
// advances to the next row. Lower = lighter touch needed.
const WHEEL_THRESHOLD = 110;
// After a snap fires, ignore wheel for this long so the animation can settle.
// Kept short so users can fly through many skills/experiences without waiting.
const POST_SNAP_LOCKOUT_MS = 180;
// If no wheel events for this long, reset the accumulator so a long slow
// trickle doesn't eventually cross the threshold on its own.
const ACCUM_DECAY_MS = 150;
// Maximum rows a single big wheel burst can advance. Lets fast trackpad
// flicks jump 2–3 rows at once instead of inching one at a time.
const MAX_STEPS_PER_BURST = 3;

function chunk<T>(items: T[], size: number): T[][] {
  const rows: T[][] = [];
  for (let i = 0; i < items.length; i += size) {
    rows.push(items.slice(i, i + size));
  }
  return rows;
}

export default function ScrollRowPicker({
  items,
  cols,
  rowGapClassName = "gap-x-5",
}: Props) {
  const rows = chunk(items, cols);
  const colsClass = GRID_COLS_CLASS[cols];

  const [pickerEnabled, setPickerEnabled] = useState(false);
  const [stageHeight, setStageHeight] = useState<number>();
  const probeRef = useRef<HTMLDivElement>(null);

  const [emblaRef, emblaApi] = useEmblaCarousel({
    axis: "y",
    align: "center",
    // false disables the default snap-trimming, so PEEK headroom is
    // preserved even when there are few rows. With trimSnaps active, Embla
    // sticks the first/last row to the viewport edge and the hover lift gets
    // clipped by overflow:hidden.
    containScroll: false,
    duration: 18,
    dragFree: false,
    skipSnaps: true,
  });

  // Detect hover-capable pointer (picker only on mouse/trackpad; touch falls
  // back to a plain stacked grid).
  useLayoutEffect(() => {
    const mq = window.matchMedia("(hover: hover) and (pointer: fine)");
    setPickerEnabled(mq.matches);
    const handler = (e: MediaQueryListEvent) => setPickerEnabled(e.matches);
    mq.addEventListener("change", handler);
    return () => mq.removeEventListener("change", handler);
  }, []);

  // Measure the height of one row using an off-screen probe so the carousel
  // viewport can size itself to exactly one row + peek above and below.
  useLayoutEffect(() => {
    function measure() {
      if (probeRef.current) setStageHeight(probeRef.current.offsetHeight);
    }
    measure();
    window.addEventListener("resize", measure);
    document.fonts?.ready?.then(measure);
    return () => window.removeEventListener("resize", measure);
  }, [items, cols]);

  // Re-init Embla whenever the viewport height or row count changes so its
  // internal scroll calculations stay correct.
  useEffect(() => {
    if (emblaApi && stageHeight) emblaApi.reInit();
  }, [emblaApi, stageHeight, rows.length]);

  // Picker-style tween: scale and fade rows by their distance from the centered
  // active row. Closer = bigger/brighter, farther = smaller/dimmer.
  const applyTween = useCallback((api: EmblaCarouselType) => {
    const engine = api.internalEngine();
    const scrollProgress = api.scrollProgress();
    api.scrollSnapList().forEach((scrollSnap, snapIndex) => {
      let diffToTarget = scrollSnap - scrollProgress;
      if (engine.options.loop) {
        engine.slideLooper.loopPoints.forEach((loopItem) => {
          const target = loopItem.target();
          if (snapIndex === loopItem.index && target !== 0) {
            const sign = Math.sign(target);
            if (sign === -1) diffToTarget = scrollSnap - (1 + scrollProgress);
            else if (sign === 1) diffToTarget = scrollSnap + (1 - scrollProgress);
          }
        });
      }
      const tween = 1 - Math.min(Math.abs(diffToTarget * 1.0), 1);
      const scale = 0.82 + tween * 0.18;
      const opacity = 0.45 + tween * 0.55;
      const node = api.slideNodes()[snapIndex];
      if (node) {
        node.style.transform = `scale(${scale})`;
        node.style.opacity = String(opacity);
      }
    });
  }, []);

  useEffect(() => {
    if (!emblaApi) return;
    applyTween(emblaApi);
    emblaApi.on("reInit", applyTween);
    emblaApi.on("scroll", applyTween);
    emblaApi.on("slideFocus", applyTween);
    return () => {
      emblaApi.off("reInit", applyTween);
      emblaApi.off("scroll", applyTween);
      emblaApi.off("slideFocus", applyTween);
    };
  }, [emblaApi, applyTween]);

  // Advertise whether the picker can still move each way, so the site-wide
  // smooth scroller (SmoothScroll.tsx) knows when to leave the wheel to us.
  useEffect(() => {
    if (!emblaApi) return;
    const root = emblaApi.rootNode();
    function sync(api: EmblaCarouselType) {
      root.toggleAttribute("data-can-prev", api.canScrollPrev());
      root.toggleAttribute("data-can-next", api.canScrollNext());
    }
    sync(emblaApi);
    emblaApi.on("select", sync);
    emblaApi.on("reInit", sync);
    return () => {
      emblaApi.off("select", sync);
      emblaApi.off("reInit", sync);
    };
  }, [emblaApi]);

  // Scroll-jacking wheel handler.
  // Attached to WINDOW (not root) so wheel events anywhere on the page are
  // intercepted while the picker is in view — visitors must traverse the
  // picker rows before page scrolling continues into the footer.
  //
  // Pass-through rules:
  // - Picker entirely outside viewport → don't intercept (page scrolls
  //   normally to reach it / leave it behind).
  // - Picker in view AND can't advance in the wheel direction (at first or
  //   last row) → don't intercept (page scrolls past the picker).
  // - Otherwise → intercept (preventDefault) and route to the picker.
  //
  // Lockout: preventDefault is ALWAYS called when we're going to handle the
  // wheel, including during the post-snap settle window. This is the fix for
  // "page scrolls during lockout".
  useEffect(() => {
    if (!emblaApi) return;
    const root = emblaApi.rootNode();
    if (!root) return;

    let accum = 0;
    let lastSnap = 0;
    let decayTimer: ReturnType<typeof setTimeout> | null = null;
    let mouseInside = false;

    function onEnter() {
      mouseInside = true;
    }
    function onLeave() {
      mouseInside = false;
      accum = 0;
      if (decayTimer) clearTimeout(decayTimer);
    }

    function onWheel(e: WheelEvent) {
      if (!emblaApi) return;
      // Only hijack scroll when the cursor is actually over the picker — when
      // it's over the header, footer, or elsewhere on the page, wheel events
      // pass through unchanged.
      if (!mouseInside) return;

      const advancing = e.deltaY > 0;
      const canMove = advancing
        ? emblaApi.canScrollNext()
        : emblaApi.canScrollPrev();

      // Reached the edge in this direction → release to page scroll
      // (this is how the visitor reaches the footer below the picker).
      if (!canMove) {
        accum = 0;
        if (decayTimer) clearTimeout(decayTimer);
        return;
      }

      // From here on the picker owns the scroll — block page scroll.
      e.preventDefault();

      // Post-snap settle window: still preventDefault'd above so the page
      // stays put while Embla finishes animating.
      const now = Date.now();
      if (now - lastSnap < POST_SNAP_LOCKOUT_MS) return;

      // Direction flip mid-scroll resets the buildup.
      if (Math.sign(accum) !== 0 && Math.sign(accum) !== Math.sign(e.deltaY)) {
        accum = 0;
      }
      accum += e.deltaY;

      if (decayTimer) clearTimeout(decayTimer);
      decayTimer = setTimeout(() => {
        accum = 0;
      }, ACCUM_DECAY_MS);

      if (Math.abs(accum) >= WHEEL_THRESHOLD) {
        // Big bursts (fast trackpad flicks) jump multiple rows in one shot.
        const steps = Math.min(
          MAX_STEPS_PER_BURST,
          Math.max(1, Math.floor(Math.abs(accum) / WHEEL_THRESHOLD))
        );
        const lastIdx = emblaApi.scrollSnapList().length - 1;
        const currentIdx = emblaApi.selectedScrollSnap();
        const targetIdx =
          accum > 0
            ? Math.min(lastIdx, currentIdx + steps)
            : Math.max(0, currentIdx - steps);
        if (targetIdx !== currentIdx) emblaApi.scrollTo(targetIdx);
        accum = 0;
        lastSnap = now;
        if (decayTimer) {
          clearTimeout(decayTimer);
          decayTimer = null;
        }
      }
    }

    root.addEventListener("mouseenter", onEnter);
    root.addEventListener("mouseleave", onLeave);
    window.addEventListener("wheel", onWheel, { passive: false });
    return () => {
      root.removeEventListener("mouseenter", onEnter);
      root.removeEventListener("mouseleave", onLeave);
      window.removeEventListener("wheel", onWheel);
      if (decayTimer) clearTimeout(decayTimer);
    };
  }, [emblaApi]);

  if (rows.length === 0) return null;

  // Touch / no-hover devices: render everything in a single responsive grid.
  // No picker, no chunking, no fancy wheel handling — just a normal scrollable
  // list of cards that the viewport can flow naturally.
  if (!pickerEnabled) {
    return (
      <div className={`grid ${MOBILE_COLS_CLASS[cols]} ${rowGapClassName} gap-y-10`}>
        {items}
      </div>
    );
  }

  const totalH = stageHeight ? stageHeight + PEEK * 2 : undefined;

  return (
    <div className="relative">
      {/* Invisible probe — measures the height of a single row (including the
          vertical padding below, so adjacent rows have breathing room). */}
      <div
        ref={probeRef}
        aria-hidden="true"
        className={`invisible absolute pointer-events-none grid ${colsClass} ${rowGapClassName} inset-x-0 top-0 py-8`}
      >
        {rows[0]}
      </div>

      <div
        ref={emblaRef}
        data-scroll-picker
        className="overflow-hidden"
        style={{ height: totalH }}
      >
        <div className="flex flex-col h-full">
          {rows.map((row, r) => (
            <div
              key={r}
              className={`flex-none grid ${colsClass} ${rowGapClassName} transform-gpu will-change-transform py-8`}
              style={{ height: stageHeight, transformOrigin: "center" }}
            >
              {row}
            </div>
          ))}
        </div>
      </div>
    </div>
  );
}
