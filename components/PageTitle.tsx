"use client";

import { useId, useState } from "react";
import { useReducedMotion } from "framer-motion";
import { useLanguage } from "@/context/LanguageContext";
import { useChromaWobble } from "@/lib/useWobble";
import ChromaFilter from "@/components/ChromaFilter";
import { typography } from "@/lib/typography";

// Page titles are smaller than the footer name, so they need less displacement
// to read as liquid without turning to mush.
const TITLE_WOBBLE_MAX = 14;

interface Props {
  titleKey: string;
  className?: string;
}

export default function PageTitle({ titleKey, className = "" }: Props) {
  const { t } = useLanguage();
  const reduced = useReducedMotion();

  const [hover, setHover] = useState(false);
  const filterId = `title-wobble-${useId().replace(/:/g, "")}`;
  const { rRef, gRef, bRef, filterActive } = useChromaWobble(
    hover,
    TITLE_WOBBLE_MAX,
    1.45,
    0.55,
    0.12,
    !!reduced
  );

  return (
    <>
      <h1
        onMouseEnter={() => setHover(true)}
        onMouseLeave={() => setHover(false)}
        className={`${typography.h1} text-white w-fit ${className}`}
        style={{ filter: filterActive ? `url(#${filterId})` : undefined }}
      >
        {t(titleKey) as string}
      </h1>
      <ChromaFilter id={filterId} rRef={rRef} gRef={gRef} bRef={bRef} />
    </>
  );
}
