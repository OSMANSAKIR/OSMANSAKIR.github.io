"use client";

import { useLanguage } from "@/context/LanguageContext";
import PageTitle from "@/components/PageTitle";
import ContactForm from "@/components/ContactForm";
import { typography } from "@/lib/typography";
import { optimized } from "@/lib/images";

const portrait = optimized("/osman-portrait.jpg");

const BIO = {
  tr: "Merhaba! Ben Osman — Turing'de AI Safety & Alignment Specialist olarak büyük dil modellerinin insan değerleriyle uyumlu, güvenli ve doğru davranmasını sağlamak üzerine çalıştım. Ankara Üniversitesi Bilgisayar Mühendisliği (100% İngilizce) mezunuyum ve teknik geçmişimin yanında tasarımla da aktif olarak ilgileniyorum. Fikirleri somut ürünlere çevirmek, sıfırdan bir şey inşa etmek en sevdiğim şey; AI güvenliği, oyun teorisi, davranışsal deneyler ve yorumlanabilirlik araştırmaları benim en çok kafayı taktığım alanlar arasında.",
  en: "Hi there! I'm Osman — I worked at Turing as an AI Safety & Alignment Specialist, making large language models behave safely, reliably and in line with human values. I graduated from Ankara University's Computer Engineering program (fully in English) and stay active in design alongside my technical work. I love turning ideas into tangible products and building from scratch; AI safety, game theory, behavioral experiments and interpretability research are the areas I'm most invested in.",
};

const ROLE = {
  tr: "Bilgisayar Mühendisi · AI Safety Specialist",
  en: "Computer Engineer · AI Safety Specialist",
};

export default function ContactPage() {
  const { lang } = useLanguage();
  const name = "Osman Şakır";

  return (
    <div className="px-4 md:px-5 pt-12 md:pt-[144px]">
      {/* Page title sits at the same vertical position as Blog/Projects/Demos.
          The canonical contact info (Mail / social links) lives in the global
          Footer, so this page intentionally does NOT repeat it. */}
      <div className="border-t border-white/10 mb-6 md:mb-8" />
      <PageTitle titleKey="contact.title" />

      {/* Photo left half, name/role/bio right half. The text column's left edge
          sits on the page's horizontal center (grid-cols-2 → right col starts
          at 50%). Mobile stacks: name/role/bio first, then the photo. */}
      <div className="mt-12 md:mt-20 grid grid-cols-1 md:grid-cols-2 gap-8 md:gap-14 items-start">
        <div className="order-2 md:order-1 justify-self-start">
          <img
            src={portrait.src}
            srcSet={portrait.srcSet}
            sizes="384px"
            alt={name}
            className="w-56 h-56 sm:w-72 sm:h-72 md:w-80 md:h-80 lg:w-96 lg:h-96 object-cover overflow-hidden"
            style={{
              borderRadius: "clamp(24px, 2.6vw, 48px)",
              // @ts-expect-error -- corner-shape isn't in TS CSS typings yet
              cornerShape: "squircle",
            }}
            draggable={false}
          />
        </div>

        <div className="order-1 md:order-2 max-w-xl">
          <h1 className={`${typography.h1} text-white`}>{name}</h1>
          <p className={`mt-3 ${typography.bodyLg} text-text-muted`}>
            {ROLE[lang]}
          </p>
          <p className={`mt-8 md:mt-10 ${typography.body} text-white/85 leading-[1.7]`}>
            {BIO[lang]}
          </p>
        </div>
      </div>

      {/* Contact form — visitors send mail straight to my inbox via Web3Forms. */}
      <div className="mt-20 md:mt-28 border-t border-white/10 pt-12 md:pt-16">
        <ContactForm />
      </div>
    </div>
  );
}
