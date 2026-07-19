"use client";

import { useRef, useState, type PointerEvent } from "react";
import { motion, useMotionValue, useSpring, useTransform } from "framer-motion";
import { TIERS, type TierId } from "@/lib/tiers";

export interface CardData {
  name: string;
  handle: string;
  school: string;
  tier: TierId;
  weekReturn: number;
  wins: number;
  losses: number;
  rank?: number | null;
}

/** The collectible, shareable profile card. Bronze / Silver / Gold / Wolf. */
export function TierCard({ data, interactive = true }: { data: CardData; interactive?: boolean }) {
  const tier = TIERS[data.tier];
  const wolf = data.tier === "wolf";
  const holo = data.tier === "shark" || wolf;
  const ref = useRef<HTMLDivElement>(null);

  const rx = useSpring(useMotionValue(0), { stiffness: 200, damping: 18 });
  const ry = useSpring(useMotionValue(0), { stiffness: 200, damping: 18 });
  const [glarePos, setGlare] = useState({ x: 50, y: 50 });
  const [hovering, setHovering] = useState(false);
  const rotateX = useTransform(rx, (v) => `${v}deg`);
  const rotateY = useTransform(ry, (v) => `${v}deg`);

  function onMove(e: PointerEvent<HTMLDivElement>) {
    if (!interactive || !ref.current) return;
    const r = ref.current.getBoundingClientRect();
    const px = (e.clientX - r.left) / r.width;
    const py = (e.clientY - r.top) / r.height;
    ry.set((px - 0.5) * 16);
    rx.set(-(py - 0.5) * 20);
    setGlare({ x: px * 100, y: py * 100 });
    setHovering(true);
  }
  function onLeave() {
    rx.set(0);
    ry.set(0);
    setGlare({ x: 50, y: 50 });
    setHovering(false);
  }

  const winRate = data.wins + data.losses > 0 ? Math.round((data.wins / (data.wins + data.losses)) * 100) : 0;
  const rethexUp = data.weekReturn >= 0;

  return (
    <motion.div
      ref={ref}
      onPointerMove={onMove}
      onPointerLeave={onLeave}
      style={{ rotateX, rotateY, transformPerspective: 900 }}
      className="relative aspect-[5/7] w-full max-w-[320px] select-none rounded-[22px] p-[2.5px]"
    >
      {/* border / frame */}
      <div
        className={`absolute inset-0 rounded-[22px] ${holo ? "holo" : ""}`}
        style={{
          background: wolf
            ? "linear-gradient(135deg,#b98cff,#7d4fe0,#f4c445,#b98cff)"
            : holo
              ? `linear-gradient(135deg,${tier.border},#fff6d0,${tier.border})`
              : tier.border,
          boxShadow: `0 20px 60px -18px ${tier.glow}, 0 0 0 1px rgba(255,255,255,0.05)`,
        }}
      />
      {/* inner card — grid layered OVER the dark gradient (one background decl so neither overrides the other) */}
      <div
        className="relative flex h-full flex-col overflow-hidden rounded-[19px]"
        style={{
          background:
            "linear-gradient(rgba(120,240,170,0.05) 1px, transparent 1px), linear-gradient(90deg, rgba(120,240,170,0.05) 1px, transparent 1px), linear-gradient(180deg, var(--color-surface2), var(--color-bg2))",
          backgroundSize: "22px 22px, 22px 22px, 100% 100%",
        }}
      >
        {/* glare — only while actively tilting, so the card stays dark & premium at rest */}
        {interactive && (
          <div
            className="pointer-events-none absolute inset-0 z-20 mix-blend-overlay transition-opacity duration-300"
            style={{
              opacity: hovering ? 1 : 0,
              background: `radial-gradient(circle at ${glarePos.x}% ${glarePos.y}%, rgba(255,255,255,0.28), transparent 42%)`,
            }}
          />
        )}
        {holo && (
          <div
            className="holo pointer-events-none absolute inset-0 z-10 opacity-30 mix-blend-color-dodge"
            style={{
              background:
                "linear-gradient(115deg, transparent 20%, rgba(56,224,138,0.5) 38%, rgba(185,140,255,0.5) 50%, rgba(244,196,69,0.5) 62%, transparent 80%)",
            }}
          />
        )}

        {/* header */}
        <div className="relative z-30 flex items-start justify-between px-4 pt-4">
          <div className="min-w-0">
            <div className="truncate text-[15px] font-extrabold tracking-tight text-ink">{data.name}</div>
            <div className="truncate text-[11px] text-muted">{data.handle}</div>
          </div>
          <div
            className="shrink-0 rounded-full px-2 py-1 text-[10px] font-black uppercase tracking-wider"
            style={{ color: tier.border, border: `1px solid ${tier.border}66`, background: "#0006" }}
          >
            {data.school}
          </div>
        </div>

        {/* emblem */}
        <div className="relative z-30 flex flex-1 flex-col items-center justify-center">
          <motion.div
            initial={{ scale: 0.8, opacity: 0 }}
            animate={{ scale: 1, opacity: 1 }}
            transition={{ type: "spring", stiffness: 200, damping: 14, delay: 0.05 }}
            className="grid h-24 w-24 place-items-center rounded-full text-[54px]"
            style={{ boxShadow: `0 0 44px ${tier.glow}`, background: "radial-gradient(circle, #ffffff10, transparent 70%)" }}
          >
            {tier.emoji}
          </motion.div>
          <div className="mt-3 text-center">
            <div
              className="font-serif text-[24px] leading-none"
              style={{ color: tier.border, textShadow: `0 0 20px ${tier.glow}` }}
            >
              {tier.name}
            </div>
            {wolf && data.rank === 1 && (
              <div className="mt-1 text-[11px] font-bold uppercase tracking-[0.2em] text-muted">
                #1 · {data.school}
              </div>
            )}
          </div>
        </div>

        {/* stats */}
        <div className="relative z-30 grid grid-cols-3 gap-px overflow-hidden rounded-b-[19px] border-t border-line bg-line">
          <Stat label="Week" value={`${rethexUp ? "+" : "−"}${Math.abs(data.weekReturn).toFixed(1)}%`} tone={rethexUp ? "up" : "down"} />
          <Stat label="Record" value={`${data.wins}–${data.losses}`} />
          <Stat label="Win rate" value={`${winRate}%`} />
        </div>

        {/* footer */}
        <div className="relative z-30 flex items-center justify-between bg-bg2 px-4 py-2">
          <span className="text-[10px] font-black uppercase tracking-[0.25em] text-faint">The Street</span>
          <span className="text-[10px] font-bold text-accent">🐺 opentrade</span>
        </div>
      </div>
    </motion.div>
  );
}

function Stat({ label, value, tone }: { label: string; value: string; tone?: "up" | "down" }) {
  return (
    <div className="bg-surface px-2 py-2.5 text-center">
      <div className="text-[9px] font-bold uppercase tracking-wider text-faint">{label}</div>
      <div
        className={`tabular mt-0.5 text-[15px] font-extrabold ${
          tone === "up" ? "text-up" : tone === "down" ? "text-down" : "text-ink"
        }`}
      >
        {value}
      </div>
    </div>
  );
}
