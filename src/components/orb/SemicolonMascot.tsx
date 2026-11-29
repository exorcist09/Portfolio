"use client";

import { useEffect, useRef, useState } from "react";
import { motion, useAnimation } from "framer-motion";
import { SemmyMood } from "./OrbQuotes";

export type SemmyCostumeId =
  | "default"
  | "explorer"
  | "coder"
  | "wizard"
  | "astronaut"
  | "ninja"
  | "robot"
  | "knight"
  | "mage"
  | "cosmic";

export const IMAGE_COSTUMES: Exclude<SemmyCostumeId, "default">[] = [
  "explorer",
  "coder",
  "wizard",
  "astronaut",
  "ninja",
  "robot",
  "knight",
  "mage",
  "cosmic",
];

export const COSTUME_LABELS: Record<SemmyCostumeId, string> = {
  default: "Semmy",
  explorer: "Explorer",
  coder: "Coder",
  wizard: "Wizard",
  astronaut: "Astronaut",
  ninja: "Ninja",
  robot: "Robot",
  knight: "Knight",
  mage: "Mage",
  cosmic: "Cosmic",
};

interface SemicolonMascotProps {
  size?: number;
  isHovered?: boolean;
  pulseTrigger?: number;
  spinTrigger?: number;
  isChatOpen?: boolean;
  costume?: SemmyCostumeId;
  mood?: SemmyMood;
}

