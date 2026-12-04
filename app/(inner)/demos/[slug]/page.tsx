import DemoDetail from "@/components/DemoDetail";
import { allDemos, demosList } from "@/content/demos";

// Static export needs every demo URL known at build time. Drafts get a page
// only on the dev server, matching DemoDetail.
export function generateStaticParams() {
  const pool = process.env.NODE_ENV === "production" ? demosList : allDemos;
  return pool.map((demo) => ({ slug: demo.slug }));
}

export default async function DemoDetailPage({
  params,
}: {
  params: Promise<{ slug: string }>;
}) {
  const { slug } = await params;
  return <DemoDetail slug={slug} />;
}
