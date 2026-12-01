"use client";

import { useLanguage } from "@/context/LanguageContext";
import HomeFeedCard from "@/components/HomeFeedCard";
import { HOME_CATEGORY_META, PASTEL_PALETTE } from "@/content/feed";
import { demosList } from "@/content/demos";
import { pickLang } from "@/lib/pickLang";
import type { ContentMeta } from "@/lib/content";

type FeedType = "blog" | "projects";

const CATEGORY_HREF: Record<FeedType, string> = {
  blog: "/blog",
  projects: "/projects",
};

interface Props {
  /** Blog + project entries, both language variants, newest first. */
  tr: ContentMeta[];
  en: ContentMeta[];
}

export default function FeedSection({ tr, en }: Props) {
  const { lang, t } = useLanguage();
  const contentItems = pickLang(tr, en, lang);
  const hasItems = contentItems.length > 0 || demosList.length > 0;

  let colorIndex = 0;
  const nextColor = () => PASTEL_PALETTE[colorIndex++ % PASTEL_PALETTE.length];

  return (
    <section id="feed" className="px-4 md:px-5 pb-16 md:pb-24 pt-16 md:pt-24 scroll-mt-24">
      {!hasItems ? (
        <p className="text-text-muted">{t("home.feed.empty")}</p>
      ) : (
        <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-4 md:gap-5">
          {contentItems.map((item, index) => {
            const type = item.type as FeedType;
            return (
              <HomeFeedCard
                key={`${type}-${item.slug}`}
                detailHref={
                  item.kind === "snapshot" && item.externalUrl
                    ? item.externalUrl
                    : `${CATEGORY_HREF[type]}/${item.slug}`
                }
                categoryHref={CATEGORY_HREF[type]}
                tagLabel={HOME_CATEGORY_META[type].tagLabel[lang]}
                emoji={HOME_CATEGORY_META[type].emoji}
                title={item.title}
                image={item.image}
                color={nextColor()}
                priority={index < 4}
              />
            );
          })}
          {demosList.map((demo) => (
            <HomeFeedCard
              key={demo.slug}
              detailHref={`/demos/${demo.slug}`}
              categoryHref="/demos"
              tagLabel={HOME_CATEGORY_META.demos.tagLabel[lang]}
              emoji={HOME_CATEGORY_META.demos.emoji}
              title={demo.titleKey ? (t(demo.titleKey) as string) : demo.title!}
              image={demo.image}
              color={nextColor()}
            />
          ))}
        </div>
      )}
    </section>
  );
}
