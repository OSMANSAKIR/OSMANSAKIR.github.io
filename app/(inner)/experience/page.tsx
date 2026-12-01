import PageTitle from "@/components/PageTitle";
import ExperienceList from "@/components/ExperienceList";
import SkillsPanel from "@/components/SkillsPanel";
import { getAllContent } from "@/lib/content";

export default function ExperiencePage() {
  // Load both language variants on the server so the client can switch
  // without a network round-trip. Default order is newest first.
  const tr = getAllContent("experience", "tr");
  const en = getAllContent("experience", "en");

  return (
    <div className="grid grid-cols-1 md:grid-cols-2 gap-y-12 md:gap-x-10 px-4 md:px-5 pt-12 md:pt-[144px]">
      <div>
        <div className="border-t border-white/10 mb-6 md:mb-8" />
        <PageTitle titleKey="experience.title" />
        <ExperienceList tr={tr} en={en} />
      </div>
      <SkillsPanel />
    </div>
  );
}
