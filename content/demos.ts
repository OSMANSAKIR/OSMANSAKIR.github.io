export type DemoComponent = "pd" | "pg" | "sq";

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
    slug: "prisoners-dilemma",
    titleKey: "demos.pd.title",
    descriptionKey: "demos.pd.desc",
    tagsKey: "demos.pd.tags",
    image: "/demos/prisoners-dilemma-cover.svg",
    component: "pd",
  },
  {
    slug: "public-goods-game",
    titleKey: "demos.pg.title",
    descriptionKey: "demos.pg.desc",
    tagsKey: "demos.pg.tags",
    image: "/demos/public-goods-game-cover.svg",
    component: "pg",
    draft: true,
  },
  {
    slug: "cosmic-hazelnut",
    titleKey: "demos.sq.title",
    descriptionKey: "demos.sq.desc",
    tagsKey: "demos.sq.tags",
    image: "/demos/cosmic-hazelnut-cover.png",
    component: "sq",
  },
];

export const demosList = allDemos.filter((d) => !d.draft);
