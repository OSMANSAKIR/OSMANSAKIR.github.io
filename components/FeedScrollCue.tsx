"use client";

import { useLanguage } from "@/context/LanguageContext";
import { typography } from "@/lib/typography";

export default function FeedScrollCue() {
  const { t } = useLanguage();
  return (
    <a
      href="#feed"
      aria-label={`${t("home.feed.title")} ↓`}
      className={`absolute bottom-6 left-1/2 -translate-x-1/2 md:bottom-8 md:left-5 md:translate-x-0 z-10 ${typography.caption} text-white/70 hover:text-white transition-colors flex flex-col items-center md:flex-row md:items-baseline md:gap-1`}
    >
      <span>{t("home.feed.title")}</span>
      <span className="text-base md:text-inherit leading-none" aria-hidden>↓</span>
    </a>
  );
}
