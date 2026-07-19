"use client";

import { create } from "zustand";
import { persist } from "zustand/middleware";
import { uid } from "@/lib/rng";

export interface Position {
  symbol: string;
  shares: number;
  avgCost: number;
}

export interface PortfolioDuel {
  id: string;
  horizon: "1D" | "1W" | "1M";
  opponent: string; // name
  startedAt: number;
  endsAt: number;
  stake: number;
  positions: Position[];
  cash: number; // uninvested stake
  oppReturn: number; // locked opponent target %, revealed at end
  resolved: boolean;
  youWon?: boolean;
  yourReturn?: number;
}

export interface DuelResultLog {
  id: string;
  kind: "quick" | "portfolio";
  opponent: string;
  won: boolean;
  detail: string; // e.g. "8/10 vs 5/10" or "+6.2% vs +2.1%"
  at: number;
}

export interface Account {
  id: string;
  name: string;
  handle: string;
  email: string;
  school: string;
  createdAt: number;
}

interface State {
  account: Account | null;
  personalBalance: number; // skill currency
  referralBonus: number; // AUM-only currency
  referrals: number;
  weekReturn: number; // your % return this week (skill ladder input)
  quickWins: number;
  quickLosses: number;
  portfolioWins: number;
  portfolioLosses: number;
  log: DuelResultLog[];
  activeDuel: PortfolioDuel | null;

  // actions
  signIn(a: Omit<Account, "id" | "handle" | "createdAt"> & { handle?: string }): void;
  signOut(): void;
  addReferral(): void;
  recordQuick(won: boolean, detail: string, opponent: string, deltaReturn: number): void;
  startPortfolioDuel(d: PortfolioDuel): void;
  tradeInDuel(symbol: string, deltaShares: number, price: number): void;
  resolvePortfolioDuel(yourReturn: number): void;
  clearActiveDuel(): void;
}

export const START_BALANCE = 10_000;
export const REFERRAL_INVITER = 10_000;

function makeHandle(name: string): string {
  const base = name.trim().toLowerCase().replace(/[^a-z0-9]+/g, ".").replace(/^\.|\.$/g, "");
  return "@" + (base || "trader") + "." + uid(3);
}

export const useStore = create<State>()(
  persist(
    (set) => ({
      account: null,
      personalBalance: START_BALANCE,
      referralBonus: 0,
      referrals: 0,
      weekReturn: 0,
      quickWins: 0,
      quickLosses: 0,
      portfolioWins: 0,
      portfolioLosses: 0,
      log: [],
      activeDuel: null,

      signIn: (a) =>
        set({
          account: {
            id: uid(10),
            name: a.name,
            handle: a.handle ?? makeHandle(a.name),
            email: a.email,
            school: a.school,
            createdAt: Date.now(),
          },
          // invitees start richer (referral activation handled by inviter separately in a real backend)
          personalBalance: START_BALANCE,
        }),

      signOut: () => set({ account: null }),

      addReferral: () =>
        set((s) =>
          s.referrals >= 10
            ? s
            : { referrals: s.referrals + 1, referralBonus: s.referralBonus + REFERRAL_INVITER },
        ),

      recordQuick: (won, detail, opponent, deltaReturn) =>
        set((s) => ({
          quickWins: s.quickWins + (won ? 1 : 0),
          quickLosses: s.quickLosses + (won ? 0 : 1),
          weekReturn: +(s.weekReturn + deltaReturn).toFixed(2),
          log: [{ id: uid(6), kind: "quick" as const, opponent, won, detail, at: Date.now() }, ...s.log].slice(0, 40),
        })),

      startPortfolioDuel: (d) => set({ activeDuel: d }),

      tradeInDuel: (symbol, deltaShares, price) =>
        set((s) => {
          if (!s.activeDuel) return s;
          const d = { ...s.activeDuel, positions: s.activeDuel.positions.map((p) => ({ ...p })) };
          const cost = deltaShares * price;
          if (deltaShares > 0 && cost > d.cash + 1e-6) return s; // insufficient cash
          const existing = d.positions.find((p) => p.symbol === symbol);
          if (deltaShares > 0) {
            if (existing) {
              const totShares = existing.shares + deltaShares;
              existing.avgCost = (existing.avgCost * existing.shares + cost) / totShares;
              existing.shares = totShares;
            } else {
              d.positions.push({ symbol, shares: deltaShares, avgCost: price });
            }
            d.cash -= cost;
          } else {
            if (!existing) return s;
            const sell = Math.min(-deltaShares, existing.shares);
            existing.shares -= sell;
            d.cash += sell * price;
            d.positions = d.positions.filter((p) => p.shares > 1e-9);
          }
          d.cash = +d.cash.toFixed(2);
          return { activeDuel: d };
        }),

      resolvePortfolioDuel: (yourReturn) =>
        set((s) => {
          if (!s.activeDuel) return s;
          const won = yourReturn > s.activeDuel.oppReturn;
          const d: PortfolioDuel = { ...s.activeDuel, resolved: true, youWon: won, yourReturn };
          return {
            activeDuel: d,
            portfolioWins: s.portfolioWins + (won ? 1 : 0),
            portfolioLosses: s.portfolioLosses + (won ? 0 : 1),
            weekReturn: +(s.weekReturn + yourReturn * 0.25).toFixed(2),
            log: [
              {
                id: uid(6),
                kind: "portfolio" as const,
                opponent: d.opponent,
                won,
                detail: `${yourReturn >= 0 ? "+" : ""}${yourReturn.toFixed(1)}% vs ${d.oppReturn >= 0 ? "+" : ""}${d.oppReturn.toFixed(1)}%`,
                at: Date.now(),
              },
              ...s.log,
            ].slice(0, 40),
          };
        }),

      clearActiveDuel: () => set({ activeDuel: null }),
    }),
    { name: "the-street" },
  ),
);

export const wins = (s: State) => s.quickWins + s.portfolioWins;
export const losses = (s: State) => s.quickLosses + s.portfolioLosses;
