"use client";

import Link from "next/link";
import { motion, useReducedMotion } from "framer-motion";
import { typography } from "@/lib/typography";
import FadeImage from "@/components/FadeImage";

interface Props {
  detailHref: string;
  categoryHref: string;
  tagLabel: string;
  emoji: string;
  title: string;
  color: string;
  image?: string;
  /** First row of the feed — start downloading the image right away. */
  priority?: boolean;
}

export default function HomeFeedCard({
  detailHref,
  categoryHref,
  tagLabel,
  emoji,
  title,
  color,
  image,
  priority,
}: Props) {
  const reduced = useReducedMotion();
  return (
    <motion.div
      className="flex flex-col"
      initial={reduced ? undefined : { opacity: 0, y: 48 }}
      whileInView={reduced ? undefined : { opacity: 1, y: 0 }}
      viewport={{ once: true, margin: "0px 0px -40px 0px" }}
      transition={{ duration: 0.5, ease: "easeOut" }}
    >
      <Link
        href={detailHref}
        className="block overflow-hidden transition-transform hover:-translate-y-1"
        style={{
          aspectRatio: "16 / 9",
          borderRadius: "clamp(12px, 1.56vw, 30px)",
          // @ts-expect-error -- corner-shape isn't in the TS CSS typings yet
          cornerShape: "squircle",
          backgroundColor: color,
        }}
      >
        {image && <FadeImage src={image} priority={priority} sizes="(min-width: 1024px) 25vw, (min-width: 640px) 50vw, 100vw" className="w-full h-full object-cover" />}
      </Link>
      <div className="mt-2">
        <Link
          href={categoryHref}
          className={`${typography.caption} text-white/60 hover:text-white transition-colors`}
        >
          {tagLabel} {emoji}
        </Link>
        <p className={`mt-1 ${typography.h3} text-white truncate`}>{title}</p>
      </div>
    </motion.div>
  );
}
