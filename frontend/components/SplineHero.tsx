"use client";

import { useState } from "react";
import dynamic from "next/dynamic";

// SSR-safe: Spline uses browser APIs internally
const Spline = dynamic(() => import("@splinetool/react-spline"), {
  ssr: false,
  loading: () => null,
});

export function SplineHero() {
  const [loaded, setLoaded] = useState(false);

  return (
    <div
      className="absolute inset-0 overflow-hidden pointer-events-none"
      aria-hidden="true"
    >
      {/* Scene — fades in once loaded */}
      <div
        className="absolute inset-0 transition-opacity duration-[1400ms] ease-in"
        style={{ opacity: loaded ? 1 : 0 }}
      >
        <Spline
          scene="https://prod.spline.design/quxU65yESOFQkKQE/scene.splinecode"
          onLoad={() => setLoaded(true)}
          style={{
            width: "100%",
            height: "100%",
            pointerEvents: "none",
          }}
        />
      </div>

      {/* ── Gradient fades that blend into page background (#020818) ── */}

      {/* Bottom — strong fade into the rest of the page */}
      <div className="absolute inset-x-0 bottom-0 h-72 bg-gradient-to-t from-[#020818] via-[#020818]/75 to-transparent" />

      {/* Top — soften top edge */}
      <div className="absolute inset-x-0 top-0 h-28 bg-gradient-to-b from-[#020818]/80 to-transparent" />

      {/* Sides */}
      <div className="absolute inset-y-0 left-0 w-40 bg-gradient-to-r from-[#020818] to-transparent" />
      <div className="absolute inset-y-0 right-0 w-40 bg-gradient-to-l from-[#020818] to-transparent" />
    </div>
  );
}
