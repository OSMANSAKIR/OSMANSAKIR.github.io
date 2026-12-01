import { notFound } from "next/navigation";
import { getContentBySlug, getContentSlugs } from "@/lib/content";
import ContentDetailBody from "@/components/ContentDetailBody";

export function generateStaticParams() {
  return getContentSlugs("projects").map((slug) => ({ slug }));
}

export default async function ProjectPage({
  params,
}: {
  params: Promise<{ slug: string }>;
}) {
  const { slug } = await params;
  const tr = await getContentBySlug("projects", slug, "tr");
  const en = await getContentBySlug("projects", slug, "en");
  if (!tr || tr.kind === "snapshot") notFound();

  return <ContentDetailBody section="projects" tr={tr} en={en} />;
}
