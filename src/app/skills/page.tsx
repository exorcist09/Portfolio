"use client";

import { useRouter } from "next/navigation";
import Link from "next/link";
import { ArrowLeft } from "lucide-react";
import SkillIcon from "@/components/SkillIcon";

interface SkillItem {
  name: string;
  slug: string;
}

export default function SkillsPage() {
  const router = useRouter();

  const handleBack = (e: React.MouseEvent) => {
    e.preventDefault();
    router.push("/");
  };

  // 4 Primary Highlighted Tools: TypeScript, Python, Claude Code, Cursor
  const highlightedTools = [
    { name: "TypeScript", slug: "typescript" },
    { name: "Python", slug: "python" },
    { name: "Next.js", slug: "nextdotjs" },
    { name: "Node.js", slug: "nodedotjs" }
  ];

  // Secondary Top Tiles (React removed from main tiles as requested)
  const secondaryRow1 = [
,    { name: "Claude Code", slug: "claude" },
    { name: "Cursor", slug: "cursor" },
  ];

  const secondaryRow2 = [
    { name: "Docker", slug: "docker" },
    { name: "AWS", slug: "aws" },
  ];

  // Column 1: MERN, TypeScript & Frontend together (no headings)
  const column1: SkillItem[] = [
    { name: "TypeScript", slug: "typescript" },
    { name: "JavaScript", slug: "javascript" },
    { name: "Next.js", slug: "nextdotjs" },
    { name: "React.js", slug: "react" },
    { name: "Node.js", slug: "nodedotjs" },
    { name: "Express.js", slug: "express" },
    { name: "MongoDB", slug: "mongodb" },
    { name: "Tailwind CSS", slug: "tailwindcss" },
    { name: "Zustand", slug: "zustand" },
    { name: "Redux Toolkit", slug: "redux" },
    { name: "TanStack Query", slug: "reactquery" },
  ];

  // Column 2: Python stack together, Java stack together, Realtime/APIs
  const column2: SkillItem[] = [
    { name: "Python", slug: "python" },
    { name: "FastAPI", slug: "fastapi" },
    { name: "Django / DRF", slug: "django" },
    { name: "LangChain / Graph", slug: "langchain" },
    { name: "Celery", slug: "celery" },
    { name: "Java", slug: "java" },
    { name: "Spring Boot", slug: "springboot" },
    { name: "WebSockets", slug: "websockets" },
    { name: "REST & GraphQL", slug: "graphql" },
  ];

  // Column 3: Databases (+ pgvector), Message Queues, Cloud & Infra (no Cursor / Claude)
  const column3: SkillItem[] = [
    { name: "PostgreSQL", slug: "postgresql" },
    { name: "pgvector", slug: "pgvector" },
    { name: "MySQL", slug: "mysql" },
    { name: "Redis", slug: "redis" },
    { name: "Prisma ORM", slug: "prisma" },
    { name: "Supabase", slug: "supabase" },
    { name: "RabbitMQ", slug: "rabbitmq" },
    { name: "Apache Kafka", slug: "apachekafka" },
    { name: "Docker", slug: "docker" },
    { name: "AWS", slug: "aws" },
    { name: "Linux / Bash", slug: "linux" },
    { name: "Git & GitHub", slug: "git" },
  ];

  const architectureDomains = [
    "Agentic Workflow",
    "RAG",
    "Cloud Deployment",
    "Distributed Systems",
    "Microservices",
    "System Design",
  ];

  // Guaranteed icons using shared SkillIcon component
  const renderIcon = (slug: string, name: string, isTop = false) => {
    const imgSize = isTop ? "w-5 h-5 sm:w-6 sm:h-6" : "w-4 h-4";
    return <SkillIcon slug={slug} name={name} className={imgSize} />;
  };

  return (
    <div className="min-h-screen bg-black text-[#EDEDEA] selection:bg-[var(--accent)]/25 selection:text-[var(--accent)] relative">
      {/* Extreme Left: Back Button + Heading (pinned out of center space) */}
      <div className="lg:fixed lg:top-14 xl:top-16 lg:left-8 xl:left-12 2xl:left-16 z-40 flex items-center gap-2.5 sm:gap-3 select-none px-5 pt-6 sm:pt-8 lg:p-0">
        <Link
          href="/"
          onClick={handleBack}
          className="w-7 h-7 sm:w-8 sm:h-8 rounded-lg border border-white/15 bg-[#0E0E0E] hover:bg-[#181818] hover:border-white/30 flex items-center justify-center text-[#8A8A85] hover:text-white transition-all cursor-pointer group shrink-0 shadow-sm"
          aria-label="Back to home page"
          title="Back to home"
        >
          <ArrowLeft className="w-3.5 h-3.5 transition-transform group-hover:-translate-x-0.5" />
        </Link>

        <h1 className="text-base sm:text-lg font-medium tracking-tight text-[#EDEDEA]">
          Skills
        </h1>
      </div>

      {/* Centered Content */}
      <main className="w-full max-w-[760px] mx-auto px-5 sm:px-6 pt-12 pb-16 sm:py-14 lg:py-20 mt-2 sm:mt-0">
        {/* Top Section: Main Highlighted Tools */}
        <div className="mb-16 sm:mb-20 space-y-4">
          {/* Row 1: 4 Highlighted Tiles (TS, Python, Claude Code, Cursor) + Next.js, Node.js */}
          <div className="flex flex-wrap items-center gap-3">
            {highlightedTools.map((tile) => (
              <div
                key={tile.name}
                title={tile.name}
                className="w-11 h-11 sm:w-12 sm:h-12 rounded-lg border border-white/10 bg-[#141414] hover:border-white/40 hover:bg-[#1C1C1F] flex items-center justify-center transition-all cursor-default shadow-sm group"
              >
                {renderIcon(tile.slug, tile.name, true)}
              </div>
            ))}

            {/* Visual separator gap */}
            <div className="hidden sm:block w-3" />


            {secondaryRow1.map((tile) => (
              <div
                key={tile.name}
                title={tile.name}
                className="w-11 h-11 sm:w-12 sm:h-12 rounded-lg border border-white/10 bg-[#0E0E0E] hover:border-white/25 hover:bg-[#151515] flex items-center justify-center transition-all cursor-default shadow-sm group"
              >
                {renderIcon(tile.slug, tile.name, true)}
              </div>
            ))}
          </div>

          {/* Row 2: Docker, AWS + "+more..." */}
          <div className="flex items-center gap-3 pt-0.5">
            {secondaryRow2.map((tile) => (
              <div
                key={tile.name}
                title={tile.name}
                className="w-11 h-11 sm:w-12 sm:h-12 rounded-lg border border-white/10 bg-[#0E0E0E] hover:border-white/25 hover:bg-[#151515] flex items-center justify-center transition-all cursor-default shadow-sm group"
              >
                {renderIcon(tile.slug, tile.name, true)}
              </div>
            ))}

            <span className="font-handwriting text-xl text-[#8A8A85] pl-2 select-none">
              +more...
            </span>
          </div>
        </div>

        {/* 3 Columns: Grouped logically without column headings */}
        <div className="grid grid-cols-1 md:grid-cols-3 gap-10 sm:gap-14 lg:gap-16 pt-2">
          {[column1, column2, column3].map((column, colIdx) => (
            <div key={colIdx} className="space-y-0 text-left">
              {column.map((skill) => (
                <div
                  key={skill.name}
                  className="flex items-center gap-3.5 py-3 border-b border-white/[0.08] transition-colors hover:bg-white/[0.02] group"
                >
                  <div className="w-8 h-8 rounded-lg bg-[#0E0E0E] border border-white/10 flex items-center justify-center shrink-0">
                    {renderIcon(skill.slug, skill.name, false)}
                  </div>
                  <span className="text-sm font-medium text-[#EDEDEA] tracking-tight">
                    {skill.name}
                  </span>
                </div>
              ))}
            </div>
          ))}
        </div>

        {/* Systems & AI Architecture Cards (No heading, no separator line, no icons) */}
        {/* <div className="mt-32 grid grid-cols-1 sm:grid-cols-2 md:grid-cols-3 gap-3">
          {architectureDomains.map((name) => (
            <div
              key={name}
              className="flex items-center px-4 py-3 rounded-xl border border-white/[0.08] bg-[#0E0E0E] hover:bg-[#151515] hover:border-white/20 transition-all select-none"
            >
              <span className="text-sm font-medium text-[#EDEDEA] tracking-tight">
                {name}
              </span>
            </div>
          ))}
        </div> */}

        {/* Bottom CTA to Book / Work Together */}
        <div className="mt-16 text-center select-none pt-6">
          <Link
            href="/work-together?from=skills"
            className="font-handwriting text-xl sm:text-2xl text-[var(--accent)] hover:text-[var(--accent-light)] transition-colors cursor-pointer select-none inline-block"
          >
            + work together ..
          </Link>
        </div>
      </main>
    </div>
  );
}
