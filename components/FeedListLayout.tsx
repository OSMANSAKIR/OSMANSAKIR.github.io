import type { ReactNode } from "react";
import PageTitle from "@/components/PageTitle";
import FeedSquircleCard from "@/components/FeedSquircleCard";
import ScrollRowPicker from "@/components/ScrollRowPicker";
import { PASTEL_PALETTE } from "@/content/feed";

export interface FeedListItem {
  key: string;
  href: string;
  external?: boolean;
  tagLabel?: string;
  title: string;
  description?: string;
  image?: string;
  priority?: boolean;
}

interface Props {
  titleKey: string;
  items: FeedListItem[];
  cols: 1 | 2 | 3 | 4;
  /** Element rendered inline to the right of the page title (e.g. a badge). */
  titleAdornment?: ReactNode;
}

export default function FeedListLayout({ titleKey, items, cols, titleAdornment }: Props) {
  const cards = items.map((item, index) => (
    <FeedSquircleCard
      key={item.key}
      href={item.href}
      external={item.external}
      tagLabel={item.tagLabel}
      title={item.title}
      description={item.description}
      image={item.image}
      priority={item.priority}
      color={PASTEL_PALETTE[index % PASTEL_PALETTE.length]}
    />
  ));

  return (
    <>
      <div className="px-4 md:px-5 pt-12 md:pt-[144px]">
        <div className="border-t border-white/10 mb-6 md:mb-8" />
        <div className="flex items-center gap-3 md:gap-5 flex-wrap">
          <PageTitle titleKey={titleKey} />
          {titleAdornment}
        </div>
      </div>
      {cards.length > 0 && (
        <div className="mt-8 md:mt-12 px-4 md:px-5">
          <ScrollRowPicker items={cards} cols={cols} />
        </div>
      )}
    </>
  );
}
