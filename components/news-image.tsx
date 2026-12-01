"use client";
import { useState, type ImgHTMLAttributes } from "react";

export function NewsImage({
  src,
  alt = "",
  className = "",
  loading = "lazy",
  ...props
}: ImgHTMLAttributes<HTMLImageElement>) {
  const [failedSource, setFailedSource] = useState<string | null>(null);
  const [loadedSource, setLoadedSource] = useState<string | null>(null);
  const missing = !src || failedSource === src || src === "/logo.jpg";
  return (
    <img
      {...props}
      className={`news-image ${className}${missing ? " news-image-placeholder" : ""}${loadedSource !== src ? " image-loading" : ""}`}
      src={missing ? "/logo.png" : src}
      alt={alt}
      loading={loading}
      decoding="async"
      onLoad={() => {
        if (typeof src === "string") setLoadedSource(src);
      }}
      onError={() => {
        if (!missing && typeof src === "string") setFailedSource(src);
      }}
    />
  );
}
