// Home feed card tag + emoji per category. blog/projects hrefs are derived
// per-item via their own slug; demos hrefs come from content/demos.ts (the
// games are hardcoded components, not markdown). Experience is intentionally
// absent: it only lives on /experience, not in the home feed.
export const HOME_CATEGORY_META: Record<
  "blog" | "projects" | "demos",
  { tagLabel: { tr: string; en: string }; emoji: string }
> = {
  blog: { tagLabel: { tr: "#blog", en: "#blog" }, emoji: "✍️" },
  projects: { tagLabel: { tr: "#projeler", en: "#projects" }, emoji: "📁" },
  demos: { tagLabel: { tr: "#demolar", en: "#demos" }, emoji: "🎮" },
};

// Placeholder pastel swatches until real images are uploaded per item.
export const PASTEL_PALETTE = [
  "#6FC2A8",
  "#EF8364",
  "#F6D789",
  "#7C5CBF",
  "#3FA88C",
  "#F2A85C",
];
