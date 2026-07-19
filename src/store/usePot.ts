"use client";

import { create } from "zustand";
import { persist } from "zustand/middleware";
import { uid, dateKey } from "@/lib/rng";

export interface PotMember {
  name: string;
  isYou?: boolean;
  hue: number;
}

export interface PotHolding {
  symbol: string;
  shares: number;
  avgCost: number;
}

export interface DayResult {
  day: string;
  majoritySymbol: string;
  yourPick: string;
  votes: { name: string; symbol: string }[];
  navAfter: number;
}

export interface Pot {
  id: string;
  name: string;
  school: string;
  createdAt: number;
  members: PotMember[];
  cash: number;
  holdings: PotHolding[];
  navHistory: number[]; // daily snapshots
  peakNav: number;
  lastPlayDay: string;
  streak: number;
  history: DayResult[];
}

export const POT_BASE = 100_000;
export const POT_PER_MEMBER = 25_000; // extra pooled capital per member beyond the founding 3
export const POT_MAX_MEMBERS = 8;

const FRIEND_NAMES = ["Maya Chen", "Dev Patel", "Sarah Okafor", "Priya Kaur", "Marcus Silva", "Jordan Lee", "Nina Park", "Leo Diaz"];
const FRIEND_HUES = [320, 210, 0, 150, 40, 265, 190, 90];

interface PotState {
  pot: Pot | null;
  createPot(name: string, school: string, yourName: string): void;
  addMember(): boolean; // returns false if at cap
  recordDay(r: Omit<DayResult, "navAfter">, navAfter: number): void;
  buyForPot(symbol: string, price: number, dollars: number): void;
  leavePot(): void;
}

export const usePot = create<PotState>()(
  persist(
    (set, get) => ({
      pot: null,

      createPot: (name, school, yourName) => {
        // seeded with 2 friends so the min-3 gate is met and it's playable solo (demo);
        // the recruit-for-power loop lives in the UI.
        const members: PotMember[] = [
          { name: yourName, isYou: true, hue: 145 },
          { name: FRIEND_NAMES[0], hue: FRIEND_HUES[0] },
          { name: FRIEND_NAMES[1], hue: FRIEND_HUES[1] },
        ];
        const cash = POT_BASE;
        set({
          pot: {
            id: uid(8),
            name,
            school,
            createdAt: Date.now(),
            members,
            cash,
            holdings: [],
            navHistory: [cash],
            peakNav: cash,
            lastPlayDay: "",
            streak: 0,
            history: [],
          },
        });
      },

      addMember: () => {
        const p = get().pot;
        if (!p || p.members.length >= POT_MAX_MEMBERS) return false;
        const idx = p.members.length;
        const member: PotMember = { name: FRIEND_NAMES[idx % FRIEND_NAMES.length], hue: FRIEND_HUES[idx % FRIEND_HUES.length] };
        set({
          pot: {
            ...p,
            members: [...p.members, member],
            cash: p.cash + POT_PER_MEMBER, // headcount injects capital
          },
        });
        return true;
      },

      buyForPot: (symbol, price, dollars) => {
        const p = get().pot;
        if (!p) return;
        const spend = Math.min(dollars, p.cash);
        const shares = spend / price;
        const holdings = p.holdings.map((h) => ({ ...h }));
        const existing = holdings.find((h) => h.symbol === symbol);
        if (existing) {
          const tot = existing.shares + shares;
          existing.avgCost = (existing.avgCost * existing.shares + spend) / tot;
          existing.shares = tot;
        } else {
          holdings.push({ symbol, shares, avgCost: price });
        }
        set({ pot: { ...p, holdings, cash: +(p.cash - spend).toFixed(2) } });
      },

      recordDay: (r, navAfter) => {
        const p = get().pot;
        if (!p) return;
        set({
          pot: {
            ...p,
            navHistory: [...p.navHistory, navAfter].slice(-30),
            peakNav: Math.max(p.peakNav, navAfter),
            lastPlayDay: dateKey(),
            streak: p.streak + 1,
            history: [{ ...r, navAfter }, ...p.history].slice(0, 20),
          },
        });
      },

      leavePot: () => set({ pot: null }),
    }),
    { name: "the-street-pot" },
  ),
);

/** headcount perk tier */
export function potPerks(memberCount: number): { convictionPick: boolean; secondVote: boolean; nextAt: number | null; nextPerk: string | null } {
  return {
    convictionPick: memberCount >= 5,
    secondVote: memberCount >= 7,
    nextAt: memberCount < 5 ? 5 : memberCount < 7 ? 7 : null,
    nextPerk: memberCount < 5 ? "2× conviction pick" : memberCount < 7 ? "second daily vote" : null,
  };
}
