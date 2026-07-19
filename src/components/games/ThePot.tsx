"use client";

import { useMemo, useState } from "react";
import { motion } from "framer-motion";
import { X, Users, UserPlus, Flame, Zap, TrendingUp, ArrowRight, Share2, AlertTriangle } from "lucide-react";
import { useStore } from "@/store/useStore";
import { useUI } from "@/store/useUI";
import { usePot, potPerks, POT_MAX_MEMBERS, POT_PER_MEMBER, type PotMember } from "@/store/usePot";
import { potNav, potReturn } from "@/lib/potNav";
import { useNow } from "@/lib/useNow";
import { priceAt, topMovers } from "@/lib/prices";
import { VIRAL_SYMBOLS } from "@/lib/viral";
import { BY_SYMBOL } from "@/lib/universe";
import { money, moneyShort, pct, initials } from "@/lib/format";
import { hashSeed, mulberry32, dateKey } from "@/lib/rng";
import { StockPicker } from "@/components/StockPicker";
import { Sparkline } from "@/components/Sparkline";
import { TickerTile } from "@/components/bits";
import { copyChallenge } from "@/lib/share";
import { toast } from "@/components/Toaster";

export function ThePot() {
  const pot = usePot((s) => s.pot);
  const closeOverlay = useUI((s) => s.closeOverlay);

  return (
    <motion.div
      initial={{ y: "100%" }}
      animate={{ y: 0 }}
      exit={{ y: "100%" }}
      transition={{ type: "spring", stiffness: 320, damping: 34 }}
      className="app-backdrop absolute inset-0 z-[80] flex flex-col"
    >
      <div className="flex items-center gap-3 px-4 pt-[calc(env(safe-area-inset-top)+14px)]">
        <button onClick={closeOverlay} className="grid h-9 w-9 place-items-center rounded-full bg-surface2 text-muted" aria-label="Exit">
          <X size={18} />
        </button>
        <div className="font-serif text-[17px]">🍯 The Pot</div>
      </div>
      {pot ? <PotRoom /> : <PotIntro />}
    </motion.div>
  );
}

/* ---------------- create ---------------- */
function PotIntro() {
  const account = useStore((s) => s.account)!;
  const create = usePot((s) => s.createPot);
  const [name, setName] = useState(`${account.name.split(" ")[0]}'s Pot`);

  return (
    <div className="flex min-h-0 flex-1 flex-col overflow-y-auto px-6 pb-8 pt-2">
      <div className="flex flex-1 flex-col justify-center">
        <motion.div initial={{ scale: 0.85, opacity: 0 }} animate={{ scale: 1, opacity: 1 }} className="text-center text-[60px]">
          🍯
        </motion.div>
        <h2 className="mt-2 text-center font-serif text-[28px] tracking-tight">Pool up. Run it together.</h2>
        <p className="mx-auto mt-2 max-w-[300px] text-center text-[14px] leading-relaxed text-muted">
          Start a Pot with your crew and pool <b className="text-ink">$100,000</b> in mock money. Every day the group votes
          on one pick — majority wins. Climb your school&apos;s Pot board.
        </p>

        <div className="mt-6 space-y-2">
          {[
            ["👥", "3 to start. Every friend who joins adds $25k of firepower"],
            ["🗳️", "One shared pick a day — majority rules the book"],
            ["🔥", "Miss days and the Pot flatlines. Keep it alive"],
          ].map(([e, t]) => (
            <div key={t} className="flex items-center gap-3 rounded-xl border border-line bg-surface/50 px-3.5 py-3">
              <span className="text-lg">{e}</span>
              <span className="text-[13px] text-ink/90">{t}</span>
            </div>
          ))}
        </div>

        <div className="mt-6">
          <label className="mb-1.5 block text-[11px] font-bold uppercase tracking-wider text-faint">Name your Pot</label>
          <input
            value={name}
            onChange={(e) => setName(e.target.value)}
            maxLength={28}
            className="w-full rounded-xl border border-line bg-surface/50 px-4 py-3 text-[15px] outline-none focus:border-accent/60"
          />
        </div>
      </div>

      <button
        onClick={() => create(name.trim() || "The Pot", account.school, account.name)}
        className="mt-6 flex w-full items-center justify-center gap-2 rounded-2xl bg-accent py-4 text-[16px] font-extrabold text-accentink shadow-[0_14px_40px_-10px_rgba(56,224,138,0.6)] active:scale-[0.98]"
      >
        Start the Pot <ArrowRight size={19} strokeWidth={2.6} />
      </button>
      <p className="mt-2 text-center text-[11px] text-faint">2 friends join you to start · invite more for firepower</p>
    </div>
  );
}

