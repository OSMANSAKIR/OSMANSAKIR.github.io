"use client";

import { useLanguage } from "@/context/LanguageContext";

export default function AboutSection() {
  const { t } = useLanguage();
  return (
    <section className="text-center max-w-2xl mx-auto px-6 pt-32 pb-12">
      <h1 className="font-display font-normal text-5xl md:text-6xl tracking-tight text-text-muted">
        {t("home.name")}
      </h1>
      <p className="mt-4 text-lg md:text-xl text-[#f0f0f0]/85">
        {t("home.title")}
      </p>
      <p className="mt-6 text-text-muted leading-relaxed">
        {t("home.bio")}
      </p>
    </section>
  );
}
