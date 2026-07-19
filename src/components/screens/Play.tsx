"use client";

import { motion } from "framer-motion";
import { Zap, BarChart3, ChevronRight, Users } from "lucide-react";
import { useUI } from "@/store/useUI";
import { useStore } from "@/store/useStore";
import { usePot } from "@/store/usePot";

export function Play() {
  const openOverlay = useUI((s) => s.openOverlay);
  const quickW = useStore((s) => s.quickWins);
  const quickL = useStore((s) => s.quickLosses);
  const pfW = useStore((s) => s.portfolioWins);
  const pfL = useStore((s) => s.portfolioLosses);
  const pot = usePot((s) => s.pot);

  return (
    <div className="h-full overflow-y-auto overflow-x-hidden px-5 pb-[86px] pt-[calc(env(safe-area-inset-top)+18px)]">
      <h1 className="font-serif text-[26px] tracking-tight">Play</h1>
      <p className="mb-5 mt-1 text-[13px] text-muted">Duel a friend 1v1, or pool up and run the market together.</p>

      {/* The Pot — the flagship group mode */}
      <motion.button
        whileTap={{ scale: 0.98 }}
        onClick={() => openOverlay({ kind: "pot" })}
        className="relative mb-3.5 w-full overflow-hidden rounded-3xl border border-line2 bg-gradient-to-br from-[#2a2410] to-surface p-5 text-left"
      >
        <div className="absolute -right-6 -top-6 h-28 w-28 rounded-full bg-[#f4c445]/15 blur-2xl" />
        <div className="relative flex items-start justify-between">
          <div>
            <div className="flex items-center gap-2">
              <span className="text-[22px]">🍯</span>
              <span className="font-serif text-[22px]">The Pot</span>
              <span className="rounded-full bg-[#f4c445]/15 px-2 py-0.5 text-[10px] font-black uppercase tracking-wider text-gold">Group</span>
            </div>
            <p className="mt-2 max-w-[250px] text-[13px] leading-snug text-muted">
              Pool $100k with your crew. Vote one pick a day, majority rules, climb the school Pot board.
            </p>
            <div className="mt-3 inline-flex items-center gap-1.5 rounded-full bg-surface2 px-2.5 py-1 text-[11px] font-bold text-muted">
              <Users size={12} /> {pot ? `${pot.name} · ${pot.members.length} in` : "Not started"}
            </div>
          </div>
          <ChevronRight className="text-faint" size={20} />
        </div>
      </motion.button>

      <div className="mb-2 mt-5 text-[11px] font-bold uppercase tracking-wider text-faint">1 vs 1</div>

      {/* Quick Call */}
      <motion.button
        whileTap={{ scale: 0.98 }}
        onClick={() => openOverlay({ kind: "quick" })}
        className="relative mb-3.5 overflow-hidden rounded-3xl border border-accent/40 bg-gradient-to-br from-accent/15 to-surface p-5 text-left"
      >
        <div className="absolute -right-6 -top-6 h-28 w-28 rounded-full bg-accent/15 blur-2xl" />
        <div className="relative flex items-start justify-between">
          <div>
            <div className="flex items-center gap-2">
              <Zap className="text-accent" size={22} />
              <span className="font-serif text-[22px]">Quick Call</span>
            </div>
            <p className="mt-2 max-w-[230px] text-[13px] leading-snug text-muted">
              10 setups, 6 seconds each. Same deck for both players. Fastest correct calls win.
            </p>
            <div className="mt-3 inline-flex rounded-full bg-surface2 px-2.5 py-1 text-[11px] font-bold text-muted">
              Record {quickW}–{quickL}
            </div>
          </div>
          <ChevronRight className="text-faint" size={20} />
        </div>
      </motion.button>

      {/* Portfolio */}
      <motion.button
        whileTap={{ scale: 0.98 }}
        onClick={() => openOverlay({ kind: "portfolio-setup" })}
        className="relative overflow-hidden rounded-3xl border border-line2 bg-gradient-to-br from-surface2 to-surface p-5 text-left"
      >
        <div className="relative flex items-start justify-between">
          <div>
            <div className="flex items-center gap-2">
              <BarChart3 className="text-ink" size={22} />
              <span className="font-serif text-[22px]">Portfolio Duel</span>
            </div>
            <p className="mt-2 max-w-[230px] text-[13px] leading-snug text-muted">
              Pick a horizon — 1 Day, Week, or Month. Equal stake, trade freely, highest return takes it.
            </p>
            <div className="mt-3 inline-flex rounded-full bg-surface2 px-2.5 py-1 text-[11px] font-bold text-muted">
              Record {pfW}–{pfL}
            </div>
          </div>
          <ChevronRight className="text-faint" size={20} />
        </div>
      </motion.button>

      <div className="mt-6 rounded-2xl border border-dashed border-line2 p-4">
        <div className="text-[13px] font-bold">How duels spread 🔗</div>
        <p className="mt-1 text-[12.5px] leading-relaxed text-muted">
          Finish a game and you get a challenge link. Whoever opens it plays the identical setup, lands on a head-to-head result,
          and mints their own link to send onward. That&apos;s the loop.
        </p>
      </div>
    </div>
  );
}
