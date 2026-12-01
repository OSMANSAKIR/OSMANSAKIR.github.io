import SiteHeader from "@/components/SiteHeader";

// /skills sits OUTSIDE the (inner) route group so it doesn't inherit the
// PillNav — replaced by a back-arrow that the page itself renders next to
// its title.
export default function SkillsLayout({ children }: { children: React.ReactNode }) {
  return (
    <div className="relative min-h-screen">
      <SiteHeader />
      <main className="pt-[120px] pb-16 md:pb-24">{children}</main>
    </div>
  );
}
