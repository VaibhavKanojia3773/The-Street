"use client";

import { motion } from "framer-motion";
import { X, Copy, Share2 } from "lucide-react";
import { useStore, wins, losses } from "@/store/useStore";
import { useUI } from "@/store/useUI";
import { useBoard } from "@/lib/useBoard";
import { TierCard } from "@/components/TierCard";
import { TIERS } from "@/lib/tiers";
import { origin, copyPlain } from "@/lib/share";
import { toast } from "@/components/Toaster";

export function ShareSheet() {
  const account = useStore((s) => s.account)!;
  const weekReturn = useStore((s) => s.weekReturn);
  const w = useStore(wins);
  const l = useStore(losses);
  const closeOverlay = useUI((s) => s.closeOverlay);
  const { tier, rank, isWolf } = useBoard();

  // public card URL — encodes card data so the OG image + page render server-side
  const params = new URLSearchParams({
    n: account.name,
    h: account.handle,
    s: account.school,
    t: tier,
    r: String(weekReturn),
    w: String(w),
    l: String(l),
    rk: String(isWolf ? 1 : rank),
  });
  const cardUrl = `${origin()}/card?${params.toString()}`;

  const line = isWolf
    ? `I'm the 🐺 Wolf of ${account.school} this week on The Street.`
    : `${TIERS[tier].emoji} ${TIERS[tier].name} · ${w}–${l} on The Street. Come get cooked.`;

  async function share() {
    if (navigator.share) {
      try {
        await navigator.share({ text: line, url: cardUrl, title: "The Street" });
        return;
      } catch {
        /* fall through */
      }
    }
    await copyPlain(`${line}\n${cardUrl}`);
    toast("Card link copied", "🔗");
  }

  return (
    <motion.div
      initial={{ opacity: 0 }}
      animate={{ opacity: 1 }}
      exit={{ opacity: 0 }}
      className="absolute inset-0 z-[85] flex flex-col items-center justify-center bg-black/80 px-6 backdrop-blur-sm"
    >
      <button onClick={closeOverlay} className="absolute right-4 top-[calc(env(safe-area-inset-top)+16px)] grid h-9 w-9 place-items-center rounded-full bg-surface2 text-muted" aria-label="Close">
        <X size={18} />
      </button>

      <motion.div initial={{ scale: 0.9, opacity: 0 }} animate={{ scale: 1, opacity: 1 }} transition={{ type: "spring", stiffness: 220, damping: 20 }}>
        <TierCard
          data={{ name: account.name, handle: account.handle, school: account.school, tier, weekReturn, wins: w, losses: l, rank: isWolf ? 1 : rank }}
        />
      </motion.div>

      <div className="mt-6 grid w-full max-w-[320px] gap-2.5">
        <button onClick={share} className="flex items-center justify-center gap-2 rounded-2xl bg-accent py-4 text-[15px] font-extrabold text-accentink active:scale-[0.98]">
          <Share2 size={17} /> Share card
        </button>
        <button
          onClick={async () => {
            await copyPlain(cardUrl);
            toast("Link copied — the preview shows your card", "🔗");
          }}
          className="flex items-center justify-center gap-2 rounded-2xl border border-line2 bg-surface2 py-3.5 text-[14px] font-bold active:scale-[0.98]"
        >
          <Copy size={16} /> Copy card link
        </button>
      </div>
      <p className="mt-3 max-w-[300px] text-center text-[11px] text-faint">
        Tilt it. The link unfurls into this card in iMessage, Discord & WhatsApp — that preview is the invite.
      </p>
    </motion.div>
  );
}
