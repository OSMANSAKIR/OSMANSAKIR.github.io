"use client";

import Link from "next/link";
import { useLanguage } from "@/context/LanguageContext";
import { typography } from "@/lib/typography";
import SquareFeedCard from "@/components/SquareFeedCard";
import { skillsList } from "@/content/skills";

export default function SkillsPage() {
  const { t, lang } = useLanguage();

  // Match the /experience skills panel label exactly.
  const yearsLabel = (n: number) =>
    lang === "en"
      ? `${n} ${n === 1 ? "year" : "years"} of experience`
      : `${n} yıldır`;

  return (
    <div className="px-4 md:px-5 pt-12 md:pt-[144px]">
      <div className="border-t border-white/10 mb-6 md:mb-8" />

      <Link
        href="/experience"
        aria-label={t("experience.title") as string}
        className={`group inline-flex items-baseline gap-3 md:gap-5 ${typography.h1} text-white hover:text-accent transition-colors`}
      >
        <span aria-hidden className="text-text-muted group-hover:text-accent transition-colors">
          ←
        </span>
        <span>{t("experience.skillsTitle") as string}</span>
      </Link>

      {/* CSS grid so the row spans full width: the first column's left edge and
          the last column's right edge sit at the container padding (20px from
          the screen), and the column gap equals that same 20px. Cards are
          enlarged (bigger logo) to fill the wider columns. */}
      <div className="mt-12 md:mt-20 grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 xl:grid-cols-4 gap-x-4 md:gap-x-5 gap-y-10 md:gap-y-12">
        {skillsList.map((skill) => (
          <SquareFeedCard
            key={skill.slug}
            image={skill.logo}
            caption={skill.level[lang]}
            primaryText={skill.name}
            secondaryText={yearsLabel(skill.years)}
            color="transparent"
            gapClassName="gap-3 md:gap-4"
            thumbWidth="clamp(110px, 12vw, 176px)"
          />
        ))}
      </div>
    </div>
  );
}
