import { notFound } from "next/navigation";
import { getContentBySlug, getContentSlugs } from "@/lib/content";
import ContentDetailBody from "@/components/ContentDetailBody";

export function generateStaticParams() {
  return getContentSlugs("blog").map((slug) => ({ slug }));
}

export default async function BlogPostPage({
  params,
}: {
  params: Promise<{ slug: string }>;
}) {
  const { slug } = await params;
  const tr = await getContentBySlug("blog", slug, "tr");
  const en = await getContentBySlug("blog", slug, "en");
  if (!tr || tr.kind === "snapshot") notFound();

  return <ContentDetailBody section="blog" tr={tr} en={en} />;
}
