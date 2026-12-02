"use client";

import { useEffect, useRef, useState, type ImgHTMLAttributes } from "react";
import { optimized } from "@/lib/images";

interface Props extends Omit<ImgHTMLAttributes<HTMLImageElement>, "loading" | "src"> {
  src: string;
  /** Above-the-fold image: fetch immediately at high priority. */
  priority?: boolean;
}

// Plain <img> pointed at the build-time WebP variants (see lib/images.ts) that
// stays transparent until it has fully downloaded and decoded, then fades in.
// Meanwhile a tiny inline blur of the same picture shows (or the card's own
// background color for images without a preview), so slow connections see
// the image's shape right away instead of an empty card.
export default function FadeImage({
  src,
  priority,
  sizes = "100vw",
  className = "",
  style,
  onLoad,
  ...rest
}: Props) {
  const ref = useRef<HTMLImageElement>(null);
  const [loaded, setLoaded] = useState(false);
  const img = optimized(src);

  // An image that finished before hydration never fires onLoad for React.
  useEffect(() => {
    if (ref.current?.complete && ref.current.naturalWidth > 0) setLoaded(true);
  }, []);

  return (
    <span
      className={`block ${className}`}
      style={
        img.blur
          ? { backgroundImage: `url(${img.blur})`, backgroundSize: "cover", backgroundPosition: "center" }
          : undefined
      }
    >
      <img
        ref={ref}
        alt=""
        {...rest}
        src={img.src}
        srcSet={img.srcSet}
        sizes={img.srcSet ? sizes : undefined}
        loading={priority ? "eager" : "lazy"}
        decoding="async"
        fetchPriority={priority ? "high" : "auto"}
        onLoad={(e) => {
          setLoaded(true);
          onLoad?.(e);
        }}
        className={`transition-opacity duration-500 ease-out ${loaded ? "opacity-100" : "opacity-0"} ${className}`}
        style={style}
      />
    </span>
  );
}
