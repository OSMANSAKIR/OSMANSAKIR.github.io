import ContentFeedList from "@/components/ContentFeedList";
import { getAllContent } from "@/lib/content";

export default function ProjectsPage() {
  return (
    <ContentFeedList
      section="projects"
      titleKey="projects.title"
      cols={2}
      tr={getAllContent("projects", "tr")}
      en={getAllContent("projects", "en")}
    />
  );
}