/* ---------------- room ---------------- */
type Phase = "overview" | "voting" | "result";

function PotRoom() {
  const pot = usePot((s) => s.pot)!;
  const addMember = usePot((s) => s.addMember);
  const buyForPot = usePot((s) => s.buyForPot);
  const recordDay = usePot((s) => s.recordDay);
  const openOverlay = useUI((s) => s.openOverlay);
  const now = useNow(2500);

  const [phase, setPhase] = useState<Phase>("overview");
  const [pick, setPick] = useState<{ symbol: string; price: number } | null>(null);
  const [lastResult, setLastResult] = useState<{ votes: { name: string; symbol: string }[]; majority: string } | null>(null);

  const nav = potNav(pot, now);
  const ret = potReturn(pot, now);
  const perks = potPerks(pot.members.length);
  const marginCall = pot.peakNav > pot.navHistory[0] && nav < pot.peakNav * 0.85;
  const navSeries = [...pot.navHistory, nav];

  const trending = useMemo(() => {
    const movers = topMovers(now).slice(0, 8).map((q) => q.symbol);
    return Array.from(new Set([...movers, ...VIRAL_SYMBOLS]));
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [pot.streak]);

  function lockIn() {
    if (!pick) return;
    // NPC members vote — some copy you, some go trending
    const rnd = mulberry32(hashSeed(`${pot.id}:${pot.streak}:${pick.symbol}`));
    const votes: { name: string; symbol: string }[] = pot.members.map((m) => {
      if (m.isYou) return { name: "You", symbol: pick.symbol };
      const copy = rnd() < 0.5;
      return { name: m.name, symbol: copy ? pick.symbol : trending[Math.floor(rnd() * trending.length)] };
    });
    // majority (ties → your pick)
    const counts: Record<string, number> = {};
    votes.forEach((v) => (counts[v.symbol] = (counts[v.symbol] || 0) + 1));
    let majority = pick.symbol;
    let best = -1;
    for (const [sym, c] of Object.entries(counts)) {
      if (c > best || (c === best && sym === pick.symbol)) {
        best = c;
        majority = sym;
      }
    }
    // buy majority with 40% of cash
    const price = priceAt(majority, now);
    buyForPot(majority, price, pot.cash * 0.4);
    const navAfter = potNav(usePot.getState().pot!, now);
    recordDay({ day: dateKey(), majoritySymbol: majority, yourPick: pick.symbol, votes }, navAfter);
    setLastResult({ votes, majority });
    setPhase("result");
    setPick(null);
  }

  function invite() {
    if (pot.members.length >= POT_MAX_MEMBERS) {
      toast("Pot is full (8 members)", "🍯");
      return;
    }
    addMember();
    copyChallenge("", `Join my Pot "${pot.name}" on The Street — we pool mock money and run the market together 🍯`);
    toast(`Friend joined · +${moneyShort(POT_PER_MEMBER)} firepower`, "🔥");
  }

  return (
    <div className="flex min-h-0 flex-1 flex-col">
      {phase === "voting" ? (
        <div className="flex min-h-0 flex-1 flex-col px-5 pb-4 pt-1">
          <div className="flex items-center justify-between pb-2">
            <div>
              <div className="font-serif text-[19px]">Today&apos;s pick</div>
              <div className="text-[12px] text-muted">Round {pot.streak + 1} · pick one, the group votes</div>
            </div>
            <button onClick={() => setPhase("overview")} className="text-[13px] font-semibold text-muted">
              Cancel
            </button>
          </div>
          <StockPicker
            now={now}
            mode="pick"
            selected={pick?.symbol ?? null}
            onPick={(symbol, price) => setPick({ symbol, price })}
          />
          <button
            disabled={!pick}
            onClick={lockIn}
            className="mt-2 w-full rounded-2xl bg-accent py-4 text-[15px] font-extrabold text-accentink active:scale-[0.98] disabled:opacity-40"
          >
            {pick ? `Lock in ${pick.symbol} & call the vote` : "Pick a stock to back"}
          </button>
        </div>
      ) : phase === "result" && lastResult ? (
        <VoteResult
          result={lastResult}
          pot={pot}
          nav={nav}
          onNext={() => setPhase("overview")}
        />
      ) : (
        <div className="min-h-0 flex-1 overflow-y-auto px-5 pb-6">
          {/* NAV hero */}
          <div className="mt-2 rounded-3xl border border-line2 bg-gradient-to-b from-surface2 to-surface p-5">
            <div className="flex items-center justify-between">
              <div className="text-[13px] font-bold">{pot.name}</div>
              <span className="flex items-center gap-1 rounded-full bg-surface3 px-2 py-0.5 text-[11px] font-bold text-muted">
                <Flame size={12} className="text-accent" /> {pot.streak} day{pot.streak === 1 ? "" : "s"}
              </span>
            </div>
            <div className="mt-1.5 flex items-end justify-between">
              <div>
                <div className="text-[10.5px] font-bold uppercase tracking-wider text-faint">Pooled NAV</div>
                <div className="tabular text-[34px] font-black leading-none">{money(nav)}</div>
              </div>
              <div className={`tabular rounded-lg px-2.5 py-1.5 text-[15px] font-extrabold ${ret >= 0 ? "bg-up/15 text-up" : "bg-down/15 text-down"}`}>
                {pct(ret)}
              </div>
            </div>
            {navSeries.length > 1 && <Sparkline points={navSeries} up={ret >= 0} className="mt-3 h-12 w-full" fill strokeWidth={2.5} />}
          </div>

          {/* margin call */}
          {marginCall && (
            <div className="mt-3 flex items-start gap-3 rounded-2xl border border-down/40 bg-down/10 p-3.5">
              <AlertTriangle size={20} className="shrink-0 text-down" />
              <div className="flex-1">
                <div className="text-[13px] font-extrabold text-down">Margin call — down 15% from peak</div>
                <div className="mt-0.5 text-[12px] text-muted">Add a member to inject {moneyShort(POT_PER_MEMBER)} and steady the Pot.</div>
              </div>
              <button onClick={invite} className="shrink-0 self-center rounded-full bg-down px-3 py-1.5 text-[12px] font-bold text-white">
                Rescue
              </button>
            </div>
          )}

          {/* members */}
          <div className="mt-4 flex items-center justify-between">
            <h3 className="flex items-center gap-1.5 text-[14px] font-bold">
              <Users size={15} className="text-accent" /> {pot.members.length} members
            </h3>
            <button onClick={invite} className="flex items-center gap-1 text-[12.5px] font-bold text-accent">
              <UserPlus size={14} /> Invite
            </button>
          </div>
          <div className="mt-2 flex flex-wrap gap-2">
            {pot.members.map((m, i) => (
              <MemberChip key={i} m={m} />
            ))}
            {Array.from({ length: Math.min(2, POT_MAX_MEMBERS - pot.members.length) }).map((_, i) => (
              <button key={`e${i}`} onClick={invite} className="flex items-center gap-1.5 rounded-full border border-dashed border-line2 px-3 py-1.5 text-[12px] font-semibold text-faint">
                <UserPlus size={13} /> seat open
              </button>
            ))}
          </div>

          {/* perk tracker */}
          <div className="mt-3 rounded-2xl border border-line bg-surface/40 p-3.5">
            <div className="flex items-center gap-2 text-[12.5px] font-bold">
              <Zap size={14} className="text-accent" /> Headcount perks
            </div>
            <div className="mt-2 space-y-1.5 text-[12px]">
              <PerkRow on label="Daily majority vote" />
              <PerkRow on={perks.convictionPick} label="2× conviction pick (5 members)" />
              <PerkRow on={perks.secondVote} label="Second daily vote (7 members)" />
            </div>
            {perks.nextAt && (
              <div className="mt-2 text-[11.5px] text-muted">
                {perks.nextAt - pot.members.length} more member{perks.nextAt - pot.members.length === 1 ? "" : "s"} unlocks <b className="text-ink">{perks.nextPerk}</b>.
              </div>
            )}
          </div>

          {/* holdings */}
          {pot.holdings.length > 0 && (
            <div className="mt-4">
              <h3 className="flex items-center gap-1.5 text-[14px] font-bold">
                <TrendingUp size={15} className="text-accent" /> The book
              </h3>
              <div className="mt-2 space-y-1.5">
                {pot.holdings.map((h) => {
                  const price = priceAt(h.symbol, now);
                  const pl = ((price - h.avgCost) / h.avgCost) * 100;
                  const val = h.shares * price;
                  return (
                    <div key={h.symbol} className="flex items-center gap-3 rounded-xl border border-line bg-surface/50 px-3 py-2.5">
                      <TickerTile symbol={h.symbol} size={34} />
                      <div className="flex-1">
                        <div className="text-[13.5px] font-bold">{h.symbol}</div>
                        <div className="tabular text-[11px] text-muted">{moneyShort(val)}</div>
                      </div>
                      <div className={`tabular text-[13px] font-extrabold ${pl >= 0 ? "text-up" : "text-down"}`}>{pct(pl)}</div>
                    </div>
                  );
                })}
              </div>
            </div>
          )}

          <div className="mt-5 grid gap-2.5">
            <button
              onClick={() => setPhase("voting")}
              className="w-full rounded-2xl bg-accent py-4 text-[15px] font-extrabold text-accentink active:scale-[0.98]"
            >
              🗳️ Make today&apos;s pick
            </button>
            <button
              onClick={() => openOverlay({ kind: "share", card: true })}
              className="flex w-full items-center justify-center gap-2 rounded-2xl border border-line2 bg-surface2 py-3.5 text-[14px] font-bold active:scale-[0.98]"
            >
              <Share2 size={16} /> Share the Pot
            </button>
          </div>
          <p className="mt-3 text-center text-[10.5px] text-faint">Mock money · figures illustrative · not investment advice</p>
        </div>
      )}
    </div>
  );
}

function MemberChip({ m }: { m: PotMember }) {
  return (
    <div className={`flex items-center gap-1.5 rounded-full py-1.5 pl-1.5 pr-3 ${m.isYou ? "bg-accent/15" : "bg-surface2"}`}>
      <span
        className="grid h-6 w-6 place-items-center rounded-full text-[10px] font-black text-white"
        style={{ background: `linear-gradient(135deg, hsl(${m.hue} 55% 45%), hsl(${m.hue} 55% 28%))` }}
      >
        {m.isYou ? "🫵" : initials(m.name)}
      </span>
      <span className="text-[12px] font-semibold">{m.isYou ? "You" : m.name.split(" ")[0]}</span>
    </div>
  );
}

function PerkRow({ on, label }: { on: boolean; label: string }) {
  return (
    <div className={`flex items-center gap-2 ${on ? "text-ink" : "text-faint"}`}>
      <span className={`grid h-4 w-4 place-items-center rounded-full text-[9px] ${on ? "bg-accent text-accentink" : "bg-surface3"}`}>{on ? "✓" : ""}</span>
      {label}
    </div>
  );
}

function VoteResult({
  result,
  pot,
  nav,
  onNext,
}: {
  result: { votes: { name: string; symbol: string }[]; majority: string };
  pot: ReturnType<typeof usePot.getState>["pot"];
  nav: number;
  onNext(): void;
}) {
  const maj = BY_SYMBOL[result.majority];
  const majVotes = result.votes.filter((v) => v.symbol === result.majority).length;
  const youWon = result.votes.find((v) => v.name === "You")?.symbol === result.majority;

  return (
    <div className="flex min-h-0 flex-1 flex-col justify-center px-6 pb-8 text-center">
      <motion.div initial={{ scale: 0.7, opacity: 0 }} animate={{ scale: 1, opacity: 1 }} transition={{ type: "spring", stiffness: 240, damping: 16 }}>
        <div className="mx-auto grid h-20 w-20 place-items-center rounded-3xl text-[44px]" style={{ background: `hsl(${maj?.hue ?? 150} 45% 18%)` }}>
          {maj?.emoji}
        </div>
        <div className="mt-3 text-[11px] font-bold uppercase tracking-[0.2em] text-accent">The Pot backs</div>
        <div className="font-serif text-[30px] tracking-tight">{result.majority}</div>
        <div className="mt-1 text-[13px] text-muted">
          {majVotes} of {result.votes.length} votes{youWon ? " · your pick won 🎉" : " · you got outvoted"}
        </div>
      </motion.div>

      {/* vote breakdown */}
      <div className="mx-auto mt-5 w-full max-w-[320px] space-y-1.5">
        {result.votes.map((v, i) => (
          <div key={i} className={`flex items-center justify-between rounded-xl px-3 py-2 text-[13px] ${v.symbol === result.majority ? "bg-accent/12" : "bg-surface/50"}`}>
            <span className="font-semibold">{v.name}</span>
            <span className="tabular font-bold">{v.symbol}</span>
          </div>
        ))}
      </div>

      <div className="mx-auto mt-5 text-[13px] text-muted">
        Pot NAV now <b className="tabular text-ink">{money(nav)}</b> · streak {(pot?.streak ?? 0)} 🔥
      </div>

      <button onClick={onNext} className="mx-auto mt-6 w-full max-w-[320px] rounded-2xl bg-accent py-4 text-[15px] font-extrabold text-accentink active:scale-[0.98]">
        Back to the Pot
      </button>
    </div>
  );
}
