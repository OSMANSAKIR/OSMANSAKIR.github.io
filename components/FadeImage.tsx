"use client";

import { useEffect, useRef, useState, type ImgHTMLAttributes } from "react";

interface Props extends Omit<ImgHTMLAttributes<HTMLImageElement>, "loading"> {
  /** Above-the-fold image: fetch immediately at high priority. */
  priority?: boolean;
}

// Plain <img> (the file is served exactly as uploaded — no resizing or
// recompression) that stays transparent until it has fully downloaded and
// decoded, then fades in. The card's own background color shows meanwhile,
// so big images never paint half-loaded or stall the scroll while decoding.
export default function FadeImage({ priority, className = "", style, onLoad, ...rest }: Props) {
  const ref = useRef<HTMLImageElement>(null);
  const [loaded, setLoaded] = useState(false);

  // An image that finished before hydration never fires onLoad for React.
  useEffect(() => {
    if (ref.current?.complete && ref.current.naturalWidth > 0) setLoaded(true);
  }, []);

  return (
    <img
      ref={ref}
      alt=""
      {...rest}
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
  );
}
