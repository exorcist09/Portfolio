"use client";

import { useState } from "react";
import Link from "next/link";
import { motion } from "framer-motion";
import { ArrowUpRight, FileText } from "lucide-react";
import { Project } from "@/data/projects";
import SkillIcon, { getTechIconSlug } from "./SkillIcon";

export default function FolderCard({ project }: { project: Project }) {
  const [isHovered, setIsHovered] = useState(false);

  const theme = project.gradientTheme || {
    tabFrom: "#1E344F",
    tabTo: "#152538",
    bodyFrom: "#1E344F",
    bodyVia: "#16273B",
    bodyTo: "#0F1A28",
    accentGlow: "rgba(30, 52, 79, 0.15)",
  };

  const basePath = project.readmeUrl || project.href || "#";
  const targetUrl = project.readmeUrl ? `${project.readmeUrl}?from=home` : basePath;
  const isInternal = targetUrl.startsWith("/");

  return (
    <Link
      href={targetUrl}
      target={isInternal ? undefined : "_blank"}
      rel={isInternal ? undefined : "noopener noreferrer"}
      className="group relative block w-full focus:outline-none focus-visible:ring-2 focus-visible:ring-white/30 rounded-3xl"
      onMouseEnter={() => setIsHovered(true)}
      onMouseLeave={() => setIsHovered(false)}
      aria-label={`View featured project: ${project.title}`}
    >
      <div className="relative w-full aspect-[4/3] sm:aspect-[16/11] min-h-[268px] sm:min-h-[296px] select-none [perspective:1100px]">
        {/* Ambient hover glow */}
        <div
          className="absolute -inset-2 rounded-3xl opacity-0 group-hover:opacity-40 blur-2xl pointer-events-none transition-opacity duration-500"
          style={{ backgroundColor: theme.accentGlow }}
        />

        {/* Back Folder Silhouette (Unified Tab + Back Body with no harsh seam) */}
        <div className="absolute inset-0 pointer-events-none">
          {/* Top-Left Folder Tab */}
          <div
            style={{
              background: `linear-gradient(180deg, ${theme.tabFrom} 0%, ${theme.tabTo} 100%)`,
              boxShadow: "inset 0 1px 0 rgba(255, 255, 255, 0.16)",
            }}
            className="absolute top-0 left-0 w-36 sm:w-44 h-11 rounded-t-2xl border-t border-l border-r border-white/[0.1]"
          />

          {/* Main Back Body */}
          <div
            style={{
              background: `linear-gradient(180deg, ${theme.tabTo} 0%, ${theme.bodyTo} 100%)`,
              boxShadow: "inset 0 1px 0 rgba(255, 255, 255, 0.08)",
            }}
            className="absolute top-5 inset-x-0 bottom-0 rounded-2xl sm:rounded-3xl border border-white/[0.08]"
          />
        </div>

        {/* Secondary Rear Document Sheet (fans out subtly on hover) */}
        <motion.div
          animate={{
            y: isHovered ? -11 : 2,
            rotate: isHovered ? 1.8 : 0,
            scale: isHovered ? 0.96 : 0.94,
          }}
          transition={{ type: "spring", stiffness: 320, damping: 24 }}
          className="absolute top-3.5 inset-x-6 h-24 rounded-t-xl bg-[#D6D6D2] pointer-events-none border border-black/10 shadow-sm"
        />

        {/* Primary Peeking README.md Sheet */}
        <motion.div
          animate={{
            y: isHovered ? -22 : 0,
            rotate: isHovered ? -1.4 : 0,
            scale: isHovered ? 0.985 : 0.955,
          }}
          transition={{ type: "spring", stiffness: 360, damping: 24 }}
          className="absolute top-3 inset-x-5 h-28 rounded-t-xl bg-[#F4F4F1] text-[#1A1A1A] p-3.5 shadow-[0_8px_20px_rgba(0,0,0,0.35)] pointer-events-none border border-black/10"
        >
          <div className="flex items-center justify-between text-[10px] font-mono-custom text-[#6B6B66]">
            <span className="inline-flex items-center gap-1.5 font-medium text-[#2A2A28]">
              <FileText className="w-3 h-3 text-[#555550]" />
              README.md
            </span>
            <span className="text-[#1A1A1A] font-semibold tracking-wide">
              READ SPEC ↗
            </span>
          </div>
          {/* Subtle document wireframe lines */}
          <div className="mt-2.5 space-y-1.5 opacity-25">
            <div className="h-1.5 w-3/4 rounded-full bg-[#1A1A1A]" />
            <div className="h-1.5 w-1/2 rounded-full bg-[#1A1A1A]" />
          </div>
        </motion.div>

        {/* Front Folder Flap — Hinged from bottom center for realistic 3D open */}
        <motion.div
          animate={{
            y: isHovered ? 4 : 0,
            rotateX: isHovered ? -8 : 0,
          }}
          transition={{ type: "spring", stiffness: 340, damping: 25 }}
          style={{
            transformOrigin: "bottom center",
            background: `linear-gradient(165deg, ${theme.bodyFrom} 0%, ${theme.bodyVia} 52%, ${theme.bodyTo} 100%)`,
            boxShadow: isHovered
              ? "0 24px 44px -12px rgba(0, 0, 0, 0.8), inset 0 1px 0 rgba(255, 255, 255, 0.24)"
              : "0 14px 30px -10px rgba(0, 0, 0, 0.65), inset 0 1px 0 rgba(255, 255, 255, 0.14)",
          }}
          className="absolute top-8 inset-x-0 bottom-0 rounded-2xl sm:rounded-3xl border border-white/[0.12] p-6 sm:p-7 flex flex-col justify-between text-white overflow-hidden"
        >
          {/* Subtle top-left specular sheen */}
          <div
            className="pointer-events-none absolute -top-16 -left-16 w-56 h-56 rounded-full opacity-25 group-hover:opacity-40 transition-opacity duration-500 blur-2xl"
            style={{
              background:
                "radial-gradient(circle, rgba(255,255,255,0.22) 0%, transparent 70%)",
            }}
          />

          {/* Top Row: Category pill + Arrow button */}
          <div className="relative z-10 flex items-center justify-between">
            <span className="text-[10px] font-mono-custom tracking-[0.16em] uppercase text-[#EDEDEA]/80 bg-black/25 backdrop-blur-md px-3 py-1 rounded-full border border-white/[0.08]">
              {project.category}
            </span>

            <div className="w-8 h-8 rounded-full bg-black/25 backdrop-blur-md border border-white/[0.12] flex items-center justify-center text-white/75 group-hover:text-white group-hover:bg-white/[0.12] group-hover:border-white/30 transition-all">
              <ArrowUpRight className="w-3.5 h-3.5 stroke-[2] transition-transform duration-200 group-hover:translate-x-0.5 group-hover:-translate-y-0.5" />
            </div>
          </div>

          {/* Bottom Area: Title, Tagline, and subtle borderless tech icons */}
          <div className="relative z-10 space-y-2.5">
            <div className="space-y-1">
              <h3 className="text-xl sm:text-2xl font-semibold tracking-tight text-[#F5F5F7] group-hover:text-white transition-colors">
                {project.title}
              </h3>
              <p className="text-xs sm:text-[13px] text-[#9A9A95] group-hover:text-[#B4B4AE] font-normal leading-relaxed line-clamp-2 transition-colors">
                {project.tagline}
              </p>
            </div>

            {project.techStack && project.techStack.length > 0 && (
              <div className="flex items-center gap-3 pt-0.5">
                {project.techStack.slice(0, 5).map((tech) => (
                  <span
                    key={tech}
                    title={tech}
                    aria-label={tech}
                    className="inline-flex items-center justify-center opacity-45 group-hover:opacity-75 transition-opacity"
                  >
                    <SkillIcon
                      slug={getTechIconSlug(tech)}
                      name={tech}
                      className="w-3.5 h-3.5"
                    />
                  </span>
                ))}
              </div>
            )}
          </div>
        </motion.div>
      </div>
    </Link>
  );
}
