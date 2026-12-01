import type { Lang } from "@/context/LanguageContext";

// Pick the visitor's language variant of a slug-keyed list. TR is the
// canonical list (it decides which items exist and their order); an EN entry
// replaces its TR twin when present, so a missing translation falls back to
// Turkish instead of disappearing.
export function pickLang<T extends { slug: string }>(tr: T[], en: T[], lang: Lang): T[] {
  if (lang !== "en") return tr;
  const enBySlug = new Map(en.map((item) => [item.slug, item]));
  return tr.map((item) => enBySlug.get(item.slug) ?? item);
}
