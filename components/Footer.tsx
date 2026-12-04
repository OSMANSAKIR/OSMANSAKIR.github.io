"use client";

import { useId, useLayoutEffect, useRef, useState } from "react";
import { useReducedMotion } from "framer-motion";
import { useLanguage } from "@/context/LanguageContext";
import { useChromaWobble } from "@/lib/useWobble";
import ChromaFilter from "@/components/ChromaFilter";
import { typography } from "@/lib/typography";

const LINK_STYLE = typography.h2;
const NAME_MEASURE_FONT_SIZE = 100;
// Peak green-channel displacement (the wave everything rides on). Red/blue are
// pushed a bit more/less than this to fan out into an RGB fringe on the edges.
const FOOTER_WOBBLE_MAX = 22;
const CHROMA_HI = 1.45; // red channel = base * CHROMA_HI
const CHROMA_LO = 0.55; // blue channel = base * CHROMA_LO

const SOCIAL_LINKS = [
  { label: "GitHub", href: "https://github.com/OSMANSAKIR" },
  { label: "LinkedIn", href: "https://www.linkedin.com/in/osman-sakir/" },
];

export default function Footer() {
  const { t } = useLanguage();
  const reduced = useReducedMotion();
  const email = t("contact.email") as string;
  const name = t("home.name") as string;

  const nameRef = useRef<HTMLParagraphElement>(null);
  const measureRef = useRef<HTMLSpanElement>(null);
  const [nameFontSize, setNameFontSize] = useState(NAME_MEASURE_FONT_SIZE);

  // RGB liquid wobble on hover of the big name (see useChromaWobble + ChromaFilter).
  const [nameHover, setNameHover] = useState(false);
  const filterId = `footer-wobble-${useId().replace(/:/g, "")}`;
  const { rRef, gRef, bRef, filterActive } = useChromaWobble(
    nameHover,
    FOOTER_WOBBLE_MAX,
    CHROMA_HI,
    CHROMA_LO,
    0.12,
    !!reduced
  );

  useLayoutEffect(() => {
    function fit() {
      const container = nameRef.current;
      const measure = measureRef.current;
      if (!container || !measure) return;
      const measuredWidth = measure.getBoundingClientRect().width;
      if (measuredWidth === 0) return;
      const scale = container.clientWidth / measuredWidth;
      setNameFontSize(NAME_MEASURE_FONT_SIZE * scale);
    }
    fit();
    window.addEventListener("resize", fit);
    document.fonts?.ready?.then(fit);
    return () => window.removeEventListener("resize", fit);
  }, [name]);

  return (
    <footer className="bg-black px-4 md:px-5 py-8 md:py-10">
      <div className="border-t border-white/10 pt-6 md:pt-8 grid grid-cols-2 md:flex md:flex-wrap items-baseline justify-between gap-x-6 gap-y-3 md:gap-12">
        <a
          href={`mailto:${email}`}
          className={`${LINK_STYLE} text-[#D9D9D9] hover:text-white transition-colors`}
        >
          Mail
        </a>
        {SOCIAL_LINKS.map((link) => (
          <a
            key={link.label}
            href={link.href}
            target="_blank"
            rel="noreferrer"
            className={`${LINK_STYLE} text-[#D9D9D9] hover:text-white transition-colors`}
          >
            {link.label}
          </a>
        ))}
      </div>
      <p
        ref={nameRef}
        onMouseEnter={() => setNameHover(true)}
        onMouseLeave={() => setNameHover(false)}
        className="font-clash font-bold text-[#D9D9D9] leading-none mt-8 md:mt-10 select-none whitespace-nowrap"
        style={{
          fontSize: nameFontSize,
          filter: filterActive ? `url(#${filterId})` : undefined,
        }}
      >
        {name}
      </p>
      <p className="mt-6 md:mt-8 text-sm text-white/40">
        © {new Date().getFullYear()} {name}. {t("footer.rights") as string}
      </p>
      <span
        ref={measureRef}
        aria-hidden="true"
        className="font-clash font-bold whitespace-nowrap fixed top-0 left-0 -z-10 opacity-0 pointer-events-none"
        style={{ fontSize: NAME_MEASURE_FONT_SIZE }}
      >
        {name}
      </span>

      <ChromaFilter id={filterId} rRef={rRef} gRef={gRef} bRef={bRef} />
    </footer>
  );
}
