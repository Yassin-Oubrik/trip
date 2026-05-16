import { useState, useRef } from "react";
import { getImageFallbackChain, DEFAULT_MOROCCO_IMAGE } from "@/services/moroccoData";

/**
 * SmartImage — resilient image component with:
 * - Shimmer skeleton while loading
 * - Multi-source fallback chain (primary → secondary → default)
 * - Cinematic fade-in on load
 * - Cinematic hover zoom (set zoom prop)
 * - Never shows broken images (gradient SVG as ultimate fallback)
 *
 * Props:
 *  src           — primary image URL
 *  text          — city/place name (used to build fallback chain from moroccoData)
 *  alt           — img alt attribute
 *  className     — additional classes on the wrapper <div>
 *  imgClassName  — classes on the <img>
 *  zoom          — boolean, enables hover zoom (default true)
 *  aspectRatio   — wrapper style object, e.g. { height: "180px" }
 */
const GRADIENT_SVG =
  "data:image/svg+xml,%3Csvg xmlns='http://www.w3.org/2000/svg' width='800' height='600'%3E%3ClinearGradient id='g' x1='0' y1='0' x2='1' y2='1'%3E%3Cstop offset='0%25' stop-color='%230d1117'/%3E%3Cstop offset='100%25' stop-color='%230f3460'/%3E%3C/linearGradient%3E%3Crect fill='url(%23g)' width='800' height='600'/%3E%3C/svg%3E";

function SmartImage({
  src,
  text,
  alt = "",
  className = "",
  imgClassName = "",
  zoom = true,
  style = {},
  children,
}) {
  // Build fallback chain: [src, ...textFallbacks] deduplicated
  const chain = useRef(
    (() => {
      const textFallbacks = text ? getImageFallbackChain(text) : [DEFAULT_MOROCCO_IMAGE];
      const all = [src, ...textFallbacks, GRADIENT_SVG].filter(Boolean);
      // Deduplicate while preserving order
      return [...new Set(all)];
    })()
  );

  const [idx, setIdx] = useState(0);
  const [loaded, setLoaded] = useState(false);

  const current = chain.current[idx] ?? GRADIENT_SVG;

  const handleError = () => {
    if (idx < chain.current.length - 1) {
      setIdx((i) => i + 1);
    } else {
      // last resort: show svg gradient — nothing else to try
    }
  };

  const handleLoad = () => setLoaded(true);

  return (
    <div
      className={`relative overflow-hidden ${className}`}
      style={style}
    >
      {/* Shimmer skeleton */}
      {!loaded && (
        <div className="absolute inset-0 skeleton z-10" />
      )}

      <img
        src={current}
        alt={alt}
        onError={handleError}
        onLoad={handleLoad}
        loading="lazy"
        decoding="async"
        className={`
          h-full w-full object-cover
          transition-all duration-700 ease-out
          ${zoom ? "group-hover:scale-110 hover:scale-110" : ""}
          ${loaded ? "opacity-100 blur-0 saturate-100" : "opacity-0 blur-sm saturate-50"}
          ${imgClassName}
        `}
        style={{ transitionProperty: "opacity, filter, transform" }}
      />

      {/* children (overlays, gradients, badges) */}
      {children}
    </div>
  );
}

export default SmartImage;
