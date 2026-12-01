"use client";

import Link from "next/link";
import { usePathname } from "next/navigation";
import { motion } from "framer-motion";
import { useLanguage } from "@/context/LanguageContext";

const ITEMS = [
  { href: "/projects", key: "nav.projects" },
  { href: "/experience", key: "nav.experience" },
  { href: "/blog", key: "nav.blog" },
  { href: "/demos", key: "nav.demos" },
  { href: "/contact", key: "nav.contact" },
];

export default function PillNav() {
  const pathname = usePathname();
  const { t } = useLanguage();

  return (
    <nav
      className="liquid-glass flex items-center gap-0.5 px-1.5 py-1.5 md:gap-1 md:px-2 md:py-2 rounded-full max-w-full overflow-x-auto"
      aria-label="Main navigation"
    >
      {ITEMS.map((item) => {
        const active = pathname?.startsWith(item.href);
        return (
          <Link
            key={item.href}
            href={item.href}
            className={`relative shrink-0 px-2.5 py-1.5 md:px-4 md:py-2 text-[12px] md:text-sm font-medium rounded-full transition-colors ${
              active ? "text-white" : "text-text-muted hover:text-white"
            }`}
          >
            {active && (
              <motion.span
                layoutId="pill-active-bg"
                className="absolute inset-0 rounded-full bg-white/10"
                transition={{ type: "spring", stiffness: 350, damping: 30 }}
                aria-hidden
              />
            )}
            {active && (
              <span
                className="absolute top-1 right-1 md:top-1.5 md:right-2 w-1 h-1 md:w-1.5 md:h-1.5 rounded-full bg-accent"
                aria-hidden
              />
            )}
            <span className="relative">{t(item.key)}</span>
          </Link>
        );
      })}
    </nav>
  );
}
