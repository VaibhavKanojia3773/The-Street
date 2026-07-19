"use client";

import { motion } from "framer-motion";
import { Swords, Zap, TrendingUp, ChevronRight, Flame } from "lucide-react";
import { useStore } from "@/store/useStore";
import { useUI } from "@/store/useUI";
import { useBoard } from "@/lib/useBoard";
import { useNow } from "@/lib/useNow";
import { topMovers } from "@/lib/prices";
import { money, moneyShort, pct } from "@/lib/format";
import { TIERS } from "@/lib/tiers";
import { AnimatedNumber, TickerTile, TierBadge } from "@/components/bits";
import { Sparkline } from "@/components/Sparkline";
import { sparkline } from "@/lib/prices";

export function Home() {
  const account = useStore((s) => s.account)!;
  const personalBalance = useStore((s) => s.personalBalance);
  const referralBonus = useStore((s) => s.referralBonus);
  const weekReturn = useStore((s) => s.weekReturn);
  const log = useStore((s) => s.log);
  const openOverlay = useUI((s) => s.openOverlay);
  const setScreen = useUI((s) => s.setScreen);
  const now = useNow();
  const { rank, total, tier, isWolf, nextName, nextGap } = useBoard();
  const aum = personalBalance + referralBonus;
  const movers = topMovers(now).slice(0, 8);
  const t = TIERS[tier];

  return (
    <div className="h-full overflow-y-auto overflow-x-hidden pb-[86px]">
      {/* header */}
      <div className="flex items-center justify-between px-5 pt-[calc(env(safe-area-inset-top)+18px)]">
        <div>
          <div className="text-[13px] text-muted">Welcome back,</div>
          <div className="font-serif text-[22px] leading-tight tracking-tight">{account.name.split(" ")[0]}</div>
        </div>
        <button
          onClick={() => setScreen("profile")}
          className="grid h-11 w-11 place-items-center rounded-full text-[19px] font-black text-accentink"
          style={{ background: `linear-gradient(135deg, ${t.border}, ${t.border}99)`, boxShadow: `0 0 20px ${t.glow}` }}
          aria-label="Profile"
        >
          {t.emoji}
        </button>
      </div>

      {/* balance hero */}
      <div className="px-5 pt-5">
        <motion.div
          initial={{ opacity: 0, y: 10 }}
          animate={{ opacity: 1, y: 0 }}
          className="relative overflow-hidden rounded-3xl border border-line2 bg-gradient-to-b from-surface2 to-surface p-5 shadow-[0_24px_60px_-30px_rgba(56,224,138,0.6)]"
        >
          <div className="absolute -right-8 -top-10 h-40 w-40 rounded-full bg-accent/10 blur-2xl" />
          <div className="relative">
            <div className="flex items-center gap-2 text-[12px] font-semibold uppercase tracking-wider text-faint">
              Personal Balance
              <span className="rounded bg-surface3 px-1.5 py-0.5 text-[10px] font-bold text-muted">SKILL</span>
            </div>
            <AnimatedNumber
              value={personalBalance}
              format={money}
              className="tabular mt-1 block text-[40px] font-black leading-none tracking-tight"
            />
            <div className="mt-3 flex items-center gap-4 text-[12.5px]">
              <span className="text-muted">
                AUM <b className="tabular text-ink">{moneyShort(aum)}</b>
              </span>
              <span className="text-faint">·</span>
              <span className="text-muted">
                This week{" "}
                <b className={`tabular ${weekReturn >= 0 ? "text-up" : "text-down"}`}>{pct(weekReturn)}</b>
              </span>
            </div>
          </div>
        </motion.div>
      </div>

      {/* rank strip */}
      <button
        onClick={() => setScreen("board")}
        className="mx-5 mt-3 flex items-center gap-3 rounded-2xl border border-line bg-surface/60 p-3.5 text-left active:scale-[0.99]"
      >
        <div
          className="grid h-12 w-12 shrink-0 place-items-center rounded-xl text-[24px]"
          style={{ boxShadow: `inset 0 0 0 1.5px ${t.border}55`, background: `${t.border}12` }}
        >
          {t.emoji}
        </div>
        <div className="min-w-0 flex-1">
          <div className="flex items-center gap-2">
            <TierBadge tier={tier} />
            {isWolf && <span className="text-[11px] font-bold text-wolf">👑 Wolf</span>}
          </div>
          <div className="mt-1 text-[12.5px] text-muted">
            {isWolf ? (
              <>You rule <b className="text-ink">{account.school}</b> this week 🐺</>
            ) : nextName ? (
              <>#{rank} of {total} · <b className="text-ink">{pct(nextGap)}</b> behind {nextName.split(" ")[0]}</>
            ) : (
              <>#{rank} of {total} at {account.school}</>
            )}
          </div>
        </div>
        <ChevronRight size={18} className="text-faint" />
      </button>

      {/* primary actions */}
      <div className="grid grid-cols-2 gap-3 px-5 pt-4">
        <motion.button
          whileTap={{ scale: 0.97 }}
          onClick={() => openOverlay({ kind: "quick" })}
          className="relative min-w-0 overflow-hidden rounded-2xl border border-accent/40 bg-accent/12 p-4 text-left"
        >
          <Zap className="text-accent" size={22} />
          <div className="mt-2 text-[15px] font-extrabold">Quick Call</div>
          <div className="text-[11.5px] text-muted">10 calls · 6s each</div>
        </motion.button>
        <motion.button
          whileTap={{ scale: 0.97 }}
          onClick={() => setScreen("play")}
          className="relative min-w-0 overflow-hidden rounded-2xl border border-line2 bg-surface2 p-4 text-left"
        >
          <Swords className="text-ink" size={22} />
          <div className="mt-2 text-[15px] font-extrabold">Duel a friend</div>
          <div className="text-[11.5px] text-muted">Quick or Portfolio</div>
        </motion.button>
      </div>

      {/* market strip */}
      <div className="mt-6 flex items-center justify-between px-5">
        <h3 className="flex items-center gap-1.5 text-[15px] font-bold">
          <TrendingUp size={16} className="text-accent" /> Live movers
        </h3>
        <button onClick={() => setScreen("play")} className="text-[12px] font-semibold text-accent">
          Trade →
        </button>
      </div>
      <div className="no-scrollbar mt-3 flex gap-2.5 overflow-x-auto px-5 pb-1">
        {movers.map((q) => {
          const up = q.changePct >= 0;
          return (
            <div key={q.symbol} className="w-[132px] shrink-0 rounded-2xl border border-line bg-surface/60 p-3">
              <div className="flex items-center gap-2">
                <TickerTile symbol={q.symbol} size={30} />
                <div className="text-[13px] font-extrabold">{q.symbol}</div>
              </div>
              <Sparkline points={sparkline(q.symbol, 20, now)} up={up} className="mt-2 h-8 w-full" fill />
              <div className="mt-1.5 flex items-center justify-between">
                <span className="tabular text-[12px] font-bold">{money(q.price)}</span>
                <span className={`tabular text-[11px] font-extrabold ${up ? "text-up" : "text-down"}`}>{pct(q.changePct)}</span>
              </div>
            </div>
          );
        })}
      </div>

      {/* recent duels */}
      <div className="mt-6 px-5">
        <h3 className="flex items-center gap-1.5 text-[15px] font-bold">
          <Flame size={16} className="text-accent" /> Recent duels
        </h3>
        {log.length === 0 ? (
          <div className="mt-3 rounded-2xl border border-dashed border-line2 p-5 text-center text-[13px] text-muted">
            No duels yet. Call out a friend and start the beef 🥊
          </div>
        ) : (
          <div className="mt-3 space-y-2">
            {log.slice(0, 5).map((d) => (
              <div key={d.id} className="flex items-center gap-3 rounded-xl border border-line bg-surface/50 px-3.5 py-3">
                <span className={`grid h-8 w-8 place-items-center rounded-full text-[13px] ${d.won ? "bg-up/15 text-up" : "bg-down/15 text-down"}`}>
                  {d.won ? "W" : "L"}
                </span>
                <div className="min-w-0 flex-1">
                  <div className="text-[13px] font-semibold">
                    {d.won ? "Beat" : "Lost to"} {d.opponent}
                  </div>
                  <div className="text-[11.5px] text-muted">
                    {d.kind === "quick" ? "Quick Call" : "Portfolio"} · {d.detail}
                  </div>
                </div>
                {d.won && (
                  <button
                    onClick={() => openOverlay({ kind: "share", card: true })}
                    className="rounded-full border border-line2 px-2.5 py-1 text-[11px] font-bold text-accent"
                  >
                    Card
                  </button>
                )}
              </div>
            ))}
          </div>
        )}
      </div>
    </div>
  );
}
