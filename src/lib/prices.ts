// ============================================================
// Price engine.
//
// For the demo, prices are DETERMINISTICALLY SIMULATED from a seed of
// (symbol + day) so every client agrees on the same "live" price with zero
// backend — the board genuinely moves minute-to-minute in real time, and a
// reload lands on the identical value. This is the right call for a mock game
// (see the-street/GAME.md §6): 15-20min-delayed real data would be invisible
// over 1-day / 1-week / 1-month horizons anyway.
//
// The `PriceSource` interface below is the adapter seam: a real Finnhub /
// Twelve Data poller drops in here (server-side, one poller for the whole fixed
// universe → free tier is plenty) without touching any UI code.
// ============================================================

import { BY_SYMBOL, UNIVERSE, type Ticker } from "./universe";
import { hashSeed, mulberry32 } from "./rng";

const DAY_MS = 86_400_000;

function smoothstep(a: number, b: number, t: number) {
  const k = t * t * (3 - 2 * t);
  return a + (b - a) * k;
}

/** seeded random-walk anchors interpolated into a smooth intraday path in [0,1] → multiplier */
function pathValue(t: Ticker, dayIndex: number, frac: number): number {
  const seed = hashSeed(`${t.symbol}:${dayIndex}`);
  const rnd = mulberry32(seed);
  const ANCHORS = 40;
  // build cumulative seeded walk
  const steps: number[] = [0];
  let cum = 0;
  for (let i = 1; i <= ANCHORS; i++) {
    const shock = (rnd() - 0.5) * 2 * t.vol; // per-anchor move
    cum += shock + (t.drift / ANCHORS) * 0.6;
    steps.push(cum);
  }
  const x = Math.max(0, Math.min(0.999999, frac)) * ANCHORS;
  const i = Math.floor(x);
  return 1 + smoothstep(steps[i], steps[i + 1], x - i);
}

/** absolute price for a symbol at a given wall-clock time (default: now) */
export function priceAt(symbol: string, atMs = Date.now()): number {
  const t = BY_SYMBOL[symbol];
  if (!t) return 0;
  const dayIndex = Math.floor(atMs / DAY_MS);
  const frac = (atMs % DAY_MS) / DAY_MS;
  return +(t.base * pathValue(t, dayIndex, frac)).toFixed(2);
}

/** previous close = end of yesterday's path */
export function prevClose(symbol: string, atMs = Date.now()): number {
  const t = BY_SYMBOL[symbol];
  if (!t) return 0;
  const dayIndex = Math.floor(atMs / DAY_MS) - 1;
  return +(t.base * pathValue(t, dayIndex, 0.999)).toFixed(2);
}

export interface Quote {
  symbol: string;
  price: number;
  prevClose: number;
  changePct: number;
}

export function quote(symbol: string, atMs = Date.now()): Quote {
  const price = priceAt(symbol, atMs);
  const pc = prevClose(symbol, atMs);
  return { symbol, price, prevClose: pc, changePct: pc ? ((price - pc) / pc) * 100 : 0 };
}

export function allQuotes(atMs = Date.now()): Quote[] {
  return UNIVERSE.map((t) => quote(t.symbol, atMs));
}

/** intraday sparkline: N points across today up to `atMs` */
export function sparkline(symbol: string, points = 24, atMs = Date.now()): number[] {
  const dayStart = Math.floor(atMs / DAY_MS) * DAY_MS;
  const span = atMs - dayStart || 1;
  const out: number[] = [];
  for (let i = 0; i < points; i++) {
    out.push(priceAt(symbol, dayStart + (span * i) / (points - 1)));
  }
  return out;
}

/** multi-day close series ending today — used for Week / Month duel charts */
export function closeSeries(symbol: string, days: number, atMs = Date.now()): number[] {
  const out: number[] = [];
  for (let d = days - 1; d >= 1; d--) {
    const t = atMs - d * DAY_MS;
    out.push(priceAt(symbol, Math.floor(t / DAY_MS) * DAY_MS + DAY_MS * 0.999));
  }
  out.push(priceAt(symbol, atMs));
  return out;
}

// ---- categorized "what's hot" views for the Explore basket picker ----
export function topMovers(atMs = Date.now()): Quote[] {
  return allQuotes(atMs)
    .slice()
    .sort((a, b) => Math.abs(b.changePct) - Math.abs(a.changePct));
}
export function topGainers(atMs = Date.now()): Quote[] {
  return allQuotes(atMs).sort((a, b) => b.changePct - a.changePct);
}
export function topLosers(atMs = Date.now()): Quote[] {
  return allQuotes(atMs).sort((a, b) => a.changePct - b.changePct);
}

// ---- adapter seam (documented, not wired for the demo) ----
export interface PriceSource {
  getQuotes(symbols: string[]): Promise<Record<string, { price: number; prevClose: number }>>;
}

export const SimulatedSource: PriceSource = {
  async getQuotes(symbols) {
    const now = Date.now();
    return Object.fromEntries(
      symbols.map((s) => [s, { price: priceAt(s, now), prevClose: prevClose(s, now) }]),
    );
  },
};
// A real source (server-side) would implement the same interface, e.g.:
//   export const FinnhubSource: PriceSource = { async getQuotes(symbols) { /* one poll, cache */ } }
// and the app would read from a KV/Postgres cache the poller writes to.
