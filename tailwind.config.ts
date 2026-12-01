import type { Config } from "tailwindcss";
import typography from "@tailwindcss/typography";

const config: Config = {
  content: [
    "./app/**/*.{ts,tsx}",
    "./components/**/*.{ts,tsx}",
    "./context/**/*.{ts,tsx}",
    "./lib/**/*.{ts,tsx}",
  ],
  theme: {
    extend: {
      colors: {
        bg: "#000000",
        surface: "#141414",
        bordr: "#2a2a2a",
        "text-primary": "#f0f0f0",
        "text-muted": "#3B3B3B",
        accent: "#4f8ef7",
      },
      borderRadius: { card: "16px" },
      fontFamily: {
        sans: ["var(--font-inter)", "sans-serif"],
        display: ["var(--font-geist-sans)", "sans-serif"],
        clash: ["var(--font-clash)", "sans-serif"],
        cabinet: ["var(--font-cabinet)", "sans-serif"],
      },
    },
  },
  plugins: [typography],
};
export default config;
