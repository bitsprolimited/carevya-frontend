"use client";

import Image, { type ImageProps } from "next/image";
import { useState } from "react";
import { assets } from "@/lib/assets";

const ALLOWED_HOSTS = new Set(["res.cloudinary.com"]);

function canUseNextImage(src: string): boolean {
  if (!src || src.startsWith("data:")) return false;
  if (src.startsWith("/")) return true;
  try {
    const url = new URL(src);
    return url.protocol === "https:" && ALLOWED_HOSTS.has(url.hostname);
  } catch {
    return false;
  }
}

type SafeImageProps = Omit<ImageProps, "src" | "alt"> & {
  src?: string | null;
  alt?: string;
  fallbackSrc?: string;
};

/**
 * next/image throws for remote hosts outside `images.remotePatterns`.
 * Use this for user/API photos that may come from arbitrary CDNs.
 */
export function SafeImage({
  src,
  alt = "",
  fallbackSrc = assets.defaultAvatar,
  className,
  ...rest
}: SafeImageProps) {
  const initial = src && String(src).trim() ? String(src).trim() : fallbackSrc;
  const [current, setCurrent] = useState(initial);

  if (canUseNextImage(current)) {
    return (
      <Image
        {...rest}
        src={current}
        alt={alt}
        className={className}
        onError={() => {
          if (current !== fallbackSrc) setCurrent(fallbackSrc);
        }}
      />
    );
  }

  const { fill, width, height, style } = rest;
  return (
    // eslint-disable-next-line @next/next/no-img-element -- intentional for unknown remote hosts
    <img
      src={current}
      alt={alt}
      width={fill ? undefined : typeof width === "number" ? width : undefined}
      height={fill ? undefined : typeof height === "number" ? height : undefined}
      className={className}
      style={
        fill
          ? {
              position: "absolute",
              inset: 0,
              width: "100%",
              height: "100%",
              objectFit: "cover",
              ...style,
            }
          : style
      }
      onError={() => {
        if (current !== fallbackSrc) setCurrent(fallbackSrc);
      }}
    />
  );
}
