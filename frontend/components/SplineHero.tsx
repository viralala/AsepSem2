"use client";

import { useState } from "react";

/**
 * Embeds a Spline 3D scene as an iframe behind hero text.
 *
 * The scene URL pattern:
 *   prod.spline.design/{id}/scene.splinecode  →  my.spline.design/{id}/
 *
 * Using an iframe avoids the ESM-only npm package entirely while giving
 * identical output — Spline's viewer runs in its own sandbox.
 * pointer-events: none lets the hero search bar stay fully interactive.
 */
const SCENE_ID = "quxU65yESOFQkKQE";
const EMBED_URL = `https://my.spline.design/${SCENE_ID}/`;

export function SplineHero() {
  const [loaded, setLoaded] = useState(false);

  return (
    <div
      className="absolute inset-0 overflow-hidden pointer-events-none"
      aria-hidden="true"
    >
      {/* Scene — fades in once iframe content has loaded */}
      <iframe
        src={EMBED_URL}
        title="3D hero background"
        frameBorder="0"
        allow="autoplay"
        onLoad={() => setLoaded(true)}
        style={{
          position: "absolute",
          inset: 0,
          width: "100%",
          height: "100%",
          border: "none",
          pointerEvents: "none",
          opacity: loaded ? 1 : 0,
          transition: "opacity 1.4s ease",
        }}
      />

      {/* ── Gradient fades — blend scene into page bg (#020818) ── */}

      {/* Bottom — strongest, blends into Features section */}
      <div className="absolute inset-x-0 bottom-0 h-72 bg-gradient-to-t from-[#020818] via-[#020818]/75 to-transparent" />

      {/* Top — soften */}
      <div className="absolute inset-x-0 top-0 h-28 bg-gradient-to-b from-[#020818]/75 to-transparent" />

      {/* Sides */}
      <div className="absolute inset-y-0 left-0 w-40 bg-gradient-to-r from-[#020818] to-transparent" />
      <div className="absolute inset-y-0 right-0 w-40 bg-gradient-to-l from-[#020818] to-transparent" />
    </div>
  );
}
