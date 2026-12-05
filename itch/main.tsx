// The itch.io build: the same game component as the website, without the site around it.
import { createRoot } from "react-dom/client";
import SquirrelTree from "@/components/demos/SquirrelTree";
import { LanguageProvider, useLanguage } from "@/context/LanguageContext";

function App() {
  const { lang, setLang } = useLanguage();
  return (
    <div className="itch-stage relative">
      <SquirrelTree chart={false} />
      <button
        onClick={() => setLang(lang === "tr" ? "en" : "tr")}
        // Keep focus on the stage, or the game would pause.
        onMouseDown={(e) => e.preventDefault()}
        className="font-pixel absolute bottom-[1.5%] right-[2%] text-[max(10px,1.2vw)] text-white/80 hover:text-white"
      >
        {lang === "tr" ? "EN" : "TR"}
      </button>
    </div>
  );
}

// The itch.io page is in English, so start in English unless the player picked TR before.
try {
  if (!localStorage.getItem("lang")) localStorage.setItem("lang", "en");
} catch {}

createRoot(document.getElementById("root")!).render(
  <LanguageProvider>
    <App />
  </LanguageProvider>,
);
