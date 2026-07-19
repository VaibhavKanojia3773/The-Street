"use client";

import { motion } from "framer-motion";
import { Share2, Home } from "lucide-react";
import { useStore } from "@/store/useStore";
import { useUI } from "@/store/useUI";
import { pct } from "@/lib/format";

export function PortfolioResult() {
  const duel = useStore((s) => s.activeDuel)!;
  const clear = useStore((s) => s.clearActiveDuel);
  const { openOverlay, closeOverlay } = useUI();
  const won = !!duel.youWon;
  const yr = duel.yourReturn ?? 0;

  return (
    <motion.div
      initial={{ opacity: 0 }}
      animate={{ opacity: 1 }}
      className="app-backdrop absolute inset-0 z-[80] flex flex-col items-center justify-center px-6 text-center"
    >
      <motion.div
        initial={{ scale: 0.7, opacity: 0 }}
        animate={{ scale: 1, opacity: 1 }}
        transition={{ type: "spring", stiffness: 240, damping: 18 }}
        className="text-[68px]"
      >
        {won ? "🏆" : "💀"}
      </motion.div>
      <h2 className="mt-2 font-serif text-[30px] tracking-tight">
        {won ? "You won the duel." : "You got outtraded."}
      </h2>
      <p className="mt-1 text-[13px] text-muted">{duel.horizon} Portfolio Duel vs {duel.opponent}</p>

      <div className="mt-6 flex w-full max-w-[320px] items-center justify-center gap-4 rounded-2xl border border-line2 bg-surface2 py-5">
        <div>
          <div className="text-[10px] font-bold uppercase tracking-wider text-faint">You</div>
          <div className={`tabular text-[28px] font-black ${won ? "text-up" : "text-down"}`}>{pct(yr)}</div>
        </div>
        <div className="text-[12px] font-bold text-faint">VS</div>
        <div>
          <div className="text-[10px] font-bold uppercase tracking-wider text-faint">{duel.opponent}</div>
          <div className={`tabular text-[28px] font-black ${won ? "text-down" : "text-up"}`}>{pct(duel.oppReturn)}</div>
        </div>
      </div>

      <div className="mt-7 grid w-full max-w-[320px] gap-2.5">
        {won && (
          <button
            onClick={() => openOverlay({ kind: "share", card: true })}
            className="flex items-center justify-center gap-2 rounded-2xl bg-accent py-4 text-[15px] font-extrabold text-accentink active:scale-[0.98]"
          >
            <Share2 size={17} /> Share your card
          </button>
        )}
        <button
          onClick={() => {
            clear();
            closeOverlay();
          }}
          className="flex items-center justify-center gap-2 rounded-2xl border border-line2 bg-surface2 py-3.5 text-[14px] font-bold active:scale-[0.98]"
        >
          <Home size={16} /> Back to home
        </button>
      </div>
    </motion.div>
  );
}