export default function SemicolonMascot({
  size = 72,
  isHovered = false,
  pulseTrigger = 0,
  spinTrigger = 0,
  isChatOpen = false,
  costume = "default",
  mood = "neutral",
}: SemicolonMascotProps) {
  const rootRef = useRef<HTMLDivElement>(null);
  const hopControls = useAnimation();
  const [eyeOffset, setEyeOffset] = useState({ x: 0, y: 0 });
  const [isBlinking, setIsBlinking] = useState(false);

  // Subtle cursor-tracking eyes
  useEffect(() => {
    const handleMouseMove = (e: MouseEvent) => {
      const el = rootRef.current;
      if (!el) return;
      const rect = el.getBoundingClientRect();
      const cx = rect.left + rect.width / 2;
      const cy = rect.top + rect.height * 0.35;
      const dx = e.clientX - cx;
      const dy = e.clientY - cy;
      const dist = Math.hypot(dx, dy) || 1;
      const maxDist = 260;
      const strength = Math.min(1, dist / maxDist);
      setEyeOffset({
        x: Math.round((dx / dist) * 1.3 * strength * 10) / 10,
        y: Math.round((dy / dist) * 1.0 * strength * 10) / 10,
      });
    };

    window.addEventListener("mousemove", handleMouseMove, { passive: true });
    return () => window.removeEventListener("mousemove", handleMouseMove);
  }, []);

  // Natural periodic blink
  useEffect(() => {
    let timeoutId: ReturnType<typeof setTimeout>;
    const scheduleBlink = () => {
      const delay = 2600 + Math.random() * 2600;
      timeoutId = setTimeout(() => {
        setIsBlinking(true);
        setTimeout(() => {
          setIsBlinking(false);
          scheduleBlink();
        }, 125);
      }, delay);
    };
    scheduleBlink();
    return () => clearTimeout(timeoutId);
  }, []);

  // Single-click playful hop
  useEffect(() => {
    if (pulseTrigger === 0) return;
    hopControls.start({
      y: [0, -10, 2, -3, 0],
      scale: [1, 1.09, 0.96, 1.02, 1],
      rotate: [0, -6, 5, -2, 0],
      transition: { duration: 0.48, ease: "easeOut" },
    });
  }, [pulseTrigger, hopControls]);

  // Subtle hop + scale pop synced with the 3D spin
  useEffect(() => {
    if (spinTrigger === 0) return;
    hopControls.start({
      y: [0, -10, 0],
      scale: [1, 1.08, 1],
      transition: {
        duration: 0.62,
        ease: [0.22, 1, 0.36, 1],
      },
    });
  }, [spinTrigger, hopControls]);

  const showMuffler = costume === "default" || costume === "mage";

  return (
    <div
      ref={rootRef}
      style={{ width: size, height: size, perspective: 420 }}
      className="relative flex items-center justify-center select-none"
    >
      {/* Subtle warm ambient glow behind Semmy */}
      <div
        className={`absolute inset-2 rounded-full blur-xl transition-opacity duration-300 pointer-events-none ${
          isHovered || isChatOpen ? "opacity-50" : "opacity-15"
        }`}
        style={{ backgroundColor: "var(--accent-glow)" }}
      />

      {/* Smooth size reduction while chatbox is open, returns to full size on close */}
      <motion.div
        animate={{ scale: isChatOpen ? 0.78 : 1 }}
        transition={{ type: "spring", stiffness: 320, damping: 24 }}
        style={{ perspective: 420 }}
        className="relative w-full h-full flex items-center justify-center"
      >
        {/* Continuous Floating Animation */}
        <motion.div
          animate={{ y: [0, -4, 0] }}
          transition={{
            duration: 3.1,
            repeat: Infinity,
            ease: "easeInOut",
          }}
          style={{ perspective: 420 }}
          className="relative w-full h-full flex items-center justify-center"
        >
          {/* True 3D Spin Wrapper (continuous forward rotateY) */}
          <motion.div
            animate={{ rotateY: spinTrigger * 360 }}
            transition={{
              duration: 0.62,
              ease: [0.22, 1, 0.36, 1],
            }}
            style={{
              transformStyle: "preserve-3d",
              transformOrigin: "50% 50%",
            }}
            className="relative w-full h-full flex items-center justify-center"
          >
            {/* Hop / Scale Pop Wrapper */}
            <motion.div
              animate={hopControls}
              className="relative w-full h-full flex items-center justify-center"
            >
            {/* Pixel-art Semmy (;) + Costumes */}
            <svg
              viewBox="0 0 32 32"
              className="w-full h-full overflow-visible drop-shadow-[0_6px_14px_rgba(0,0,0,0.65)]"
              shapeRendering="crispEdges"
              aria-hidden="true"
            >
              {/* === BACK-LAYER ACCESSORIES (behind body) === */}

              {/* Cosmic: Clean continuous BACK half-arc passing behind Semmy */}
              {costume === "cosmic" && (
                <g transform="rotate(-18 14 15.5)">
                  <path
                    d="M -0.5 15.5 A 14.5 4.4 0 0 1 28.5 15.5"
                    fill="none"
                    stroke="color-mix(in srgb, var(--accent) 68%, #FDE68A)"
                    strokeWidth="1.5"
                    strokeLinecap="round"
                    opacity="0.72"
                  />
                </g>
              )}

              {/* Wizard: Layered dark cape behind body */}
              {costume === "wizard" && (
                <g>
                  <g fill="#18181B">
                    <rect x="16" y="15" width="5" height="2" />
                    <rect x="17" y="17" width="7" height="3" />
                    <rect x="18" y="20" width="8" height="4" />
                    <rect x="19" y="24" width="7" height="2" />
                    <rect x="21" y="26" width="4" height="1" />
                  </g>
                  <g fill="#27272A">
                    <rect x="17" y="16" width="3" height="7" />
                    <rect x="19" y="19" width="3" height="5" />
                  </g>
                  <g fill="#3F3F46">
                    <rect x="18" y="17" width="1" height="5" />
                    <rect x="21" y="20" width="1" height="4" />
                  </g>
                </g>
              )}

              {/* Explorer: Multi-tone backpack + rolled bedroll */}
              {costume === "explorer" && (
                <g>
                  <g fill="#D97706">
                    <rect x="19" y="12" width="5" height="3" />
                  </g>
                  <g fill="#FBBF24">
                    <rect x="20" y="12" width="3" height="1" />
                  </g>
                  <g style={{ fill: "var(--accent)" }}>
                    <rect x="19" y="15" width="6" height="7" />
                    <rect x="25" y="16" width="1" height="5" />
                  </g>
                  <g style={{ fill: "color-mix(in srgb, var(--accent) 55%, black)" }}>
                    <rect x="19" y="18" width="6" height="1" />
                    <rect x="20" y="22" width="5" height="1" />
                    <rect x="24" y="16" width="1" height="6" />
                  </g>
                  <g fill="#FDE68A">
                    <rect x="21" y="18" width="2" height="1" />
                  </g>
                </g>
              )}

              {/* Astronaut: EVA Space Pack */}
              {costume === "astronaut" && (
                <g>
                  <g fill="#E4E4E7">
                    <rect x="19" y="16" width="5" height="7" />
                  </g>
                  <g fill="#A1A1AA">
                    <rect x="23" y="16" width="1" height="7" />
                    <rect x="19" y="22" width="5" height="1" />
                  </g>
                  <g style={{ fill: "var(--accent)" }}>
                    <rect x="20" y="17" width="2" height="2" />
                    <rect x="20" y="20" width="1" height="1" />
                  </g>
                </g>
              )}

              {/* === BASE BODY: Top Dot (Head) with volume shading === */}
              <g fill="#FAF0E1">
                <rect x="11" y="4" width="6" height="1" />
                <rect x="9" y="5" width="10" height="1" />
                <rect x="8" y="6" width="12" height="1" />
                <rect x="7" y="7" width="14" height="5" />
                <rect x="8" y="12" width="12" height="1" />
                <rect x="9" y="13" width="10" height="1" />
                <rect x="11" y="14" width="6" height="1" />
              </g>
              <g fill="#FFFDF9">
                <rect x="11" y="4" width="4" height="1" />
                <rect x="9" y="5" width="3" height="1" />
                <rect x="8" y="6" width="2" height="2" />
              </g>
              <g fill="#E8D6BE">
                <rect x="19" y="10" width="2" height="2" />
                <rect x="18" y="12" width="2" height="1" />
                <rect x="16" y="13" width="3" height="1" />
                <rect x="14" y="14" width="3" height="1" />
              </g>

              {/* === EYES (Mood-aware + Track cursor & blink) === */}
              <g
                transform={`translate(${eyeOffset.x}, ${eyeOffset.y})`}
                style={{ transformOrigin: "14px 9.5px" }}
              >
                {isBlinking ? (
                  <g fill="#141414">
                    <rect x="10.5" y="9.5" width="2" height="0.8" />
                    <rect x="15.5" y="9.5" width="2" height="0.8" />
                  </g>
                ) : mood === "happy" ? (
                  /* Happy arched pixel eyes (^ ^) */
                  <g fill="#141414">
                    <rect x="10" y="9" width="1" height="1.5" />
                    <rect x="11" y="8" width="1" height="1.2" />
                    <rect x="12" y="9" width="1" height="1.5" />
                    <rect x="15" y="9" width="1" height="1.5" />
                    <rect x="16" y="8" width="1" height="1.2" />
                    <rect x="17" y="9" width="1" height="1.5" />
                  </g>
                ) : mood === "chill" ? (
                  /* Relaxed half-lidded eyes */
                  <g fill="#141414">
                    <rect x="10.5" y="9" width="2.2" height="1.6" />
                    <rect x="15.5" y="9" width="2.2" height="1.6" />
                  </g>
                ) : mood === "curious" ? (
                  /* One eye slightly raised / inquisitive */
                  <g fill="#141414">
                    <rect x="10.5" y="8.4" width="2" height="2.6" />
                    <rect x="15.5" y="7.5" width="2" height="3.5" />
                  </g>
                ) : mood === "excited" ? (
                  /* Wide bright eyes */
                  <g fill="#141414">
                    <rect x="10.2" y="7.6" width="2.4" height="3.6" />
                    <rect x="15.4" y="7.6" width="2.4" height="3.6" />
                    <rect x="10.6" y="8" width="0.8" height="0.8" fill="#FAF0E1" />
                    <rect x="15.8" y="8" width="0.8" height="0.8" fill="#FAF0E1" />
                  </g>
                ) : (
                  <g fill="#141414">
                    <rect x="10.5" y="8" width="2" height="3" />
                    <rect x="15.5" y="8" width="2" height="3" />
                  </g>
                )}
              </g>

              {/* === BASE BODY: Lower Comma Tail with volume shading === */}
              <g fill="#FAF0E1">
                <rect x="10" y="17" width="7" height="1" />
                <rect x="9" y="18" width="9" height="4" />
                <rect x="10" y="22" width="8" height="2" />
                <rect x="12" y="24" width="5" height="2" />
                <rect x="11" y="26" width="4" height="1" />
                <rect x="9" y="27" width="4" height="1" />
              </g>
              <g fill="#E8D6BE">
                <rect x="17" y="19" width="1" height="3" />
                <rect x="16" y="22" width="2" height="2" />
                <rect x="15" y="24" width="2" height="2" />
                <rect x="13" y="26" width="2" height="1" />
                <rect x="10" y="27" width="3" height="1" />
              </g>

              {/* === COSTUME OVERLAYS === */}

              {/* 1. DEFAULT & MAGE: Accent Waving Muffler */}
              {showMuffler && (
                <g>
                  <g style={{ fill: "var(--accent)" }}>
                    <rect x="9" y="15" width="9" height="1" />
                    <rect x="10" y="16" width="9" height="1" />
                    <rect x="11" y="17" width="8" height="1" />
                  </g>
                  <g style={{ fill: "color-mix(in srgb, var(--accent) 60%, black)" }}>
                    <rect x="17" y="16" width="3" height="1" />
                    <rect x="18" y="17" width="4" height="1" />
                    <rect x="19" y="18" width="4" height="1" />
                  </g>
                  <motion.g
                    animate={
                      isHovered
                        ? { y: [0, -1.2, 0.6, 0], rotate: [0, -4, 3, 0] }
                        : { y: [0, -0.7, 0], rotate: [0, -2, 0] }
                    }
                    transition={{
                      duration: isHovered ? 0.9 : 2.1,
                      repeat: Infinity,
                      ease: "easeInOut",
                    }}
                    style={{ transformOrigin: "19px 16px" }}
                  >
                    <g style={{ fill: "var(--accent)" }}>
                      <rect x="19" y="15" width="4" height="1" />
                      <rect x="21" y="14" width="5" height="1" />
                      <rect x="23" y="13" width="4" height="1" />
                      <rect x="26" y="14" width="3" height="1" />
                      <rect x="27" y="15" width="2" height="1" />
                    </g>
                    <g style={{ fill: "color-mix(in srgb, var(--accent) 74%, black)" }}>
                      <rect x="19" y="17" width="4" height="1" />
                      <rect x="20" y="18" width="4" height="1" />
                      <rect x="21" y="19" width="3" height="1" />
                      <rect x="22" y="20" width="2" height="1" />
                    </g>
                  </motion.g>
                </g>
              )}

              {/* 2. EXPLORER: Leather Forehead Goggles & Chest Harness */}
              {costume === "explorer" && (
                <g>
                  <g fill="#572410">
                    <rect x="7" y="4" width="14" height="2" />
                  </g>
                  <g style={{ fill: "var(--accent)" }}>
                    <rect x="8" y="3" width="5" height="3" />
                    <rect x="14" y="3" width="5" height="3" />
                    <rect x="13" y="4" width="1" height="1" />
                  </g>
                  <g fill="#0F172A">
                    <rect x="9" y="4" width="3" height="1" />
                    <rect x="15" y="4" width="3" height="1" />
                  </g>
                  <g fill="#7DD3FC">
                    <rect x="9" y="4" width="2" height="1" />
                    <rect x="15" y="4" width="2" height="1" />
                  </g>
                  <g fill="#FFFFFF">
                    <rect x="9" y="4" width="1" height="1" />
                    <rect x="15" y="4" width="1" height="1" />
                  </g>
                  <g style={{ fill: "color-mix(in srgb, var(--accent) 70%, black)" }}>
                    <rect x="9" y="15" width="10" height="1" />
                    <rect x="10" y="16" width="9" height="1" />
                    <rect x="15" y="17" width="2" height="4" />
                  </g>
                  <g fill="#FDE68A">
                    <rect x="15" y="18" width="2" height="1" />
                  </g>
                </g>
              )}

              {/* 3. CODER: Padded Headphones + Angled </> Laptop */}
              {costume === "coder" && (
                <g>
                  <g style={{ fill: "var(--accent)" }}>
                    <rect x="10" y="2" width="8" height="1" />
                    <rect x="8" y="3" width="2" height="2" />
                    <rect x="18" y="3" width="2" height="2" />
                    <rect x="6" y="5" width="2" height="3" />
                    <rect x="20" y="5" width="2" height="3" />
                  </g>
                  <g fill="#D4D4D8">
                    <rect x="11" y="3" width="6" height="1" />
                  </g>
                  <g fill="#27272A">
                    <rect x="6" y="7" width="1" height="5" />
                    <rect x="21" y="7" width="1" height="5" />
                  </g>
                  <g style={{ fill: "var(--accent)" }}>
                    <rect x="4" y="7" width="2" height="5" />
                    <rect x="22" y="7" width="2" height="5" />
                  </g>
                  <g fill="#FDE68A">
                    <rect x="4" y="8" width="1" height="2" />
                    <rect x="23" y="8" width="1" height="2" />
                  </g>
                  <g fill="#52525B">
                    <rect x="1" y="17" width="11" height="7" />
                  </g>
                  <g fill="#18181B">
                    <rect x="2" y="18" width="9" height="5" />
                    <rect x="1" y="24" width="13" height="1" />
                  </g>
                  <g fill="#3F3F46">
                    <rect x="2" y="24" width="11" height="1" />
                  </g>
                  <g style={{ fill: "var(--accent)" }}>
                    <rect x="4" y="20" width="1" height="1" />
                    <rect x="3" y="21" width="1" height="1" />
                    <rect x="4" y="22" width="1" height="1" />
                    <rect x="6" y="20" width="1" height="3" />
                    <rect x="8" y="20" width="1" height="1" />
                    <rect x="9" y="21" width="1" height="1" />
                    <rect x="8" y="22" width="1" height="1" />
                  </g>
                  <g fill="#FDE68A">
                    <rect x="0" y="15" width="1" height="1" />
                    <rect x="2" y="14" width="1" height="1" />
                  </g>
                </g>
              )}

              {/* 4. WIZARD: Shaded Crooked Hat + Buckle + Twinkling Stars */}
              {costume === "wizard" && (
                <g>
                  <g fill="#18181B">
                    <rect x="4" y="5" width="20" height="2" />
                    <rect x="7" y="3" width="13" height="2" />
                    <rect x="9" y="1" width="8" height="2" />
                    <rect x="12" y="-1" width="5" height="2" />
                    <rect x="15" y="-2" width="3" height="1" />
                  </g>
                  <g fill="#3F3F46">
                    <rect x="5" y="5" width="14" height="1" />
                    <rect x="9" y="2" width="2" height="2" />
                    <rect x="11" y="0" width="2" height="2" />
                    <rect x="14" y="-1" width="2" height="1" />
                  </g>
                  <g style={{ fill: "var(--accent)" }}>
                    <rect x="7" y="4" width="13" height="1" />
                  </g>
                  <g fill="#FDE68A">
                    <rect x="12" y="4" width="2" height="1" />
                  </g>
                  <motion.g
                    animate={{ opacity: [0.4, 1, 0.4] }}
                    transition={{ duration: 1.6, repeat: Infinity }}
                    style={{ fill: "var(--accent)" }}
                  >
                    <rect x="3" y="11" width="1" height="3" />
                    <rect x="2" y="12" width="3" height="1" />
                    <rect x="26" y="2" width="1" height="3" />
                    <rect x="25" y="3" width="3" height="1" />
                  </motion.g>
                  <g fill="#FDE68A">
                    <rect x="3" y="12" width="1" height="1" />
                    <rect x="26" y="3" width="1" height="1" />
                  </g>
                </g>
              )}

              {/* 5. ASTRONAUT: Glass Visor Helmet + Neck Seal + Star */}
              {costume === "astronaut" && (
                <g>
                  <circle
                    cx="14"
                    cy="9.5"
                    r="9.4"
                    fill="rgba(186, 230, 253, 0.08)"
                    stroke="rgba(228, 228, 231, 0.85)"
                    strokeWidth="1.25"
                  />
                  <circle
                    cx="14"
                    cy="9.5"
                    r="8.4"
                    fill="none"
                    stroke="rgba(255, 255, 255, 0.12)"
                    strokeWidth="0.6"
                  />
                  <path
                    d="M 7.8 5 A 7.2 7.2 0 0 1 13.5 2.4"
                    fill="none"
                    stroke="rgba(255, 255, 255, 0.85)"
                    strokeWidth="1.2"
                    strokeLinecap="round"
                  />
                  <g fill="#D4D4D8">
                    <rect x="7" y="14" width="14" height="1" />
                  </g>
                  <g style={{ fill: "var(--accent)" }}>
                    <rect x="8" y="15" width="12" height="2" />
                  </g>
                  <g style={{ fill: "color-mix(in srgb, var(--accent) 60%, black)" }}>
                    <rect x="9" y="16" width="10" height="1" />
                  </g>
                  <motion.g
                    animate={{ opacity: [0.45, 1, 0.45] }}
                    transition={{ duration: 1.8, repeat: Infinity }}
                    style={{ fill: "var(--accent)" }}
                  >
                    <rect x="26" y="7" width="1" height="3" />
                    <rect x="25" y="8" width="3" height="1" />
                  </motion.g>
                </g>
              )}

              {/* 6. NINJA: Accent Headband + Knot + Split Fluttering Tails */}
              {costume === "ninja" && (
                <g>
                  <g style={{ fill: "var(--accent)" }}>
                    <rect x="7" y="5" width="14" height="2" />
                  </g>
                  <g style={{ fill: "color-mix(in srgb, var(--accent) 62%, black)" }}>
                    <rect x="7" y="6" width="14" height="1" />
                    <rect x="19" y="5" width="2" height="2" />
                  </g>
                  <g fill="#D4D4D8">
                    <rect x="12" y="5" width="4" height="1" />
                  </g>
                  <motion.g
                    animate={
                      isHovered
                        ? { y: [0, -1.2, 0.5, 0], rotate: [0, -4, 3, 0] }
                        : { y: [0, -0.7, 0], rotate: [0, -2, 0] }
                    }
                    transition={{
                      duration: isHovered ? 0.85 : 1.9,
                      repeat: Infinity,
                      ease: "easeInOut",
                    }}
                    style={{ transformOrigin: "21px 6px" }}
                  >
                    <g style={{ fill: "var(--accent)" }}>
                      <rect x="21" y="5" width="4" height="1" />
                      <rect x="24" y="4" width="3" height="1" />
                      <rect x="26" y="5" width="2" height="1" />
                    </g>
                    <g style={{ fill: "color-mix(in srgb, var(--accent) 74%, black)" }}>
                      <rect x="21" y="7" width="3" height="1" />
                      <rect x="23" y="8" width="3" height="1" />
                      <rect x="25" y="9" width="2" height="1" />
                    </g>
                  </motion.g>
                </g>
              )}

              {/* 7. ROBOT: Clean white-silver cyber headphone arch + chunky accent ear pods + top antenna */}
              {costume === "robot" && (
                <g>
                  {/* Antenna stem + glowing orb */}
                  <g fill="#D4D4D8">
                    <rect x="14" y="0" width="1" height="3" />
                  </g>
                  <motion.g
                    animate={{ opacity: [0.7, 1, 0.7] }}
                    transition={{ duration: 1.4, repeat: Infinity }}
                    style={{ fill: "var(--accent)" }}
                  >
                    <rect x="13" y="-2" width="3" height="2" />
                  </motion.g>
                  <g fill="#FDE68A">
                    <rect x="14" y="-2" width="1" height="1" />
                  </g>

                  {/* Outer white/silver headband arching cleanly ABOVE forehead (no bar over eyes) */}
                  <g fill="#F4F4F5">
                    <rect x="10" y="2" width="9" height="2" />
                    <rect x="8" y="3" width="2" height="2" />
                    <rect x="19" y="3" width="2" height="2" />
                    <rect x="6" y="4" width="2" height="3" />
                    <rect x="20" y="4" width="2" height="3" />
                  </g>
                  <g fill="#A1A1AA">
                    <rect x="11" y="4" width="7" height="1" />
                    <rect x="7" y="6" width="1" height="2" />
                    <rect x="20" y="6" width="1" height="2" />
                  </g>

                  {/* Chunky accent headphone ear cups on left and right */}
                  <g fill="#27272A">
                    <rect x="6" y="7" width="1" height="5" />
                    <rect x="21" y="7" width="1" height="5" />
                  </g>
                  <g style={{ fill: "var(--accent)" }}>
                    <rect x="4" y="7" width="2" height="5" />
                    <rect x="22" y="7" width="2" height="5" />
                    <rect x="3" y="8" width="1" height="3" />
                    <rect x="24" y="8" width="1" height="3" />
                  </g>
                  {/* Inner bright LED pixel on each ear cup */}
                  <g fill="#FDE68A">
                    <rect x="4" y="9" width="1" height="1" />
                    <rect x="23" y="9" width="1" height="1" />
                  </g>
                </g>
              )}

              {/* 8. KNIGHT: Plumed Visor Helmet + Broadsword + Semmy Shield */}
              {costume === "knight" && (
                <g>
                  <g style={{ fill: "var(--accent)" }}>
                    <rect x="13" y="0" width="5" height="2" />
                    <rect x="17" y="1" width="4" height="2" />
                    <rect x="20" y="2" width="2" height="2" />
                  </g>
                  <g style={{ fill: "color-mix(in srgb, var(--accent) 65%, black)" }}>
                    <rect x="17" y="2" width="3" height="1" />
                  </g>
                  <g fill="#D4D4D8">
                    <rect x="9" y="2" width="10" height="3" />
                    <rect x="7" y="4" width="14" height="2" />
                  </g>
                  <g fill="#F4F4F5">
                    <rect x="10" y="2" width="5" height="1" />
                  </g>
                  <g fill="#3F3F46">
                    <rect x="8" y="5" width="12" height="1" />
                    <rect x="10" y="3" width="1" height="2" />
                    <rect x="13" y="3" width="1" height="2" />
                    <rect x="16" y="3" width="1" height="2" />
                  </g>
                  <g fill="#F4F4F5">
                    <rect x="1" y="11" width="1" height="2" />
                    <rect x="2" y="12" width="1" height="3" />
                    <rect x="3" y="14" width="1" height="3" />
                    <rect x="4" y="16" width="1" height="3" />
                  </g>
                  <g fill="#94A3B8">
                    <rect x="2" y="13" width="1" height="2" />
                    <rect x="3" y="15" width="1" height="2" />
                  </g>
                  <g style={{ fill: "var(--accent)" }}>
                    <rect x="3" y="19" width="4" height="1" />
                    <rect x="5" y="20" width="2" height="2" />
                  </g>
                  <g style={{ fill: "var(--accent)" }}>
                    <rect x="17" y="16" width="7" height="1" />
                    <rect x="16" y="17" width="9" height="5" />
                    <rect x="17" y="22" width="7" height="2" />
                    <rect x="19" y="24" width="3" height="1" />
                  </g>
                  <g fill="#18181B">
                    <rect x="17" y="17" width="7" height="5" />
                    <rect x="18" y="22" width="5" height="1" />
                  </g>
                  <g fill="#27272A">
                    <rect x="17" y="17" width="3" height="4" />
                  </g>
                  <g fill="#FAF0E1">
                    <rect x="20" y="18" width="1" height="1" />
                    <rect x="20" y="20" width="1" height="2" />
                  </g>
                </g>
              )}

              {/* 9. MAGE: Floating Open Spellbook + Mana Sparkles */}
              {costume === "mage" && (
                <g>
                  <motion.g
                    animate={{ y: [0, -1.5, 0] }}
                    transition={{ duration: 2.2, repeat: Infinity, ease: "easeInOut" }}
                  >
                    <g style={{ fill: "var(--accent)" }}>
                      <rect x="0" y="20" width="8" height="3" />
                      <rect x="1" y="23" width="6" height="1" />
                    </g>
                    <g fill="#FFFBEB">
                      <rect x="1" y="19" width="3" height="3" />
                      <rect x="4" y="19" width="3" height="3" />
                    </g>
                    <g fill="#D6D3D1">
                      <rect x="3" y="19" width="1" height="3" />
                    </g>
                  </motion.g>
                  <motion.g
                    animate={{ opacity: [0.35, 1, 0.35] }}
                    transition={{ duration: 1.5, repeat: Infinity }}
                    style={{ fill: "var(--accent)" }}
                  >
                    <rect x="2" y="15" width="1" height="1" />
                    <rect x="5" y="16" width="1" height="1" />
                    <rect x="3" y="13" width="1" height="1" />
                    <rect x="24" y="3" width="1" height="2" />
                    <rect x="26" y="5" width="1" height="1" />
                  </motion.g>
                  <g fill="#FDE68A">
                    <rect x="4" y="14" width="1" height="1" />
                    <rect x="25" y="4" width="1" height="1" />
                  </g>
                </g>
              )}

              {/* 10. COSMIC: Clean continuous FRONT half-arc + Twinkling Stars */}
              {costume === "cosmic" && (
                <g>
                  <g transform="rotate(-18 14 15.5)">
                    <path
                      d="M 28.5 15.5 A 14.5 4.4 0 0 1 -0.5 15.5"
                      fill="none"
                      stroke="var(--accent)"
                      strokeWidth="1.6"
                      strokeLinecap="round"
                    />
                  </g>
                  <motion.g
                    animate={{ opacity: [0.4, 1, 0.4] }}
                    transition={{ duration: 1.7, repeat: Infinity }}
                    style={{ fill: "var(--accent)" }}
                  >
                    <rect x="3" y="6" width="1" height="3" />
                    <rect x="2" y="7" width="3" height="1" />
                    <rect x="25" y="18" width="1" height="3" />
                    <rect x="24" y="19" width="3" height="1" />
                    <rect x="24" y="5" width="1" height="1" />
                    <rect x="4" y="21" width="1" height="1" />
                  </motion.g>
                  <g fill="#FDE68A">
                    <rect x="3" y="7" width="1" height="1" />
                    <rect x="25" y="19" width="1" height="1" />
                  </g>
                </g>
              )}
            </svg>
            </motion.div>
          </motion.div>
        </motion.div>
      </motion.div>
    </div>
  );
}
