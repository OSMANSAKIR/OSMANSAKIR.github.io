"use client";

import {
  createContext,
  useCallback,
  useContext,
  useEffect,
  useMemo,
  useState,
  type ReactNode,
} from "react";

export type Lang = "tr" | "en";

type Translations = Record<string, any>;

const translations: Record<Lang, Translations> = {
  tr: {
    nav: {
      blog: "Blog",
      projects: "Projeler",
      experience: "Deneyim",
      demos: "Demolar",
      contact: "İletişim",
    },
    home: {
      name: "Osman Şakır",
      title: "Yapay Zeka Güvenliği ve Hizalama Araştırmacısı",
      bio: "Modellerin niyet ettiğimiz şeyi yapmasını sağlamak üzerine çalışıyorum. Oyun teorisi, davranışsal deneyler ve yorumlanabilirlik araştırmalarıyla ilgileniyorum.",
      cardLabels: {
        blog: "Blog",
        projects: "Projeler",
        experience: "Deneyim",
        demos: "Demolar",
        contact: "İletişim",
      },
      feed: {
        title: "Feed",
        empty: "Henüz içerik yok.",
      },
    },
    blog: { title: "Blog", comingSoon: "Yakında geliyor." },
    footer: { rights: "Tüm hakları saklıdır." },
    projects: { title: "Projeler", comingSoon: "Yakında geliyor." },
    experience: {
      title: "Deneyim",
      comingSoon: "Yakında geliyor.",
      skillsTitle: "Yetenekler",
      since: (year: number) => `${year}'den beri`,
    },
    skillLevels: {
      expert: "Uzman",
      advanced: "İleri Seviye",
      intermediate: "Orta Seviye",
      beginner: "Başlangıç",
    },
    contact: {
      title: "İletişim",
      comingSoon: "Bana e-posta ile ulaşabilirsiniz.",
      email: "osmaansakir@gmail.com",
      role: "Bilgisayar Mühendisi",
      location: "Ankara, Türkiye",
      linkedin: "LinkedIn",
      github: "GitHub",
    },
    demos: {
      title: "Demolar",
      subtitle: "İnteraktif oyunlar ve deneyler",
      play: "Oyna",
      close: "Kapat",
      comingSoonTitle: "Yakında",
      comingSoonDesc: "Yolda daha fazla deney var.",
      comingSoonBadge: "yakında",
      pd: {
        title: "Mahkumun İkilemi",
        desc: "İki oyuncu aynı anda iş birliği mi ihanet mi seçer? Oyun teorisinin en klasik deneyi.",
        tags: ["Oyun Teorisi", "Strateji", "Nash Dengesi"],
      },
      pg: {
        title: "Kamu Malı Oyunu",
        desc: "Ortak kavanoza ne kadar koyarsın? Herkesin kazandığı ama kimsenin tek başına koymak istemediği bir ikilem.",
        tags: ["Davranışsal Ekonomi", "İş Birliği", "Bedavacılık"],
      },
      sq: {
        title: "Kozmik Fındık",
        desc: "Sincap fındık topladıkça ağaç büyür. Gökyüzü kararır, yıldızlar çıkar; hedef atmosferin en üst katmanı.",
        tags: ["Pixel Art", "Oyun", "Atmosfer"],
      },
    },
  },
  en: {
    nav: {
      blog: "Blog",
      projects: "Projects",
      experience: "Experience",
      demos: "Demos",
      contact: "Contact",
    },
    home: {
      name: "Osman Şakır",
      title: "AI Safety & Alignment Researcher",
      bio: "I work on making models do what we actually intend. Interested in game theory, behavioral experiments, and interpretability research.",
      cardLabels: {
        blog: "Blog",
        projects: "Projects",
        experience: "Experience",
        demos: "Demos",
        contact: "Contact",
      },
      feed: {
        title: "Feed",
        empty: "No content yet.",
      },
    },
    blog: { title: "Blog", comingSoon: "Coming soon." },
    footer: { rights: "All rights reserved." },
    projects: { title: "Projects", comingSoon: "Coming soon." },
    experience: {
      title: "Experience",
      comingSoon: "Coming soon.",
      skillsTitle: "Skills",
      since: (year: number) => `since ${year}`,
    },
    skillLevels: {
      expert: "Expert",
      advanced: "Advanced",
      intermediate: "Intermediate",
      beginner: "Beginner",
    },
    contact: {
      title: "Contact",
      comingSoon: "Reach me via email.",
      email: "osmaansakir@gmail.com",
      role: "Computer Engineer",
      location: "Ankara, Turkey",
      linkedin: "LinkedIn",
      github: "GitHub",
    },
    demos: {
      title: "Demos",
      subtitle: "Interactive games and experiments",
      play: "Play",
      close: "Close",
      comingSoonTitle: "Coming Soon",
      comingSoonDesc: "More experiments on the way.",
      comingSoonBadge: "coming soon",
      pd: {
        title: "Prisoner's Dilemma",
        desc: "Two players simultaneously choose to cooperate or defect. The most classic experiment in game theory.",
        tags: ["Game Theory", "Strategy", "Nash Equilibrium"],
      },
      pg: {
        title: "Public Goods Game",
        desc: "How much do you put in the shared jar? A dilemma where everyone gains together, but no one wants to pay alone.",
        tags: ["Behavioral Economics", "Cooperation", "Free Riding"],
      },
      sq: {
        title: "The Cosmic Hazelnut",
        desc: "Every nut the squirrel gathers makes the tree grow. The sky darkens, stars come out; the goal is the top layer of the atmosphere.",
        tags: ["Pixel Art", "Game", "Atmosphere"],
      },
    },
  },
};

