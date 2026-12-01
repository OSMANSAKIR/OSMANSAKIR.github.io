import DemoDetail from "@/components/DemoDetail";
import { demosList } from "@/content/demos";

// Static export needs every demo URL known at build time.
export function generateStaticParams() {
  return demosList.map((demo) => ({ slug: demo.slug }));
}

export default async function DemoDetailPage({
  params,
}: {
  params: Promise<{ slug: string }>;
}) {
  const { slug } = await params;
  return <DemoDetail slug={slug} />;
}
