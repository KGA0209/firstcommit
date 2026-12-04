"use client";

// Shows a "Level up!" card with light confetti when an issue is marked Merged.
// Listens for the "fc-celebrate" event sent by celebrate() in lib/profile.ts.
// Confetti is a tiny canvas animation (no library). It is skipped for people
// who ask for reduced motion; the message still shows.

import { useEffect, useRef, useState } from "react";
import { AnimatePresence, motion } from "framer-motion";
import { GitMerge, X } from "lucide-react";
import { LevelBars, LevelChip } from "./ui";
import type { CelebrateDetail } from "@/lib/profile";

// Confetti in the brand colors: orange, teal (success) and yellow (highlight), read from the theme.
function brandColors() {
  const css = getComputedStyle(document.documentElement);
  return ["--brand", "--ok", "--hl", "--brand"].map((v) => css.getPropertyValue(v).trim()).filter(Boolean);
}

function runConfetti(canvas: HTMLCanvasElement) {
  const ctx = canvas.getContext("2d");
  if (!ctx) return () => {};
  const COLORS = brandColors();
  const dpr = window.devicePixelRatio || 1;
  canvas.width = window.innerWidth * dpr;
  canvas.height = window.innerHeight * dpr;
  ctx.scale(dpr, dpr);

  // ~120 paper pieces shot up from the bottom centre
  const pieces = Array.from({ length: 120 }, () => ({
    x: window.innerWidth / 2 + (Math.random() - 0.5) * 160,
    y: window.innerHeight + 10,
    vx: (Math.random() - 0.5) * 14,
    vy: -(Math.random() * 14 + 12),
    size: Math.random() * 6 + 5,
    rot: Math.random() * Math.PI,
    spin: (Math.random() - 0.5) * 0.3,
    color: COLORS[Math.floor(Math.random() * COLORS.length)],
  }));

  let frame = 0;
  let raf = 0;
  const tick = () => {
    frame++;
    ctx.clearRect(0, 0, window.innerWidth, window.innerHeight);
    for (const p of pieces) {
      p.vy += 0.35; // gravity
      p.vx *= 0.99;
      p.x += p.vx;
      p.y += p.vy;
      p.rot += p.spin;
      ctx.save();
      ctx.globalAlpha = Math.max(0, 1 - frame / 180);
      ctx.translate(p.x, p.y);
      ctx.rotate(p.rot);
      ctx.fillStyle = p.color;
      ctx.fillRect(-p.size / 2, -p.size / 4, p.size, p.size / 2);
      ctx.restore();
    }
    if (frame < 180) raf = requestAnimationFrame(tick);
    else ctx.clearRect(0, 0, window.innerWidth, window.innerHeight);
  };
  raf = requestAnimationFrame(tick);
  return () => cancelAnimationFrame(raf);
}

export function Celebration() {
  const [detail, setDetail] = useState<(CelebrateDetail & { id: number }) | null>(null);
  const canvasRef = useRef<HTMLCanvasElement>(null);

  useEffect(() => {
    const onCelebrate = (e: Event) => setDetail({ ...(e as CustomEvent<CelebrateDetail>).detail, id: Date.now() });
    window.addEventListener("fc-celebrate", onCelebrate);
    return () => window.removeEventListener("fc-celebrate", onCelebrate);
  }, []);

  // Confetti + auto-close after 6 seconds
  useEffect(() => {
    if (!detail) return;
    const reduced = window.matchMedia("(prefers-reduced-motion: reduce)").matches;
    const stop = !reduced && canvasRef.current ? runConfetti(canvasRef.current) : () => {};
    const close = setTimeout(() => setDetail(null), 6000);
    const onKey = (e: KeyboardEvent) => e.key === "Escape" && setDetail(null);
    window.addEventListener("keydown", onKey);
    return () => {
      stop();
      clearTimeout(close);
      window.removeEventListener("keydown", onKey);
    };
  }, [detail]);

  return (
    <>
      <canvas ref={canvasRef} aria-hidden="true" className="pointer-events-none fixed inset-0 z-[70] h-full w-full" />
      <AnimatePresence>
        {detail && (
          <motion.div
            key={detail.id}
            role="status"
            aria-live="polite"
            initial={{ opacity: 0, y: 16, scale: 0.96 }}
            animate={{ opacity: 1, y: 0, scale: 1 }}
            exit={{ opacity: 0, y: 8, scale: 0.98 }}
            transition={{ type: "spring", stiffness: 380, damping: 28 }}
            className="retro fixed inset-x-4 top-20 z-[71] mx-auto max-w-sm rounded-xl bg-surface p-6 text-center"
          >
            <button
              type="button"
              onClick={() => setDetail(null)}
              aria-label="Close"
              className="absolute right-3 top-3 grid size-8 place-items-center rounded-md text-muted hover:bg-surface-2 hover:text-ink"
            >
              <X className="size-4" />
            </button>
            <span className="mx-auto grid size-14 place-items-center rounded-full bg-ok-soft text-ok-text">
              <GitMerge className="size-7" />
            </span>
            <p className="mt-4 font-mono text-xl font-extrabold tracking-[-0.6px]">{detail.title}</p>
            <p className="mt-1 text-muted">{detail.message}</p>
            {detail.level !== undefined && (
              <div className="mt-4 flex items-center justify-center gap-3">
                <LevelChip level={detail.level} className="fc-pulse" />
                <LevelBars level={detail.level} size="sm" />
              </div>
            )}
          </motion.div>
        )}
      </AnimatePresence>
    </>
  );
}
