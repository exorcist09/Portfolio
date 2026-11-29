"use client";

import { useState, useEffect, useRef, useCallback } from "react";
import { usePathname } from "next/navigation";
import { motion, AnimatePresence } from "framer-motion";
import SemicolonMascot, {
  COSTUME_LABELS,
  IMAGE_COSTUMES,
  SemmyCostumeId,
} from "./SemicolonMascot";
import OrbAssistant from "./OrbAssistant";
import {
  AUTO_GREETING,
  SemmyMood,
  SemmyReaction,
  getClickReaction,
  getRandomIdleRemark,
  getReturnGreeting,
  getSectionReaction,
} from "./OrbQuotes";

const VALID_PAGES = ["/", "/work", "/skills", "/work-together"];

const ROUTE_COSTUME_POOLS: Record<string, SemmyCostumeId[]> = {
  "/skills": ["coder", "robot"],
  "/work": ["knight", "ninja"],
  "/work-together": ["explorer", "knight"],
};

function pickRandomCostume(
  pool: SemmyCostumeId[],
  exclude: SemmyCostumeId
): SemmyCostumeId {
  const candidates = pool.filter((c) => c !== exclude);
  if (candidates.length === 0) return exclude;
  return candidates[Math.floor(Math.random() * candidates.length)];
}

