"use client";

import { useEffect, useRef, useState, type CSSProperties } from "react";
import { animate } from "framer-motion";
import { BY_SYMBOL } from "@/lib/universe";
import { TIERS, type TierId } from "@/lib/tiers";

/** gradient art tile with the ticker emoji */
export function TickerTile({ symbol, size = 44, className = "" }: { symbol: string; size?: number; className?: string }) {
  const t = BY_SYMBOL[symbol];
  return (
    <div
      className={`grid shrink-0 place-items-center rounded-xl ${className}`}
      style={
        {
          width: size,
          height: size,
          fontSize: size * 0.5,
          background: `radial-gradient(120% 130% at 80% 0%, hsl(${t?.hue ?? 150} 45% 24%), hsl(${t?.hue ?? 150} 40% 12%))`,
        } as CSSProperties
      }
    >
      {t?.emoji ?? "•"}
    </div>
  );
}

/** count-up animated number */
export function AnimatedNumber({
  value,
  format,
  className = "",
}: {
  value: number;
  format: (n: number) => string;
  className?: string;
}) {
  const [display, setDisplay] = useState(value);
  const prev = useRef(value);
  useEffect(() => {
    const controls = animate(prev.current, value, {
      duration: 0.7,
      ease: "easeOut",
      onUpdate: (v) => setDisplay(v),
    });
    prev.current = value;
    return () => controls.stop();
  }, [value]);
  return <span className={className}>{format(display)}</span>;
}

export function TierBadge({ tier, size = "sm" }: { tier: TierId; size?: "sm" | "md" }) {
  const t = TIERS[tier];
  const pad = size === "md" ? "px-2.5 py-1 text-[12px]" : "px-2 py-0.5 text-[10.5px]";
  return (
    <span
      className={`inline-flex items-center gap-1 rounded-full font-bold ${pad}`}
      style={{ color: t.border, border: `1px solid ${t.border}55`, background: `${t.border}14` }}
    >
      <span>{t.emoji}</span>
      {t.name}
    </span>
  );
}
