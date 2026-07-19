// Deterministic NPC roster per school so leaderboards feel alive on day one.
// Seeded by (school + weekKey) so the board is stable within a week and rotates weekly.

import { hashSeed, mulberry32 } from "./rng";
import { tierFromPercentile, type TierId } from "./tiers";

export interface Trader {
  id: string;
  name: string;
  handle: string;
  school: string;
  weekReturn: number; // % return this week
  tier: TierId;
  isYou?: boolean;
  isWolf?: boolean;
}

const FIRST = [
  "Maya", "Dev", "Sarah", "Jordan", "Priya", "Marcus", "Chloe", "Andre", "Ivy", "Leo",
  "Zara", "Kenji", "Nina", "Omar", "Tess", "Rhea", "Cole", "Aria", "Sam", "Jin",
  "Bianca", "Theo", "Nadia", "Wes", "Lena", "Kai", "Remy", "Sana", "Dre", "Elle",
];
const LAST = [
  "Chen", "Patel", "Reyes", "Kim", "Okafor", "Silva", "Nguyen", "Cohen", "Brooks", "Ali",
  "Park", "Rossi", "Diaz", "Kaur", "Walsh", "Ivanov", "Mori", "Haas", "Lin", "Vance",
];

const HANDLE_SUFFIX = ["trades", "capital", "calls", "fund", "buys", "hodl", "alpha", "st"];

export function weekKey(d = new Date()): string {
  // ISO-ish week bucket
  const onejan = new Date(d.getFullYear(), 0, 1);
  const week = Math.ceil(((+d - +onejan) / 86400000 + onejan.getDay() + 1) / 7);
  return `${d.getFullYear()}-W${week}`;
}

/** roster of NPCs for a school this week (excludes you) */
export function schoolRoster(school: string, count = 24, wk = weekKey()): Trader[] {
  const rnd = mulberry32(hashSeed(`${school}:${wk}`));
  const out: Trader[] = [];
  const usedNames = new Set<string>();
  for (let i = 0; i < count; i++) {
    let name = "";
    do {
      name = `${FIRST[Math.floor(rnd() * FIRST.length)]} ${LAST[Math.floor(rnd() * LAST.length)]}`;
    } while (usedNames.has(name));
    usedNames.add(name);
    const handle =
      "@" +
      name.split(" ")[0].toLowerCase() +
      "." +
      HANDLE_SUFFIX[Math.floor(rnd() * HANDLE_SUFFIX.length)];
    // returns roughly N(2.5, 9), clamped — a spread that makes tiers meaningful
    const r = (rnd() + rnd() + rnd() - 1.5) * 9 + 2.5;
    out.push({
      id: `${school}-${i}`,
      name,
      handle,
      school,
      weekReturn: +r.toFixed(2),
      tier: "trader",
    });
  }
  return out;
}

/** merge you into the roster, sort, assign tiers by percentile + wolf crown */
export function rankedBoard(
  roster: Trader[],
  you: { name: string; handle: string; weekReturn: number } | null,
): Trader[] {
  const all: Trader[] = [...roster];
  if (you) all.push({ id: "you", name: you.name, handle: you.handle, school: "", weekReturn: you.weekReturn, tier: "paper", isYou: true });
  all.sort((a, b) => b.weekReturn - a.weekReturn);
  const n = all.length;
  all.forEach((t, i) => {
    const percentile = n <= 1 ? 1 : 1 - i / (n - 1);
    t.tier = tierFromPercentile(percentile);
    t.isWolf = false;
  });
  if (all.length) {
    all[0].tier = "wolf";
    all[0].isWolf = true;
  }
  return all;
}
