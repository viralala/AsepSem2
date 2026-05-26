"use client";

import { useRef, useEffect, useState } from "react";
import { useRouter } from "next/navigation";
import { motion } from "framer-motion";
import gsap from "gsap";
import { ScrollTrigger } from "gsap/ScrollTrigger";
import { Search, Dna, Microscope, Zap, Shield, ArrowRight, FlaskConical } from "lucide-react";
import { ORGANISM_INFO, type Organism } from "@/lib/types";
import { WebGLShader } from "@/components/ui/web-gl-shader";
import { LiquidButton } from "@/components/ui/liquid-glass-button";
import { GlobeScene } from "@/components/GlobeScene";

const EXAMPLE_QUERIES = ["BRCA1", "TP53", "Alzheimer's disease", "APOE", "insulin", "EGFR"];

const FEATURES = [
  {
    icon: <Search className="w-5 h-5 text-teal-400" />,
    title: "Gene Search",
    desc: "Query NCBI across 6 model organisms. Get gene cards with diseases, proteins, and chromosomal location.",
    href: "/search",
    accent: "rgba(45,212,191,0.15)",
    border: "rgba(45,212,191,0.25)",
  },
  {
    icon: <Microscope className="w-5 h-5 text-blue-400" />,
    title: "Organism Browser",
    desc: "Explore reference genome stats, key genes, and sample sequences for human, mouse, zebrafish and more.",
    href: "/organisms",
    accent: "rgba(96,165,250,0.15)",
    border: "rgba(96,165,250,0.25)",
  },
  {
    icon: <FlaskConical className="w-5 h-5 text-purple-400" />,
    title: "DNA Translator",
    desc: "Input any DNA or RNA sequence (or GenBank accession) and get a codon-by-codon animated translation.",
    href: "/tools/translate",
    accent: "rgba(192,132,252,0.15)",
    border: "rgba(192,132,252,0.25)",
  },
  {
    icon: <Shield className="w-5 h-5 text-pink-400" />,
    title: "Risk Predictor",
    desc: "Upload your 23andMe SNP file. We'll cross-reference GWAS Catalog and generate a plain-English risk report.",
    href: "/tools/risk",
    accent: "rgba(244,114,182,0.15)",
    border: "rgba(244,114,182,0.25)",
  },
];

