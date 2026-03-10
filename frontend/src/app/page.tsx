"use client";

import { useSyncExternalStore } from "react";
import { HeroSection, StackedCardsSection, MasonryGridSection } from "@/components/home";
import { BackToTop } from "@/components/ui/BackToTop";
import { Navbar } from "@/components/ui/Navbar";

// Custom hook to detect prefers-reduced-motion (Requirement 3.5)
function useReducedMotion(): boolean {
  return useSyncExternalStore(
    (callback) => {
      const mediaQuery = window.matchMedia("(prefers-reduced-motion: reduce)");
      mediaQuery.addEventListener("change", callback);
      return () => mediaQuery.removeEventListener("change", callback);
    },
    () => window.matchMedia("(prefers-reduced-motion: reduce)").matches,
    () => false // Server snapshot
  );
}

export default function Home() {
  const reducedMotion = useReducedMotion();

  return (
    <main className="min-h-screen">
      {/* Top Navigation Bar */}
      <Navbar />

      {/* Hero Section - Full screen with blur animation (Requirement 3.1, 12.1-12.4) */}
      <HeroSection reducedMotion={reducedMotion} />

      {/* Stacked Cards Section - Featured recipes with parallax (Requirement 3.2, 13.1, 13.3, 15.1) */}
      <StackedCardsSection reducedMotion={reducedMotion} />

      {/* Masonry Grid Section - Recipe discovery with infinite scroll (Requirement 3.3, 3.4, 13.2, 13.4, 15.2) */}
      <MasonryGridSection reducedMotion={reducedMotion} />

      {/* Back to Top Button */}
      <BackToTop />
    </main>
  );
}
