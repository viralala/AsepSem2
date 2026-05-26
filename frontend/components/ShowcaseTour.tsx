"use client";

import { useState, useEffect, useCallback, useRef } from "react";
import { useRouter, usePathname } from "next/navigation";
import { motion, AnimatePresence } from "framer-motion";
import {
  Play,
  Pause,
  SkipForward,
  SkipBack,
  X,
  Rocket,
  Search,
  Dna,
  Bug,
  FlaskConical,
  MessageSquare,
  Info,
  ChevronRight,
  CheckCircle2,
} from "lucide-react";
import { cn } from "@/lib/utils";

interface TourStep {
  title: string;
  description: string;
  route: string;
  icon: React.ReactNode;
  action?: () => void;
  highlight?: string; // CSS selector to highlight
  autoAction?: () => void; // auto-execute action on step enter
}

const TOUR_STEPS: Omit<TourStep, "action" | "autoAction">[] = [
  {
    title: "Home — Hero Search",
    description:
      "Welcome to BioAI! This is the landing page with a powerful gene search engine. Try searching for any gene across 6 model organisms.",
    route: "/",
    icon: <Rocket className="w-5 h-5" />,
  },
  {
    title: "Gene Search Results",
    description:
      'Search for "BRCA1" — a critical DNA repair gene linked to breast cancer. Results show gene cards with summaries, diseases, and direct links to NCBI.',
    route: "/search?q=BRCA1&organism=human",
    icon: <Search className="w-5 h-5" />,
  },
  {
    title: "Gene Detail Page",
    description:
      "Deep dive into a gene: view its function, associated diseases, RefSeq accessions, publications, and a 3D protein structure from AlphaFold.",
    route: "/gene/672",
    icon: <Dna className="w-5 h-5" />,
  },
  {
    title: "Model Organism Browser",
    description:
      "Explore 6 key model organisms used in biomedical research. Compare genome sizes, browse landmark genes, and access sample sequences.",
    route: "/organisms?organism=human",
    icon: <Bug className="w-5 h-5" />,
  },
  {
    title: "DNA → Protein Translator",
    description:
      "Paste any DNA or RNA sequence (or enter a GenBank accession) and watch it get translated codon-by-codon into a protein with GC% stats.",
    route: "/tools/translate",
    icon: <FlaskConical className="w-5 h-5" />,
  },
  {
    title: "SNP Risk Predictor",
    description:
      "Upload a 23andMe raw data file to discover genetic associations from the GWAS Catalog. An AI generates a personalized educational report.",
    route: "/tools/risk",
    icon: <FlaskConical className="w-5 h-5" />,
  },
  {
    title: "AI Genomics Chatbot",
    description:
      "Every page has a floating AI assistant (bottom-right). It adapts to your expertise level — try Simple, Student, or Expert mode.",
    route: "/search?q=TP53&organism=human",
    icon: <MessageSquare className="w-5 h-5" />,
  },
  {
    title: "About & Data Sources",
    description:
      "Learn about BioAI's mission, the live databases it queries (NCBI, UniProt, GWAS Catalog, AlphaFold), and important disclaimers.",
    route: "/about",
    icon: <Info className="w-5 h-5" />,
  },
];

