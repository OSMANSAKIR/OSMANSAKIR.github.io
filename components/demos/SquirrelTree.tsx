"use client";

import { useEffect, useRef, useState, type CSSProperties, type KeyboardEvent, type PointerEvent } from "react";
import { AnimatePresence, motion } from "framer-motion";
import { Pixelify_Sans } from "next/font/google";
import { useLanguage } from "@/context/LanguageContext";
import { BOSS_HP, Game, type GameEvent } from "@/components/demos/squirrel/game";
import { submitTime } from "@/components/demos/squirrel/results";
import { Sound } from "@/components/demos/squirrel/sound";
import SqDistribution from "@/components/demos/squirrel/SqDistribution";
import { NUT, NUT_DIAMOND, NUT_GOLD, bake, type WearKind } from "@/components/demos/squirrel/sprites";
import { LAYERS, VIEW_H, VIEW_W, WIN_Y, altitudeKm, layerAt } from "@/components/demos/squirrel/world";

const pixel = Pixelify_Sans({ subsets: ["latin", "latin-ext"] });

const T = {
  tr: {
    title: "Kozmik Fındık",
    intro: [
      "Eyvah, nine süpürgesini kaptı ve seni yakalamaya geliyor! İlk fındığı hemen kap, ağaç büyüsün, yukarı kaç.",
      "Sincabı W A S D ile dallarda gezdir. Fındığın yanına gelince üstünde bir kutu belirir; gidip gelen çubuğu yeşil alanda durdurmak için BOŞLUK tuşuna bas. Kaçırırsan fındık düşer.",
      "Arka arkaya tutturdukça çarpan büyür, ağaç daha hızlı uzar. Kargalar fındıklarını çalmasın! Çiçekli dallarda fındık bol ama kargalar da orada; kuru dallarda altın fındık var ama üstünde oyalanırsan seni silkeler.",
      "Her katmanın kendi tehlikesi var: troposferde kuru dallar, stratosferde rüzgâr, mezosferde fırtına, termosferde göktaşları. Ekzosferdeki kozmik fındığı yakala, sonra uçan sincap olup yere süzül.",
    ],
    keyboard: "Klavye ile oynanır · M: sesi aç/kapat",
    touchKeys: "Dokunmatik: sol yarıda sürükle, sağ yarıya dokun",
    introTouch: "Sincabı sol yarıda sürükleyerek dallarda gezdir. Fındığın yanına gelince üstünde bir kutu belirir; gidip gelen çubuk yeşil alandayken sağ yarıya dokun. Kaçırırsan fındık düşer.",
    touchMove: "Sol yarıda sürükle, fındığa git",
    touchCatch: "DOKUN",
    touchPad: "Sürükle: hareket",
    touchGlide: "Sürükle: yön · aşağı: dalış · yukarı: süzül",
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
    hurt: { crow: "Karga çarptı!", boss: "Sarsıldın!", granny: "Terlik yedin!", branch: "Kuru dal seni silkeledi!", bolt: "Yıldırım çarptı!", meteor: "Göktaşı çarptı!" },
    mult: "Çarpan",
    biomes: ["Troposfer", "Stratosfer: rüzgâr!", "Mezosfer: fırtına!", "Termosfer: göktaşları!", "Ekzosfer"],
    tips: { dry: "Kuru dal: altın fındık bol ama çabuk silkeler!", blossom: "Çiçekli dal: bol fındık, kargalar da bayılır!" },
    gust: "Rüzgâr geliyor!",
    throw: "Terlik geliyor!",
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
      "Catch in a row to raise the multiplier and grow faster. Don't let the crows steal your nuts! Blossoming branches bear more nuts but draw the crows; dry ones hold golden nuts but shake you off if you linger.",
      "Every layer has its own hazard: dry branches in the troposphere, wind in the stratosphere, a storm in the mesosphere, meteors in the thermosphere. Catch the cosmic hazelnut in the exosphere, then glide home as a flying squirrel.",
    ],
    keyboard: "Played with a keyboard · M: sound on/off",
    touchKeys: "Touch: drag on the left half, tap the right half",
    introTouch: "Drag on the left half to move the squirrel along the branches. Next to a nut a box appears above it; tap the right half while the sweeping bar is on the green zone. Miss, and the nut falls.",
    touchMove: "Drag on the left half to the nut",
    touchCatch: "TAP",
    touchPad: "Drag to move",
    touchGlide: "Drag: steer · down: dive · up: float",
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
    hurt: { crow: "Crow hit!", boss: "Knocked off!", granny: "Slippered!", branch: "The dry branch shook you off!", bolt: "Struck by lightning!", meteor: "Hit by a meteor!" },
    mult: "Multiplier",
    biomes: ["Troposphere", "Stratosphere: wind!", "Mesosphere: storm!", "Thermosphere: meteors!", "Exosphere"],
    tips: { dry: "Dry branch: golden nuts, but it shakes you off fast!", blossom: "Blossoms: lots of nuts, and the crows love them!" },
    gust: "Wind coming!",
    throw: "Incoming slipper!",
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
// The canvas is VIEW_W·SCALE wide so the camera can move by quarter art pixels.
const SCALE = 4;

// HUD lettering: orange with a thin black outline and a drop shadow. --o is the
// outline width; in em, so it follows each line's own size (it resolves where used).
const ORANGE = "#ff9a2e";
const OUTLINE = [[1, 0], [-1, 0], [0, 1], [0, -1], [1, 1], [-1, 1], [1, -1], [-1, -1], [0, 2]]
  .map(([x, y]) => `calc(var(--o) * ${x}) calc(var(--o) * ${y}) 0 #000`)
  .join(", ");
const INK: CSSProperties = { color: ORANGE, textShadow: OUTLINE, fontWeight: 600 };
const BAD: CSSProperties = { color: "#ff6b6b", textShadow: OUTLINE, fontWeight: 600 };
const ART_PX = { "--o": "max(1px, 0.065em)" } as CSSProperties;
// SFX-only events: no toast.
const QUIET = new Set<GameEvent["type"]>(["shoot", "zap", "thunder", "meteor", "creak", "throw", "gust"]);

type Phase = "intro" | "play" | "paused" | "won" | "caught";

// The GamePix SDK, present only in the GamePix build (its script tag is in that build's page).
type GamePixSdk = { events: { on(e: "pause" | "resume", f: () => void): void }; ads: { interstitial(): Promise<unknown> } };
const gamePix = () => (typeof window === "undefined" ? undefined : (window as unknown as { GamePix?: GamePixSdk }).GamePix);
type Hud = ReturnType<Game["hud"]> & { time: number };

const EMPTY_HUD: Hud = {
  nuts: 0,
  golds: 0,
  diamonds: 0,
  perfects: 0,
  combo: 0,
  mult: 1,
  maxCombo: 0,
  found: [],
  top: 0,
  squirrel: 0,
  meter: false,
  danger: 0,
  stage: "climb",
  bossHp: 0,
  biome: 0,
  time: 0,
};

/** The game in its 16:9 stage. `chart`: the "where do you stand" curve under it after a win. */
export default function SquirrelTree({ chart = true }: { chart?: boolean }) {
  const { lang } = useLanguage();
  const t = T[lang];
  const stageRef = useRef<HTMLDivElement>(null);
  const canvasRef = useRef<HTMLCanvasElement>(null);
  const onEvent = useRef<(e: GameEvent) => void>(() => {});
  const gameRef = useRef<Game | null>(null);
  const soundRef = useRef<Sound | null>(null);
  const [phase, setPhase] = useState<Phase>("intro");
  const phaseRef = useRef(phase);
  phaseRef.current = phase;
  const adPaused = useRef(false);
  const starting = useRef(false);
  const [hud, setHud] = useState<Hud>(EMPTY_HUD);
  const [muted, setMuted] = useState(false);
  const [toast, setToast] = useState<{ id: number; text: string; bad?: boolean } | null>(null);
  const [touch, setTouch] = useState(false);
  const [knob, setKnob] = useState<{ x: number; y: number; dx: number; dy: number } | null>(null);
  const stick = useRef<{ id: number; x: number; y: number } | null>(null);
  const [icons, setIcons] = useState<{ nut: string; gold: string; diamond: string } | null>(null);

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
    } else if (e.type !== "tip") {
      sound?.sfx(e.type === "landed" ? "win" : e.type);
    }
    if (QUIET.has(e.type)) return;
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
                : e.type === "biome"
                  ? t.biomes[e.biome]
                  : e.type === "tip"
                    ? t.tips[e.tip]
                    : t[e.type as "miss" | "granny" | "safe" | "crow" | "steal" | "boss" | "glide" | "landed"];
    setToast({ id: performance.now(), text, bad: ["miss", "granny", "crow", "steal", "hurt"].includes(e.type) });
  };

  useEffect(() => setTouch(matchMedia("(pointer: coarse)").matches), []);

  // GamePix pauses and mutes the game around its ads (both handlers may be called twice).
  useEffect(() => {
    const gp = gamePix();
    gp?.events.on("pause", () => {
      soundRef.current?.pause();
      const keys = gameRef.current!.keys;
      keys.up = keys.down = keys.left = keys.right = false;
      if (phaseRef.current !== "play") return;
      adPaused.current = true;
      setPhase("paused");
    });
    gp?.events.on("resume", () => {
      // Only undo our own ad pause: a game the player paused stays paused (and silent).
      if (!adPaused.current) return;
      adPaused.current = false;
      soundRef.current?.resume();
      setPhase("play");
    });
    // GamePix: keys live on the stage, so a click anywhere in the frame gives it focus back.
    const refocus = () => phaseRef.current === "play" && stageRef.current?.focus({ preventScroll: true });
    if (gp) document.addEventListener("pointerdown", refocus);
    // Switching tabs or apps pauses the run (on GamePix this is the only automatic pause).
    const hide = () => {
      if (!document.hidden || phaseRef.current !== "play") return;
      soundRef.current?.pause();
      setPhase("paused");
    };
    document.addEventListener("visibilitychange", hide);
    return () => {
      document.removeEventListener("pointerdown", refocus);
      document.removeEventListener("visibilitychange", hide);
    };
  }, []);

  // The HUD's nut icons are the game's own sprites (canvas only exists in the browser).
  useEffect(() => {
    setIcons({ nut: bake(NUT).toDataURL(), gold: bake(NUT_GOLD).toDataURL(), diamond: bake(NUT_DIAMOND).toDataURL() });
  }, []);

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

  const play = async () => {
    if (starting.current) return; // a second tap while the ad loads
    starting.current = true;
    // GamePix build: an ad break between runs (the SDK pauses and resumes around it).
    if (phase === "won" || phase === "caught") await gamePix()?.ads.interstitial().catch(() => {});
    starting.current = false;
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

  // Touch: a floating stick wherever the left half is touched (8 directions), a tap on the right half catches.
  const onPointer = (e: PointerEvent<HTMLDivElement>, kind: "down" | "move" | "up") => {
    // A release always ends the stick, even after the run stopped.
    if (e.pointerType !== "touch" || (phase !== "play" && kind !== "up")) return;
    const game = gameRef.current!;
    const keys = game.keys;
    const r = e.currentTarget.getBoundingClientRect();
    if (kind === "down") {
      if ((e.target as Element).closest("button")) return; // the mute button is not a catch
      e.preventDefault(); // no follow-up mouse events: they would take focus from the stage and pause
      setTouch(true);
      if (e.clientX - r.left > r.width / 2) return game.action();
      e.currentTarget.setPointerCapture(e.pointerId);
      stick.current = { id: e.pointerId, x: e.clientX, y: e.clientY };
      setKnob({ x: e.clientX - r.left, y: e.clientY - r.top, dx: 0, dy: 0 });
      return;
    }
    const s = stick.current;
    if (!s || s.id !== e.pointerId) return;
    if (kind === "up") {
      stick.current = null;
      setKnob(null);
      keys.up = keys.down = keys.left = keys.right = false;
      return;
    }
    const dx = e.clientX - s.x;
    const dy = e.clientY - s.y;
    const len = Math.hypot(dx, dy);
    const on = (d: number) => d > r.width * 0.02 && d > len * 0.38; // 0.38 ≈ sin 22.5°: diagonals count
    keys.right = on(dx);
    keys.left = on(-dx);
    keys.down = on(dy);
    keys.up = on(-dy);
    const k = Math.min(1, 26 / (len || 1)); // the knob stays inside the 88 px ring
    setKnob((v) => v && { ...v, dx: dx * k, dy: dy * k });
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
    } else if (e.code === "Enter" && down && !e.repeat && phase !== "play") {
      void play(); // start, resume or play again from the keyboard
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
      {/* Touch input covers the stage and, held upright, the pad under it: left half steers, right half catches. */}
      <div
        className="relative"
        onPointerDown={(e) => onPointer(e, "down")}
        onPointerMove={(e) => onPointer(e, "move")}
        onPointerUp={(e) => onPointer(e, "up")}
        onPointerCancel={(e) => onPointer(e, "up")}
        // While playing, a finger steers the squirrel instead of scrolling the page.
        style={{ touchAction: phase === "play" ? "none" : undefined }}
      >
      {/* Same 16:9 frame as the other demos' Stage; text sizes in cqw scale with it. */}
      <div
        ref={stageRef}
        tabIndex={0}
        onKeyDown={(e) => onKey(e, true)}
        onKeyUp={(e) => onKey(e, false)}
        onBlur={() => {
          const keys = gameRef.current!.keys;
          keys.up = keys.down = keys.left = keys.right = false;
          // GamePix asks for no pause when the player clicks outside its frame; tab switches still pause there.
          if (phase === "play" && !gamePix()) {
            soundRef.current?.pause();
            setPhase("paused");
          }
        }}
        className={`${pixel.className} relative mx-auto aspect-[16/9] overflow-hidden bg-black text-white outline-none select-none [container-type:inline-size]`}
        style={{
          // Never taller than the window (wide monitors), minus --stage-gap for the site's floating nav.
          width: "min(100%, calc((100svh - var(--stage-gap, 96px)) * 16 / 9))",
          borderRadius: "clamp(14px, 1.8vw, 32px)",
          // @ts-expect-error -- corner-shape isn't in TS CSS typings yet
          cornerShape: "squircle",
        }}
      >
        <canvas
          ref={canvasRef}
          width={VIEW_W * SCALE}
          height={VIEW_H * SCALE}
          className="absolute inset-0 h-full w-full"
          style={{ imageRendering: "pixelated" }}
        />

        <div className="absolute inset-0 text-[max(10px,1.45cqw)]" style={ART_PX}>
          {phase !== "intro" && (
            <>
              <div className="absolute left-[3%] top-[4%] leading-none" style={INK}>
                <div className="flex items-center gap-[0.35em] text-[1.7em]">
                  {icons && <img src={icons.nut} alt="" className="h-[0.9em] w-auto" style={{ imageRendering: "pixelated" }} />}
                  <span aria-label={t.nuts}>{hud.nuts}</span>
                </div>
                <div className="mt-[0.45em]">
                  {t.mult} ×{hud.mult.toLocaleString(lang === "tr" ? "tr-TR" : "en-US", { minimumFractionDigits: 2 })}
                  {hud.combo >= 2 && <span className="ml-[0.4em] text-[#ffe27a]">{t.combo} {hud.combo}</span>}
                </div>
                {(hud.golds > 0 || hud.diamonds > 0) && (
                  <div className="mt-[0.45em] flex items-center gap-[0.4em]">
                    {hud.golds > 0 && icons && <img src={icons.gold} alt={t.golds} className="h-[1.1em] w-auto" style={{ imageRendering: "pixelated" }} />}
                    {hud.golds > 0 && <span>{hud.golds}</span>}
                    {hud.diamonds > 0 && icons && <img src={icons.diamond} alt={t.diamonds} className="ml-[0.3em] h-[1.1em] w-auto" style={{ imageRendering: "pixelated" }} />}
                    {hud.diamonds > 0 && <span>{hud.diamonds}</span>}
                  </div>
                )}
                <div className="mt-[0.7em] text-[0.85em]">
                  {hud.stage === "glide" || hud.stage === "landed" ? `${t.altitude} ${alt(hud.squirrel)}` : `${t.height} ${alt(hud.top)} · ${t.layers[layerAt(hud.top)]}`}
                </div>
              </div>
              {/* The run's clock, always in view; the boss bar hangs under it. */}
              <div className="absolute left-1/2 top-[3%] w-[34%] -translate-x-1/2 text-center leading-none" style={INK}>
                <div className="text-[2em] tabular-nums" aria-label={t.time}>
                  {clock(hud.time)}
                </div>
                {hud.stage === "boss" && (
                  <>
                    <div className="mt-[0.5em]">{t.bossName}</div>
                    <div className="mt-[0.3em] flex gap-[3%] bg-black p-[calc(var(--o)*1)]" style={{ boxShadow: `0 0 0 var(--o) ${ORANGE}, 0 0 0 calc(var(--o) * 2) #000` }}>
                      {Array.from({ length: BOSS_HP }, (_, i) => (
                        <div key={i} className="h-[0.6em] flex-1" style={{ background: i < hud.bossHp ? "#ff7a3d" : "#3a1a12" }} />
                      ))}
                    </div>
                  </>
                )}
              </div>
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
              {phase === "play" && (hud.meter || (hud.nuts === 0 && hud.stage === "climb") || hud.stage === "glide") && (
                <div className="absolute inset-x-0 bottom-[4%] text-center" style={INK}>
                  {hud.meter ? (
                    // A keycap: dark face, orange rim, black edge, a darker lip at the bottom.
                    <span
                      className="inline-block bg-[#2a1608] px-[0.9em] pb-[0.35em] pt-[0.2em] leading-none"
                      style={{ boxShadow: `inset 0 calc(var(--o) * -2) 0 #120903, 0 0 0 var(--o) ${ORANGE}, 0 0 0 calc(var(--o) * 2) #000, 0 calc(var(--o) * 3) 0 calc(var(--o) * 1) #000` }}
                    >
                      {touch ? t.touchCatch : t.goSpace}
                    </span>
                  ) : hud.stage === "glide" ? (
                    touch ? t.touchGlide : t.goGlide
                  ) : (
                    touch ? t.touchMove : t.goMove
                  )}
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
                className="absolute inset-x-0 top-[19%] text-center text-[1.5em]"
                style={toast.bad ? BAD : INK}
              >
                {toast.text}
              </motion.div>
            )}
          </AnimatePresence>

          {phase !== "play" && (
            <div className="absolute inset-0 flex items-center justify-center bg-black/55 p-[5%] text-center" style={ART_PX}>
              <div className="max-w-[38em]">
                {phase === "intro" && (
                  <>
                    <h2 className="text-[2.2em] leading-none" style={INK}>
                      {t.title}
                    </h2>
                    {/* On a small stage (an upright phone) only the first two lines fit: the goal and the controls. */}
                    {t.intro.map((line, i) => (
                      <p key={i} className={`mt-[0.6em] opacity-90 leading-snug ${i > 1 ? "[@container(max-width:560px)]:hidden" : ""}`}>
                        {i === 1 && touch ? t.introTouch : line}
                      </p>
                    ))}
                    <p className="mt-[0.6em] opacity-60">{touch ? t.touchKeys : t.keyboard}</p>
                  </>
                )}
                {phase === "paused" && (
                  <h2 className="text-[2.2em] leading-none" style={INK}>
                    {t.paused}
                  </h2>
                )}
                {phase === "caught" && (
                  <>
                    <h2 className="text-[2.2em] leading-none" style={BAD}>
                      {t.caughtTitle}
                    </h2>
                    <p className="mt-[0.8em] opacity-90">{t.caughtHint}</p>
                  </>
                )}
                {phase === "won" && (
                  <>
                    <h2 className="text-[2.2em] leading-none" style={INK}>
                      {t.wonTitle}
                    </h2>
                    <div className="mt-[0.35em] text-[3.2em] leading-none tabular-nums" style={INK} aria-label={t.time}>
                      {clock(hud.time)}
                    </div>
                    <p className="mt-[0.6em] opacity-90">
                      {t.nuts}: {hud.nuts} · {t.golds}: {hud.golds}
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
      {touch && (
        // Upright phones: a Game Boy style pad under the 16:9 stage.
        <div className={`${pixel.className} hidden h-[38svh] select-none gap-3 p-3 text-[15px] portrait:flex`}>
          <div className="flex flex-1 items-center justify-center rounded-2xl border-2 border-dashed border-white/30 text-center" style={INK}>
            {t.touchPad}
          </div>
          <div className="flex flex-1 items-center justify-center">
            <div className="flex aspect-square w-[80%] items-center justify-center rounded-full bg-[#2a1608] text-[1.3em]" style={{ ...INK, boxShadow: `0 0 0 3px ${ORANGE}, 0 0 0 6px #000, 0 6px 0 6px #000` }}>
              {t.touchCatch}
            </div>
          </div>
        </div>
      )}
      {knob && (
        <div className="pointer-events-none absolute" style={{ left: knob.x, top: knob.y }}>
          <div className="absolute h-[88px] w-[88px] -translate-x-1/2 -translate-y-1/2 rounded-full border-2 border-white/50 bg-black/20" />
          <div
            className="absolute h-[36px] w-[36px] -translate-x-1/2 -translate-y-1/2 rounded-full bg-[#ff9a2e]/80"
            style={{ left: knob.dx, top: knob.dy }}
          />
        </div>
      )}
      </div>
      {chart && phase === "won" && <SqDistribution value={hud.time / 60} />}
    </>
  );
}
