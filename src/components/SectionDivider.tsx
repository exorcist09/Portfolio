"use client";

import { useEffect, useRef } from "react";

interface Ripple {
  x: number;
  y: number;
  startTime: number;
}

export default function SectionDivider({ className = "" }: { className?: string }) {
  const canvasRef = useRef<HTMLCanvasElement>(null);
  const pointerRef = useRef<{ x: number; y: number; active: boolean }>({
    x: -999,
    y: -999,
    active: false,
  });
  const ripplesRef = useRef<Ripple[]>([]);
  const dotStatesRef = useRef<Float32Array | null>(null);
  const rafRef = useRef<number | null>(null);

  useEffect(() => {
    const canvas = canvasRef.current;
    if (!canvas) return;
    const ctx = canvas.getContext("2d");
    if (!ctx) return;

    const SPACING = 9;
    const ROWS = 3;
    const BASE_RADIUS = 1.05;
    const MAX_RADIUS = 3.2;
    const INFLUENCE_RADIUS = 52;

    let width = 0;
    let height = 0;
    let cols = 0;
    let offsetX = 0;
    let offsetY = 0;

    const resize = () => {
      const rect = canvas.getBoundingClientRect();
      const dpr = Math.min(window.devicePixelRatio || 1, 2);
      width = rect.width;
      height = rect.height;
      canvas.width = Math.max(1, Math.floor(width * dpr));
      canvas.height = Math.max(1, Math.floor(height * dpr));
      ctx.setTransform(dpr, 0, 0, dpr, 0, 0);

      cols = Math.floor(width / SPACING);
      const totalGridW = (cols - 1) * SPACING;
      const totalGridH = (ROWS - 1) * SPACING;
      offsetX = (width - totalGridW) / 2;
      offsetY = (height - totalGridH) / 2;

      dotStatesRef.current = new Float32Array(cols * ROWS);
      drawFrame(performance.now(), true);
    };

    const drawFrame = (now: number, forceStopCheck = false) => {
      ctx.clearRect(0, 0, width, height);

      const states = dotStatesRef.current;
      if (!states) return;

      const pointer = pointerRef.current;
      const ripples = ripplesRef.current;

      // Prune finished ripples (> 750ms)
      for (let i = ripples.length - 1; i >= 0; i--) {
        if (now - ripples[i].startTime > 750) {
          ripples.splice(i, 1);
        }
      }

      let needsMoreFrames = pointer.active || ripples.length > 0;

      for (let r = 0; r < ROWS; r++) {
        const py = offsetY + r * SPACING;
        for (let c = 0; c < cols; c++) {
          const px = offsetX + c * SPACING;
          const idx = r * cols + c;

          let target = 0;

          // Cursor proximity bubble
          if (pointer.active) {
            const dx = px - pointer.x;
            const dy = py - pointer.y;
            const dist = Math.sqrt(dx * dx + dy * dy);
            if (dist < INFLUENCE_RADIUS) {
              const norm = 1 - dist / INFLUENCE_RADIUS;
              // Smooth bell curve for organic bubbling
              target = Math.max(target, norm * norm * (3 - 2 * norm));
            }
          }

          // Click/tap expanding bubble ripple
          for (let i = 0; i < ripples.length; i++) {
            const rp = ripples[i];
            const age = (now - rp.startTime) / 1000;
            const waveRadius = age * 220;
            const dx = px - rp.x;
            const dy = py - rp.y;
            const dist = Math.sqrt(dx * dx + dy * dy);
            const band = Math.abs(dist - waveRadius);
            if (band < 26) {
              const fade = Math.max(0, 1 - age / 0.75);
              const wave = (1 - band / 26) * fade;
              target = Math.max(target, wave);
            }
          }

          // Smooth spring-like interpolation (faster rise, gentle settle)
          const current = states[idx];
          const speed = target > current ? 0.28 : 0.14;
          const next = current + (target - current) * speed;
          states[idx] = next < 0.004 && target === 0 ? 0 : next;

          if (states[idx] > 0.004) {
            needsMoreFrames = true;
          }

          const energy = states[idx];
          const radius = BASE_RADIUS + energy * (MAX_RADIUS - BASE_RADIUS);

          // Monochrome dark/subtle white bubbling dot
          ctx.beginPath();
          ctx.arc(px, py, radius, 0, Math.PI * 2);
          ctx.fillStyle = "#ffffff";
          ctx.globalAlpha = 0.16 + energy * 0.26;
          ctx.fill();
        }
      }

      ctx.globalAlpha = 1;

      if (needsMoreFrames && !forceStopCheck) {
        rafRef.current = requestAnimationFrame((t) => drawFrame(t));
      } else if (needsMoreFrames && forceStopCheck) {
        rafRef.current = requestAnimationFrame((t) => drawFrame(t));
      } else {
        rafRef.current = null;
      }
    };

    const startLoop = () => {
      if (rafRef.current === null) {
        rafRef.current = requestAnimationFrame((t) => drawFrame(t));
      }
    };

    const updatePos = (clientX: number, clientY: number) => {
      const rect = canvas.getBoundingClientRect();
      pointerRef.current.x = clientX - rect.left;
      pointerRef.current.y = clientY - rect.top;
    };

    const onMouseEnter = (e: MouseEvent) => {
      pointerRef.current.active = true;
      updatePos(e.clientX, e.clientY);
      startLoop();
    };

    const onMouseMove = (e: MouseEvent) => {
      pointerRef.current.active = true;
      updatePos(e.clientX, e.clientY);
      startLoop();
    };

    const onMouseLeave = () => {
      pointerRef.current.active = false;
      startLoop();
    };

    const onClick = (e: MouseEvent) => {
      const rect = canvas.getBoundingClientRect();
      ripplesRef.current.push({
        x: e.clientX - rect.left,
        y: e.clientY - rect.top,
        startTime: performance.now(),
      });
      startLoop();
    };

    const onTouchStart = (e: TouchEvent) => {
      if (e.touches[0]) {
        pointerRef.current.active = true;
        updatePos(e.touches[0].clientX, e.touches[0].clientY);
        const rect = canvas.getBoundingClientRect();
        ripplesRef.current.push({
          x: e.touches[0].clientX - rect.left,
          y: e.touches[0].clientY - rect.top,
          startTime: performance.now(),
        });
        startLoop();
      }
    };

    const onTouchMove = (e: TouchEvent) => {
      if (e.touches[0]) {
        updatePos(e.touches[0].clientX, e.touches[0].clientY);
        startLoop();
      }
    };

    const onTouchEnd = () => {
      pointerRef.current.active = false;
      startLoop();
    };

    resize();
    const ro = new ResizeObserver(resize);
    ro.observe(canvas);

    canvas.addEventListener("mouseenter", onMouseEnter);
    canvas.addEventListener("mousemove", onMouseMove);
    canvas.addEventListener("mouseleave", onMouseLeave);
    canvas.addEventListener("click", onClick);
    canvas.addEventListener("touchstart", onTouchStart, { passive: true });
    canvas.addEventListener("touchmove", onTouchMove, { passive: true });
    canvas.addEventListener("touchend", onTouchEnd);

    return () => {
      ro.disconnect();
      if (rafRef.current !== null) cancelAnimationFrame(rafRef.current);
      canvas.removeEventListener("mouseenter", onMouseEnter);
      canvas.removeEventListener("mousemove", onMouseMove);
      canvas.removeEventListener("mouseleave", onMouseLeave);
      canvas.removeEventListener("click", onClick);
      canvas.removeEventListener("touchstart", onTouchStart);
      canvas.removeEventListener("touchmove", onTouchMove);
      canvas.removeEventListener("touchend", onTouchEnd);
    };
  }, []);

  return (
    <div
      className={`relative w-full select-none py-1.5 ${className}`}
      aria-hidden="true"
    >
      <canvas
        ref={canvasRef}
        className="block w-full h-7 sm:h-8 cursor-pointer"
      />
    </div>
  );
}
