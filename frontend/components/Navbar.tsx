"use client";

import Link from "next/link";
import { usePathname } from "next/navigation";
import { motion, AnimatePresence } from "framer-motion";
import { Dna, Menu, X } from "lucide-react";
import { useState } from "react";
import { cn } from "@/lib/utils";
import { ShowcaseTour } from "@/components/ShowcaseTour";

const NAV_LINKS = [
  { href: "/search",          label: "Gene Search" },
  { href: "/organisms",       label: "Organisms" },
  { href: "/tools/translate", label: "Translator" },
  { href: "/tools/risk",      label: "Risk Predictor" },
  { href: "/about",           label: "About" },
];

export function Navbar() {
  const pathname = usePathname();
  const [mobileOpen, setMobileOpen] = useState(false);

  const isActive = (href: string) =>
    pathname === href || pathname.startsWith(href + "/");

  return (
    <nav className="sticky top-0 z-40 w-full">
      {/* Glass bar */}
      <div className="border-b border-white/[0.07] bg-[rgba(2,8,24,0.65)] backdrop-blur-xl">
        <div className="max-w-7xl mx-auto px-4 sm:px-6 h-14 flex items-center justify-between">

          {/* Logo */}
          <Link href="/" className="flex items-center gap-2 group">
            <motion.div
              whileHover={{ rotate: 15, scale: 1.05 }}
              transition={{ type: "spring", stiffness: 400, damping: 18 }}
              className="w-8 h-8 rounded-lg bg-teal-600 flex items-center justify-center shadow-lg shadow-teal-900/50"
            >
              <Dna className="w-4 h-4 text-white" />
            </motion.div>
            <span className="font-bold text-lg tracking-tight">
              Bio<span className="text-teal-400">AI</span>
            </span>
          </Link>

          {/* Desktop links */}
          <div className="hidden md:flex items-center gap-1">
            {NAV_LINKS.map(({ href, label }) => (
              <Link key={href} href={href} className="relative px-3 py-1.5 rounded-lg text-sm">
                {/* Animated background pill for active state */}
                {isActive(href) && (
                  <motion.span
                    layoutId="nav-active"
                    className="absolute inset-0 rounded-lg bg-teal-500/12 border border-teal-500/20"
                    transition={{ type: "spring", stiffness: 380, damping: 30 }}
                  />
                )}
                <motion.span
                  className={cn(
                    "relative z-10 transition-colors",
                    isActive(href) ? "text-teal-400" : "text-muted-foreground hover:text-foreground"
                  )}
                  whileHover={{ scale: 1.02 }}
                >
                  {label}
                </motion.span>
              </Link>
            ))}
          </div>

          {/* Live Demo Button */}
          <div className="hidden md:block ml-2">
            <ShowcaseTour />
          </div>

          {/* Mobile toggle */}
          <motion.button
            whileTap={{ scale: 0.9 }}
            className="md:hidden p-2 rounded-md hover:bg-white/5 text-muted-foreground"
            onClick={() => setMobileOpen(!mobileOpen)}
          >
            {mobileOpen ? <X className="w-5 h-5" /> : <Menu className="w-5 h-5" />}
          </motion.button>
        </div>
      </div>

      {/* Mobile menu */}
      <AnimatePresence>
        {mobileOpen && (
          <motion.div
            initial={{ opacity: 0, height: 0 }}
            animate={{ opacity: 1, height: "auto" }}
            exit={{ opacity: 0, height: 0 }}
            transition={{ duration: 0.22, ease: "easeInOut" }}
            className="md:hidden overflow-hidden border-b border-white/[0.07] bg-[rgba(2,8,24,0.85)] backdrop-blur-xl px-4 py-3 space-y-1"
          >
            {NAV_LINKS.map(({ href, label }) => (
              <Link
                key={href}
                href={href}
                onClick={() => setMobileOpen(false)}
                className={cn(
                  "block px-3 py-2 rounded-lg text-sm transition-colors",
                  isActive(href)
                    ? "bg-teal-500/10 text-teal-400 border border-teal-500/20"
                    : "text-muted-foreground hover:text-foreground hover:bg-white/5"
                )}
              >
                {label}
              </Link>
            ))}
          </motion.div>
        )}
      </AnimatePresence>
    </nav>
  );
}
