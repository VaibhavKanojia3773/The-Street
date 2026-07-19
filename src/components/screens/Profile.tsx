"use client";

import { Share2, UserPlus, LogOut, Trophy } from "lucide-react";
import { useStore, wins, losses, REFERRAL_INVITER } from "@/store/useStore";
import { useUI } from "@/store/useUI";
import { useBoard } from "@/lib/useBoard";
import { TierCard } from "@/components/TierCard";
import { money, moneyShort } from "@/lib/format";
import { copyChallenge } from "@/lib/share";
import { toast } from "@/components/Toaster";

export function Profile() {
  const account = useStore((s) => s.account)!;
  const personalBalance = useStore((s) => s.personalBalance);
  const referralBonus = useStore((s) => s.referralBonus);
  const referrals = useStore((s) => s.referrals);
  const addReferral = useStore((s) => s.addReferral);
  const signOut = useStore((s) => s.signOut);
  const w = useStore(wins);
  const l = useStore(losses);
  const weekReturn = useStore((s) => s.weekReturn);
  const openOverlay = useUI((s) => s.openOverlay);
  const { rank, tier, isWolf } = useBoard();

  async function invite() {
    // demo: simulate the invitee activating, crediting the inviter's AUM
    await copyChallenge(
      "",
      `Join me on The Street — $10k mock money to start, we both get a bonus. Trade + duel your friends 🐺`,
    );
    addReferral();
    toast(referrals >= 10 ? "Referral cap reached (10)" : `+${moneyShort(REFERRAL_INVITER)} AUM — invite copied`, "🔗");
  }

  return (
    <div className="h-full overflow-y-auto overflow-x-hidden px-5 pb-[86px] pt-[calc(env(safe-area-inset-top)+18px)]">
      <div className="flex items-center justify-between">
        <h1 className="font-serif text-[24px] tracking-tight">{account.handle}</h1>
        <button onClick={signOut} className="grid h-9 w-9 place-items-center rounded-full bg-surface2 text-faint" aria-label="Sign out">
          <LogOut size={16} />
        </button>
      </div>

      {/* the card */}
      <div className="mt-4 flex justify-center" style={{ perspective: 1000 }}>
        <TierCard
          data={{
            name: account.name,
            handle: account.handle,
            school: account.school,
            tier,
            weekReturn,
            wins: w,
            losses: l,
            rank: isWolf ? 1 : rank,
          }}
        />
      </div>

      <button
        onClick={() => openOverlay({ kind: "share", card: true })}
        className="mx-auto mt-4 flex w-full max-w-[320px] items-center justify-center gap-2 rounded-2xl bg-accent py-3.5 text-[15px] font-extrabold text-accentink active:scale-[0.98]"
      >
        <Share2 size={17} /> Share my card
      </button>

      {/* balances */}
      <div className="mt-5 grid grid-cols-2 gap-3">
        <div className="rounded-2xl border border-line bg-surface/50 p-4">
          <div className="text-[11px] font-bold uppercase tracking-wider text-faint">Personal Balance</div>
          <div className="tabular mt-1 text-[20px] font-black">{money(personalBalance)}</div>
          <div className="mt-0.5 text-[11px] text-muted">skill · ladder input</div>
        </div>
        <div className="rounded-2xl border border-line bg-surface/50 p-4">
          <div className="text-[11px] font-bold uppercase tracking-wider text-faint">AUM</div>
          <div className="tabular mt-1 text-[20px] font-black text-accent">{moneyShort(personalBalance + referralBonus)}</div>
          <div className="mt-0.5 text-[11px] text-muted">{referrals} referral{referrals === 1 ? "" : "s"}</div>
        </div>
      </div>

      {/* referral */}
      <button
        onClick={invite}
        className="mt-3 flex w-full items-center gap-3 rounded-2xl border border-accent/30 bg-accent/8 p-4 text-left active:scale-[0.99]"
      >
        <div className="grid h-11 w-11 place-items-center rounded-xl bg-accent/15">
          <UserPlus size={20} className="text-accent" />
        </div>
        <div className="flex-1">
          <div className="text-[14px] font-extrabold">Invite a friend</div>
          <div className="text-[12px] text-muted">You get +{moneyShort(REFERRAL_INVITER)} AUM · they start with $15k</div>
        </div>
      </button>

      {/* stats */}
      <div className="mt-4 rounded-2xl border border-line bg-surface/40 p-4">
        <div className="flex items-center gap-2 text-[13px] font-bold">
          <Trophy size={15} className="text-accent" /> Season stats
        </div>
        <div className="mt-3 grid grid-cols-3 gap-2 text-center">
          {[
            [`${w}–${l}`, "Duel record"],
            [w + l > 0 ? `${Math.round((w / (w + l)) * 100)}%` : "—", "Win rate"],
            [`#${isWolf ? 1 : rank}`, "School rank"],
          ].map(([v, k]) => (
            <div key={k} className="rounded-xl bg-surface2 py-3">
              <div className="tabular text-[18px] font-black">{v}</div>
              <div className="text-[10.5px] text-muted">{k}</div>
            </div>
          ))}
        </div>
      </div>

      <p className="pt-4 text-center text-[10.5px] leading-relaxed text-faint">
        The Street · mock money only · figures illustrative · not investment advice · an OpenTrade joint 🐺
      </p>
    </div>
  );
}
