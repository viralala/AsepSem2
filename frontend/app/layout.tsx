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
        <Navbar />
        <main className="min-h-screen">{children}</main>
        <footer className="border-t border-border mt-16 py-8 px-4">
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
