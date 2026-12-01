export type DemoComponent = "pd" | "pg";

export interface DemoMeta {
  slug: string;
  titleKey?: string;
  descriptionKey?: string;
  tagsKey?: string;
  title?: string;
  description?: string;
  tag?: string;
  /** Card cover (16:9), under /public. */
  image?: string;
  component: DemoComponent;
  /** true = built but hidden: no card, no page. */
  draft?: boolean;
}

// Every demo, published or not. Use `demosList` (drafts filtered out) in the UI.
export const allDemos: DemoMeta[] = [
  {
    slug: "mahkumun-ikilemi",
    titleKey: "demos.pd.title",
    descriptionKey: "demos.pd.desc",
    tagsKey: "demos.pd.tags",
    image: "/demos/mahkumun-ikilemi-cover.svg",
    component: "pd",
  },
  {
    slug: "kamu-mali-oyunu",
    titleKey: "demos.pg.title",
    descriptionKey: "demos.pg.desc",
    tagsKey: "demos.pg.tags",
    image: "/demos/kamu-mali-oyunu-cover.svg",
    component: "pg",
    draft: true,
  },
];

export const demosList = allDemos.filter((d) => !d.draft);
