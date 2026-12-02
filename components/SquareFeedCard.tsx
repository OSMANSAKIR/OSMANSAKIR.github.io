import type { ReactNode } from "react";
import { typography } from "@/lib/typography";
import { optimized } from "@/lib/images";

const THUMB_WIDTH = "clamp(96px, 9vw, 150px)";

interface Props {
  caption?: string;
  primaryText: string;
  secondaryText?: string;
  /** Fallback fill when no image/icon is provided. */
  color: string;
  icon?: ReactNode;
  image?: string;
  /** Tailwind gap class between the logo and the text block. Defaults to gap-6. */
  gapClassName?: string;
  /** CSS width for the square logo slot. Defaults to the shared THUMB_WIDTH. */
  thumbWidth?: string;
}

export default function SquareFeedCard({
  caption,
  primaryText,
  secondaryText,
  color,
  icon,
  image,
  gapClassName = "gap-6",
  thumbWidth = THUMB_WIDTH,
}: Props) {
  const hasArt = !!image || !!icon;
  return (
    <div className={`flex items-start ${gapClassName} min-w-0`}>
      {/* Squircle-clipped logo slot. No visible frame when art is provided;
          fallback colored fill only when there's nothing to render. */}
      <div
        className="flex-shrink-0 flex items-center justify-center overflow-hidden"
        style={{
          width: thumbWidth,
          aspectRatio: "1 / 1",
          backgroundColor: hasArt ? "transparent" : color,
          borderRadius: "clamp(16px, 1.8vw, 36px)",
          // @ts-expect-error -- corner-shape isn't in the TS CSS typings yet
          cornerShape: "squircle",
        }}
      >
        {icon}
        {!icon && image && (
          <img
            src={optimized(image).src}
            srcSet={optimized(image).srcSet}
            sizes="150px"
            alt=""
            className="w-full h-full object-contain"
            draggable={false}
          />
        )}
      </div>
      <div className="min-w-0">
        {caption && (
          <p className={`${typography.small} text-text-muted mb-1`}>{caption}</p>
        )}
        <p className={`${typography.h3} text-white`}>{primaryText}</p>
        {secondaryText && (
          <p className={`mt-1 ${typography.small} text-text-muted`}>{secondaryText}</p>
        )}
      </div>
    </div>
  );
}
