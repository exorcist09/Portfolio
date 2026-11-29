"use client";

import { useEffect, useState } from "react";
import Link from "next/link";
import { motion, AnimatePresence } from "framer-motion";
import { Calendar, Mail, Circle, Github, Linkedin, FileText } from "lucide-react";
import { siteContent } from "@/data/content";
import { avatarBase64 } from "@/data/avatarBase64";
import OrbAssistant from "./orb/OrbAssistant";
import ResumeModal from "./ResumeModal";

export default function Hero() {
  const [timeString, setTimeString] = useState<string>("");
  const [copied, setCopied] = useState(false);
  const [isAgentOpen, setIsAgentOpen] = useState(false);
  const [isResumeOpen, setIsResumeOpen] = useState(false);

  // Live local time with timezone
  useEffect(() => {
    const updateTime = () => {
      const now = new Date();
      const formatted = new Intl.DateTimeFormat("en-US", {
        timeZone: siteContent.timeZone,
        hour: "numeric",
        minute: "numeric",
        second: "numeric",
        hour12: true,
      }).format(now);

      setTimeString(`${formatted} GMT+5:30`);
    };

    updateTime();
    const interval = setInterval(updateTime, 1000);
    return () => clearInterval(interval);
  }, []);

  // Keyboard shortcut: Press "c" or "C" to copy email
  useEffect(() => {
    const handleKeyDown = (e: KeyboardEvent) => {
      // Don't trigger if user is typing in an input or textarea
      if (
        e.target instanceof HTMLInputElement ||
        e.target instanceof HTMLTextAreaElement
      ) {
        return;
      }

      if (e.key === "c" || e.key === "C") {
        navigator.clipboard.writeText(siteContent.email);
        setCopied(true);
        setTimeout(() => setCopied(false), 2200);
      }
    };

    window.addEventListener("keydown", handleKeyDown);
    return () => window.removeEventListener("keydown", handleKeyDown);
  }, []);

  const handleCopyEmail = () => {
    navigator.clipboard.writeText(siteContent.email);
    setCopied(true);
    setTimeout(() => setCopied(false), 2200);
  };

  return (
    <section
      id="hero"
      className="relative pt-10 pb-16 md:py-20 w-full max-w-[760px] mx-auto px-5 sm:px-6 text-left"
    >
      {/* Avatar & Profile */}
      <motion.div
        initial={{ opacity: 0, y: 12 }}
        animate={{ opacity: 1, y: 0 }}
        transition={{ duration: 0.6, delay: 0.1 }}
        className="space-y-6"
      >
        {/* Avatar & Profile */}
        <div
          className="relative w-16 h-16 rounded-xl overflow-hidden border border-white/10 shadow-lg bg-[#141414] select-none"
          onContextMenu={(e) => e.preventDefault()}
        >
          {/* CSS Background div using inlined Base64 (Zero network requests, no 'Open in new tab' context menu) */}
          <div
            style={{
              backgroundImage: `url(${avatarBase64})`,
              backgroundSize: "cover",
              backgroundPosition: "center",
            }}
            className="w-full h-full pointer-events-none select-none"
            aria-label={siteContent.name}
            role="img"
          />

          {/* Protective overlay against right-clicks, downloads and dragging */}
          <div
            className="absolute inset-0 z-10 select-none cursor-default"
            onContextMenu={(e) => e.preventDefault()}
            onDragStart={(e) => e.preventDefault()}
          />
        </div>

        {/* Name and Role */}
        <div>
          <h1 className="text-2xl sm:text-3xl font-semibold tracking-tight text-[#EDEDEA]">
            {siteContent.name}
          </h1>
          <p className="text-sm sm:text-base text-[#8A8A85] mt-1">
            {siteContent.role}
          </p>
        </div>

        {/* Bio Paragraph 1 */}
        <p className="text-sm sm:text-base leading-relaxed text-[#8A8A85]">
          {siteContent.bioParagraph1}
        </p>

        {/* Bio Paragraph 2 */}
        <p className="text-sm sm:text-base leading-relaxed text-[#8A8A85]">
          {siteContent.bioParagraph2}
        </p>

        {/* Action Buttons: Book an intro call + Send an email */}
        <div className="pt-1 flex flex-wrap items-center gap-2.5">
          <Link
            href="/work-together?from=home"
            style={{
              backgroundColor: "var(--accent)",
              borderColor: "var(--accent)",
              boxShadow: "0 4px 14px var(--accent-glow)",
            }}
            className="group inline-flex items-center gap-1.5 px-3 py-2.5 rounded-lg text-xs font-semibold text-white transition-all cursor-pointer hover:scale-[1.02] active:scale-[0.98] border"
            aria-label="Book an intro call"
          >
            <Calendar className="w-3.5 h-3.5 text-white stroke-current stroke-[2] fill-none" />
            <span>Book an intro call</span>
          </Link>

          <a
            href={`mailto:${siteContent.email}`}
            className="group inline-flex items-center gap-1.5 px-3 py-2.5 rounded-lg bg-white/[0.07] hover:bg-white/[0.12] border border-white/[0.1] text-xs font-medium text-[#EDEDEA] hover:text-white transition-all cursor-pointer shadow-sm hover:scale-[1.02] active:scale-[0.98]"
            aria-label="Send an email"
            title="Send an email"
          >
            <Mail className="w-3.5 h-3.5 stroke-[1.8]" />
            <span>Send an email</span>
          </a>

          {/* Mobile Only: Chat button (opens AI assistant modal) */}
          <button
            type="button"
            onClick={() => setIsAgentOpen(true)}
            className="sm:hidden group inline-flex items-center gap-1.5 px-3 py-1.5 rounded-full bg-white/[0.07] hover:bg-white/[0.12] border border-white/[0.1] text-xs font-medium text-[#EDEDEA] hover:text-white transition-all cursor-pointer shadow-sm active:scale-[0.98]"
            aria-label="Chat with AI Agent"
            title="Chat with AI Agent"
          >
            <Circle className="w-2.5 h-2.5 fill-white text-white shrink-0" />
            <span>Chat</span>
          </button>
        </div>

        {/* Socials Row */}
        <div className="pt-1 space-y-2.5">
          <p className="text-xs sm:text-sm text-[#8A8A85]">
            Here are my <span className="font-semibold text-[#EDEDEA]">socials</span>
          </p>

          <div className="flex flex-wrap items-center gap-2">
            <a
              href={siteContent.githubUrl}
              target="_blank"
              rel="noopener noreferrer"
              className="inline-flex items-center justify-center gap-1.5 p-2 sm:px-2.5 sm:py-1.5 rounded-lg bg-white/[0.04] hover:bg-white/[0.09] border border-white/[0.1] hover:border-white/[0.18] text-xs font-medium text-[#C8C8C4] hover:text-white transition-all cursor-pointer hover:scale-[1.02] active:scale-[0.98]"
              aria-label="GitHub"
              title="GitHub"
            >
              <Github className="w-3.5 h-3.5 stroke-[1.9]" />
              <span className="hidden sm:inline">GitHub</span>
            </a>

            <a
              href={siteContent.linkedinUrl}
              target="_blank"
              rel="noopener noreferrer"
              className="inline-flex items-center justify-center gap-1.5 p-2 sm:px-2.5 sm:py-1.5 rounded-lg bg-white/[0.04] hover:bg-white/[0.09] border border-white/[0.1] hover:border-white/[0.18] text-xs font-medium text-[#C8C8C4] hover:text-white transition-all cursor-pointer hover:scale-[1.02] active:scale-[0.98]"
              aria-label="LinkedIn"
              title="LinkedIn"
            >
              <Linkedin className="w-3.5 h-3.5 stroke-[1.9]" />
              <span className="hidden sm:inline">LinkedIn</span>
            </a>

            <button
              type="button"
              onClick={() => setIsResumeOpen(true)}
              
              className="inline-flex items-center justify-center gap-1.5 p-2 sm:px-2.5 sm:py-1.5 rounded-lg bg-white/[0.04] hover:bg-white/[0.09] border border-white/[0.1] hover:border-white/[0.18] text-xs font-medium text-[#C8C8C4] hover:text-white transition-all cursor-pointer hover:scale-[1.02] active:scale-[0.98]"
              aria-label="View Resume"
              title="Resume"
            >
              <FileText className="w-3.5 h-3.5 stroke-[1.9]" />
              <span className="hidden sm:inline">Resume</span>
            </button>
          </div>
        </div>
      </motion.div>

      {/* AI Assistant Modal Window (Same sleek experience on mobile as desktop) */}
      <OrbAssistant isOpen={isAgentOpen} onClose={() => setIsAgentOpen(false)} />

      {/* Resume Preview Dialog */}
      <ResumeModal
        isOpen={isResumeOpen}
        onClose={() => setIsResumeOpen(false)}
        resumeUrl={siteContent.resumeUrl}
      />
    </section>
  );
}

