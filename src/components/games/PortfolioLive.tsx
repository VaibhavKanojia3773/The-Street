"use client";

import { useMemo } from "react";
import { motion } from "framer-motion";
import { X, Flag } from "lucide-react";
import { useStore } from "@/store/useStore";
import { useUI } from "@/store/useUI";
import { useNow } from "@/lib/useNow";
import { priceAt } from "@/lib/prices";
import { money, moneyShort, pct } from "@/lib/format";
import { TickerTile } from "@/components/bits";
import { StockPicker } from "@/components/StockPicker";
import { PortfolioResult } from "./PortfolioResult";

export function PortfolioLive() {
  const duel = useStore((s) => s.activeDuel);
  const trade = useStore((s) => s.tradeInDuel);
  const resolve = useStore((s) => s.resolvePortfolioDuel);
  const closeOverlay = useUI((s) => s.closeOverlay);
  const now = useNow(2500);

  const positionsValue = useMemo(() => {
    if (!duel) return 0;
    return duel.positions.reduce((a, p) => a + p.shares * priceAt(p.symbol, now), 0);
  }, [duel, now]);

  if (!duel) return null;
  if (duel.resolved) return <PortfolioResult />;

  const equity = duel.cash + positionsValue;
  const ret = ((equity - duel.stake) / duel.stake) * 100;
  const closed = now >= duel.endsAt;

  function endDuel() {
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

      {/* holdings strip */}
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

      {/* explore-style picker */}
      <div className="mt-3 flex min-h-0 flex-1 flex-col px-5">
        <StockPicker
          now={now}
          mode="trade"
          positions={duel.positions}
          cash={duel.cash}
          disabled={closed}
          onBuy={(s, price) => trade(s, 1, price)}
          onSell={(s, price) => trade(s, -1, price)}
        />
      </div>

      {/* resolve bar */}
      <div className="glass border-t border-line px-5 pb-[calc(env(safe-area-inset-bottom)+14px)] pt-3">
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
