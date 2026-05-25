import type { Metadata } from "next";
import { Inter } from "next/font/google";
import "./globals.css";
import { Navbar } from "@/components/Navbar";

const inter = Inter({ subsets: ["latin"] });

export const metadata: Metadata = {
  title: "BioAI — Genomic Intelligence Platform",
  description: "Search genes, translate DNA sequences, explore model organisms, and predict disease risk using AI.",
  keywords: ["genomics", "bioinformatics", "gene search", "DNA translation", "NCBI", "AI biology"],
  openGraph: {
    title: "BioAI",
    description: "Unified biomedical and genomic data platform",
    type: "website",
  },
};

export default function RootLayout({ children }: { children: React.ReactNode }) {
  return (
    <html lang="en" className="dark">
      <body className={inter.className}>

        {/* ── Persistent radial-glow background ─────────────────── */}
        {/* Fixed layer sits behind all content, never scrolls away  */}
        <div className="fixed inset-0 -z-10 overflow-hidden pointer-events-none" aria-hidden>

          {/* Base deep-navy fill */}
          <div className="absolute inset-0 bg-[#020818]" />

          {/* Purple — top-right */}
          <div
            className="absolute -top-40 -right-40 w-[680px] h-[680px] rounded-full"
            style={{
              background: "radial-gradient(circle, rgba(139,92,246,0.22) 0%, transparent 70%)",
              filter: "blur(80px)",
            }}
          />

          {/* Blue — centre-left */}
          <div
            className="absolute top-[30%] -left-48 w-[560px] h-[560px] rounded-full"
            style={{
              background: "radial-gradient(circle, rgba(59,130,246,0.18) 0%, transparent 70%)",
              filter: "blur(90px)",
            }}
          />

          {/* Pink — bottom-right */}
          <div
            className="absolute bottom-[-80px] right-[15%] w-[520px] h-[520px] rounded-full"
            style={{
              background: "radial-gradient(circle, rgba(236,72,153,0.15) 0%, transparent 70%)",
              filter: "blur(100px)",
            }}
          />

          {/* Teal — centre / slight left */}
          <div
            className="absolute top-[55%] left-[35%] w-[600px] h-[600px] rounded-full"
            style={{
              background: "radial-gradient(circle, rgba(20,184,166,0.14) 0%, transparent 70%)",
              filter: "blur(100px)",
            }}
          />

          {/* Extra blue-violet — far left bottom */}
          <div
            className="absolute bottom-[10%] -left-20 w-[380px] h-[380px] rounded-full"
            style={{
              background: "radial-gradient(circle, rgba(99,102,241,0.13) 0%, transparent 70%)",
              filter: "blur(80px)",
            }}
          />

          {/* Noise texture overlay */}
          <div className="absolute inset-0 noise-texture opacity-[0.028] mix-blend-overlay" />
        </div>
        {/* ── End background ──────────────────────────────────────── */}

        <Navbar />
        <main className="min-h-screen">{children}</main>

        <footer className="relative border-t border-white/[0.06] mt-16 py-8 px-4">
          <div className="max-w-7xl mx-auto flex flex-col sm:flex-row items-center justify-between gap-4 text-sm text-muted-foreground">
            <div className="flex items-center gap-2">
              <span className="font-bold text-teal-400">BioAI</span>
              <span>· For education and research only</span>
            </div>
            <div className="flex gap-4">
              <span>Data: NCBI · UniProt · GWAS Catalog · AlphaFold</span>
            </div>
          </div>
        </footer>

      </body>
    </html>
  );
}
