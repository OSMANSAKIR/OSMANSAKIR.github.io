import SiteHeader from "@/components/SiteHeader";
import PillNav from "@/components/PillNav";

export default function InnerLayout({
  children,
}: {
  children: React.ReactNode;
}) {
  return (
    <div className="relative min-h-screen">
      <SiteHeader center={<PillNav />} />
      <main className="pt-[120px] md:pt-[120px] pb-16 md:pb-24">{children}</main>
    </div>
  );
}
