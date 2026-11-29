"use client";

import { useEffect, useState } from "react";
import { motion, AnimatePresence } from "framer-motion";
import { siteContent } from "@/data/content";

export default function TopBar() {
  const [isVisible, setIsVisible] = useState(false);
  const [semmyEnabled, setSemmyEnabled] = useState(true);

  useEffect(() => {
    if (typeof window !== "undefined") {
      setSemmyEnabled(localStorage.getItem("__semmy_enabled") !== "0");
    }

    const handleSync = (e: Event) => {
      const custom = e as CustomEvent<{ enabled: boolean }>;
      if (typeof custom.detail?.enabled === "boolean") {
        setSemmyEnabled(custom.detail.enabled);
      }
    };

    window.addEventListener("portfolio:semmy-toggle", handleSync);
    return () => window.removeEventListener("portfolio:semmy-toggle", handleSync);
  }, []);

  // Appears only after scrolling past the hero section; hidden when in hero section
  useEffect(() => {
    const handleScroll = () => {
      const heroEl = document.getElementById("hero");
      if (heroEl) {
        const heroBottom = heroEl.offsetTop + heroEl.offsetHeight - 80;
        setIsVisible(window.scrollY > heroBottom);
      } else {
        setIsVisible(window.scrollY > 380);
      }
    };

    window.addEventListener("scroll", handleScroll, { passive: true });
    handleScroll();

    return () => window.removeEventListener("scroll", handleScroll);
  }, []);

  const scrollToTop = () => {
    window.scrollTo({ top: 0, behavior: "smooth" });
  };

  const toggleSemmy = () => {
    const next = !semmyEnabled;
    setSemmyEnabled(next);
    if (typeof window !== "undefined") {
      localStorage.setItem("__semmy_enabled", next ? "1" : "0");
      window.dispatchEvent(
        new CustomEvent("portfolio:semmy-toggle", { detail: { enabled: next } })
      );
    }
  };

  return (
    <AnimatePresence>
      {isVisible && (
        <motion.header
          key="topbar-header"
          initial={{ opacity: 0, y: -56 }}
          animate={{ opacity: 1, y: 0 }}
          exit={{ opacity: 0, y: -56 }}
          transition={{ duration: 0.25, ease: "easeInOut" }}
          className="fixed top-0 left-0 right-0 w-full z-50 h-14 bg-black border-b border-white/[0.08] select-none"
          aria-label="Main Navigation"
        >
          <div className="max-w-[760px] mx-auto px-5 sm:px-6 h-full flex items-center justify-between">
            {/* Left: Name / Brand button (smooth scroll to top) */}
            <button
              onClick={scrollToTop}
              className="text-sm font-semibold tracking-tight text-[#EDEDEA] hover:text-white transition-colors cursor-pointer font-sans"
              aria-label="Scroll to top"
            >
              {siteContent.name}
            </button>

            {/* Right: Subtle Circular Semmy Toggle Button using /favicon.png */}
            <button
              type="button"
              role="switch"
              onClick={toggleSemmy}
              aria-checked={semmyEnabled}
              aria-label={semmyEnabled ? "Turn off Semmy" : "Turn on Semmy"}
              title={semmyEnabled ? "Turn off Semmy" : "Turn on Semmy"}
              className={`hidden sm:inline-flex relative w-8 h-6 rounded-lg items-center justify-center transition-all cursor-pointer shrink-0 active:scale-95 overflow-hidden ${
                semmyEnabled
                  ? "bg-white/[0.08] hover:bg-white/[0.14] border border-white/[0.14] hover:border-white/[0.25]"
                  : "bg-[#0B0B0B] hover:bg-[#121212] border border-white/[0.08] hover:border-white/[0.16]"
              }`}
            >
              <img
                src="/favicon.png"
                alt="Semmy"
                className={`w-4 h-4 object-contain object-center translate-y-[0.5px] -translate-x-[0.5px] block transition-opacity ${
                  semmyEnabled ? "opacity-75 hover:opacity-95" : "opacity-30"
                }`}
              />

              {/* Dull diagonal cross line from top-left to bottom-right when disabled */}
              {!semmyEnabled && (
                <svg
                  viewBox="0 0 24 24"
                  className="absolute inset-0 w-full h-full pointer-events-none"
                  aria-hidden="true"
                >
                  <line
                    x1="4.5"
                    y1="4.5"
                    x2="19.5"
                    y2="19.5"
                    stroke="#6B6B70"
                    strokeWidth="1.6"
                    strokeLinecap="round"
                  />
                </svg>
              )}
            </button>
          </div>
        </motion.header>
      )}
    </AnimatePresence>
  );
}
