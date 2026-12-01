import ContentFeedList from "@/components/ContentFeedList";
import { getAllContent } from "@/lib/content";

export default function BlogPage() {
  return (
    <ContentFeedList
      section="blog"
      titleKey="blog.title"
      cols={4}
      titleAdornment={
        <img
          src="/no-ai.svg"
          alt="No AI used in blog posts"
          width={48}
          height={48}
          className="block w-10 h-10 md:w-16 md:h-16"
        />
      }
      tr={getAllContent("blog", "tr")}
      en={getAllContent("blog", "en")}
    />
  );
}
