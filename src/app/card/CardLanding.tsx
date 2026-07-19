"use client";

import Link from "next/link";
import { TierCard } from "@/components/TierCard";
import type { TierId } from "@/lib/tiers";

export function CardLanding(props: {
  name: string;
  handle: string;
  school: string;
  tier: string;
  weekReturn: number;
  wins: number;
  losses: number;
  rank: number;
}) {
  const tier = (["paper", "trader", "shark", "wolf"].includes(props.tier) ? props.tier : "paper") as TierId;
  return (
    <main className="app-backdrop flex min-h-dvh flex-col items-center justify-center px-6 py-10">
      <div className="mb-6 flex items-center gap-2">
        <span className="text-2xl">🐺</span>
        <span className="font-serif text-[22px]">The Street</span>
      </div>

      <div style={{ perspective: 1000 }}>
        <TierCard
          data={{
            name: props.name,
            handle: props.handle,
            school: props.school,
            tier,
            weekReturn: props.weekReturn,
            wins: props.wins,
            losses: props.losses,
            rank: props.rank,
          }}
        />
      </div>

      <p className="mt-6 max-w-[320px] text-center text-[14px] text-muted">
        <b className="text-ink">{props.name.split(" ")[0]}</b> is climbing the ladder at {props.school}. Think you can beat them?
      </p>
      <Link
        href="/"
        className="mt-5 rounded-2xl bg-accent px-8 py-4 text-[16px] font-extrabold text-accentink shadow-[0_14px_40px_-10px_rgba(56,224,138,0.6)]"
      >
        Claim your $10k & duel back
      </Link>
      <p className="mt-4 text-center text-[11px] text-faint">Mock money only · not investment advice</p>
    </main>
  );
}
