"use client";

import { useEffect, useRef, useState, type KeyboardEvent } from "react";
import { AnimatePresence, motion } from "framer-motion";
import { Pixelify_Sans } from "next/font/google";
import { useLanguage } from "@/context/LanguageContext";
import { BOSS_HP, Game, type GameEvent } from "@/components/demos/squirrel/game";
import { submitTime } from "@/components/demos/squirrel/results";
import { Sound } from "@/components/demos/squirrel/sound";
import SqDistribution from "@/components/demos/squirrel/SqDistribution";
import type { WearKind } from "@/components/demos/squirrel/sprites";
import { LAYERS, VIEW_H, VIEW_W, WIN_Y, altitudeKm, layerAt } from "@/components/demos/squirrel/world";

const pixel = Pixelify_Sans({ subsets: ["latin", "latin-ext"] });

const T = {
  tr: {
    title: "Kozmik Fındık",
    intro: [
      "Eyvah, nine süpürgesini kaptı ve seni yakalamaya geliyor! İlk fındığı hemen kap, ağaç büyüsün, yukarı kaç.",
      "Sincabı W A S D ile dallarda gezdir. Fındığın yanına gelince üstünde bir kutu belirir; gidip gelen çubuğu yeşil alanda durdurmak için BOŞLUK tuşuna bas. Kaçırırsan fındık düşer.",
      "Arka arkaya tutturdukça kombo büyür, ağaç daha hızlı uzar. Kargalar fındıklarını çalmasın! Ekzosferdeki kozmik fındığı yakala, sonra uçan sincap olup yere süzül.",
    ],
    keyboard: "Klavye ile oynanır · M: sesi aç/kapat",
    start: "Başla",
    paused: "Duraklatıldı",
    resume: "Devam et",
    nuts: "Fındık",
    golds: "Altın",
    diamonds: "Elmas",
    combo: "Kombo",
    height: "Ağaç",
    goMove: "W A S D ile fındığa git",
    goSpace: "BOŞLUK",
    perfect: "Tam isabet!",
    hit: "Fındık!",
    gold: "Altın fındık!",
    diamond: "ELMAS FINDIK!",
    miss: "Kaçtı!",
    granny: "Nine geliyor! Yukarı kaç!",
    safe: "Kurtuldun!",
    crow: "Karga geliyor!",
    steal: "Karga fındığı kaptı!",
    found: (name: string) => `${name} buldun!`,
    wear: { tophat: "Silindir şapka", beanie: "Bere", tie: "Kravat", scarf: "Atkı", foulard: "Fular" } as Record<WearKind, string>,
    layers: ["Troposfer", "Stratosfer", "Mezosfer", "Termosfer", "Ekzosfer"],
    entered: ["", "Ağaç stratosfere ulaştı!", "Ağaç mezosfere ulaştı!", "Ağaç termosfere ulaştı!", "Ağaç ekzosfere ulaştı!"],
    boss: "Kozmik fındık uyandı! Dala konunca yakala!",
    bossName: "Kozmik Fındık",
    bossHit: (hp: number) => (hp ? `Vurdun! ${hp} kaldı` : "Kozmik fındık senin!"),
    hurt: { crow: "Karga çarptı!", boss: "Sarsıldın!" },
    glide: "Uçan sincap! Yere süzül",
    goGlide: "A D: yön · S: dalış · W: süzül",
    landed: "Eve döndün!",
    altitude: "İrtifa",
    goldCoat: "Altın sincap! Çok nadir",
    wonTitle: "Kozmik fındıkla eve döndün!",
    caughtTitle: "Nine seni yakaladı!",
    caughtHint: "İlk fındığı hızlıca kap ve süpürgenin yetişemeyeceği yere tırman.",
    time: "Süre",
    perfects: "Tam isabet",
    bestCombo: "En iyi kombo",
    outfit: "Gardırop",
    again: "Tekrar oyna",
    retry: "Tekrar dene",
    mute: "Sesi kapat",
    unmute: "Sesi aç",
  },
  en: {
    title: "The Cosmic Hazelnut",
    intro: [
      "Uh-oh, granny grabbed her broom and she's coming for you! Grab the first nut fast, let the tree grow, and climb out of reach.",
      "Move the squirrel along the branches with W A S D. Next to a nut a box appears above it; press SPACE to stop the sweeping bar on the green zone. Miss, and the nut falls.",
      "Catch in a row to build a combo and grow faster. Don't let the crows steal your nuts! Catch the cosmic hazelnut in the exosphere, then glide home as a flying squirrel.",
    ],
    keyboard: "Played with a keyboard · M: sound on/off",
    start: "Start",
    paused: "Paused",
    resume: "Resume",
    nuts: "Nuts",
    golds: "Golden",
    diamonds: "Diamond",
    combo: "Combo",
    height: "Tree",
    goMove: "W A S D to the nut",
    goSpace: "SPACE",
    perfect: "Bullseye!",
    hit: "Nut!",
    gold: "Golden nut!",
    diamond: "DIAMOND NUT!",
    miss: "Missed!",
    granny: "Granny's coming! Climb!",
    safe: "Safe!",
    crow: "Crow incoming!",
    steal: "The crow stole a nut!",
    found: (name: string) => `Found a ${name.toLowerCase()}!`,
    wear: { tophat: "Top hat", beanie: "Beanie", tie: "Tie", scarf: "Scarf", foulard: "Foulard" } as Record<WearKind, string>,
    layers: ["Troposphere", "Stratosphere", "Mesosphere", "Thermosphere", "Exosphere"],
    entered: ["", "The tree reached the stratosphere!", "The tree reached the mesosphere!", "The tree reached the thermosphere!", "The tree reached the exosphere!"],
    boss: "The cosmic nut woke up! Catch it when it lands!",
    bossName: "Cosmic Hazelnut",
    bossHit: (hp: number) => (hp ? `Hit! ${hp} to go` : "The cosmic nut is yours!"),
    hurt: { crow: "Crow hit!", boss: "Knocked off!" },
    glide: "Flying squirrel! Glide down",
    goGlide: "A D: steer · S: dive · W: float",
    landed: "Home safe!",
    altitude: "Altitude",
    goldCoat: "A golden squirrel! Very rare",
    wonTitle: "You brought the cosmic hazelnut home!",
    caughtTitle: "Granny caught you!",
    caughtHint: "Grab the first nut quickly and climb out of her broom's reach.",
    time: "Time",
    perfects: "Bullseyes",
    bestCombo: "Best combo",
    outfit: "Wardrobe",
    again: "Play again",
    retry: "Try again",
    mute: "Mute",
    unmute: "Unmute",
  },
};

