"use client";

import Link from "next/link";
import { useLanguage } from "@/context/LanguageContext";
import FadeImage from "@/components/FadeImage";
import { typography } from "@/lib/typography";
import type { ContentDoc } from "@/lib/content";

interface Props {
  section: "blog" | "projects";
  tr: ContentDoc;
  en: ContentDoc | null;
}

// Blog post / project detail. Server loads BOTH TR and EN docs; we pick the
// one matching the visitor's language at runtime (TR if EN is missing).
export default function ContentDetailBody({ section, tr, en }: Props) {
  const { lang, t } = useLanguage();
  const doc = lang === "en" && en ? en : tr;

  return (
    <article className="px-4 md:px-12">
      <div className="border-t border-white/10 mb-6 md:mb-10" />
      <Link
        href={`/${section}`}
        className={`${typography.small} text-white/50 hover:text-white transition-colors`}
      >
        ← {t(`nav.${section}`) as string}
      </Link>
      {doc.tag && (
        <div className={`mt-5 md:mt-6 ${typography.small} text-text-muted`}>{doc.tag}</div>
      )}
      <h1 className={`mt-2 ${typography.h1} text-white`}>{doc.title}</h1>
      {doc.date && <p className={`mt-3 ${typography.small} text-white/45`}>{doc.date}</p>}
      {doc.image && (
        <div className="mt-6 md:mt-10 w-full aspect-[16/9] overflow-hidden rounded-[16px] bg-white/5">
          <FadeImage src={doc.image} priority className="w-full h-full object-cover" />
        </div>
      )}
      <div
        className="prose prose-invert mt-6 md:mt-10 max-w-full md:max-w-[calc(50vw-3rem)] prose-headings:font-cabinet prose-headings:font-semibold prose-p:font-sans prose-p:text-[clamp(15px,1.4vw,18px)] prose-p:text-white/80"
        dangerouslySetInnerHTML={{ __html: doc.html }}
      />
    </article>
  );
}
