"use client";

import { useState } from "react";
import { motion } from "framer-motion";
import { X, ArrowRight, Clock } from "lucide-react";
import { useStore, type PortfolioDuel } from "@/store/useStore";
import { useUI, encodeInvite } from "@/store/useUI";
import { uid, hashSeed, mulberry32 } from "@/lib/rng";
import { moneyShort } from "@/lib/format";
import { copyChallenge } from "@/lib/share";
import { toast } from "@/components/Toaster";

const HORIZONS = [
  { id: "1D" as const, label: "1 Day", stake: 10_000, ms: 86_400_000, vol: 4, desc: "Fast. Intraday scalps." },
  { id: "1W" as const, label: "1 Week", stake: 25_000, ms: 7 * 86_400_000, vol: 8, desc: "Swing it. Ride the news." },
  { id: "1M" as const, label: "1 Month", stake: 50_000, ms: 30 * 86_400_000, vol: 15, desc: "Conviction. Build a book." },
];

const RIVALS = ["Maya Chen", "Dev Patel", "Sarah Okafor", "Marcus Silva", "Priya Kaur", "Jordan Reyes"];

export function PortfolioSetup() {
  const account = useStore((s) => s.account)!;
  const start = useStore((s) => s.startPortfolioDuel);
  const { openOverlay, closeOverlay } = useUI();
  const [horizon, setHorizon] = useState<"1D" | "1W" | "1M">("1D");
  const h = HORIZONS.find((x) => x.id === horizon)!;

  function launch(opponent: string, fromInvite = false) {
    const rnd = mulberry32(hashSeed(`${opponent}:${horizon}:${Date.now()}`));
    const oppReturn = fromInvite ? 0 : +((rnd() - 0.42) * h.vol * 1.6).toFixed(2);
    const duel: PortfolioDuel = {
      id: uid(8),
      horizon,
      opponent,
      startedAt: Date.now(),
      endsAt: Date.now() + h.ms,
      stake: h.stake,
      positions: [],
      cash: h.stake,
      oppReturn,
      resolved: false,
    };
    start(duel);
    openOverlay({ kind: "portfolio-live" });
  }

  return (
    <motion.div
      initial={{ y: "100%" }}
      animate={{ y: 0 }}
      exit={{ y: "100%" }}
      transition={{ type: "spring", stiffness: 320, damping: 34 }}
      className="app-backdrop absolute inset-0 z-[80] flex flex-col"
    >
      <div className="flex items-center gap-3 px-4 pt-[calc(env(safe-area-inset-top)+14px)]">
        <button onClick={closeOverlay} className="grid h-9 w-9 place-items-center rounded-full bg-surface2 text-muted" aria-label="Exit">
          <X size={18} />
        </button>
        <div className="font-serif text-[17px]">📊 Portfolio Duel</div>
      </div>

      <div className="min-h-0 flex-1 overflow-y-auto px-5 pb-6 pt-4">
        <h2 className="font-serif text-[26px] tracking-tight">Pick your horizon</h2>
        <p className="mb-4 mt-1 text-[13px] text-muted">
          Both traders get the same stake and trade freely until it closes. Highest return wins.
        </p>

        <div className="space-y-2.5">
          {HORIZONS.map((opt) => {
            const active = horizon === opt.id;
            return (
              <button
                key={opt.id}
                onClick={() => setHorizon(opt.id)}
                className={`flex w-full items-center gap-3 rounded-2xl border p-4 text-left transition ${
                  active ? "border-accent bg-accent/10" : "border-line bg-surface/50"
                }`}
              >
                <div className={`grid h-11 w-11 place-items-center rounded-xl ${active ? "bg-accent/20" : "bg-surface2"}`}>
                  <Clock size={20} className={active ? "text-accent" : "text-muted"} />
                </div>
                <div className="flex-1">
                  <div className="text-[16px] font-extrabold">{opt.label}</div>
                  <div className="text-[12px] text-muted">{opt.desc}</div>
                </div>
                <div className="text-right">
                  <div className="text-[10px] font-bold uppercase tracking-wider text-faint">Stake</div>
                  <div className="tabular text-[15px] font-extrabold text-accent">{moneyShort(opt.stake)}</div>
                </div>
              </button>
            );
          })}
        </div>

        <div className="mt-6">
          <div className="mb-2 text-[11px] font-bold uppercase tracking-wider text-faint">Challenge</div>
          <button
            onClick={() => launch(RIVALS[Math.floor(Math.random() * RIVALS.length)])}
            className="flex w-full items-center justify-center gap-2 rounded-2xl bg-accent py-4 text-[15px] font-extrabold text-accentink shadow-[0_14px_40px_-10px_rgba(56,224,138,0.6)] active:scale-[0.98]"
          >
            Quick match a rival <ArrowRight size={18} strokeWidth={2.6} />
          </button>
          <button
            onClick={async () => {
              const link = encodeInvite({ by: account.name.split(" ")[0], mode: "portfolio", horizon, seed: uid(6) });
              await copyChallenge(link, `${account.name.split(" ")[0]} challenged you to a ${horizon} Portfolio Duel on The Street 📊`);
              toast("Challenge link copied — send it to a friend", "🔗");
              launch("Your friend", true);
            }}
            className="mt-2.5 w-full rounded-2xl border border-line2 bg-surface2 py-4 text-[15px] font-extrabold active:scale-[0.98]"
          >
            🔗 Challenge a specific friend
          </button>
          <p className="mt-3 text-center text-[11px] text-faint">
            Mock money · prices simulated for the demo · not investment advice
          </p>
        </div>
      </div>
    </motion.div>
  );
}
