"use client";

import { useEffect, useMemo, useRef, useState } from "react";
import { motion } from "framer-motion";
import { siteContent } from "@/data/content";

interface ContributionDay {
  date: string;
  count: number;
  level: 0 | 1 | 2 | 3 | 4;
}

const MONTH_NAMES = [
  "Jan",
  "Feb",
  "Mar",
  "Apr",
  "May",
  "Jun",
  "Jul",
  "Aug",
  "Sep",
  "Oct",
  "Nov",
  "Dec",
];

function getLevelStyle(level: 0 | 1 | 2 | 3 | 4): React.CSSProperties {
  switch (level) {
    case 1:
      return { backgroundColor: "color-mix(in srgb, var(--accent) 28%, #141414)" };
    case 2:
      return { backgroundColor: "color-mix(in srgb, var(--accent) 52%, #141414)" };
    case 3:
      return { backgroundColor: "color-mix(in srgb, var(--accent) 78%, #141414)" };
    case 4:
      return { backgroundColor: "var(--accent)" };
    default:
      return { backgroundColor: "#141414" };
  }
}

function formatTooltipDate(dateStr: string): string {
  const d = new Date(`${dateStr}T00:00:00Z`);
  return d.toLocaleDateString("en-US", {
    month: "short",
    day: "numeric",
    year: "numeric",
    timeZone: "UTC",
  });
}

