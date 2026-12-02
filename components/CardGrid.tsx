"use client";

import Link from "next/link";
import { motion, useReducedMotion } from "framer-motion";
import {
  useEffect,
  useRef,
  useState,
  type CSSProperties,
  type MouseEvent as ReactMouseEvent,
} from "react";
import { useLanguage } from "@/context/LanguageContext";
import { useWobble } from "@/lib/useWobble";
import { optimized } from "@/lib/images";

// Every card has TR and EN art variants (labels are baked into the PNGs).
// `assets[lang]` picks the right portrait fan art + landscape mobile banner.
type LangAssets = {
  src: string;
  blurredSrc: string;
  clearSrc: string;
  mobileSrc: string;
};

type Card = {
  href: string;
  assets: { tr: LangAssets; en: LangAssets };
  labelKey: string;
  angle: number;
  dir: -1 | 0 | 1;
};

const CARDS: Card[] = [
  {
    href: "/projects",
    labelKey: "home.cardLabels.projects",
    angle: -45,
    dir: -1,
    assets: {
      tr: {
        src: "/cards/projeler.png",
        blurredSrc: "/cards/projeler-blurred.png",
        clearSrc: "/cards/projeler-clear.png",
        mobileSrc: "/cards/projeler-mobile.png",
      },
      en: {
        src: "/cards/projects.png",
        blurredSrc: "/cards/projects-blurred.png",
        clearSrc: "/cards/projects-clear.png",
        mobileSrc: "/cards/projects-mobile.png",
      },
    },
  },
  {
    href: "/experience",
    labelKey: "home.cardLabels.experience",
    angle: -22.5,
    dir: -1,
    assets: {
      tr: {
        src: "/cards/deneyim.png",
        blurredSrc: "/cards/deneyim-blurred.png",
        clearSrc: "/cards/deneyim-clear.png",
        mobileSrc: "/cards/deneyim-mobile.png",
      },
      en: {
        src: "/cards/experience.png",
        blurredSrc: "/cards/experience-blurred.png",
        clearSrc: "/cards/experience-clear.png",
        mobileSrc: "/cards/experience-mobile.png",
      },
    },
  },
  {
    href: "/blog",
    labelKey: "home.cardLabels.blog",
    angle: 0,
    dir: 0,
    assets: {
      // "Blog" reads the same in both languages — reuse the single asset set.
      tr: {
        src: "/cards/blog.png",
        blurredSrc: "/cards/blog-blurred.png",
        clearSrc: "/cards/blog-clear.png",
        mobileSrc: "/cards/blog-mobile.png",
      },
      en: {
        src: "/cards/blog.png",
        blurredSrc: "/cards/blog-blurred.png",
        clearSrc: "/cards/blog-clear.png",
        mobileSrc: "/cards/blog-mobile.png",
      },
    },
  },
  {
    href: "/demos",
    labelKey: "home.cardLabels.demos",
    angle: 22.5,
    dir: 1,
    assets: {
      tr: {
        src: "/cards/demolar.png",
        blurredSrc: "/cards/demolar-blurred.png",
        clearSrc: "/cards/demolar-clear.png",
        mobileSrc: "/cards/demolar-mobile.png",
      },
      en: {
        src: "/cards/demos.png",
        blurredSrc: "/cards/demos-blurred.png",
        clearSrc: "/cards/demos-clear.png",
        mobileSrc: "/cards/demos-mobile.png",
      },
    },
  },
  {
    href: "/contact",
    labelKey: "home.cardLabels.contact",
    angle: 45,
    dir: 1,
    assets: {
      tr: {
        src: "/cards/iletisim.png",
        blurredSrc: "/cards/iletisim-blurred.png",
        clearSrc: "/cards/iletisim-clear.png",
        mobileSrc: "/cards/iletisim-mobile.png",
      },
      en: {
        src: "/cards/contact.png",
        blurredSrc: "/cards/contact-blurred.png",
        clearSrc: "/cards/contact-clear.png",
        mobileSrc: "/cards/contact-mobile.png",
      },
    },
  },
];

const CARD_W = 398;
const CARD_H = 636;
const FAN_W = 1180;
const FAN_H = 720;
const SPRING = { type: "spring" as const, stiffness: 220, damping: 24 };
const EXTRA_TILT = 12;
const Z_ORDER = [50, 40, 30, 20, 10];

// Liquid-wobble (SVG feDisplacementMap) tuning. Peak displacement in px when a
// card is hovered; the value is eased toward this on hover-in and back to 0 on
// hover-out. Strong enough to read as liquid without shredding the baked art.
const WOBBLE_MAX = 30;
const WOBBLE_EASE = 0.12; // per-frame lerp factor for the ramp

type CardProps = {
  card: Card;
  assets: LangAssets;
  index: number;
  hovered: number | null;
  setHovered: (i: number | null) => void;
  reduced: boolean;
};

