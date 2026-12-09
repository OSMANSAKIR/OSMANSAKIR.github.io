// The itch.io build: the same game component as the website, without the site around it.
import { createRoot } from "react-dom/client";
import SquirrelTree from "@/components/demos/SquirrelTree";
import { LanguageProvider, useLanguage } from "@/context/LanguageContext";

function App() {
  const { lang, setLang } = useLanguage();
  return (
    <div className="itch-stage relative [container-type:inline-size]">
      <SquirrelTree chart={false} />
      <button
        onClick={() => setLang(lang === "tr" ? "en" : "tr")}
        // Keep focus on the stage, or the game would pause.
        onMouseDown={(e) => e.preventDefault()}
        // Top right, beside the mute button (1.7cqw = 3% of the 16:9 stage, also when a portrait pad sits under it); itch's fullscreen button sits in the bottom-right corner.
        className="font-pixel absolute right-[6%] top-[1.7cqw] z-10 flex h-[2.2em] items-center px-[0.3em] text-[max(10px,1.45cqw)] text-white/90 hover:text-white [filter:drop-shadow(0_2px_0_#000)]"
      >
        {lang === "tr" ? "EN" : "TR"}
      </button>
    </div>
  );
}

// The itch.io page is in English, so start in English unless the player picked TR before.
// (The GamePix build follows the system language instead, as GamePix asks.)
try {
  if (!("GamePix" in window) && !localStorage.getItem("lang")) localStorage.setItem("lang", "en");
} catch {}

createRoot(document.getElementById("root")!).render(
  <LanguageProvider>
    <App />
  </LanguageProvider>,
);
