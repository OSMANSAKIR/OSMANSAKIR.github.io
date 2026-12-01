export type SkillLevel =
  | { en: "Beginner"; tr: "Başlangıç" }
  | { en: "Intermediate"; tr: "Orta Seviye" }
  | { en: "Proficient"; tr: "Yetkin" }
  | { en: "Advanced"; tr: "İleri Seviye" }
  | { en: "Expert"; tr: "Uzman" };

export interface SkillMeta {
  slug: string;
  name: string;
  logo: string;
  level: { en: string; tr: string };
  years: number;
}

// Each entry carries a bilingual level label + years of experience so the
// same list can render TR or EN copy per visitor's language.
export const skillsList: SkillMeta[] = [
  { slug: "python",       name: "Python",       logo: "/skills/python.png",       level: { en: "Advanced",     tr: "İleri Seviye" }, years: 6 },
  { slug: "javascript",   name: "JavaScript",   logo: "/skills/javascript.png",   level: { en: "Intermediate", tr: "Orta Seviye" },  years: 3 },
  { slug: "typescript",   name: "TypeScript",   logo: "/skills/typescript.svg",   level: { en: "Intermediate", tr: "Orta Seviye" },  years: 1 },
  { slug: "go",           name: "Go",           logo: "/skills/go.svg",           level: { en: "Intermediate", tr: "Orta Seviye" },  years: 1 },
  { slug: "react",        name: "React",        logo: "/skills/react.png",        level: { en: "Intermediate", tr: "Orta Seviye" },  years: 3 },
  { slug: "java",         name: "Java",         logo: "/skills/java.png",         level: { en: "Proficient",   tr: "Yetkin" },       years: 2 },
  { slug: "c",            name: "C",            logo: "/skills/c.png",            level: { en: "Advanced",     tr: "İleri Seviye" }, years: 5 },
  { slug: "figma",        name: "Figma",        logo: "/skills/figma.png",        level: { en: "Advanced",     tr: "İleri Seviye" }, years: 1 },
  { slug: "photoshop",    name: "Photoshop",    logo: "/skills/photoshop.png",    level: { en: "Expert",       tr: "Uzman" },        years: 8 },
  { slug: "illustrator",  name: "Illustrator",  logo: "/skills/illustrator.png",  level: { en: "Expert",       tr: "Uzman" },        years: 7 },
  { slug: "after-effects", name: "After Effects", logo: "/skills/after-effects.png", level: { en: "Advanced", tr: "İleri Seviye" }, years: 2 },
  { slug: "premiere-pro", name: "Premiere Pro", logo: "/skills/premiere-pro.png", level: { en: "Advanced",     tr: "İleri Seviye" }, years: 2 },
];