function FanCard({ card, assets, index, hovered, setHovered, reduced }: CardProps) {
  const ref = useRef<HTMLAnchorElement>(null);
  const [mp, setMp] = useState<{ x: number; y: number } | null>(null);

  const isHovered = hovered === index;
  const anyHovered = hovered !== null;

  // Liquid wobble: a unique SVG filter per card whose displacement scale is
  // eased in/out on hover (see useWobble; CSS can't transition filter attrs).
  const filterId = `card-wobble-${index}`;
  const sharpImg = optimized(assets.src);
  const clearImg = optimized(assets.clearSrc);
  const blurredImg = optimized(assets.blurredSrc);
  const { dispRef, filterActive } = useWobble(isHovered, WOBBLE_MAX, WOBBLE_EASE, reduced);

  let rotate = card.angle;
  let scale = 1;
  let zIndex = Z_ORDER[index];

  if (anyHovered && !reduced) {
    if (isHovered) {
      scale = 1.03;
      zIndex = 100;
    } else {
      rotate = card.angle + card.dir * EXTRA_TILT;
      scale = 0.98;
    }
  }

  // mouse-tracked specular highlight position, in % of card local coords
  const onMove = (e: ReactMouseEvent<HTMLAnchorElement>) => {
    const el = ref.current;
    if (!el) return;
    const rect = el.getBoundingClientRect();
    const x = ((e.clientX - rect.left) / rect.width) * 100;
    const y = ((e.clientY - rect.top) / rect.height) * 100;
    setMp({ x, y });
  };

  // intensity grows when this card is in the foreground
  const baseSpot = isHovered ? 0.55 : anyHovered ? 0.12 : 0.22;
  const spotX = mp?.x ?? 50;
  const spotY = mp?.y ?? 30;

  return (
    <motion.div
      className="absolute left-1/2 bottom-0"
      style={{
        width: CARD_W,
        height: CARD_H,
        transformOrigin: `${CARD_W / 2}px ${CARD_H}px`,
        zIndex,
      }}
      initial={false}
      animate={{ x: -CARD_W / 2, y: 0, rotate, scale }}
      transition={SPRING}
      onHoverStart={() => setHovered(index)}
    >
      <Link
        ref={ref}
        href={card.href}
        aria-label={card.labelKey}
        className="block w-full h-full relative"
        onMouseMove={onMove}
        onMouseLeave={() => setMp(null)}
      >
        {/* Art layer — the three stacked PNGs. Only this layer gets the liquid
            displacement filter, so the light overlays below stay crisp/stable. */}
        <div
          className="absolute inset-0"
          style={{
            filter: filterActive ? `url(#${filterId})` : undefined,
            // Inline blur of the default art, visible until the real PNGs arrive.
            backgroundImage: blurredImg.blur ? `url(${blurredImg.blur})` : undefined,
            backgroundSize: "100% 100%",
          }}
        >
          {/* Sharp version — revealed underneath as the blur fades out on hover */}
          <img
            src={sharpImg.src}
            srcSet={sharpImg.srcSet}
            sizes={`${CARD_W}px`}
            alt=""
            width={CARD_W}
            height={CARD_H}
            draggable={false}
            className="block w-full h-full select-none absolute inset-0"
            style={{
              filter: isHovered
                ? "drop-shadow(0 25px 50px rgba(79,142,247,0.4))"
                : "drop-shadow(0 20px 40px rgba(0,0,0,0.55))",
              transition: "filter 250ms ease",
            }}
          />

          {/* Clear/in-focus version — revealed only inside a circular mask that follows the cursor */}
          <img
            src={clearImg.src}
            srcSet={clearImg.srcSet}
            sizes={`${CARD_W}px`}
            alt=""
            width={CARD_W}
            height={CARD_H}
            draggable={false}
            className="block w-full h-full select-none absolute inset-0"
            style={{
              opacity: isHovered ? 1 : 0,
              WebkitMaskImage: `radial-gradient(circle at ${spotX}% ${spotY}%, black 0%, black 16%, transparent 30%)`,
              maskImage: `radial-gradient(circle at ${spotX}% ${spotY}%, black 0%, black 16%, transparent 30%)`,
              transition: "opacity 250ms ease",
            }}
          />

          {/* Blurred version — default state, fades out smoothly on hover */}
          <img
            src={blurredImg.src}
            srcSet={blurredImg.srcSet}
            sizes={`${CARD_W}px`}
            alt=""
            width={CARD_W}
            height={CARD_H}
            draggable={false}
            className="block w-full h-full select-none absolute inset-0"
            style={{
              opacity: isHovered ? 0 : 1,
              transition: "opacity 400ms ease",
            }}
          />
        </div>

        {/* Specular highlight — radial spotlight that follows the cursor */}
        <div
          aria-hidden
          className="absolute inset-0 pointer-events-none"
          style={{
            borderRadius: 60,
            background: `radial-gradient(circle at ${spotX}% ${spotY}%, rgba(255,255,255,${baseSpot}) 0%, rgba(255,255,255,${baseSpot * 0.35}) 18%, transparent 55%)`,
            mixBlendMode: "overlay",
            transition: mp ? "none" : "background 300ms ease",
          }}
        />

        {/* Diagonal sheen — moves opposite to mouse for parallax-y "thickness" */}
        <div
          aria-hidden
          className="absolute inset-0 pointer-events-none"
          style={{
            borderRadius: 60,
            background: `linear-gradient(${135 + (spotX - 50) * 0.4}deg, transparent 35%, rgba(255,255,255,${isHovered ? 0.18 : 0.08}) 50%, transparent 65%)`,
            mixBlendMode: "screen",
            opacity: anyHovered ? (isHovered ? 1 : 0.3) : 0.6,
            transition: "opacity 300ms ease",
          }}
        />

        {/* Top edge highlight — brightens slightly on hover (gives "elevated" feel) */}
        <div
          aria-hidden
          className="absolute inset-x-0 top-0 pointer-events-none"
          style={{
            height: 90,
            borderTopLeftRadius: 60,
            borderTopRightRadius: 60,
            background: `linear-gradient(180deg, rgba(255,255,255,${isHovered ? 0.25 : 0.1}) 0%, transparent 100%)`,
            mixBlendMode: "overlay",
            transition: "background 300ms ease",
          }}
        />

        {/* Liquid-wobble filter for this card. fractalNoise drives a gentle,
            continuously flowing displacement; `scale` (eased in JS) controls how
            strong it is. Region padded so displaced edges aren't clipped. */}
        <svg
          aria-hidden
          className="absolute w-0 h-0 pointer-events-none"
          style={{ position: "absolute" }}
        >
          <filter
            id={filterId}
            x="-15%"
            y="-15%"
            width="130%"
            height="130%"
            colorInterpolationFilters="sRGB"
          >
            <feTurbulence
              type="fractalNoise"
              baseFrequency="0.009 0.014"
              numOctaves={2}
              seed={index * 7 + 3}
              result="noise"
            >
              <animate
                attributeName="baseFrequency"
                dur="16s"
                values="0.009 0.014; 0.014 0.010; 0.009 0.014"
                repeatCount="indefinite"
              />
            </feTurbulence>
            <feDisplacementMap
              ref={dispRef}
              in="SourceGraphic"
              in2="noise"
              scale="0"
              xChannelSelector="R"
              yChannelSelector="G"
            />
          </filter>
        </svg>
      </Link>
    </motion.div>
  );
}

