"use client";

import { useMemo, useState } from "react";
import { motion } from "framer-motion";
import { X, Plus, Minus, Flag, Search } from "lucide-react";
import { useStore } from "@/store/useStore";
import { useUI } from "@/store/useUI";
import { useNow } from "@/lib/useNow";
import { priceAt, topGainers, topLosers, topMovers, allQuotes, sparkline } from "@/lib/prices";
import { UNIVERSE } from "@/lib/universe";
import { money, moneyShort, pct } from "@/lib/format";
import { TickerTile } from "@/components/bits";
import { Sparkline } from "@/components/Sparkline";
import { PortfolioResult } from "./PortfolioResult";

type Cat = "movers" | "gainers" | "losers" | "all";

export function PortfolioLive() {
  const duel = useStore((s) => s.activeDuel);
  const trade = useStore((s) => s.tradeInDuel);
  const resolve = useStore((s) => s.resolvePortfolioDuel);
  const closeOverlay = useUI((s) => s.closeOverlay);
  const now = useNow(2500);
  const [cat, setCat] = useState<Cat>("movers");
  const [q, setQ] = useState("");

  const positionsValue = useMemo(() => {
    if (!duel) return 0;
    return duel.positions.reduce((a, p) => a + p.shares * priceAt(p.symbol, now), 0);
  }, [duel, now]);

  if (!duel) return null;
  if (duel.resolved) return <PortfolioResult />;

  const equity = duel.cash + positionsValue;
  const ret = ((equity - duel.stake) / duel.stake) * 100;
  const closed = now >= duel.endsAt;

  const list = (() => {
    let base =
      cat === "gainers" ? topGainers(now) : cat === "losers" ? topLosers(now) : cat === "all" ? allQuotes(now) : topMovers(now);
    if (q.trim()) {
      const needle = q.toLowerCase();
      base = base.filter((x) => {
        const u = UNIVERSE.find((t) => t.symbol === x.symbol)!;
        return x.symbol.toLowerCase().includes(needle) || u.name.toLowerCase().includes(needle);
      });
    }
    return base.slice(0, cat === "all" || q ? 30 : 12);
  })();

  function endDuel() {
    // resolve at horizon close using the deterministic simulator (demo fast-forward)
    const finalVal = duel!.positions.reduce((a, p) => a + p.shares * priceAt(p.symbol, duel!.endsAt), 0);
    const finalEquity = duel!.cash + finalVal;
    const yourReturn = +(((finalEquity - duel!.stake) / duel!.stake) * 100).toFixed(2);
    resolve(yourReturn);
  }

  return (
    <motion.div
      initial={{ y: "100%" }}
      animate={{ y: 0 }}
      exit={{ y: "100%" }}
      transition={{ type: "spring", stiffness: 320, damping: 34 }}
      className="app-backdrop absolute inset-0 z-[80] flex flex-col"
    >
      {/* header */}
      <div className="flex items-center gap-3 px-4 pt-[calc(env(safe-area-inset-top)+14px)]">
        <button onClick={closeOverlay} className="grid h-9 w-9 place-items-center rounded-full bg-surface2 text-muted" aria-label="Minimize">
          <X size={18} />
        </button>
        <div className="font-serif text-[16px]">📊 {duel.horizon} Duel vs {duel.opponent}</div>
      </div>

      {/* equity ticker */}
      <div className="px-5 pt-3">
        <div className="rounded-2xl border border-line2 bg-gradient-to-b from-surface2 to-surface p-4">
          <div className="flex items-end justify-between">
            <div>
              <div className="text-[11px] font-bold uppercase tracking-wider text-faint">Your equity</div>
              <div className="tabular text-[30px] font-black leading-none">{money(equity)}</div>
            </div>
            <div className={`tabular rounded-lg px-2.5 py-1.5 text-[15px] font-extrabold ${ret >= 0 ? "bg-up/15 text-up" : "bg-down/15 text-down"}`}>
              {pct(ret)}
            </div>
          </div>
          <div className="mt-3 flex items-center gap-4 text-[12px] text-muted">
            <span>Cash <b className="tabular text-ink">{moneyShort(duel.cash)}</b></span>
            <span>Positions <b className="tabular text-ink">{duel.positions.length}</b></span>
            <span className="ml-auto">{closed ? "Market closed" : "Trading open"}</span>
          </div>
        </div>
      </div>

      {/* holdings */}
      {duel.positions.length > 0 && (
        <div className="no-scrollbar mt-3 flex gap-2 overflow-x-auto px-5">
          {duel.positions.map((p) => {
            const price = priceAt(p.symbol, now);
            const pl = ((price - p.avgCost) / p.avgCost) * 100;
            return (
              <div key={p.symbol} className="flex shrink-0 items-center gap-2 rounded-xl border border-line bg-surface/60 px-2.5 py-1.5">
                <TickerTile symbol={p.symbol} size={22} />
                <div>
                  <div className="text-[11.5px] font-bold leading-none">{p.symbol}</div>
                  <div className={`tabular text-[10px] font-bold ${pl >= 0 ? "text-up" : "text-down"}`}>{pct(pl)}</div>
                </div>
              </div>
            );
          })}
        </div>
      )}

      {/* explore card picker */}
      <div className="mt-3 flex items-center gap-2 px-5">
        {(["movers", "gainers", "losers", "all"] as Cat[]).map((c) => (
          <button
            key={c}
            onClick={() => setCat(c)}
            className={`rounded-full px-3 py-1.5 text-[12px] font-bold capitalize transition ${
              cat === c ? "bg-accent text-accentink" : "bg-surface2 text-muted"
            }`}
          >
            {c === "movers" ? "🔥 Movers" : c === "gainers" ? "📈 Gainers" : c === "losers" ? "📉 Losers" : "All"}
          </button>
        ))}
      </div>
      <div className="mt-2.5 flex items-center gap-2 rounded-xl border border-line bg-surface/50 px-3 py-2 mx-5">
        <Search size={15} className="text-faint" />
        <input
          value={q}
          onChange={(e) => setQ(e.target.value)}
          placeholder="Search ticker…"
          className="w-full bg-transparent text-[13px] outline-none placeholder:text-faint"
        />
      </div>

      <div className="min-h-0 flex-1 overflow-y-auto px-5 pb-40 pt-3">
        <div className="space-y-2">
          {list.map((qt) => {
            const up = qt.changePct >= 0;
            const pos = duel.positions.find((p) => p.symbol === qt.symbol);
            const canBuy = duel.cash >= qt.price && !closed;
            return (
              <div key={qt.symbol} className="flex items-center gap-3 rounded-2xl border border-line bg-surface/50 p-2.5">
                <TickerTile symbol={qt.symbol} size={40} />
                <div className="min-w-0 flex-1">
                  <div className="flex items-center gap-1.5">
                    <span className="text-[14px] font-extrabold">{qt.symbol}</span>
                    {pos && <span className="rounded bg-accent/15 px-1.5 text-[10px] font-bold text-accent">{pos.shares.toFixed(1)}</span>}
                  </div>
                  <div className="tabular text-[11.5px] text-muted">
                    {money(qt.price)} <span className={up ? "text-up" : "text-down"}>{pct(qt.changePct)}</span>
                  </div>
                </div>
                <Sparkline points={sparkline(qt.symbol, 16, now)} up={up} className="h-7 w-16" />
                <div className="flex items-center gap-1.5">
                  {pos && (
                    <button
                      onClick={() => trade(qt.symbol, -1, qt.price)}
                      className="grid h-9 w-9 place-items-center rounded-xl border border-line2 bg-surface2 text-down active:scale-95"
                      aria-label={`Sell ${qt.symbol}`}
                    >
                      <Minus size={17} />
                    </button>
                  )}
                  <button
                    disabled={!canBuy}
                    onClick={() => trade(qt.symbol, 1, qt.price)}
                    className="grid h-9 w-9 place-items-center rounded-xl bg-accent text-accentink active:scale-95 disabled:opacity-30"
                    aria-label={`Buy ${qt.symbol}`}
                  >
                    <Plus size={17} strokeWidth={2.6} />
                  </button>
                </div>
              </div>
            );
          })}
        </div>
      </div>

      {/* resolve bar */}
      <div className="glass absolute inset-x-0 bottom-0 border-t border-line px-5 pb-[calc(env(safe-area-inset-bottom)+14px)] pt-3">
        <button
          onClick={endDuel}
          className="flex w-full items-center justify-center gap-2 rounded-2xl bg-ink py-3.5 text-[15px] font-extrabold text-bg active:scale-[0.98]"
        >
          <Flag size={17} /> {closed ? "See the result" : "Lock in & skip to close"}
        </button>
        <p className="pt-1.5 text-center text-[10.5px] text-faint">
          Demo fast-forwards to {duel.horizon} close · real duels run the full window
        </p>
      </div>
    </motion.div>
  );
}
