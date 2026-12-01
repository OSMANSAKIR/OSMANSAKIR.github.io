"use client";

import { useLanguage } from "@/context/LanguageContext";

export default function LanguageSwitcher() {
  const { lang, setLang } = useLanguage();
  const base = "text-sm font-medium transition-colors";
  return (
    <div className="flex items-center gap-2 select-none">
      <button
        onClick={() => setLang("en")}
        className={`${base} ${lang === "en" ? "text-white" : "text-text-muted hover:text-white"}`}
        aria-pressed={lang === "en"}
      >
        EN
      </button>
      <span className="text-text-muted">|</span>
      <button
        onClick={() => setLang("tr")}
        className={`${base} ${lang === "tr" ? "text-white" : "text-text-muted hover:text-white"}`}
        aria-pressed={lang === "tr"}
      >
        TR
      </button>
    </div>
  );
}