export default function CardGrid() {
  const { t, lang } = useLanguage();
  const reduced = useReducedMotion();
  const [hovered, setHovered] = useState<number | null>(null);
  const [isMobile, setIsMobile] = useState(false);

  useEffect(() => {
    const mq = window.matchMedia("(max-width: 767px)");
    const sync = () => setIsMobile(mq.matches);
    sync();
    mq.addEventListener("change", sync);
    return () => mq.removeEventListener("change", sync);
  }, []);

  if (isMobile) {
    // Mobile: dedicated landscape banner PNGs (1771×371 ≈ 4.77:1). The cards
    // already have language-correct labels and art baked in, so we just render
    // each one full-width keeping the natural aspect ratio. Language switch
    // swaps to the matching TR/EN variant.
    return (
      <div className="flex flex-col gap-3 px-4">
        {CARDS.map((card) => {
          const img = optimized(card.assets[lang].mobileSrc);
          return (
            <Link
              key={card.href}
              href={card.href}
              aria-label={t(card.labelKey) as string}
              className="block w-full rounded-[20px] overflow-hidden active:opacity-80 transition-opacity"
              style={{
                backgroundImage: img.blur ? `url(${img.blur})` : undefined,
                backgroundSize: "100% 100%",
              }}
            >
              <img
                src={img.src}
                srcSet={img.srcSet}
                sizes="100vw"
                alt={t(card.labelKey) as string}
                className="block w-full h-auto"
                style={{ aspectRatio: "1771 / 371" }}
              />
            </Link>
          );
        })}
      </div>
    );
  }

  const containerStyle: CSSProperties = {
    width: FAN_W,
    height: FAN_H,
    transform: "scale(clamp(0.32, 64vw / 1180, 1))",
    transformOrigin: "bottom center",
  };

  return (
    <div
      className="relative w-full flex justify-center"
      onMouseLeave={() => setHovered(null)}
    >
      <div className="relative" style={containerStyle}>
        {CARDS.map((card, i) => (
          <FanCard
            key={card.href}
            card={card}
            assets={card.assets[lang]}
            index={i}
            hovered={hovered}
            setHovered={setHovered}
            reduced={!!reduced}
          />
        ))}
      </div>
    </div>
  );
}
