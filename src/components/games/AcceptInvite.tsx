"use client";

import { motion } from "framer-motion";
import { X } from "lucide-react";
import { useStore, type PortfolioDuel } from "@/store/useStore";
import { useUI, type Invite } from "@/store/useUI";
import { uid, hashSeed, mulberry32 } from "@/lib/rng";
import { moneyShort } from "@/lib/format";

const STAKES = { "1D": 10_000, "1W": 25_000, "1M": 50_000 } as const;

export function AcceptInvite({ invite }: { invite: Invite }) {
  const startPortfolio = useStore((s) => s.startPortfolioDuel);
  const { openOverlay, closeOverlay, setPendingInvite } = useUI();

  function accept() {
    setPendingInvite(null);
    if (invite.mode === "quick") {
      openOverlay({
        kind: "quick",
        challenge: { by: invite.by, score: invite.score ?? 6, avg: invite.avg ?? 3, seed: invite.seed },
      });
    } else {
      const horizon = invite.horizon ?? "1D";
      const rnd = mulberry32(hashSeed(invite.seed + invite.by));
      const stake = STAKES[horizon];
      const duel: PortfolioDuel = {
        id: uid(8),
        horizon,
        opponent: invite.by,
        startedAt: Date.now(),
        endsAt: Date.now() + (horizon === "1D" ? 86400000 : horizon === "1W" ? 7 * 86400000 : 30 * 86400000),
        stake,
        positions: [],
        cash: stake,
        oppReturn: +((rnd() - 0.4) * (horizon === "1D" ? 4 : horizon === "1W" ? 8 : 15) * 1.5).toFixed(2),
        resolved: false,
      };
      startPortfolio(duel);
      openOverlay({ kind: "portfolio-live" });
    }
  }

  function decline() {
    setPendingInvite(null);
    closeOverlay();
  }

  return (
    <motion.div
      initial={{ opacity: 0 }}
      animate={{ opacity: 1 }}
      exit={{ opacity: 0 }}
      className="absolute inset-0 z-[85] flex items-end bg-black/70 backdrop-blur-sm"
    >
      <motion.div
        initial={{ y: 40, opacity: 0 }}
        animate={{ y: 0, opacity: 1 }}
        className="w-full rounded-t-3xl border border-b-0 border-line2 bg-surface p-6 pb-[calc(env(safe-area-inset-bottom)+22px)]"
      >
        <div className="mx-auto mb-4 h-1 w-10 rounded-full bg-line2" />
        <div className="text-center">
          <div className="text-[52px]">🥊</div>
          <h2 className="mt-1 font-serif text-[24px] tracking-tight">{invite.by} challenged you</h2>
          <p className="mt-1.5 text-[13.5px] text-muted">
            {invite.mode === "quick"
              ? `Quick Call duel — they scored ${invite.score}/10. Same 10 setups. Beat their score.`
              : `${invite.horizon} Portfolio Duel — equal stake of ${moneyShort(STAKES[invite.horizon ?? "1D"])}. Highest return wins.`}
          </p>
        </div>
        <button
          onClick={accept}
          className="mt-6 w-full rounded-2xl bg-accent py-4 text-[16px] font-extrabold text-accentink shadow-[0_14px_40px_-10px_rgba(56,224,138,0.6)] active:scale-[0.98]"
        >
          Accept the duel
        </button>
        <button onClick={decline} className="mt-2 flex w-full items-center justify-center gap-1 py-2 text-[13px] font-semibold text-faint">
          <X size={14} /> Maybe later
        </button>
      </motion.div>
    </motion.div>
  );
}
