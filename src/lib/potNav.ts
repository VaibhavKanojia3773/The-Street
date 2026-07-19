import { priceAt } from "./prices";
import type { Pot } from "@/store/usePot";

export function potNav(pot: Pot, atMs = Date.now()): number {
  const held = pot.holdings.reduce((a, h) => a + h.shares * priceAt(h.symbol, atMs), 0);
  return +(pot.cash + held).toFixed(2);
}

export function potReturn(pot: Pot, atMs = Date.now()): number {
  const base = pot.navHistory[0] || 1;
  return ((potNav(pot, atMs) - base) / base) * 100;
}