export default function HomePage() {
  const router = useRouter();
  const [query, setQuery] = useState("");
  const [organism, setOrganism] = useState<Organism | "">("");

  // GSAP refs
  const featuresRef  = useRef<HTMLElement>(null);
  const organismsRef = useRef<HTMLElement>(null);
  const ctaRef       = useRef<HTMLElement>(null);

  const handleSearch = (q?: string) => {
    const searchQ = q || query.trim();
    if (!searchQ) return;
    const params = new URLSearchParams({ q: searchQ });
    if (organism) params.set("organism", organism);
    router.push(`/search?${params}`);
  };

  /* ── GSAP animations ──────────────────────────────────────────── */
  useEffect(() => {
    gsap.registerPlugin(ScrollTrigger);

    const ctx = gsap.context(() => {

      /* Hero entrance — staggered fade + lift */
      gsap.timeline({ defaults: { ease: "power3.out" } })
        .from(".hero-badge",     { opacity: 0, y: 24, duration: 0.6 })
        .from(".hero-title",     { opacity: 0, y: 36, duration: 0.7 }, "-=0.35")
        .from(".hero-subtitle",  { opacity: 0, y: 24, duration: 0.6 }, "-=0.4")
        .from(".hero-search",    { opacity: 0, y: 20, duration: 0.55 }, "-=0.35")
        .from(".hero-chips > *", { opacity: 0, y: 12, duration: 0.4, stagger: 0.07 }, "-=0.25");

      /* Feature cards — slide in from bottom */
      if (featuresRef.current) {
        gsap.from(".features-heading", {
          scrollTrigger: { trigger: featuresRef.current, start: "top 85%" },
          opacity: 0, x: -30, duration: 0.6, ease: "power2.out",
        });
        gsap.from(".feature-card", {
          scrollTrigger: { trigger: featuresRef.current, start: "top 82%" },
          opacity: 0, y: 64, duration: 0.75, stagger: 0.13, ease: "power2.out",
        });
      }

      /* Organism grid — scale up with back-ease */
      if (organismsRef.current) {
        gsap.from(".organisms-heading", {
          scrollTrigger: { trigger: organismsRef.current, start: "top 88%" },
          opacity: 0, x: -30, duration: 0.6, ease: "power2.out",
        });
        gsap.from(".organism-card", {
          scrollTrigger: { trigger: organismsRef.current, start: "top 85%" },
          opacity: 0, scale: 0.82, y: 20, duration: 0.55, stagger: 0.075, ease: "back.out(1.3)",
        });
      }

      /* CTA section — text slides in from left, globe fades in */
      if (ctaRef.current) {
        gsap.from(".cta-text > *", {
          scrollTrigger: { trigger: ctaRef.current, start: "top 78%" },
          opacity: 0, x: -44, duration: 0.72, stagger: 0.11, ease: "power2.out",
        });
        gsap.from(".cta-globe-wrap", {
          scrollTrigger: { trigger: ctaRef.current, start: "top 80%" },
          opacity: 0, scale: 0.88, duration: 1.1, ease: "power2.out",
        });
      }
    });

    return () => ctx.revert();
  }, []);

  return (
    <div className="relative overflow-hidden">

      {/* ── WebGL Shader — full-page fixed background ──────────────────── */}
      <WebGLShader />

      {/* Dark scrim over the shader — tones down intensity so content reads clearly */}
      <div
        className="fixed inset-0 pointer-events-none"
        style={{ background: "rgba(2, 8, 24, 0.65)", zIndex: 0 }}
      />

      {/* All page content — sits above the scrim */}
      <div className="relative" style={{ zIndex: 1 }}>

      {/* ── Hero ──────────────────────────────────────────────────────
          Full-width section so the shader can breathe.
          Text content is constrained inside max-w-4xl.
      ─────────────────────────────────────────────────────────────── */}
      <section className="relative min-h-[680px] sm:min-h-[760px] flex items-center justify-center overflow-hidden">

        {/* Edge gradients — blend shader into the section edges */}
        <div className="absolute inset-x-0 bottom-0 h-80 bg-gradient-to-t from-[#020818] via-[#020818]/70 to-transparent pointer-events-none" />
        <div className="absolute inset-x-0 top-0 h-40 bg-gradient-to-b from-[#020818]/60 to-transparent pointer-events-none" />
        <div className="absolute inset-y-0 left-0 w-48 bg-gradient-to-r from-[#020818]/80 to-transparent pointer-events-none" />
        <div className="absolute inset-y-0 right-0 w-48 bg-gradient-to-l from-[#020818]/80 to-transparent pointer-events-none" />

        {/* Hero text */}
        <div className="relative z-10 text-center max-w-4xl mx-auto px-4 py-24 sm:py-36 w-full">

          {/* Subtle dark halo behind the text block so it pops off the shader */}
          <div
            className="absolute inset-0 -z-10 rounded-3xl"
            style={{
              background: "radial-gradient(ellipse 80% 70% at 50% 45%, rgba(2,8,24,0.75) 0%, transparent 100%)",
            }}
          />

          {/* Badge */}
          <div className="hero-badge inline-flex items-center gap-2 bg-teal-500/15 border border-teal-500/30 rounded-full px-4 py-1.5 text-sm text-teal-300 mb-6 backdrop-blur-sm shadow-lg shadow-teal-500/10">
            <Dna className="w-4 h-4" />
            <span>Powered by NCBI · UniProt · Gemini AI</span>
          </div>

          {/* Title */}
          <h1
            className="hero-title text-5xl sm:text-6xl lg:text-7xl font-bold tracking-tight text-white mb-5 leading-[1.1]"
            style={{ textShadow: "0 2px 40px rgba(2,8,24,0.8), 0 1px 8px rgba(0,0,0,0.6)" }}
          >
            Explore the{" "}
            <span className="bg-gradient-to-r from-teal-400 via-cyan-300 to-blue-400 bg-clip-text text-transparent">
              genome
            </span>
            <br />with AI
          </h1>

          {/* Subtitle */}
          <p
            className="hero-subtitle text-xl text-slate-300 max-w-2xl mx-auto mb-10 leading-relaxed"
            style={{ textShadow: "0 1px 12px rgba(2,8,24,0.9)" }}
          >
            Search genes, translate DNA, predict disease risk from your SNP data,
            and get plain-English explanations from an expert AI assistant.
          </p>

          {/* Search bar */}
          <div className="hero-search max-w-2xl mx-auto mb-4">
            <div
              className="flex flex-col sm:flex-row gap-2 p-1.5 rounded-2xl"
              style={{
                background: "rgba(5, 12, 42, 0.70)",
                backdropFilter: "blur(20px)",
                WebkitBackdropFilter: "blur(20px)",
                border: "1px solid rgba(255,255,255,0.10)",
                boxShadow: "0 8px 32px rgba(0,0,0,0.5), 0 0 0 1px rgba(45,212,191,0.06)",
              }}
            >
              <div className="relative flex-1">
                <Search className="absolute left-4 top-1/2 -translate-y-1/2 w-4 h-4 text-muted-foreground" />
                <input
                  value={query}
                  onChange={e => setQuery(e.target.value)}
                  onKeyDown={e => e.key === "Enter" && handleSearch()}
                  placeholder="Search gene, disease, or accession (e.g. BRCA1, TP53)…"
                  className="w-full pl-11 pr-4 py-3 bg-transparent border-0 rounded-xl text-sm focus:outline-none placeholder:text-muted-foreground text-white"
                />
              </div>

              <select
                value={organism}
                onChange={e => setOrganism(e.target.value as Organism | "")}
                className="sm:w-40 px-3 py-3 bg-white/5 border-0 rounded-xl text-sm focus:outline-none focus:ring-2 focus:ring-teal-500/50 text-white"
              >
                <option value="" className="bg-[#020818]">All organisms</option>
                {(Object.entries(ORGANISM_INFO) as [Organism, (typeof ORGANISM_INFO)[Organism]][]).map(
                  ([key, info]) => (
                    <option key={key} value={key} className="bg-[#020818]">{info.emoji} {info.label}</option>
                  )
                )}
              </select>

              <LiquidButton
                onClick={() => handleSearch()}
                className="text-white border border-teal-500/30 rounded-xl px-6 py-3 text-sm font-semibold flex items-center gap-2 bg-teal-600/20 hover:bg-teal-600/30"
                size="default"
              >
                Search
                <ArrowRight className="w-4 h-4" />
              </LiquidButton>
            </div>
          </div>

          {/* Example chips */}
          <div className="hero-chips flex flex-wrap justify-center gap-2">
            <span className="text-xs text-slate-400 self-center font-medium">Try:</span>
            {EXAMPLE_QUERIES.map(q => (
              <motion.button
                key={q}
                onClick={() => handleSearch(q)}
                whileHover={{ scale: 1.05, borderColor: "rgba(45,212,191,0.5)" }}
                whileTap={{ scale: 0.95 }}
                transition={{ type: "spring", stiffness: 400, damping: 22 }}
                className="text-xs px-3 py-1.5 bg-[#020818]/60 border border-white/15 rounded-full text-slate-300 hover:text-teal-400 font-mono backdrop-blur-md shadow-sm"
              >
                {q}
              </motion.button>
            ))}
          </div>
        </div>
      </section>

      {/* ── Feature cards ─────────────────────────────────────── */}
      <section ref={featuresRef} className="max-w-7xl mx-auto px-4 pb-24">
        <h2 className="features-heading text-2xl font-semibold text-white mb-6 drop-shadow-md">
          Everything you need
        </h2>
        <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-4">
          {FEATURES.map(({ icon, title, desc, href, accent, border }) => (
            <motion.a
              key={href}
              href={href}
              className="feature-card bg-[#050c2a]/60 border border-white/10 rounded-2xl p-6 block group cursor-pointer backdrop-blur-sm"
              whileHover={{
                y: -6,
                boxShadow: `0 20px 48px -8px ${accent}, 0 0 0 1px ${border}`,
              }}
              whileTap={{ scale: 0.98 }}
              transition={{ type: "spring", stiffness: 350, damping: 24 }}
            >
              <div
                className="w-11 h-11 rounded-xl flex items-center justify-center mb-4"
                style={{ background: accent, border: `1px solid ${border}` }}
              >
                {icon}
              </div>
              <h3 className="font-semibold text-white mb-2 group-hover:text-teal-300 transition-colors">
                {title}
              </h3>
              <p className="text-sm text-slate-400 leading-relaxed">{desc}</p>
              <div className="flex items-center gap-1 mt-5 text-xs text-teal-400 opacity-0 group-hover:opacity-100 transition-opacity duration-200">
                <span>Explore</span>
                <ArrowRight className="w-3 h-3" />
              </div>
            </motion.a>
          ))}
        </div>
      </section>

      {/* ── Organism quick-nav ─────────────────────────────────── */}
      <section ref={organismsRef} className="max-w-7xl mx-auto px-4 pb-24">
        <h2 className="organisms-heading text-2xl font-semibold text-white mb-6 drop-shadow-md">
          Browse by organism
        </h2>
        <div className="grid grid-cols-2 sm:grid-cols-3 lg:grid-cols-6 gap-3">
          {(Object.entries(ORGANISM_INFO) as [Organism, (typeof ORGANISM_INFO)[Organism]][]).map(
            ([key, info]) => (
              <motion.a
                key={key}
                href={`/organisms?organism=${key}`}
                className="organism-card glass-card rounded-2xl p-4 text-center block group"
                whileHover={{
                  y: -4,
                  boxShadow: "0 12px 32px -4px rgba(45,212,191,0.18), 0 0 0 1px rgba(45,212,191,0.2)",
                }}
                whileTap={{ scale: 0.96 }}
                transition={{ type: "spring", stiffness: 380, damping: 22 }}
              >
                <div className="text-3xl mb-2">{info.emoji}</div>
                <div className="font-medium text-sm group-hover:text-teal-300 transition-colors">
                  {info.label}
                </div>
                <div className="text-xs text-muted-foreground italic mt-0.5">{info.latin}</div>
              </motion.a>
            )
          )}
        </div>
      </section>

      {/* ── CTA + Three.js Globe ───────────────────────────────────── */}
      <section ref={ctaRef} className="max-w-7xl mx-auto px-4 pb-32">
        <div
          className="relative rounded-3xl overflow-hidden"
          style={{
            minHeight: 500,
            background: "rgba(5,12,42,0.80)",
            border: "1px solid rgba(255,255,255,0.09)",
            backdropFilter: "blur(24px)",
          }}
        >
          {/* Globe canvas — fills the card */}
          <div className="cta-globe-wrap absolute inset-0">
            <GlobeScene />
          </div>

          {/* Gradient: dark on left so text is legible, transparent on right */}
          <div className="absolute inset-0 bg-gradient-to-r from-[#020818] from-[30%] via-[#020818]/80 via-[56%] to-transparent" />
          {/* Bottom edge blend */}
          <div className="absolute inset-x-0 bottom-0 h-24 bg-gradient-to-t from-[#020818]/60 to-transparent" />

          {/* CTA text — left side, vertically centered */}
          <div className="relative z-10 flex flex-col justify-center h-full min-h-[500px] px-10 md:px-16 max-w-[560px] py-16">
            <div className="cta-text flex flex-col gap-0">

              <div className="inline-flex items-center gap-2 bg-teal-500/10 border border-teal-500/20 rounded-full px-4 py-1.5 text-sm text-teal-400 mb-6 w-fit backdrop-blur-sm">
                <Dna className="w-4 h-4" />
                <span>Open platform · Free to explore</span>
              </div>

              <h2 className="text-4xl md:text-5xl font-bold text-foreground mb-5 leading-[1.12]">
                Ready to explore<br />
                <span className="bg-gradient-to-r from-teal-400 via-cyan-300 to-blue-400 bg-clip-text text-transparent">
                  the genome?
                </span>
              </h2>

              <p className="text-muted-foreground mb-9 text-lg leading-relaxed max-w-sm">
                Millions of genes, real-time NCBI data, AlphaFold structures,
                and an AI assistant — all in one place.
              </p>

              <div className="flex gap-3 flex-wrap">
                <motion.a
                  href="/search"
                  whileHover={{ scale: 1.03, boxShadow: "0 0 28px rgba(45,212,191,0.40)" }}
                  whileTap={{ scale: 0.97 }}
                  transition={{ type: "spring", stiffness: 400, damping: 22 }}
                  className="flex items-center gap-2 px-7 py-3 bg-teal-600 hover:bg-teal-500 text-white rounded-xl font-medium text-sm transition-colors"
                >
                  Start searching
                  <ArrowRight className="w-4 h-4" />
                </motion.a>

                <motion.a
                  href="/tools/translate"
                  whileHover={{
                    scale: 1.02,
                    boxShadow: "0 0 20px rgba(192,132,252,0.25)",
                    borderColor: "rgba(192,132,252,0.4)",
                  }}
                  whileTap={{ scale: 0.97 }}
                  transition={{ type: "spring", stiffness: 400, damping: 22 }}
                  className="flex items-center gap-2 px-7 py-3 glass-card rounded-xl font-medium text-sm text-foreground"
                >
                  <Zap className="w-4 h-4 text-purple-400" />
                  Try DNA Translator
                </motion.a>
              </div>

            </div>
          </div>
        </div>
      </section>

      </div>{/* end z-[1] content wrapper */}
    </div>
  );
}