export function ShowcaseTour() {
  const [isOpen, setIsOpen] = useState(false);
  const [currentStep, setCurrentStep] = useState(0);
  const [isAutoPlaying, setIsAutoPlaying] = useState(false);
  const [visited, setVisited] = useState<Set<number>>(new Set());
  const router = useRouter();
  const pathname = usePathname();
  const autoplayRef = useRef<ReturnType<typeof setTimeout> | null>(null);

  const totalSteps = TOUR_STEPS.length;
  const step = TOUR_STEPS[currentStep];
  const progress = ((currentStep + 1) / totalSteps) * 100;

  // Navigate to step route
  const goToStep = useCallback(
    (index: number) => {
      if (index < 0 || index >= totalSteps) return;
      setCurrentStep(index);
      setVisited((prev) => new Set(prev).add(index));
      router.push(TOUR_STEPS[index].route);
    },
    [router, totalSteps]
  );

  // Auto-play timer
  useEffect(() => {
    if (isAutoPlaying && isOpen) {
      autoplayRef.current = setTimeout(() => {
        if (currentStep < totalSteps - 1) {
          goToStep(currentStep + 1);
        } else {
          setIsAutoPlaying(false);
        }
      }, 6000);
    }
    return () => {
      if (autoplayRef.current) clearTimeout(autoplayRef.current);
    };
  }, [isAutoPlaying, isOpen, currentStep, goToStep, totalSteps]);

  // Keyboard navigation
  useEffect(() => {
    if (!isOpen) return;
    const handler = (e: KeyboardEvent) => {
      if (e.key === "Escape") {
        setIsOpen(false);
        setIsAutoPlaying(false);
      }
      if (e.key === "ArrowRight" || e.key === " ") {
        e.preventDefault();
        if (currentStep < totalSteps - 1) goToStep(currentStep + 1);
      }
      if (e.key === "ArrowLeft") {
        e.preventDefault();
        if (currentStep > 0) goToStep(currentStep - 1);
      }
    };
    window.addEventListener("keydown", handler);
    return () => window.removeEventListener("keydown", handler);
  }, [isOpen, currentStep, goToStep, totalSteps]);

  const startTour = () => {
    setIsOpen(true);
    setCurrentStep(0);
    setVisited(new Set([0]));
    setIsAutoPlaying(false);
    router.push(TOUR_STEPS[0].route);
  };

  const closeTour = () => {
    setIsOpen(false);
    setIsAutoPlaying(false);
    if (autoplayRef.current) clearTimeout(autoplayRef.current);
  };

  return (
    <>
      {/* ── Launch Button (in Navbar) ────────────────── */}
      <motion.button
        onClick={startTour}
        className={cn(
          "relative flex items-center gap-2 px-4 py-1.5 rounded-xl text-sm font-semibold",
          "bg-gradient-to-r from-teal-500 to-cyan-500 text-white",
          "shadow-lg shadow-teal-500/25",
          "hover:shadow-xl hover:shadow-teal-500/40",
          "transition-shadow duration-300"
        )}
        whileHover={{ scale: 1.04, y: -1 }}
        whileTap={{ scale: 0.97 }}
      >
        {/* Animated gradient border */}
        <span className="absolute -inset-[1px] rounded-xl bg-gradient-to-r from-teal-400 via-cyan-400 to-teal-400 opacity-0 hover:opacity-60 blur-sm transition-opacity duration-500 -z-10" />
        <Rocket className="w-4 h-4" />
        <span className="hidden sm:inline">Live Demo</span>
      </motion.button>

      {/* ── Tour Overlay ─────────────────────────────── */}
      <AnimatePresence>
        {isOpen && (
          <>
            {/* Backdrop */}
            <motion.div
              initial={{ opacity: 0 }}
              animate={{ opacity: 1 }}
              exit={{ opacity: 0 }}
              className="fixed inset-0 z-[100] pointer-events-none"
              style={{
                background:
                  "linear-gradient(180deg, rgba(0,0,0,0.3) 0%, transparent 30%, transparent 70%, rgba(0,0,0,0.3) 100%)",
              }}
            />

            {/* Tour Panel — Bottom */}
            <motion.div
              initial={{ y: 200, opacity: 0 }}
              animate={{ y: 0, opacity: 1 }}
              exit={{ y: 200, opacity: 0 }}
              transition={{ type: "spring", stiffness: 300, damping: 30 }}
              className="fixed bottom-4 left-1/2 -translate-x-1/2 z-[101] w-[calc(100%-2rem)] max-w-2xl"
            >
              <div
                className="rounded-2xl overflow-hidden"
                style={{
                  background: "rgba(5, 12, 42, 0.92)",
                  backdropFilter: "blur(24px)",
                  WebkitBackdropFilter: "blur(24px)",
                  border: "1px solid rgba(45, 212, 191, 0.2)",
                  boxShadow:
                    "0 0 0 1px rgba(45, 212, 191, 0.08), 0 25px 80px -12px rgba(0, 0, 0, 0.7), 0 0 60px -15px rgba(45, 212, 191, 0.15)",
                }}
              >
                {/* Progress bar */}
                <div className="h-1 bg-navy-800/60 w-full">
                  <motion.div
                    className="h-full bg-gradient-to-r from-teal-500 to-cyan-400"
                    initial={{ width: 0 }}
                    animate={{ width: `${progress}%` }}
                    transition={{ duration: 0.5, ease: "easeOut" }}
                  />
                </div>

                <div className="p-5">
                  {/* Header */}
                  <div className="flex items-start justify-between mb-3">
                    <div className="flex items-center gap-3">
                      <div className="w-10 h-10 rounded-xl bg-teal-500/15 border border-teal-500/20 flex items-center justify-center text-teal-400">
                        {step.icon}
                      </div>
                      <div>
                        <div className="flex items-center gap-2">
                          <span className="text-xs font-mono text-teal-400/70">
                            {currentStep + 1}/{totalSteps}
                          </span>
                          <h3 className="font-semibold text-foreground text-sm">
                            {step.title}
                          </h3>
                        </div>
                        <p className="text-xs text-muted-foreground mt-1 leading-relaxed max-w-md">
                          {step.description}
                        </p>
                      </div>
                    </div>
                    <button
                      onClick={closeTour}
                      className="p-1.5 rounded-lg hover:bg-white/5 text-muted-foreground hover:text-foreground transition-colors"
                    >
                      <X className="w-4 h-4" />
                    </button>
                  </div>

                  {/* Step indicators */}
                  <div className="flex items-center gap-1.5 mb-4">
                    {TOUR_STEPS.map((_, i) => (
                      <button
                        key={i}
                        onClick={() => goToStep(i)}
                        className={cn(
                          "h-1.5 rounded-full transition-all duration-300",
                          i === currentStep
                            ? "w-6 bg-teal-400"
                            : visited.has(i)
                              ? "w-2 bg-teal-500/40"
                              : "w-2 bg-white/10"
                        )}
                      />
                    ))}
                  </div>

                  {/* Controls */}
                  <div className="flex items-center justify-between">
                    <div className="flex items-center gap-2">
                      <button
                        onClick={() => goToStep(currentStep - 1)}
                        disabled={currentStep === 0}
                        className="p-2 rounded-lg hover:bg-white/5 text-muted-foreground hover:text-foreground disabled:opacity-30 disabled:cursor-not-allowed transition-colors"
                      >
                        <SkipBack className="w-4 h-4" />
                      </button>
                      <button
                        onClick={() =>
                          setIsAutoPlaying(!isAutoPlaying)
                        }
                        className={cn(
                          "p-2 rounded-lg transition-colors",
                          isAutoPlaying
                            ? "bg-teal-500/20 text-teal-400"
                            : "hover:bg-white/5 text-muted-foreground hover:text-foreground"
                        )}
                      >
                        {isAutoPlaying ? (
                          <Pause className="w-4 h-4" />
                        ) : (
                          <Play className="w-4 h-4" />
                        )}
                      </button>
                      <button
                        onClick={() => goToStep(currentStep + 1)}
                        disabled={currentStep === totalSteps - 1}
                        className="p-2 rounded-lg hover:bg-white/5 text-muted-foreground hover:text-foreground disabled:opacity-30 disabled:cursor-not-allowed transition-colors"
                      >
                        <SkipForward className="w-4 h-4" />
                      </button>
                    </div>

                    <div className="flex items-center gap-2">
                      {currentStep === totalSteps - 1 ? (
                        <motion.button
                          onClick={closeTour}
                          className="flex items-center gap-2 px-4 py-2 rounded-xl text-sm font-medium bg-teal-600 hover:bg-teal-500 text-white transition-colors"
                          whileHover={{ scale: 1.02 }}
                          whileTap={{ scale: 0.98 }}
                        >
                          <CheckCircle2 className="w-4 h-4" />
                          Finish Tour
                        </motion.button>
                      ) : (
                        <motion.button
                          onClick={() => goToStep(currentStep + 1)}
                          className="flex items-center gap-2 px-4 py-2 rounded-xl text-sm font-medium bg-white/5 hover:bg-white/10 text-foreground border border-white/10 transition-colors"
                          whileHover={{ scale: 1.02 }}
                          whileTap={{ scale: 0.98 }}
                        >
                          Next
                          <ChevronRight className="w-3.5 h-3.5" />
                        </motion.button>
                      )}
                    </div>
                  </div>
                </div>
              </div>
            </motion.div>
          </>
        )}
      </AnimatePresence>
    </>
  );
}
