"use client";

import type { ReactNode } from "react";
import { useLanguage } from "@/context/LanguageContext";
import FeedListLayout from "@/components/FeedListLayout";
import { pickLang } from "@/lib/pickLang";
import type { ContentMeta } from "@/lib/content";

interface Props {
  section: "blog" | "projects";
  titleKey: string;
  cols: 1 | 2 | 3 | 4;
  titleAdornment?: ReactNode;
  /** Server hands over both language variants; we pick at runtime. */
  tr: ContentMeta[];
  en: ContentMeta[];
}

export default function ContentFeedList({ section, titleKey, cols, titleAdornment, tr, en }: Props) {
  const { lang } = useLanguage();
  const items = pickLang(tr, en, lang);

  return (
    <FeedListLayout
      titleKey={titleKey}
      cols={cols}
      titleAdornment={titleAdornment}
      items={items.map((item, index) => ({
        key: item.slug,
        href:
          item.kind === "snapshot" && item.externalUrl
            ? item.externalUrl
            : `/${section}/${item.slug}`,
        external: item.kind === "snapshot",
        tagLabel: item.tag,
        title: item.title,
        description: item.description,
        image: item.image,
        priority: index < cols,
      }))}
    />
  );
}
