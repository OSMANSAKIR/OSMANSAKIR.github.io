"use client";

import Link from "next/link";
import { useLanguage } from "@/context/LanguageContext";
import { typography } from "@/lib/typography";
import ScrollRowPicker from "@/components/ScrollRowPicker";
import SquareFeedCard from "@/components/SquareFeedCard";
import { skillsList } from "@/content/skills";

// Mirrors the Experience picker style on the right column: same scroll-row
// behaviour, frameless squircle-clipped logos, one skill per row. Each card
// now shows level (caption) + name (title) + years (secondary) so it reads
// like the experience cards next to it.
export default function SkillsPanel() {
  const { t, lang } = useLanguage();

  const yearsLabel = (n: number) =>
    lang === "en"
      ? `${n} ${n === 1 ? "year" : "years"} of experience`
      : `${n} yıldır`;

  const cards = skillsList.map((skill) => (
    <SquareFeedCard
      key={skill.slug}
      image={skill.logo}
      caption={skill.level[lang]}
      primaryText={skill.name}
      secondaryText={yearsLabel(skill.years)}
      color="transparent"
      gapClassName="gap-3 md:gap-4"
    />
  ));

  return (
    <div>
      <div className="border-t border-white/10 mb-6 md:mb-8" />
      <Link
        href="/skills"
        className={`group inline-flex items-baseline gap-2 md:gap-3 ${typography.h1} text-white hover:text-accent transition-colors`}
      >
        <span>{t("experience.skillsTitle") as string}</span>
        <span aria-hidden className="text-[0.55em] text-text-muted group-hover:text-accent transition-colors">
          →
        </span>
      </Link>
      {cards.length > 0 && (
        <div className="mt-8 md:mt-12">
          <ScrollRowPicker items={cards} cols={1} />
        </div>
      )}
    </div>
  );
}
