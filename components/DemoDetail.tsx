"use client";

import { notFound } from "next/navigation";
import Link from "next/link";
import { useLanguage } from "@/context/LanguageContext";
import { allDemos, demosList } from "@/content/demos";
import PrisonersDilemma from "@/components/demos/PrisonersDilemma";
import PublicGoods from "@/components/demos/PublicGoods";
import SquirrelTree from "@/components/demos/SquirrelTree";
import { typography } from "@/lib/typography";

export default function DemoDetail({ slug, story }: { slug: string; story: { tr: string; en: string | null } | null }) {
  const { lang, t } = useLanguage();
  // Drafts open only on the local dev server (they're never exported).
  const pool = process.env.NODE_ENV === "production" ? demosList : allDemos;
  const demo = pool.find((d) => d.slug === slug);

  if (!demo) notFound();

  const title = demo.titleKey ? (t(demo.titleKey) as string) : demo.title!;
  const description = demo.descriptionKey
    ? (t(demo.descriptionKey) as string)
    : demo.description;
  const tags = demo.tagsKey ? (t(demo.tagsKey) as string[]) : demo.tag ? [demo.tag] : [];

  return (
    <article className="px-4 md:px-12">
      <div className="border-t border-white/10 mb-6 md:mb-10" />
      <Link href="/demos" className={`${typography.small} text-white/50 hover:text-white transition-colors`}>
        ← {t("demos.title")}
      </Link>
      <h1 className={`mt-5 md:mt-6 ${typography.h1} text-white`}>{title}</h1>
      {description && (
        <p className={`mt-3 ${typography.body} text-white/60 max-w-2xl`}>{description}</p>
      )}
      <div className="mt-3 flex flex-wrap gap-2">
        {tags.map((tag) => (
          <span key={tag} className={`${typography.small} text-text-muted`}>
            · {tag}
          </span>
        ))}
      </div>
      <div className="mt-8 md:mt-10">
        {demo.component === "pd" && <PrisonersDilemma />}
        {demo.component === "pg" && <PublicGoods />}
        {demo.component === "sq" && <SquirrelTree />}
      </div>
      {story && (
        <div
          className="prose prose-invert mt-12 md:mt-16 border-t border-white/10 pt-6 md:pt-10 max-w-full md:max-w-[calc(50vw-3rem)] prose-headings:font-cabinet prose-headings:font-semibold prose-p:font-sans prose-p:text-[clamp(15px,1.4vw,18px)] prose-p:text-white/80"
          dangerouslySetInnerHTML={{ __html: lang === "en" && story.en ? story.en : story.tr }}
        />
      )}
    </article>
  );
}
