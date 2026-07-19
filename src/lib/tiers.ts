// 3 tiers + one crown. Border color drives the shareable card treatment.

export type TierId = "paper" | "trader" | "shark" | "wolf";

export interface Tier {
  id: TierId;
  name: string;
  emoji: string;
  border: string; // hex
  glow: string; // rgba
  blurb: string;
}

export const TIERS: Record<TierId, Tier> = {
  paper: {
    id: "paper",
    name: "Paper Hands",
    emoji: "📄",
    border: "#cd7f4a",
    glow: "rgba(205,127,74,0.55)",
    blurb: "Everyone starts here. Sold the bottom, bought the top. We've all been there.",
  },
  trader: {
    id: "trader",
    name: "Trader",
    emoji: "📈",
    border: "#c8d2dc",
    glow: "rgba(200,210,220,0.5)",
    blurb: "You know your way around a candle. Middle of the pack, climbing.",
  },
  shark: {
    id: "shark",
    name: "Shark",
    emoji: "🦈",
    border: "#f4c445",
    glow: "rgba(244,196,69,0.55)",
    blurb: "Top of your school. Blood in the water and you smell green.",
  },
  wolf: {
    id: "wolf",
    name: "Wolf of the Street",
    emoji: "🐺",
    border: "#b98cff",
    glow: "rgba(185,140,255,0.6)",
    blurb: "#1 at your school this week. The apex. One per campus.",
  },
};

/** map a within-school percentile (0 = worst, 1 = best) to a tier. Wolf is assigned separately (rank #1). */
export function tierFromPercentile(p: number): TierId {
  if (p >= 0.6) return "shark";
  if (p >= 0.2) return "trader";
  return "paper";
}

export const TIER_ORDER: TierId[] = ["paper", "trader", "shark", "wolf"];
