"use client";

import { useState } from "react";

/**
 * Embeds a Spline 3D scene using the official Spline viewer iframe.
 *
 * .splinecode files are served via:
 *   https://viewer.spline.design/   (accepts ?url=<splinecode URL>)
 *
 * pointer-events: none keeps the hero search bar fully interactive.
 * The scene fades in once loaded to avoid a jarring flash.
 */
const SCENE_URL =
  "https://prod.spline.design/3YcJByuk5QJO9Q55/scene.splinecode";
const EMBED_URL = `https://viewer.spline.design/embed/?url=${encodeURIComponent(SCENE_URL)}`;

export function SplineHero() {
  const [loaded, setLoaded] = useState(false);

  return (
    <div
      className="absolute inset-0 overflow-hidden pointer-events-none"
      aria-hidden="true"
    >
      {/* Spline viewer iframe — fades in once loaded */}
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
          transition: "opacity 1.6s ease",
          // Scale up slightly so edges don't show the viewer chrome
          transform: "scale(1.04)",
          transformOrigin: "center center",
        }}
      />

      {/* ── Gradient fades — blend scene into deep-navy page bg ── */}

      {/* Bottom — strongest, melts into the Features cards */}
      <div className="absolute inset-x-0 bottom-0 h-80 bg-gradient-to-t from-[#020818] via-[#020818]/80 to-transparent" />

      {/* Top — softens the navbar boundary */}
      <div className="absolute inset-x-0 top-0 h-32 bg-gradient-to-b from-[#020818]/80 to-transparent" />

      {/* Sides — frame the scene */}
      <div className="absolute inset-y-0 left-0 w-48 bg-gradient-to-r from-[#020818] to-transparent" />
      <div className="absolute inset-y-0 right-0 w-48 bg-gradient-to-l from-[#020818] to-transparent" />

      {/* Loading shimmer — visible while Spline loads */}
      {!loaded && (
        <div
          className="absolute inset-0"
          style={{
            background:
              "radial-gradient(ellipse 80% 60% at 50% 40%, rgba(45,212,191,0.06) 0%, transparent 70%)",
          }}
        />
      )}
    </div>
  );
}
