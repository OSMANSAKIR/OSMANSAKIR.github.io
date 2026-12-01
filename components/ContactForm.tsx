"use client";

import { useState } from "react";
import { useLanguage } from "@/context/LanguageContext";
import { typography } from "@/lib/typography";

// Web3Forms access key. It is a PUBLIC key by design (meant to live in client
// code), so exposing it via NEXT_PUBLIC_* is fine. Get a free key at
// https://web3forms.com — enter your email, they mail you the key; messages
// then land in that inbox.
const ACCESS_KEY = process.env.NEXT_PUBLIC_WEB3FORMS_ACCESS_KEY ?? "";

type Status = "idle" | "submitting" | "success" | "error";

const COPY = {
  tr: {
    heading: "Bana mesaj gönder",
    sub: "Aşağıdaki formu doldur, mesajın doğrudan mail kutuma düşsün.",
    name: "Ad Soyad",
    email: "E-posta",
    message: "Mesajın",
    namePlaceholder: "Adın nedir?",
    emailPlaceholder: "sana nasıl dönebilirim?",
    messagePlaceholder: "Ne hakkında konuşmak istersin?",
    send: "Gönder",
    sending: "Gönderiliyor…",
    success: "Mesajın iletildi, teşekkürler! En kısa sürede döneceğim.",
    error: "Bir şeyler ters gitti. Lütfen tekrar dene ya da doğrudan mail at.",
    subject: "Portfolyo siten üzerinden yeni mesaj",
  },
  en: {
    heading: "Send me a message",
    sub: "Fill out the form below and it lands straight in my inbox.",
    name: "Name",
    email: "Email",
    message: "Message",
    namePlaceholder: "What's your name?",
    emailPlaceholder: "how can I reach you back?",
    messagePlaceholder: "What would you like to talk about?",
    send: "Send",
    sending: "Sending…",
    success: "Your message has been sent — thank you! I'll get back to you soon.",
    error: "Something went wrong. Please try again or email me directly.",
    subject: "New message from your portfolio site",
  },
} as const;

const FIELD_RADIUS = "clamp(16px, 1.6vw, 22px)";

export default function ContactForm() {
  const { lang } = useLanguage();
  const c = COPY[lang];
  const [status, setStatus] = useState<Status>("idle");

  async function handleSubmit(e: React.FormEvent<HTMLFormElement>) {
    e.preventDefault();
    if (!ACCESS_KEY) {
      // Key not configured yet — fail loudly in dev, softly for the visitor.
      console.warn(
        "[ContactForm] NEXT_PUBLIC_WEB3FORMS_ACCESS_KEY is missing. Add it to .env.local and restart the dev server."
      );
      setStatus("error");
      return;
    }

    const form = e.currentTarget;
    const data = new FormData(form);
    data.append("access_key", ACCESS_KEY);
    data.append("subject", c.subject);
    data.append("from_name", "Portfolio – osman-sakir.com");

    setStatus("submitting");
    try {
      const res = await fetch("https://api.web3forms.com/submit", {
        method: "POST",
        headers: { Accept: "application/json" },
        body: data,
      });
      const json = await res.json();
      if (json.success) {
        setStatus("success");
        form.reset();
      } else {
        setStatus("error");
      }
    } catch {
      setStatus("error");
    }
  }

  const fieldClass =
    `w-full bg-white/[0.04] border border-white/10 px-4 py-3 ${typography.body} ` +
    "text-white placeholder:text-text-muted outline-none focus:border-accent " +
    "transition-colors";

  return (
    <form onSubmit={handleSubmit} className="w-full max-w-2xl">
      <h2 className={`${typography.h2} text-white`}>{c.heading}</h2>
      <p className={`mt-2 ${typography.body} text-text-muted`}>{c.sub}</p>

      {/* Honeypot — real visitors never see or fill this; bots do. */}
      <input
        type="checkbox"
        name="botcheck"
        className="hidden"
        style={{ display: "none" }}
        tabIndex={-1}
        autoComplete="off"
      />

      <div className="mt-8 grid grid-cols-1 sm:grid-cols-2 gap-4">
        <label className="block">
          <span className={`${typography.small} text-text-muted`}>{c.name}</span>
          <input
            type="text"
            name="name"
            required
            placeholder={c.namePlaceholder}
            className={`mt-2 ${fieldClass}`}
            style={{ borderRadius: FIELD_RADIUS }}
          />
        </label>
        <label className="block">
          <span className={`${typography.small} text-text-muted`}>{c.email}</span>
          <input
            type="email"
            name="email"
            required
            placeholder={c.emailPlaceholder}
            className={`mt-2 ${fieldClass}`}
            style={{ borderRadius: FIELD_RADIUS }}
          />
        </label>
      </div>

      <label className="block mt-4">
        <span className={`${typography.small} text-text-muted`}>{c.message}</span>
        <textarea
          name="message"
          required
          rows={5}
          placeholder={c.messagePlaceholder}
          className={`mt-2 resize-y ${fieldClass}`}
          style={{ borderRadius: FIELD_RADIUS }}
        />
      </label>

      <div className="mt-6 flex flex-wrap items-center gap-4">
        <button
          type="submit"
          disabled={status === "submitting"}
          className={`${typography.small} font-medium bg-accent text-white px-7 py-3 rounded-full hover:opacity-90 disabled:opacity-60 transition-opacity`}
        >
          {status === "submitting" ? c.sending : c.send}
        </button>

        {status === "success" && (
          <p className={`${typography.small} text-accent`}>{c.success}</p>
        )}
        {status === "error" && (
          <p className={`${typography.small} text-red-400`}>{c.error}</p>
        )}
      </div>
    </form>
  );
}
