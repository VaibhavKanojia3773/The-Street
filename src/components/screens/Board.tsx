"use client";

import { useState } from "react";
import { motion } from "framer-motion";
import { useStore } from "@/store/useStore";
import { usePot } from "@/store/usePot";
import { useBoard } from "@/lib/useBoard";
import { potNav, potReturn } from "@/lib/potNav";
import { pct, moneyShort, money, initials } from "@/lib/format";
import { TIERS } from "@/lib/tiers";
import { TierBadge } from "@/components/bits";
import { hashSeed, mulberry32 } from "@/lib/rng";
import { weekKey } from "@/lib/bots";

type Tab = "skill" | "aum" | "pots";

export function Board() {
  const account = useStore((s) => s.account)!;
  const referralBonus = useStore((s) => s.referralBonus);
  const personalBalance = useStore((s) => s.personalBalance);
  const pot = usePot((s) => s.pot);
  const [tab, setTab] = useState<Tab>("skill");
  const { board, rank, total, tier } = useBoard();

  const wolf = board[0];
  const rest = board.slice(1);

  return (
    <div className="h-full overflow-y-auto overflow-x-hidden px-5 pb-[86px] pt-[calc(env(safe-area-inset-top)+18px)]">
      <div className="flex items-baseline justify-between">
        <h1 className="font-serif text-[26px] tracking-tight">{account.school}</h1>
        <span className="text-[12px] text-muted">Week leaderboard</span>
      </div>

      {/* tabs */}
      <div className="mt-3 flex gap-1 rounded-full bg-surface2 p-1">
        {(["skill", "aum", "pots"] as Tab[]).map((t) => (
          <button
            key={t}
            onClick={() => setTab(t)}
            className={`flex-1 rounded-full py-2 text-[12.5px] font-bold transition ${
              tab === t ? "bg-accent text-accentink" : "text-muted"
            }`}
          >
            {t === "skill" ? "% Return" : t === "aum" ? "Biggest Fund" : "🍯 Pots"}
          </button>
        ))}
      </div>

      {tab === "pots" ? (
        <PotBoard school={account.school} yourPot={pot ? { name: pot.name, nav: potNav(pot), ret: potReturn(pot) } : null} />
      ) : tab === "skill" ? (
        <>
          {/* Wolf crown */}
          {wolf && (
            <motion.div
              initial={{ opacity: 0, y: 10 }}
              animate={{ opacity: 1, y: 0 }}
              className="relative mt-4 shrink-0 overflow-hidden rounded-3xl border"
              style={{ borderColor: `${TIERS.wolf.border}66`, background: `linear-gradient(135deg, ${TIERS.wolf.border}22, ${TIERS.wolf.border}08 55%, transparent)` }}
            >
              <div
                className="holo pointer-events-none absolute inset-0 opacity-15"
                style={{ background: `linear-gradient(115deg, transparent 30%, ${TIERS.wolf.border}55 50%, transparent 70%)` }}
              />
              <div className="relative flex items-center gap-4 p-4">
                <div
                  className="grid h-14 w-14 shrink-0 place-items-center rounded-2xl text-[30px]"
                  style={{ background: `${TIERS.wolf.border}26`, boxShadow: `0 0 26px ${TIERS.wolf.glow}` }}
                >
                  🐺
                </div>
                <div className="min-w-0 flex-1">
                  <div className="flex items-center gap-1.5 text-[10.5px] font-black uppercase tracking-[0.18em]" style={{ color: TIERS.wolf.border }}>
                    👑 Wolf of the Street
                  </div>
                  <div className="mt-0.5 truncate text-[18px] font-extrabold text-ink">{wolf.isYou ? "You" : wolf.name}</div>
                  <div className="truncate text-[12px] text-muted">{wolf.handle} · #1 at {account.school}</div>
                </div>
                <div className="tabular shrink-0 text-[20px] font-black text-up">{pct(wolf.weekReturn)}</div>
              </div>
            </motion.div>
          )}

          {/* your rank pill */}
          <div className="mt-3 flex items-center gap-3 rounded-2xl border border-accent/40 bg-accent/8 px-4 py-3">
            <div className="tabular text-[16px] font-black text-accent">#{rank}</div>
            <div className="flex-1 text-[13px] font-semibold">You&apos;re {rank <= total * 0.4 ? "in the hunt" : "climbing"} — {total} traders this week</div>
            <TierBadge tier={tier} />
          </div>

          {/* ranked list */}
          <div className="mt-3 space-y-1.5">
            {rest.map((t, i) => {
              const place = i + 2;
              const tier = TIERS[t.tier];
              return (
                <div
                  key={t.id}
                  className={`flex items-center gap-3 rounded-xl border px-3 py-2.5 ${
                    t.isYou ? "border-accent/50 bg-accent/10" : "border-line bg-surface/40"
                  }`}
                >
                  <div className="tabular w-6 text-center text-[13px] font-bold text-faint">{place}</div>
                  <div
                    className="grid h-9 w-9 place-items-center rounded-full text-[12px] font-black text-ink"
                    style={{ background: `${tier.border}22`, boxShadow: `inset 0 0 0 1.5px ${tier.border}44` }}
                  >
                    {t.isYou ? "🫵" : initials(t.name)}
                  </div>
                  <div className="min-w-0 flex-1">
                    <div className="truncate text-[13.5px] font-bold">{t.isYou ? "You" : t.name}</div>
                    <div className="truncate text-[11px] text-muted">{tier.emoji} {tier.name}</div>
                  </div>
                  <div className={`tabular text-[14px] font-extrabold ${t.weekReturn >= 0 ? "text-up" : "text-down"}`}>{pct(t.weekReturn)}</div>
                </div>
              );
            })}
          </div>
        </>
      ) : (
        <AumBoard board={board} you={{ name: account.name, aum: personalBalance + referralBonus }} />
      )}

      <p className="pt-4 text-center text-[11px] text-faint">Resets Sunday midnight · one Wolf crowned per school</p>
    </div>
  );
}

