"use client";

import { motion } from "framer-motion";
import { useLanguage } from "@/context/LanguageContext";

const HEADINGS = {
  tr: ["Ne yaşandı?", "Arkasındaki mekanizma", "Sonucu nasıl yorumlamalı?"],
  en: ["What happened?", "The mechanism behind it", "How to read your result"],
};

// End-of-game explainer shared by the demos: what happened in this game, the
// psychology/economics behind it, and how to interpret the outcome.
export default function Debrief({ sections }: { sections: [string, string, string] }) {
  const { lang } = useLanguage();
  return (
    <motion.section
      initial={{ opacity: 0, y: 8 }}
      animate={{ opacity: 1, y: 0 }}
      className="mt-8 grid md:grid-cols-3 gap-5 border-t border-white/10 pt-6"
    >
      {sections.map((body, i) => (
        <div key={i}>
          <h3 className="text-white font-semibold">{HEADINGS[lang][i]}</h3>
          <p className="mt-1.5 text-sm text-white/70 leading-relaxed">{body}</p>
        </div>
      ))}
    </motion.section>
  );
}
