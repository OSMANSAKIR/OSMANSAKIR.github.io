"use client";

import { useLanguage } from "@/context/LanguageContext";
import FeedListLayout from "@/components/FeedListLayout";
import { demosList } from "@/content/demos";

export default function DemosPage() {
  const { t } = useLanguage();

  return (
    <FeedListLayout
      titleKey="demos.title"
      cols={2}
      items={demosList.map((demo) => ({
        key: demo.slug,
        href: `/demos/${demo.slug}`,
        tagLabel: demo.tagsKey
          ? (t(demo.tagsKey) as string[])[0]
          : demo.tag,
        title: demo.titleKey ? (t(demo.titleKey) as string) : demo.title!,
        description: demo.descriptionKey
          ? (t(demo.descriptionKey) as string)
          : demo.description,
        image: demo.image,
      }))}
    />
  );
}
