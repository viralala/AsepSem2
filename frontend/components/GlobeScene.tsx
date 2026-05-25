"use client";

import { useEffect, useRef } from "react";
import * as THREE from "three";

/**
 * Three.js wireframe globe with:
 *  - Icosahedron wireframe shell (teal)
 *  - 300 surface dots using Fibonacci sphere distribution (bright teal)
 *  - 28 connection arcs between nearby dots, pulsing opacity (cyan)
 *  - 3 concentric Saturn-style rings (indigo/violet, tilted 42°)
 *  - Background star field
 *  - Continuous auto-rotation + ResizeObserver
 */
export function GlobeScene() {
  const mountRef = useRef<HTMLDivElement>(null);

  useEffect(() => {
    const mount = mountRef.current;
    if (!mount) return;

    /* ── Renderer ────────────────────────────────────────────────── */
    const renderer = new THREE.WebGLRenderer({ antialias: true, alpha: true });
    renderer.setPixelRatio(Math.min(window.devicePixelRatio, 2));
    renderer.setClearColor(0x000000, 0);
    renderer.setSize(mount.clientWidth, mount.clientHeight);
    renderer.domElement.style.width = "100%";
    renderer.domElement.style.height = "100%";
    mount.appendChild(renderer.domElement);

    /* ── Scene / Camera ──────────────────────────────────────────── */
    const scene = new THREE.Scene();
    const camera = new THREE.PerspectiveCamera(
      44,
      mount.clientWidth / mount.clientHeight,
      0.1,
      100
    );
    camera.position.set(0, 0.35, 3.4);
    camera.lookAt(0, 0, 0);

    /* ── Icosahedron wireframe shell ─────────────────────────────── */
    const sphereGeo = new THREE.IcosahedronGeometry(1, 10);
    const wireMat = new THREE.MeshBasicMaterial({
      color: 0x14b8a6,
      wireframe: true,
      transparent: true,
      opacity: 0.13,
    });
    const globe = new THREE.Mesh(sphereGeo, wireMat);
    scene.add(globe);

    /* Dark inner fill so back-face wires don't bleed through */
    const innerGeo = new THREE.SphereGeometry(0.985, 32, 32);
    const innerMat = new THREE.MeshBasicMaterial({
      color: 0x020c1e,
      transparent: true,
      opacity: 0.82,
    });
    scene.add(new THREE.Mesh(innerGeo, innerMat));

    /* ── Surface dots (Fibonacci sphere) ─────────────────────────── */
    const DOT_COUNT = 300;
    const GOLDEN = Math.PI * (3 - Math.sqrt(5)); // golden angle ≈ 2.399 rad

    const dotPositions = new Float32Array(DOT_COUNT * 3);
    const dotVectors: THREE.Vector3[] = [];

    for (let i = 0; i < DOT_COUNT; i++) {
      const y = 1 - (i / (DOT_COUNT - 1)) * 2;          // -1 to 1
      const r = Math.sqrt(Math.max(0, 1 - y * y));
      const theta = GOLDEN * i;
      const x = Math.cos(theta) * r;
      const z = Math.sin(theta) * r;

      dotPositions[i * 3]     = x;
      dotPositions[i * 3 + 1] = y;
      dotPositions[i * 3 + 2] = z;
      dotVectors.push(new THREE.Vector3(x, y, z));
    }

    const dotGeo = new THREE.BufferGeometry();
    dotGeo.setAttribute("position", new THREE.BufferAttribute(dotPositions, 3));
    const dotMat = new THREE.PointsMaterial({
      color: 0x2dd4bf,
      size: 0.023,
      transparent: true,
      opacity: 0.92,
      sizeAttenuation: true,
    });
    const dotPoints = new THREE.Points(dotGeo, dotMat);
    scene.add(dotPoints);

    /* ── Connection arcs ─────────────────────────────────────────── */
    const arcGroup = new THREE.Group();
    const arcMaterials: THREE.LineBasicMaterial[] = [];
    const ARC_COUNT = 28;

    let attempts = 0;
    let arcsBuilt = 0;

    while (arcsBuilt < ARC_COUNT && attempts < ARC_COUNT * 8) {
      attempts++;
      const ai = Math.floor(Math.random() * DOT_COUNT);
      const bi = Math.floor(Math.random() * DOT_COUNT);
      if (ai === bi) continue;

      const a = dotVectors[ai];
      const b = dotVectors[bi];
      const dist = a.distanceTo(b);

      // Only connect nearby dots for a natural data-flow look
      if (dist < 0.4 || dist > 1.2) continue;

      // Control point pushed outward — creates the arc
      const ctrl = new THREE.Vector3()
        .addVectors(a, b)
        .multiplyScalar(0.5)
        .normalize()
        .multiplyScalar(1 + dist * 0.38);

      const curve = new THREE.QuadraticBezierCurve3(a, ctrl, b);
      const pts = curve.getPoints(48);
      const geo = new THREE.BufferGeometry().setFromPoints(pts);
      const mat = new THREE.LineBasicMaterial({
        color: 0x38bdf8,       // sky-400
        transparent: true,
        opacity: 0.15 + Math.random() * 0.25,
      });
      arcMaterials.push(mat);
      arcGroup.add(new THREE.Line(geo, mat));
      arcsBuilt++;
    }
    scene.add(arcGroup);

    /* ── Saturn rings ────────────────────────────────────────────── */
    const ringGroup = new THREE.Group();
    ringGroup.rotation.x = Math.PI * 0.42;
    ringGroup.rotation.z = -0.09;

    const RING_DEFS = [
      { inner: 1.26, outer: 1.56, color: 0x818cf8, opacity: 0.30 }, // indigo-400
      { inner: 1.63, outer: 1.80, color: 0xa78bfa, opacity: 0.20 }, // violet-400
      { inner: 1.86, outer: 2.00, color: 0x6366f1, opacity: 0.12 }, // indigo-500
    ];

    for (const def of RING_DEFS) {
      const geo = new THREE.RingGeometry(def.inner, def.outer, 192);
      const mat = new THREE.MeshBasicMaterial({
        color: def.color,
        transparent: true,
        opacity: def.opacity,
        side: THREE.DoubleSide,
      });
      ringGroup.add(new THREE.Mesh(geo, mat));
    }
    scene.add(ringGroup);

    /* ── Background stars ────────────────────────────────────────── */
    const STAR_COUNT = 480;
    const starPos = new Float32Array(STAR_COUNT * 3);
    for (let i = 0; i < STAR_COUNT * 3; i++) {
      starPos[i] = (Math.random() - 0.5) * 14;
    }
    const starGeo = new THREE.BufferGeometry();
    starGeo.setAttribute("position", new THREE.BufferAttribute(starPos, 3));
    scene.add(
      new THREE.Points(
        starGeo,
        new THREE.PointsMaterial({
          color: 0xffffff,
          size: 0.011,
          transparent: true,
          opacity: 0.32,
        })
      )
    );

    /* ── Animation loop ──────────────────────────────────────────── */
    let animId: number;
    const clock = new THREE.Clock();

    const tick = () => {
      animId = requestAnimationFrame(tick);
      const t = clock.getElapsedTime();

      // Core rotation
      globe.rotation.y    = t * 0.14;
      dotPoints.rotation.y = t * 0.14;
      arcGroup.rotation.y  = t * 0.14;

      // Rings drift at a different speed for depth
      ringGroup.rotation.y = t * 0.055;

      // Pulse arc opacities — each arc shifts with a unique phase
      arcMaterials.forEach((mat, i) => {
        mat.opacity = 0.12 + 0.28 * Math.abs(Math.sin(t * 0.55 + i * 0.72));
        mat.needsUpdate = true;
      });

      renderer.render(scene, camera);
    };
    tick();

    /* ── Resize observer ─────────────────────────────────────────── */
    const ro = new ResizeObserver(() => {
      if (!mount) return;
      const w = mount.clientWidth;
      const h = mount.clientHeight;
      renderer.setSize(w, h, false);
      camera.aspect = w / h;
      camera.updateProjectionMatrix();
    });
    ro.observe(mount);

    /* ── Cleanup ─────────────────────────────────────────────────── */
    return () => {
      cancelAnimationFrame(animId);
      ro.disconnect();
      renderer.dispose();
      if (mount.contains(renderer.domElement)) {
        mount.removeChild(renderer.domElement);
      }
    };
  }, []);

  return <div ref={mountRef} className="w-full h-full" />;
}
