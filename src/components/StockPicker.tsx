"use client";

import { useState } from "react";
import { Plus, Minus, Search, Check } from "lucide-react";
import { topMovers, topGainers, topLosers, allQuotes, sparkline, quote, type Quote } from "@/lib/prices";
import { UNIVERSE } from "@/lib/universe";
import { VIRAL, viralFor, sourceMeta } from "@/lib/viral";
import { money, pct } from "@/lib/format";
import { TickerTile } from "@/components/bits";
import { Sparkline } from "@/components/Sparkline";

export type PickerCat = "movers" | "highs" | "lows" | "viral" | "all";

const CATS: { id: PickerCat; label: string }[] = [
  { id: "movers", label: "🔥 Movers" },
  { id: "highs", label: "📈 Highs" },
  { id: "lows", label: "📉 Lows" },
  { id: "viral", label: "🌊 Viral" },
  { id: "all", label: "All" },
];

interface StockPickerProps {
  now: number;
  mode: "trade" | "pick";
  positions?: { symbol: string; shares: number }[];
  cash?: number;
  disabled?: boolean;
  selected?: string | null;
  onBuy?(symbol: string, price: number): void;
  onSell?(symbol: string, price: number): void;
  onPick?(symbol: string, price: number): void;
}

export function StockPicker({ now, mode, positions = [], cash = Infinity, disabled = false, selected, onBuy, onSell, onPick }: StockPickerProps) {
  const [cat, setCat] = useState<PickerCat>("movers");
  const [q, setQ] = useState("");

  const list: Quote[] = (() => {
    if (q.trim()) {
      const needle = q.toLowerCase();
      return allQuotes(now)
        .filter((x) => {
          const u = UNIVERSE.find((t) => t.symbol === x.symbol)!;
          return x.symbol.toLowerCase().includes(needle) || u.name.toLowerCase().includes(needle);
        })
        .slice(0, 30);
    }
    if (cat === "viral") return VIRAL.map((v) => quote(v.symbol, now));
    if (cat === "highs") return topGainers(now).slice(0, 14);
    if (cat === "lows") return topLosers(now).slice(0, 14);
    if (cat === "all") return allQuotes(now);
    return topMovers(now).slice(0, 14);
  })();

  return (
    <div className="flex min-h-0 flex-1 flex-col">
      {/* category chips */}
      <div className="no-scrollbar flex gap-2 overflow-x-auto px-1 pb-0.5">
        {CATS.map((c) => (
          <button
            key={c.id}
            onClick={() => {
              setCat(c.id);
              setQ("");
            }}
            className={`shrink-0 rounded-full px-3 py-1.5 text-[12px] font-bold transition ${
              cat === c.id && !q ? "bg-accent text-accentink" : "bg-surface2 text-muted"
            }`}
          >
            {c.label}
          </button>
        ))}
      </div>

      <div className="mt-2 flex items-center gap-2 rounded-xl border border-line bg-surface/50 px-3 py-2">
        <Search size={15} className="text-faint" />
        <input
          value={q}
          onChange={(e) => setQ(e.target.value)}
          placeholder="Search any ticker…"
          className="w-full bg-transparent text-[13px] outline-none placeholder:text-faint"
        />
      </div>

      <div className="mt-2.5 min-h-0 flex-1 space-y-2 overflow-y-auto pb-2">
        {list.map((qt) => {
          const up = qt.changePct >= 0;
          const pos = positions.find((p) => p.symbol === qt.symbol);
          const viral = cat === "viral" && !q ? viralFor(qt.symbol) : undefined;
          const isSelected = selected === qt.symbol;
          const canBuy = cash >= qt.price && !disabled;

          return (
            <div
              key={qt.symbol}
              className={`rounded-2xl border p-2.5 transition ${
                isSelected ? "border-accent bg-accent/10" : "border-line bg-surface/50"
              }`}
            >
              <div className="flex items-center gap-3">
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

                {!viral && <Sparkline points={sparkline(qt.symbol, 16, now)} up={up} className="h-7 w-16" />}

                {mode === "trade" ? (
                  <div className="flex items-center gap-1.5">
                    {pos && onSell && (
                      <button
                        onClick={() => onSell(qt.symbol, qt.price)}
                        className="grid h-9 w-9 place-items-center rounded-xl border border-line2 bg-surface2 text-down active:scale-95"
                        aria-label={`Sell ${qt.symbol}`}
                      >
                        <Minus size={17} />
                      </button>
                    )}
                    <button
                      disabled={!canBuy}
                      onClick={() => onBuy?.(qt.symbol, qt.price)}
                      className="grid h-9 w-9 place-items-center rounded-xl bg-accent text-accentink active:scale-95 disabled:opacity-30"
                      aria-label={`Buy ${qt.symbol}`}
                    >
                      <Plus size={17} strokeWidth={2.6} />
                    </button>
                  </div>
                ) : (
                  <button
                    onClick={() => onPick?.(qt.symbol, qt.price)}
                    disabled={disabled}
                    className={`grid h-9 w-9 place-items-center rounded-full transition active:scale-95 disabled:opacity-40 ${
                      isSelected ? "bg-accent text-accentink" : "border border-line2 bg-surface2 text-muted"
                    }`}
                    aria-label={`Pick ${qt.symbol}`}
                  >
                    {isSelected ? <Check size={17} strokeWidth={3} /> : <Plus size={17} />}
                  </button>
                )}
              </div>

              {viral && (
                <div className="mt-2 flex items-start gap-2 rounded-xl bg-bg2/60 px-2.5 py-2">
                  <span className="text-[13px]">{sourceMeta(viral.source).icon}</span>
                  <div className="min-w-0">
                    <span className="mr-1.5 rounded bg-surface3 px-1.5 py-0.5 text-[9.5px] font-bold uppercase tracking-wide text-muted">
                      {viral.badge}
                    </span>
                    <span className="text-[11.5px] leading-snug text-muted">{viral.headline}</span>
                  </div>
                </div>
              )}
            </div>
          );
        })}
        {list.length === 0 && <div className="py-6 text-center text-[13px] text-muted">No tickers match “{q}”.</div>}
      </div>
    </div>
  );
}
