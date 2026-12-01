"use client";

import { useLanguage } from "@/context/LanguageContext";

export default function HeaderName() {
  const { t } = useLanguage();
  return (
    <span
      className="font-sans font-normal leading-[1.5] text-text-muted text-center"
      style={{ fontSize: "clamp(14px, 1vw, 22px)" }}
    >
      {t("home.name")}
    </span>
  );
}
