"use client";

import Link from "next/link";
import { motion, useReducedMotion } from "framer-motion";
import { typography } from "@/lib/typography";
import FadeImage from "@/components/FadeImage";

interface Props {
  href: string;
  title: string;
  tagLabel?: string;
  description?: string;
  image?: string;
  color: string;
  external?: boolean;
  /** Visible on first paint — start downloading the image right away. */
  priority?: boolean;
}

export default function FeedSquircleCard({
  href,
  title,
  tagLabel,
  description,
  image,
  color,
  external,
  priority,
}: Props) {
  const reduced = useReducedMotion();
  return (
    <motion.div
      initial={reduced ? undefined : { opacity: 0, y: 48 }}
      whileInView={reduced ? undefined : { opacity: 1, y: 0 }}
      viewport={{ once: true, margin: "0px 0px -40px 0px" }}
      transition={{ duration: 0.5, ease: "easeOut" }}
    >
    <Link
      href={href}
      target={external ? "_blank" : undefined}
      rel={external ? "noreferrer" : undefined}
      className="group flex flex-col transition-transform hover:-translate-y-1"
    >
      <div
        className="overflow-hidden"
        style={{
          aspectRatio: "16 / 9",
          borderRadius: "clamp(12px, 1.56vw, 30px)",
          // @ts-expect-error -- corner-shape isn't in the TS CSS typings yet
          cornerShape: "squircle",
          backgroundColor: color,
        }}
      >
        {image && (
          <FadeImage src={image} priority={priority} sizes="(min-width: 640px) 50vw, 100vw" className="w-full h-full object-cover" />
        )}
      </div>
      <div className="mt-3">
        {tagLabel && (
          <p className={`${typography.small} text-text-muted`}>{tagLabel}</p>
        )}
        <h3 className={`mt-1 ${typography.h3} text-white`}>
          {title}
          {external && (
            <span className="ml-1.5 text-white/50 group-hover:text-white transition-colors">
              ↗
            </span>
          )}
        </h3>
        {description && (
          <p className={`mt-1 ${typography.body} text-white/60`}>{description}</p>
        )}
      </div>
    </Link>
    </motion.div>
  );
}
