"use client";

import { useRef, useEffect, useState } from "react";
import { useRouter } from "next/navigation";
import { motion } from "framer-motion";
import gsap from "gsap";
import { ScrollTrigger } from "gsap/ScrollTrigger";
import { Search, Dna, Microscope, Zap, Shield, ArrowRight, FlaskConical } from "lucide-react";
import { ORGANISM_INFO, type Organism } from "@/lib/types";
import { SplineHero } from "@/components/SplineHero";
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

      {/* ── Hero ──────────────────────────────────────────────────────
          Full-width section so the Spline scene can breathe.
          Text content is constrained inside max-w-4xl.
      ─────────────────────────────────────────────────────────────── */}
      <section className="relative min-h-[680px] sm:min-h-[760px] flex items-center justify-center overflow-hidden">

        {/* Spline 3D scene — absolute background */}
        <SplineHero />

        {/* Hero text — on top of Spline */}
        <div className="relative z-10 text-center max-w-4xl mx-auto px-4 py-24 sm:py-36 w-full">

          {/* Badge */}
          <div className="hero-badge inline-flex items-center gap-2 bg-teal-500/10 border border-teal-500/20 rounded-full px-4 py-1.5 text-sm text-teal-400 mb-6 backdrop-blur-sm">
            <Dna className="w-4 h-4" />
            <span>Powered by NCBI · UniProt · Claude AI</span>
          </div>

          {/* Title */}
          <h1 className="hero-title text-5xl sm:text-6xl lg:text-7xl font-bold tracking-tight text-foreground mb-5 leading-[1.1]">
            Explore the{" "}
            <span className="bg-gradient-to-r from-teal-400 via-cyan-300 to-blue-400 bg-clip-text text-transparent">
              genome
            </span>
            <br />with AI
          </h1>

          {/* Subtitle */}
          <p className="hero-subtitle text-xl text-muted-foreground max-w-2xl mx-auto mb-10 leading-relaxed">
            Search genes, translate DNA, predict disease risk from your SNP data,
            and get plain-English explanations from an expert AI assistant.
          </p>

          {/* Search bar */}
          <div className="hero-search max-w-2xl mx-auto mb-4">
            <div className="flex flex-col sm:flex-row gap-2">
              <div className="relative flex-1">
                <Search className="absolute left-4 top-1/2 -translate-y-1/2 w-4 h-4 text-muted-foreground" />
                <input
                  value={query}
                  onChange={e => setQuery(e.target.value)}
                  onKeyDown={e => e.key === "Enter" && handleSearch()}
                  placeholder="Search gene, disease, or accession (e.g. BRCA1, TP53)…"
                  className="w-full pl-11 pr-4 py-3.5 bg-white/5 backdrop-blur-md border border-white/10 rounded-xl text-sm focus:outline-none focus:ring-2 focus:ring-teal-500/50 placeholder:text-muted-foreground transition-colors focus:bg-white/[0.08]"
                />
              </div>

              <select
                value={organism}
                onChange={e => setOrganism(e.target.value as Organism | "")}
                className="sm:w-40 px-3 py-3.5 bg-white/5 backdrop-blur-md border border-white/10 rounded-xl text-sm focus:outline-none focus:ring-2 focus:ring-teal-500/50 text-foreground"
              >
                <option value="">All organisms</option>
                {(Object.entries(ORGANISM_INFO) as [Organism, (typeof ORGANISM_INFO)[Organism]][]).map(
                  ([key, info]) => (
                    <option key={key} value={key}>{info.emoji} {info.label}</option>
                  )
                )}
              </select>

              <motion.button
                onClick={() => handleSearch()}
                whileHover={{ scale: 1.03, boxShadow: "0 0 24px rgba(45,212,191,0.35)" }}
                whileTap={{ scale: 0.97 }}
                transition={{ type: "spring", stiffness: 400, damping: 22 }}
                className="px-6 py-3.5 bg-teal-600 hover:bg-teal-500 text-white rounded-xl font-medium text-sm flex items-center gap-2"
              >
                Search
                <ArrowRight className="w-4 h-4" />
              </motion.button>
            </div>
          </div>

          {/* Example chips */}
          <div className="hero-chips flex flex-wrap justify-center gap-2">
            <span className="text-xs text-muted-foreground self-center">Try:</span>
            {EXAMPLE_QUERIES.map(q => (
              <motion.button
                key={q}
                onClick={() => handleSearch(q)}
                whileHover={{ scale: 1.05, borderColor: "rgba(45,212,191,0.5)" }}
                whileTap={{ scale: 0.95 }}
                transition={{ type: "spring", stiffness: 400, damping: 22 }}
                className="text-xs px-3 py-1 bg-white/5 border border-white/10 rounded-full text-muted-foreground hover:text-teal-400 font-mono backdrop-blur-sm"
              >
                {q}
              </motion.button>
            ))}
          </div>
        </div>
      </section>

      {/* ── Feature cards ──────────────────────────────────────────── */}
      <section ref={featuresRef} className="max-w-7xl mx-auto px-4 pb-24">
        <h2 className="features-heading text-2xl font-semibold text-foreground mb-6">
          Everything you need
        </h2>
        <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-4">
          {FEATURES.map(({ icon, title, desc, href, accent, border }) => (
            <motion.a
              key={href}
              href={href}
              className="feature-card glass-card rounded-2xl p-6 block group cursor-pointer"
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
              <h3 className="font-semibold text-foreground mb-2 group-hover:text-teal-300 transition-colors">
                {title}
              </h3>
              <p className="text-sm text-muted-foreground leading-relaxed">{desc}</p>
              <div className="flex items-center gap-1 mt-5 text-xs text-teal-400 opacity-0 group-hover:opacity-100 transition-opacity duration-200">
                <span>Explore</span>
                <ArrowRight className="w-3 h-3" />
              </div>
            </motion.a>
          ))}
        </div>
      </section>

      {/* ── Organism quick-nav ─────────────────────────────────────── */}
      <section ref={organismsRef} className="max-w-7xl mx-auto px-4 pb-24">
        <h2 className="organisms-heading text-2xl font-semibold text-foreground mb-6">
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
            background: "rgba(5,12,42,0.50)",
            border: "1px solid rgba(255,255,255,0.07)",
            backdropFilter: "blur(20px)",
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

    </div>
  );
}