type TFn = (key: string, ...args: any[]) => any;

interface Ctx {
  lang: Lang;
  setLang: (l: Lang) => void;
  t: TFn;
}

const LanguageContext = createContext<Ctx | null>(null);

export function LanguageProvider({ children }: { children: ReactNode }) {
  const [lang, setLangState] = useState<Lang>("tr");

  useEffect(() => {
    if (typeof window === "undefined") return;
    // 1) Manual preference (user previously clicked TR/EN) always wins.
    // Storage can be blocked (e.g. a third-party iframe on itch.io or GamePix): then it just isn't remembered.
    let saved: Lang | null = null;
    try {
      saved = window.localStorage.getItem("lang") as Lang | null;
    } catch {}
    if (saved === "tr" || saved === "en") {
      setLangState(saved);
      return;
    }
    // 2) Otherwise, sniff the browser's preferred language. Turkish system
    //    → TR; anything else → EN. This catches Turkish speakers abroad and
    //    non-Turkish speakers in Turkey accurately, without IP lookups.
    const browserLang =
      navigator.language ||
      (navigator.languages && navigator.languages[0]) ||
      "";
    setLangState(browserLang.toLowerCase().startsWith("tr") ? "tr" : "en");
  }, []);

  const setLang = useCallback((l: Lang) => {
    setLangState(l);
    try {
      window.localStorage.setItem("lang", l);
    } catch {}
  }, []);

  const t = useCallback<TFn>(
    (key, ...args) => {
      const parts = key.split(".");
      let node: any = translations[lang];
      for (const p of parts) {
        if (node && typeof node === "object" && p in node) node = node[p];
        else return key;
      }
      if (typeof node === "function") return node(...args);
      return node;
    },
    [lang]
  );

  const value = useMemo(() => ({ lang, setLang, t }), [lang, setLang, t]);

  return (
    <LanguageContext.Provider value={value}>
      {children}
    </LanguageContext.Provider>
  );
}

export function useLanguage() {
  const ctx = useContext(LanguageContext);
  if (!ctx) throw new Error("useLanguage must be used within LanguageProvider");
  return ctx;
}
