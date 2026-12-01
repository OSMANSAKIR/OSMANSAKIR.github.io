import type { Metadata } from "next";
import { Inter } from "next/font/google";
import { GeistSans } from "geist/font/sans";
import { LanguageProvider } from "@/context/LanguageContext";
import Footer from "@/components/Footer";
import SmoothScroll from "@/components/SmoothScroll";
import "./globals.css";

const inter = Inter({ subsets: ["latin"], variable: "--font-inter" });

export const metadata: Metadata = {
  metadataBase: new URL("https://osmansakir.com"),
  title: "Osman Şakır",
  description: "AI Safety & Alignment Researcher",
  icons: {
    icon: "/honest-logo.svg",
  },
};

export default function RootLayout({
  children,
}: {
  children: React.ReactNode;
}) {
  return (
    <html lang="tr" className={`${inter.variable} ${GeistSans.variable}`}>
      <head>
        <link
          href="https://api.fontshare.com/v2/css?f[]=clash-display@700&f[]=cabinet-grotesk@500,600,700&display=swap"
          rel="stylesheet"
        />
        {/* Umami: cookieless visitor analytics */}
        <script defer src="https://cloud.umami.is/script.js" data-website-id="fb6e956f-6d8a-4559-aec0-f8617e752a14" />
      </head>
      <body className="bg-bg text-text-primary min-h-screen antialiased">
        <SmoothScroll />
        <LanguageProvider>
          {children}
          <Footer />
        </LanguageProvider>
      </body>
    </html>
  );
}
