"use client";

import Link from "next/link";

interface Props {
  width?: number;
  height?: number;
  className?: string;
}

// SVG natural aspect ratio (641.16 × 800.9).
const ASPECT = 800.9 / 641.16;

export default function Logo({ width = 80, height, className = "" }: Props) {
  const h = height ?? Math.round(width * ASPECT);
  return (
    <Link href="/" aria-label="Home" className={`inline-block ${className}`}>
      <img
        src="/honest-logo.svg"
        alt="Logo"
        width={width}
        height={h}
        className="block"
      />
    </Link>
  );
}