function AumBoard({ board, you }: { board: { name: string; isYou?: boolean }[]; you: { name: string; aum: number } }) {
  // synthesize plausible AUM for NPCs from their name hash, insert you
  const rows = board.map((t) => ({
    name: t.isYou ? "You" : t.name,
    isYou: !!t.isYou,
    aum: t.isYou ? you.aum : 10_000 + (Math.abs(hashName(t.name)) % 90_000),
  }));
  rows.sort((a, b) => b.aum - a.aum);

  return (
    <div className="mt-4 space-y-1.5">
      <p className="mb-2 text-[12px] text-muted">Total assets — grows with referrals. Recruiting makes you rich, not necessarily good.</p>
      {rows.map((r, i) => (
        <div
          key={r.name + i}
          className={`flex items-center gap-3 rounded-xl border px-3 py-2.5 ${r.isYou ? "border-accent/50 bg-accent/10" : "border-line bg-surface/40"}`}
        >
          <div className="tabular w-6 text-center text-[13px] font-bold text-faint">{i + 1}</div>
          <div className="flex-1 truncate text-[13.5px] font-bold">{r.name}</div>
          <div className="tabular text-[14px] font-extrabold text-accent">{moneyShort(r.aum)}</div>
        </div>
      ))}
    </div>
  );
}

function hashName(s: string): number {
  let h = 0;
  for (let i = 0; i < s.length; i++) h = (h * 31 + s.charCodeAt(i)) | 0;
  return h;
}

const POT_NAMES = [
  "Dorm Degens", "Quant Club", "The Syndicate", "Late Night Longs", "Diamond Dorm",
  "The Study Group", "Alpha House", "Green Candle Gang", "The Trust Fund", "Ramen Capital",
];

function PotBoard({ school, yourPot }: { school: string; yourPot: { name: string; nav: number; ret: number } | null }) {
  // deterministic rival Pots for the school this week
  const rnd = mulberry32(hashSeed(`pots:${school}:${weekKey()}`));
  const rows = POT_NAMES.slice(0, 8).map((name) => {
    const ret = (rnd() + rnd() - 0.9) * 12;
    return { name, ret: +ret.toFixed(2), nav: 100_000 * (1 + ret / 100), isYou: false };
  });
  if (yourPot) rows.push({ name: yourPot.name, ret: +yourPot.ret.toFixed(2), nav: yourPot.nav, isYou: true });
  rows.sort((a, b) => b.ret - a.ret);

  return (
    <div className="mt-4">
      <p className="mb-3 text-[12px] text-muted">Every Pot at {school}, ranked by weekly return. Pool up to climb it.</p>
      {rows.map((r, i) => (
        <div
          key={r.name + i}
          className={`mb-1.5 flex items-center gap-3 rounded-xl border px-3 py-3 ${
            r.isYou ? "border-accent/50 bg-accent/10" : "border-line bg-surface/40"
          }`}
        >
          <div className="tabular w-6 text-center text-[13px] font-bold text-faint">{i + 1}</div>
          <div className="grid h-9 w-9 place-items-center rounded-xl bg-surface2 text-[16px]">{i === 0 ? "👑" : "🍯"}</div>
          <div className="min-w-0 flex-1">
            <div className="truncate text-[13.5px] font-bold">{r.name}{r.isYou ? " (yours)" : ""}</div>
            <div className="tabular text-[11px] text-muted">{money(r.nav)}</div>
          </div>
          <div className={`tabular text-[14px] font-extrabold ${r.ret >= 0 ? "text-up" : "text-down"}`}>{pct(r.ret)}</div>
        </div>
      ))}
      {!yourPot && (
        <div className="mt-2 rounded-xl border border-dashed border-line2 p-4 text-center text-[13px] text-muted">
          You&apos;re not in a Pot yet. Start one from the Play tab to join the board.
        </div>
      )}
    </div>
  );
}