export default function GitHubActivity() {
  const [total, setTotal] = useState<number | null>(null);
  const [contributions, setContributions] = useState<ContributionDay[]>([]);
  const [hoveredDay, setHoveredDay] = useState<ContributionDay | null>(null);
  const scrollRef = useRef<HTMLDivElement>(null);

  useEffect(() => {
    let active = true;
    fetch("/api/github")
      .then((res) => res.json())
      .then((data) => {
        if (!active) return;
        if (typeof data.total === "number") setTotal(data.total);
        if (Array.isArray(data.contributions)) {
          setContributions(data.contributions);
        }
      })
      .catch(() => {
        // Keep empty state gracefully if fetch fails
      });
    return () => {
      active = false;
    };
  }, []);

  // Group days into Sunday-Saturday week columns
  const { weeks, monthLabels } = useMemo(() => {
    if (contributions.length === 0) {
      // Placeholder 47x7 grid while loading
      const placeholderWeeks: (ContributionDay | null)[][] = Array.from(
        { length: 47 },
        () => Array.from({ length: 7 }, () => null)
      );
      return { weeks: placeholderWeeks, monthLabels: [] as { label: string; colIndex: number }[] };
    }

    const paddedWeeks: (ContributionDay | null)[][] = [];
    const firstDate = new Date(`${contributions[0].date}T00:00:00Z`);
    const firstDow = firstDate.getUTCDay();

    let currentWeek: (ContributionDay | null)[] = Array(firstDow).fill(null);

    for (const day of contributions) {
      currentWeek.push(day);
      if (currentWeek.length === 7) {
        paddedWeeks.push(currentWeek);
        currentWeek = [];
      }
    }

    if (currentWeek.length > 0) {
      while (currentWeek.length < 7) currentWeek.push(null);
      paddedWeeks.push(currentWeek);
    }

    // Keep the most recent 47 weeks (crop oldest weeks from the left) so current weeks fit without right-side clipping
    const visibleWeeks = paddedWeeks.slice(-47);

    // Extract month labels positioned at the first week column where each month appears
    const labels: { label: string; colIndex: number }[] = [];
    let lastMonth = -1;

    visibleWeeks.forEach((week, colIndex) => {
      const firstValidDay = week.find((d) => d !== null);
      if (!firstValidDay) return;
      const month = new Date(`${firstValidDay.date}T00:00:00Z`).getUTCMonth();
      if (month !== lastMonth) {
        // Avoid overlapping label if too close to previous one
        if (labels.length === 0 || colIndex - labels[labels.length - 1].colIndex >= 3) {
          labels.push({ label: MONTH_NAMES[month], colIndex });
        }
        lastMonth = month;
      }
    });

    return { weeks: visibleWeeks, monthLabels: labels };
  }, [contributions]);

  // On narrow screens where horizontal scroll occurs, anchor scroll to the right so current weeks are always visible
  useEffect(() => {
    const el = scrollRef.current;
    if (el) {
      el.scrollLeft = el.scrollWidth;
    }
  }, [weeks]);

  return (
    <section
      id="github"
      className="py-12 sm:py-14 w-full max-w-[760px] mx-auto px-5 sm:px-6"
    >
      {/* Header Row */}
      <motion.div
        initial={{ opacity: 0, y: 12 }}
        whileInView={{ opacity: 1, y: 0 }}
        viewport={{ once: true, margin: "-100px" }}
        transition={{ duration: 0.5 }}
        className="text-left"
      >
        <span className="text-[11px] font-mono-custom tracking-[0.2em] uppercase text-[#8A8A85]">
          Git
        </span>

        <div className="mt-1.5 flex flex-col sm:flex-row sm:items-baseline sm:justify-between gap-1">
          <h2 className="text-2xl sm:text-3xl font-semibold tracking-tight text-[#EDEDEA]">
            days of code
          </h2>
          <a
            href={siteContent.githubUrl}
            target="_blank"
            rel="noopener noreferrer"
            className="text-[11px] text-[#8A8A85] hover:text-[#EDEDEA] transition-colors"
          >
            {total !== null
              ? `${total.toLocaleString()} GitHub contributions in the last year`
              : "Loading contributions..."}
          </a>
        </div>

        <p className="mt-1 text-xs sm:text-sm text-[#8A8A85]">
          Consistent commits, os contributions &amp; daily shipping
        </p>
      </motion.div>

      {/* Contribution Graph */}
      <div ref={scrollRef} className="mt-6 overflow-x-auto no-scrollbar pb-1">
        <div className="inline-block min-w-full">
          {/* Month Labels */}
          <div className="relative h-5 mb-1.5 text-[11px] text-[#8A8A85] select-none">
            {monthLabels.map((m) => (
              <span
                key={`${m.label}-${m.colIndex}`}
                style={{
                  left: `${(m.colIndex / Math.max(weeks.length, 1)) * 100}%`,
                }}
                className="absolute top-0 whitespace-nowrap"
              >
                {m.label}
              </span>
            ))}
          </div>

          {/* 53x7 Grid */}
          <div
            className="grid gap-[3.5px]"
            style={{
              gridTemplateColumns: `repeat(${weeks.length}, minmax(11px, 1fr))`,
            }}
            onMouseLeave={() => setHoveredDay(null)}
          >
            {weeks.map((week, wIdx) => (
              <div key={wIdx} className="grid grid-rows-7 gap-[3.5px]">
                {week.map((day, dIdx) =>
                  day ? (
                    <div
                      key={day.date}
                      style={getLevelStyle(day.level)}
                      onMouseEnter={() => setHoveredDay(day)}
                      title={`${day.count} contribution${day.count === 1 ? "" : "s"} on ${formatTooltipDate(day.date)}`}
                      className="w-full aspect-square min-w-[11px] rounded-[2.5px] border border-white/[0.03] transition-transform duration-150 hover:scale-125 hover:z-10"
                    />
                  ) : (
                    <div
                      key={`empty-${wIdx}-${dIdx}`}
                      className="w-full aspect-square min-w-[11px]"
                    />
                  )
                )}
              </div>
            ))}
          </div>
        </div>
      </div>

      {/* Footer: Less active -> Legend -> More active */}
      <div className="mt-2.5 flex items-center justify-between gap-4 text-[11px] text-[#8A8A85] select-none">
        <span className="truncate">
          {hoveredDay
            ? `${hoveredDay.count} contribution${hoveredDay.count === 1 ? "" : "s"} on ${formatTooltipDate(hoveredDay.date)}`
            : "Less active"}
        </span>

        <div className="flex items-center gap-1.5 shrink-0">
          {([0, 1, 2, 3, 4] as const).map((level) => (
            <span
              key={level}
              style={getLevelStyle(level)}
              className="w-2.5 h-2.5 rounded-[2px] border border-white/[0.04]"
            />
          ))}
          <span className="ml-1">More active</span>
        </div>
      </div>

      {/* Bottom "+ github .." CTA linking to GitHub profile */}
      <div className="mt-6 text-center select-none">
        <a
          href={siteContent.githubUrl}
          target="_blank"
          rel="noopener noreferrer"
          className="font-handwriting text-xl sm:text-2xl text-[var(--accent)] hover:text-[var(--accent-light)] transition-colors cursor-pointer select-none inline-block"
        >
          + github ..
        </a>
      </div>
    </section>
  );
}