export default function GlobalOrb() {
  const pathname = usePathname();
  const [isHovered, setIsHovered] = useState(false);
  const [isAssistantOpen, setIsAssistantOpen] = useState(false);
  const [pulseTrigger, setPulseTrigger] = useState(0);
  const [spinTrigger, setSpinTrigger] = useState(0);
  const [costume, setCostume] = useState<SemmyCostumeId>("default");
  const [mood, setMood] = useState<SemmyMood>("neutral");
  const [quip, setQuip] = useState<string | null>(null);
  const [isSemmyEnabled, setIsSemmyEnabled] = useState(() => {
    if (typeof window === "undefined") return true;
    return localStorage.getItem("__semmy_enabled") !== "0";
  });
  const [hasAppeared, setHasAppeared] = useState(() => {
    if (typeof window === "undefined") return false;
    return !!localStorage.getItem("__semmy_entered");
  });
  const [shouldSpinEntrance, setShouldSpinEntrance] = useState(() => {
    if (typeof window === "undefined") return false;
    return !localStorage.getItem("__semmy_entered");
  });
  const [entranceKey, setEntranceKey] = useState(0);

  const quipTimeoutRef = useRef<ReturnType<typeof setTimeout> | null>(null);
  const clickDelayRef = useRef<ReturnType<typeof setTimeout> | null>(null);
  const swapTimeoutRef = useRef<ReturnType<typeof setTimeout> | null>(null);
  const lastUnpromptedAtRef = useRef<number>(0);
  const lastHoverReactAtRef = useRef<number>(0);
  const lastRouteCostumeAtRef = useRef<number>(0);
  const isReturningRef = useRef<boolean>(false);
  const costumeRef = useRef<SemmyCostumeId>(costume);
  const seenSectionsRef = useRef<Set<string>>(new Set());

  useEffect(() => {
    costumeRef.current = costume;
  }, [costume]);

  // Site loaded state: strictly false initially on "/" until loader completes
  const [isSiteLoaded, setIsSiteLoaded] = useState(() => {
    if (typeof window === "undefined") return false;
    if (pathname !== "/") return true;
    return !!(window as unknown as { __portfolio_loaded?: boolean }).__portfolio_loaded;
  });

  // Strict listener for loader completion - mascot is NEVER visible during the loader screen
  useEffect(() => {
    if (pathname !== "/") {
      setIsSiteLoaded(true);
      return;
    }

    if (
      typeof window !== "undefined" &&
      (window as unknown as { __portfolio_loaded?: boolean }).__portfolio_loaded
    ) {
      setIsSiteLoaded(true);
      return;
    }

    const handleLoaded = () => {
      setIsSiteLoaded(true);
      if (typeof window !== "undefined") {
        (window as unknown as { __portfolio_loaded?: boolean }).__portfolio_loaded = true;
      }
    };

    window.addEventListener("portfolio:loader-complete", handleLoaded);

    return () => {
      window.removeEventListener("portfolio:loader-complete", handleLoaded);
    };
  }, [pathname]);

  useEffect(() => {
    return () => {
      if (quipTimeoutRef.current) clearTimeout(quipTimeoutRef.current);
      if (clickDelayRef.current) clearTimeout(clickDelayRef.current);
      if (swapTimeoutRef.current) clearTimeout(swapTimeoutRef.current);
    };
  }, []);

  const showReaction = useCallback(
    (reaction: SemmyReaction, duration = 2800, markUnprompted = false) => {
      setQuip(reaction.text);
      setMood(reaction.mood);
      if (markUnprompted) {
        lastUnpromptedAtRef.current = Date.now();
      }
      if (quipTimeoutRef.current) clearTimeout(quipTimeoutRef.current);
      quipTimeoutRef.current = setTimeout(() => {
        setQuip(null);
        setMood("neutral");
      }, duration);
    },
    []
  );

  // Listen for TopBar Semmy On/Off toggle
  useEffect(() => {
    const handleToggle = (e: Event) => {
      const custom = e as CustomEvent<{ enabled: boolean }>;
      const enabled = !!custom.detail?.enabled;

      if (!enabled) {
        if (quipTimeoutRef.current) clearTimeout(quipTimeoutRef.current);
        if (clickDelayRef.current) clearTimeout(clickDelayRef.current);
        if (swapTimeoutRef.current) clearTimeout(swapTimeoutRef.current);
        setIsAssistantOpen(false);
        setQuip(null);
        setMood("neutral");
        setIsSemmyEnabled(false);
      } else {
        // Re-enabled: load Default Semmy, replay 0.5s spin-up, and greet with a "welcome back" variation
        isReturningRef.current = true;
        setCostume("default");
        setMood("neutral");
        setQuip(null);
        setIsAssistantOpen(false);
        setShouldSpinEntrance(true);
        setHasAppeared(false);
        setEntranceKey((prev) => prev + 1);
        setIsSemmyEnabled(true);
      }
    };

    window.addEventListener("portfolio:semmy-toggle", handleToggle);
    return () => window.removeEventListener("portfolio:semmy-toggle", handleToggle);
  }, []);

  // Wait 0.5s after first-ever site load (or re-enabling Semmy), then spin Semmy in from nothing to full size
  useEffect(() => {
    if (!VALID_PAGES.includes(pathname) || !isSiteLoaded || !isSemmyEnabled || hasAppeared) {
      return;
    }
    const timer = setTimeout(() => {
      if (typeof window !== "undefined") {
        localStorage.setItem("__semmy_entered", "1");
      }
      setShouldSpinEntrance(true);
      setHasAppeared(true);
    }, 500);
    return () => clearTimeout(timer);
  }, [pathname, isSiteLoaded, isSemmyEnabled, hasAppeared]);

  // Greeting right after spin-up finishes:
  // - First time: "Hey there! I'm Semmy — Adarsh's portfolio companion."
  // - When turned back on: "Hi there, again!" / "Hello again!" variation
  useEffect(() => {
    if (
      !VALID_PAGES.includes(pathname) ||
      !isSemmyEnabled ||
      !hasAppeared ||
      isAssistantOpen
    ) {
      return;
    }
    if (typeof window === "undefined") return;

    const greetedKey = "__semmy_greeted";
    const isReturning = isReturningRef.current;
    const alreadyGreeted = !!sessionStorage.getItem(greetedKey);

    if (!isReturning && alreadyGreeted) return;

    const timer = setTimeout(() => {
      setPulseTrigger((prev) => prev + 1);
      if (isReturning) {
        isReturningRef.current = false;
        showReaction(getReturnGreeting(), 3200, true);
      } else {
        sessionStorage.setItem(greetedKey, "1");
        showReaction(AUTO_GREETING, 3600, true);
      }
    }, 700);

    return () => clearTimeout(timer);
  }, [pathname, isSemmyEnabled, hasAppeared, isAssistantOpen, showReaction]);

  // Contextual reaction when visitor scrolls & explores sections (with strict 22s cooldown, once per section)
  useEffect(() => {
    if (pathname !== "/" || !isSiteLoaded || isAssistantOpen) return;
    if (typeof IntersectionObserver === "undefined") return;

    const sectionIds = [
      "work",
      "experience",
      "github",
      "stack",
      "freelance",
      "contact",
    ];

    const observer = new IntersectionObserver(
      (entries) => {
        for (const entry of entries) {
          if (!entry.isIntersecting) continue;
          const id = entry.target.id;
          if (!id || seenSectionsRef.current.has(id)) continue;

          seenSectionsRef.current.add(id);
          const now = Date.now();
          // Respect cooldown so we never interrupt constantly
          if (now - lastUnpromptedAtRef.current < 22000) continue;

          const reaction = getSectionReaction(id);
          if (reaction) {
            showReaction(reaction, 3000, true);
            break;
          }
        }
      },
      { threshold: 0.45 }
    );

    const elements = sectionIds
      .map((id) => document.getElementById(id))
      .filter((el): el is HTMLElement => el !== null);

    elements.forEach((el) => observer.observe(el));
    return () => observer.disconnect();
  }, [pathname, isSiteLoaded, isAssistantOpen, showReaction]);

  // Subtle reaction when visitor clicks links/projects outside Semmy (respects 28s cooldown)
  useEffect(() => {
    if (!VALID_PAGES.includes(pathname) || !isSiteLoaded || isAssistantOpen) return;

    const handlePageClick = (e: MouseEvent) => {
      const target = e.target as HTMLElement | null;
      if (!target) return;
      if (target.closest("[data-orb-container]")) return;
      const interactive = target.closest("a, button");
      if (!interactive) return;

      const now = Date.now();
      if (now - lastUnpromptedAtRef.current < 28000) return;

      // Occasional playful nod/reaction (~35% chance when cooldown passed)
      if (Math.random() < 0.35) {
        setMood("curious");
        setTimeout(() => setMood("neutral"), 2000);
      }
    };

    window.addEventListener("click", handlePageClick, { passive: true });
    return () => window.removeEventListener("click", handlePageClick);
  }, [pathname, isSiteLoaded, isAssistantOpen]);

  // Occasional unprompted funny remarks & mood changes while idle (every 45–75s, respects cooldown)
  useEffect(() => {
    if (!VALID_PAGES.includes(pathname) || !isSiteLoaded || isAssistantOpen) return;

    const delay = 45000 + Math.random() * 30000;
    const timer = setTimeout(() => {
      const now = Date.now();
      if (now - lastUnpromptedAtRef.current >= 28000) {
        showReaction(getRandomIdleRemark(costume), 3200, true);
      }
    }, delay);

    return () => clearTimeout(timer);
  }, [pathname, isSiteLoaded, isAssistantOpen, costume, showReaction]);

  // Spin around and dress up mid-spin (~260ms of 620ms 3D spin)
  const spinIntoCostume = useCallback(
    (nextCostume: SemmyCostumeId, announce = false) => {
      setSpinTrigger((prev) => prev + 1);
      if (swapTimeoutRef.current) clearTimeout(swapTimeoutRef.current);
      swapTimeoutRef.current = setTimeout(() => {
        setCostume(nextCostume);
        if (announce) {
          const text =
            nextCostume === "default"
              ? "Back to cozy muffler mode."
              : `${COSTUME_LABELS[nextCostume]} mode!`;
          showReaction({ text, mood: "excited" }, 2400, true);
        }
      }, 260);
    },
    [showReaction]
  );

  // Route-based costume changes (/skills -> Coder/Robot, /work -> Knight/Ninja, /work-together -> Explorer/Knight)
  // Protected by a 1.5s dwell timer + 15s cooldown counter so rapid page switches don't trigger swaps
  useEffect(() => {
    const pool = ROUTE_COSTUME_POOLS[pathname];
    if (!pool || !isSiteLoaded || !isSemmyEnabled || !hasAppeared || isAssistantOpen) {
      return;
    }

    // If Semmy was just re-enabled, keep Default Semmy on arrival
    if (isReturningRef.current) return;

    const timer = setTimeout(() => {
      if (isReturningRef.current) return;
      const now = Date.now();
      if (now - lastRouteCostumeAtRef.current < 15000) return;

      const current = costumeRef.current;
      if (pool.includes(current)) return;

      const next = pickRandomCostume(pool, current);
      lastRouteCostumeAtRef.current = now;
      spinIntoCostume(next, true);
    }, 1500);

    return () => clearTimeout(timer);
  }, [pathname, isSiteLoaded, isSemmyEnabled, hasAppeared, isAssistantOpen, spinIntoCostume]);

  // Keep default muffler Semmy ("default") shown MOST of the time:
  // - If wearing one of the 9 costumes while idle, return to "default" after 25–40s
  // - If in "default" while idle, only rarely (every 120–180s) try a random costume briefly
  useEffect(() => {
    const isValid = VALID_PAGES.includes(pathname);
    if (!isValid || !isSiteLoaded || isAssistantOpen) return;

    const isDefault = costume === "default";
    const delay = isDefault
      ? 120000 + Math.random() * 60000
      : 25000 + Math.random() * 15000;

    const timer = setTimeout(() => {
      const next: SemmyCostumeId = isDefault
        ? pickRandomCostume([...IMAGE_COSTUMES], costume)
        : "default";
      spinIntoCostume(next, true);
    }, delay);

    return () => clearTimeout(timer);
  }, [pathname, isSiteLoaded, isAssistantOpen, costume, spinIntoCostume]);

  // Shared close handler: grows Semmy back to full size, spins 360°, and dresses up in a random costume
  const closeAssistant = useCallback(() => {
    setIsAssistantOpen(false);
    setMood("neutral");
    const next = pickRandomCostume([...IMAGE_COSTUMES], costume);
    spinIntoCostume(next, false);
  }, [costume, spinIntoCostume]);

  // Double click: when opening, Semmy simply shrinks down; when closing, Semmy grows back, spins, and changes costume
  const handleDoubleClick = (e: React.MouseEvent) => {
    e.stopPropagation();
    if (clickDelayRef.current) {
      clearTimeout(clickDelayRef.current);
      clickDelayRef.current = null;
    }
    if (quipTimeoutRef.current) clearTimeout(quipTimeoutRef.current);
    setQuip(null);

    if (!isAssistantOpen) {
      setMood("happy");
      setIsAssistantOpen(true);
    } else {
      closeAssistant();
    }
  };

  // Single click: brief delay so double-click stays crisp, then hop + local reaction bubble
  const handleClick = (e: React.MouseEvent) => {
    e.stopPropagation();
    if (clickDelayRef.current) clearTimeout(clickDelayRef.current);

    clickDelayRef.current = setTimeout(() => {
      setPulseTrigger((prev) => prev + 1);
      if (!isAssistantOpen) {
        showReaction(getClickReaction(costume), 2800, false);
      }
    }, 200);
  };

  // Only render on valid website screens, once loader is complete and Semmy is enabled
  const isValidPage = VALID_PAGES.includes(pathname);
  if (!isValidPage || !isSiteLoaded || !isSemmyEnabled) {
    return null;
  }

  return (
    <>
      {/* AI Assistant Modal Window (Opens upwards directly above Semmy) */}
      <OrbAssistant
        isOpen={isAssistantOpen}
        onClose={closeAssistant}
      />

      {/* Main Semmy Mascot Container (Desktop sm+ fixed bottom-right, spins up from nothing after 0.5s) */}
      {hasAppeared && (
        <div
          data-orb-container
          className="hidden sm:block fixed z-[120] bottom-10 right-6 sm:bottom-12 sm:right-7 select-none"
          aria-label="Interactive Portfolio Companion"
        >
          <div className="relative">
            {/* Upper-left Speech Popup with dark portfolio theme */}
            <AnimatePresence>
              {quip && !isAssistantOpen && (
                <motion.div
                  initial={{ opacity: 0, y: 6, scale: 0.92 }}
                  animate={{ opacity: 1, y: 0, scale: 1 }}
                  exit={{ opacity: 0, y: 4, scale: 0.94 }}
                  transition={{ duration: 0.18, ease: "easeOut" }}
                  className="absolute bottom-[86%] right-[78%] px-3 py-1.5 rounded-lg rounded-br-sm bg-[#0E0E0E] border border-white/[0.12] text-xs font-sans text-[#EDEDEA] whitespace-nowrap shadow-[0_12px_28px_rgba(0,0,0,0.75)] pointer-events-none"
                >
                  {quip}
                </motion.div>
              )}
            </AnimatePresence>

            {/* Spin-in Entrance from nothing only on very first visit or when re-enabled */}
            <motion.div
              key={entranceKey}
              initial={
                shouldSpinEntrance
                  ? { scale: 0, opacity: 0, rotateY: -360 }
                  : false
              }
              animate={{ scale: 1, opacity: 1, rotateY: 0 }}
              transition={{ duration: 0.65, ease: [0.22, 1, 0.36, 1] }}
              style={{ perspective: 450, transformStyle: "preserve-3d" }}
            >
              {/* Interactive Mascot Button (No Semmy name in tooltip) */}
              <button
                type="button"
                onClick={handleClick}
                onDoubleClick={handleDoubleClick}
                onMouseEnter={() => {
                  setIsHovered(true);
                  if (!isAssistantOpen) {
                    const now = Date.now();
                    if (now - lastHoverReactAtRef.current >= 2800) {
                      lastHoverReactAtRef.current = now;
                      setPulseTrigger((prev) => prev + 1);
                      showReaction(getClickReaction(costume), 2600, false);
                    } else if (mood === "neutral") {
                      setMood("curious");
                    }
                  }
                }}
                onMouseLeave={() => {
                  setIsHovered(false);
                  if (!quip) setMood("neutral");
                }}
                className="relative pointer-events-auto cursor-pointer p-0 bg-transparent border-0 rounded-2xl focus:outline-none block active:scale-95 transition-transform duration-150"
                aria-label={isAssistantOpen ? "Close Assistant" : "Double-click to talk"}
                title=""
              >
                <SemicolonMascot
                  size={72}
                  isHovered={isHovered}
                  pulseTrigger={pulseTrigger}
                  spinTrigger={spinTrigger}
                  isChatOpen={isAssistantOpen}
                  costume={costume}
                  mood={mood}
                />
              </button>
            </motion.div>

            {/* Single-Row Hover Label */}
            <AnimatePresence>
              {isHovered && !isAssistantOpen && (
                <motion.span
                  initial={{ opacity: 0, y: -4 }}
                  animate={{ opacity: 1, y: 0 }}
                  exit={{ opacity: 0, y: -4 }}
                  transition={{ duration: 0.16 }}
                  className="absolute top-full right-0 mt-1 font-handwriting text-xs sm:text-base text-[#8A8A85] tracking-wide select-none whitespace-nowrap pointer-events-none"
                >
                  {costume !== "default" ? (
                    <>
                      <span className="font-handwriting text-[#EDEDEA]/85">
                        {COSTUME_LABELS[costume]}
                      </span>
                      {" · double click to chat"}
                    </>
                  ) : (
                    "double click to chat"
                  )}
                </motion.span>
              )}
            </AnimatePresence>
          </div>
        </div>
      )}
    </>
  );
}
