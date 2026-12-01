import SiteHeader from "@/components/SiteHeader";
import HeaderName from "@/components/HeaderName";
import CardGrid from "@/components/CardGrid";
import FeedSection from "@/components/FeedSection";
import FeedScrollCue from "@/components/FeedScrollCue";
import { getAllContent, type Lang } from "@/lib/content";

// Experience entries are deliberately left out of the home feed — they only
// appear on /experience.
function feedItems(lang: Lang) {
  return [...getAllContent("blog", lang), ...getAllContent("projects", lang)].sort(
    (a, b) => (b.date ?? "").localeCompare(a.date ?? "")
  );
}

export default function HomePage() {
  const tr = feedItems("tr");
  const en = feedItems("en");

  return (
    <main className="relative">
      {/* Hero — Figma main page: black canvas, logo top-left, fanned cards anchored to bottom */}
      <section className="relative min-h-screen flex flex-col bg-black">
        <SiteHeader center={<HeaderName />} />
        <div className="flex-1" />
        <div className="pb-20 md:pb-0">
          <CardGrid />
        </div>
        <FeedScrollCue />
      </section>

      {/* Below-the-fold: feed grid scrolls in here */}
      <section className="bg-bg">
        <FeedSection tr={tr} en={en} />
      </section>
    </main>
  );
}
