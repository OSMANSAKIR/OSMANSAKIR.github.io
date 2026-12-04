import fs from "fs";
import path from "path";
import matter from "gray-matter";
import { optimized } from "./images";

export type ContentType = "blog" | "projects" | "experience" | "demos";
export type ContentKind = "snapshot" | "case-study";
export type Lang = "tr" | "en";

export interface ContentMeta {
  type: ContentType;
  slug: string;
  title: string;
  description?: string;
  date?: string;
  image?: string;
  tag?: string;
  period?: string;
  kind: ContentKind;
  externalUrl?: string;
  draft?: boolean;
  /** Optional list of image URLs shown as a 2-per-row gallery in the body */
  gallery?: string[];
}

export interface ContentDoc extends ContentMeta {
  html: string;
}

const CONTENT_DIR = path.join(process.cwd(), "content");

function dirFor(type: ContentType) {
  return path.join(CONTENT_DIR, type);
}

function toMeta(type: ContentType, slug: string, data: Record<string, any>): ContentMeta {
  return {
    type,
    slug: data.slug ?? slug,
    title: data.title ?? slug,
    description: data.description,
    date: data.date,
    image: data.image,
    tag: data.tag,
    period: data.period,
    kind: data.type === "snapshot" ? "snapshot" : "case-study",
    externalUrl: data.externalUrl,
    draft: data.draft === true,
    gallery: Array.isArray(data.gallery) ? data.gallery : undefined,
  };
}

// Look up a lang-specific file first (e.g. `slug.en.md`); fall back to the
// base `slug.md`. Base is the canonical (Turkish) copy.
function resolveFile(type: ContentType, slug: string, lang?: Lang): string | null {
  const dir = dirFor(type);
  if (lang && lang !== "tr") {
    const langFile = path.join(dir, `${slug}.${lang}.md`);
    if (fs.existsSync(langFile)) return langFile;
  }
  const baseFile = path.join(dir, `${slug}.md`);
  if (fs.existsSync(baseFile)) return baseFile;
  return null;
}

export function getAllContent(type: ContentType, lang?: Lang): ContentMeta[] {
  const dir = dirFor(type);
  if (!fs.existsSync(dir)) return [];
  // Collect unique slugs (a slug can have both `.md` and `.en.md` — count once).
  const slugSet = new Set<string>();
  for (const file of fs.readdirSync(dir)) {
    if (!file.endsWith(".md")) continue;
    // strip the trailing `.en.md` or `.md`
    const withoutMd = file.replace(/\.md$/, "");
    const slug = withoutMd.replace(/\.(en|tr)$/, "");
    slugSet.add(slug);
  }

  const items: ContentMeta[] = [];
  for (const slug of slugSet) {
    const file = resolveFile(type, slug, lang);
    if (!file) continue;
    const raw = fs.readFileSync(file, "utf8");
    const { data } = matter(raw);
    const meta = toMeta(type, slug, data);
    if (!meta.draft) items.push(meta);
  }

  return items.sort((a, b) => (b.date ?? "").localeCompare(a.date ?? ""));
}

export function getContentSlugs(type: ContentType): string[] {
  return getAllContent(type).map((item) => item.slug);
}

export async function getContentBySlug(
  type: ContentType,
  slug: string,
  lang?: Lang
): Promise<ContentDoc | null> {
  const file = resolveFile(type, slug, lang);
  if (!file) return null;
  const raw = fs.readFileSync(file, "utf8");
  const { data, content } = matter(raw);
  const { marked } = await import("marked");
  const html = withMediaHints(await marked.parse(content));
  return { ...toMeta(type, slug, data), html };
}

// Load-performance hints for media inside article bodies. Images point at
// the resized WebP copies (lib/images.ts), only start downloading as the
// reader approaches them and decode off the main thread.
// Videos fetch just their metadata until the reader presses play.
function withMediaHints(html: string): string {
  return html
    .replace(/<img src="([^"]+)"/g, (tag, src) => {
      const img = optimized(decodeURI(src));
      return img.srcSet
        ? `<img src="${encodeURI(img.src)}" srcset="${img.srcSet}" sizes="(min-width: 768px) 50vw, 100vw"`
        : tag;
    })
    .replace(/<img(?![^>]*\bloading=)/g, '<img loading="lazy" decoding="async"')
    .replace(/<video(?![^>]*\bpreload=)/g, '<video preload="metadata" playsinline');
}
