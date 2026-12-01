"use client";

import { useLanguage } from "@/context/LanguageContext";
import ScrollRowPicker from "@/components/ScrollRowPicker";
import SquareFeedCard from "@/components/SquareFeedCard";
import { pickLang } from "@/lib/pickLang";
import type { ContentMeta } from "@/lib/content";

interface Props {
  tr: ContentMeta[];
  en: ContentMeta[];
}

// Client-side language switch for the experience picker. Server hands us both
// language datasets; we pick the one matching the active language. Fallback
// to TR if an EN entry is missing (partial translation is OK).
export default function ExperienceList({ tr, en }: Props) {
  const { lang } = useLanguage();
  const items = pickLang(tr, en, lang);

  // Cards are informational only — no detail pages; details are for interviews.
  const cards = items.map((item) => (
    <div key={item.slug}>
      <SquareFeedCard
        image={item.image}
        caption={item.tag}
        primaryText={item.title}
        secondaryText={item.period}
        color="transparent"
      />
    </div>
  ));

  if (cards.length === 0) return null;

  return (
    <div className="mt-8 md:mt-12">
      <ScrollRowPicker items={cards} cols={1} />
    </div>
  );
}