const KEYS: Record<string, keyof Game["keys"]> = {
  KeyW: "up",
  ArrowUp: "up",
  KeyS: "down",
  ArrowDown: "down",
  KeyA: "left",
  ArrowLeft: "left",
  KeyD: "right",
  ArrowRight: "right",
};

const BAND_COLORS = ["#8ecbf0", "#4a78c0", "#2d2f7e", "#17173a"];
const MUTE_KEY = "hazelnut-tree-muted";

type Phase = "intro" | "play" | "paused" | "won" | "caught";
type Hud = ReturnType<Game["hud"]> & { time: number };

const EMPTY_HUD: Hud = {
  nuts: 0,
  golds: 0,
  diamonds: 0,
  perfects: 0,
  combo: 0,
  maxCombo: 0,
  found: [],
  top: 0,
  squirrel: 0,
  meter: false,
  danger: 0,
  stage: "climb",
  bossHp: 0,
  time: 0,
};

export default function SquirrelTree() {
  const { lang } = useLanguage();
  const t = T[lang];
  const stageRef = useRef<HTMLDivElement>(null);
  const canvasRef = useRef<HTMLCanvasElement>(null);
  const onEvent = useRef<(e: GameEvent) => void>(() => {});
  const gameRef = useRef<Game | null>(null);
  const soundRef = useRef<Sound | null>(null);
  const [phase, setPhase] = useState<Phase>("intro");
  const [hud, setHud] = useState<Hud>(EMPTY_HUD);
  const [muted, setMuted] = useState(false);
  const [toast, setToast] = useState<{ id: number; text: string; bad?: boolean } | null>(null);

  if (!gameRef.current) gameRef.current = new Game((e) => onEvent.current(e));

  onEvent.current = (e) => {
    const game = gameRef.current!;
    const sound = soundRef.current;
    if (e.type === "won" || e.type === "caught") {
      if (e.type === "caught") sound?.sfx("caught");
      sound?.stopMusic();
      setHud({ ...game.hud(), time: game.finishTime });
      if (e.type === "won") submitTime(game.finishTime / 60);
      setPhase(e.type);
      return;
    }
    if (e.type === "catch") {
      sound?.sfx(e.kind === "diamond" ? "diamond" : e.kind === "gold" ? "gold" : e.perfect ? "perfect" : "catch", { combo: e.combo });
      if (e.combo >= 2) sound?.sfx("combo", { combo: e.combo });
    } else {
      sound?.sfx(e.type === "landed" ? "win" : e.type);
    }
    if (e.type === "shoot") return;
    const text =
      e.type === "catch"
        ? (e.kind === "diamond" ? t.diamond : e.kind === "gold" ? t.gold : e.perfect ? t.perfect : t.hit) +
          (e.combo >= 3 ? ` ${t.combo} ×${e.combo}` : "")
        : e.type === "item"
          ? t.found(t.wear[e.kind])
          : e.type === "layer"
            ? t.entered[e.layer]
            : e.type === "bosshit"
              ? t.bossHit(e.hp)
              : e.type === "hurt"
                ? t.hurt[e.by]
                : t[e.type];
    setToast({ id: performance.now(), text, bad: ["miss", "granny", "crow", "steal", "hurt"].includes(e.type) });
  };

  // Sound preference is a per-viewer convenience; storage may be unavailable.
  useEffect(() => {
    try {
      setMuted(localStorage.getItem(MUTE_KEY) === "1");
    } catch {}
    return () => {
      soundRef.current?.dispose();
      soundRef.current = null;
    };
  }, []);

  const toggleMute = () => {
    const m = !muted;
    setMuted(m);
    soundRef.current?.setMuted(m);
    try {
      localStorage.setItem(MUTE_KEY, m ? "1" : "0");
    } catch {}
  };

  useEffect(() => {
    if (!toast) return;
    const id = setTimeout(() => setToast(null), 1300);
    return () => clearTimeout(id);
  }, [toast]);

  // Runs the frame loop only while playing; otherwise paints one still frame.
  useEffect(() => {
    const ctx = canvasRef.current!.getContext("2d")!;
    const game = gameRef.current!;
    if (phase !== "play") {
      game.draw(ctx);
      return;
    }
    let raf = 0;
    let last = performance.now();
    let hudAt = 0;
    const tick = (now: number) => {
      game.update(Math.min(0.05, (now - last) / 1000));
      last = now;
      game.draw(ctx);
      if (now - hudAt > 100) {
        hudAt = now;
        const h = game.hud();
        soundRef.current?.setLevel(h.top / WIN_Y);
        soundRef.current?.setDanger(h.danger);
        setHud({ ...h, time: game.finishTime });
      }
      raf = requestAnimationFrame(tick);
    };
    raf = requestAnimationFrame(tick);
    return () => cancelAnimationFrame(raf);
  }, [phase]);

  const play = () => {
    // Audio may only start from a user gesture, so the engine is born here.
    if (!soundRef.current) {
      soundRef.current = new Sound();
      soundRef.current.setMuted(muted);
    }
    const sound = soundRef.current;
    if (phase === "paused") {
      sound.resume();
    } else {
      if (phase === "won" || phase === "caught") {
        gameRef.current = new Game((e) => onEvent.current(e));
        setHud(EMPTY_HUD);
      }
      sound.start();
      sound.sfx("start");
      if (gameRef.current!.coat.key === "gold") setToast({ id: performance.now(), text: t.goldCoat });
    }
    setPhase("play");
    stageRef.current?.focus({ preventScroll: true });
    stageRef.current?.scrollIntoView({ block: "center", behavior: "smooth" });
  };

  const onKey = (e: KeyboardEvent, down: boolean) => {
    const game = gameRef.current!;
    const k = KEYS[e.code];
    if (k) {
      e.preventDefault();
      game.keys[k] = down;
    } else if (e.code === "Space") {
      e.preventDefault();
      if (down && !e.repeat && phase === "play") game.action();
    } else if (e.code === "KeyM" && down && !e.repeat) {
      toggleMute();
    }
  };

  const num = (n: number, digits = 1) =>
    n.toLocaleString(lang === "tr" ? "tr-TR" : "en-US", { maximumFractionDigits: digits });
  const alt = (y: number) => {
    const km = altitudeKm(y);
    return km < 1 ? `${Math.round(km * 1000)} m` : `${num(km, km < 10 ? 1 : 0)} km`;
  };
  const clock = (s: number) => `${Math.floor(s / 60)}:${String(Math.floor(s % 60)).padStart(2, "0")}`;
  const mark = (y: number) => `${Math.min(100, Math.max(0, (y / WIN_Y) * 100))}%`;

  return (
    <>
      {/* Same 16:9 frame as the other demos' Stage; text sizes in cqw scale with it. */}
      <div
        ref={stageRef}
        tabIndex={0}
        onKeyDown={(e) => onKey(e, true)}
        onKeyUp={(e) => onKey(e, false)}
        onBlur={() => {
          const keys = gameRef.current!.keys;
          keys.up = keys.down = keys.left = keys.right = false;
          if (phase === "play") {
            soundRef.current?.pause();
            setPhase("paused");
          }
        }}
        className={`${pixel.className} relative w-full aspect-[16/9] overflow-hidden bg-black text-white outline-none select-none [container-type:inline-size]`}
        style={{
          borderRadius: "clamp(14px, 1.8vw, 32px)",
          // @ts-expect-error -- corner-shape isn't in TS CSS typings yet
          cornerShape: "squircle",
        }}
      >
        <canvas
          ref={canvasRef}
          width={VIEW_W}
          height={VIEW_H}
          className="absolute inset-0 h-full w-full"
          style={{ imageRendering: "pixelated" }}
        />

        <div className="absolute inset-0 text-[max(10px,1.45cqw)]">
          {phase !== "intro" && (
            <>
              <div className="absolute left-[3%] top-[4%] leading-tight [text-shadow:0_2px_0_#000]">
                <div>
                  {t.nuts}: {hud.nuts}
                </div>
                {hud.golds > 0 && (
                  <div className="text-[#ffe27a]">
                    {t.golds}: {hud.golds}
                  </div>
                )}
                {hud.diamonds > 0 && (
                  <div className="text-[#9ff3ff]">
                    {t.diamonds}: {hud.diamonds}
                  </div>
                )}
                {hud.combo >= 2 && (
                  <div className="text-[#f5a742]">
                    {t.combo} ×{hud.combo}
                  </div>
                )}
                <div className="mt-[0.4em]">
                  {t.height}: {alt(hud.top)}
                </div>
                {hud.stage === "glide" ? (
                  <div className="opacity-80">
                    {t.altitude}: {alt(hud.squirrel)}
                  </div>
                ) : (
                  <div className="opacity-80">{t.layers[layerAt(hud.top)]}</div>
                )}
              </div>
              {hud.stage === "boss" && (
                <div className="absolute left-1/2 top-[4%] w-[34%] -translate-x-1/2 text-center [text-shadow:0_2px_0_#000]">
                  <div className="text-[#ffb36b]">{t.bossName}</div>
                  <div className="mt-[0.25em] flex gap-[3%] border-2 border-white bg-black p-[2px]">
                    {Array.from({ length: BOSS_HP }, (_, i) => (
                      <div key={i} className="h-[0.6em] flex-1" style={{ background: i < hud.bossHp ? "#ff7a3d" : "#3a1a12" }} />
                    ))}
                  </div>
                </div>
              )}
              {/* Altimeter: the four layers below the goal, tree top and squirrel marked. */}
              <div className="absolute right-[2.5%] top-[15%] h-[72%] w-[1.2%] min-w-[4px] border border-white/60 flex flex-col-reverse">
                {LAYERS.slice(0, 4).map((l, i) => (
                  <div
                    key={l.key}
                    style={{ height: `${((l.top - (i ? LAYERS[i - 1].top : 0)) / WIN_Y) * 100}%`, background: BAND_COLORS[i] }}
                  />
                ))}
                <div className="absolute -left-[80%] -right-[80%] -top-[3px] h-[3px] bg-[#ffe27a]" />
                <div className="absolute -left-[60%] -right-[60%] h-[2px] bg-[#7dd35a]" style={{ bottom: mark(hud.top) }} />
                <div className="absolute -left-[30%] -right-[30%] h-[2px] bg-[#f08a3a]" style={{ bottom: mark(hud.squirrel) }} />
              </div>
              {phase === "play" && (hud.meter || hud.nuts === 0 || hud.stage === "glide") && (
                <div className="absolute inset-x-0 bottom-[4%] text-center [text-shadow:0_2px_0_#000]">
                  {hud.meter ? <span className="border border-white px-[0.5em]">{t.goSpace}</span> : hud.stage === "glide" ? t.goGlide : t.goMove}
                </div>
              )}
            </>
          )}

          <button
            onClick={toggleMute}
            // Keep focus on the stage, or the game would pause.
            onMouseDown={(e) => e.preventDefault()}
            aria-label={muted ? t.unmute : t.mute}
            title={muted ? t.unmute : t.mute}
            className="absolute right-[2%] top-[3%] z-10 w-[2.2em] h-[2.2em] p-[0.35em] text-white/90 hover:text-white [filter:drop-shadow(0_2px_0_#000)]"
          >
            <svg viewBox="0 0 16 16" className="w-full h-full" fill="currentColor" shapeRendering="crispEdges">
              <path d="M1 6h3l4-4v12l-4-4H1z" />
              {muted ? (
                <path d="M10 5h1v1h1v1h1V6h1V5h1v1h-1v1h-1v1h1v1h1v1h-1v-1h-1V9h-1v1h-1v1h-1v-1h1V9h1V8h-1V7h-1V6h-1z" />
              ) : (
                <path d="M10 6h1v4h-1zM12 4h1v8h-1zM14 2h1v12h-1z" />
              )}
            </svg>
          </button>

          <AnimatePresence>
            {toast && (
              <motion.div
                key={toast.id}
                initial={{ y: 8, opacity: 0 }}
                animate={{ y: 0, opacity: 1 }}
                exit={{ y: -8, opacity: 0 }}
                className="absolute inset-x-0 top-[17%] text-center text-[1.5em] [text-shadow:0_3px_0_#000]"
                style={{ color: toast.bad ? "#ff6b6b" : "#ffe27a" }}
              >
                {toast.text}
              </motion.div>
            )}
          </AnimatePresence>

          {phase !== "play" && (
            <div className="absolute inset-0 flex items-center justify-center bg-black/55 p-[5%] text-center">
              <div className="max-w-[38em]">
                {phase === "intro" && (
                  <>
                    <h2 className="text-[2.2em] leading-none">{t.title}</h2>
                    {t.intro.map((line) => (
                      <p key={line} className="mt-[0.6em] opacity-90 leading-snug">
                        {line}
                      </p>
                    ))}
                    <p className="mt-[0.6em] opacity-60">{t.keyboard}</p>
                  </>
                )}
                {phase === "paused" && <h2 className="text-[2.2em] leading-none">{t.paused}</h2>}
                {phase === "caught" && (
                  <>
                    <h2 className="text-[2.2em] leading-none text-[#ff8a7a]">{t.caughtTitle}</h2>
                    <p className="mt-[0.8em] opacity-90">{t.caughtHint}</p>
                  </>
                )}
                {phase === "won" && (
                  <>
                    <h2 className="text-[2.2em] leading-none">{t.wonTitle}</h2>
                    <p className="mt-[0.8em] opacity-90">
                      {t.time}: {clock(hud.time)} · {t.nuts}: {hud.nuts} · {t.golds}: {hud.golds}
                      {hud.diamonds > 0 && ` · ${t.diamonds}: ${hud.diamonds}`}
                    </p>
                    <p className="mt-[0.3em] opacity-90">
                      {t.perfects}: {hud.perfects} · {t.bestCombo}: ×{hud.maxCombo}
                    </p>
                    {hud.found.length > 0 && (
                      <p className="mt-[0.3em] opacity-90">
                        {t.outfit}: {hud.found.map((k) => t.wear[k]).join(", ")}
                      </p>
                    )}
                  </>
                )}
                <button
                  onClick={play}
                  className="mt-[1em] border-2 border-white bg-[#c8642a] px-[1.2em] py-[0.3em] text-[1.1em] hover:bg-[#e07a3c] [box-shadow:0_4px_0_#000]"
                >
                  {phase === "intro" ? t.start : phase === "paused" ? t.resume : phase === "caught" ? t.retry : t.again}
                </button>
              </div>
            </div>
          )}
        </div>
      </div>
      {phase === "won" && <SqDistribution value={hud.time / 60} />}
    </>
  );
}
