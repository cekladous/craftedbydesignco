import React, { useState } from "react";
import { optimizedImageUrl, imageSrcSet, PORTFOLIO_IMAGE_SIZES } from "@/lib/imageUtils";

// Renders a portfolio photo inside a positioned, fixed-aspect parent. It shows a
// soft placeholder until the image arrives, loads offscreen copies lazily, and
// falls back to the original file if the resize proxy is unreachable.
export default function PortfolioImage({ src, alt, eager = false, className = "" }) {
  const [optimizedSrc, setOptimizedSrc] = useState(() => optimizedImageUrl(src, 570));
  const [loaded, setLoaded] = useState(false);
  const [failed, setFailed] = useState(false);

  const usingOptimized = optimizedSrc !== src;

  if (!src || failed) {
    return (
      <div className="w-full h-full flex items-center justify-center">
        <span className="text-[#6B6B6B]/50 font-serif text-xl">No Image</span>
      </div>
    );
  }

  return (
    <>
      {!loaded && (
        <div className="absolute inset-0 bg-[#E8E6E3] animate-pulse" aria-hidden="true" />
      )}
      <img
        src={optimizedSrc}
        srcSet={usingOptimized ? imageSrcSet(src) : undefined}
        sizes={usingOptimized ? PORTFOLIO_IMAGE_SIZES : undefined}
        alt={alt}
        loading={eager ? "eager" : "lazy"}
        decoding="async"
        onLoad={() => setLoaded(true)}
        onError={() => {
          if (usingOptimized) {
            setOptimizedSrc(src);
          } else {
            setFailed(true);
          }
        }}
        className={`w-full h-full object-contain transition-all duration-700 ${
          loaded ? "opacity-100" : "opacity-0"
        } ${className}`}
      />
    </>
  );
}