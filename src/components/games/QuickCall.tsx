"use client";

import { useCallback, useEffect, useMemo, useRef, useState } from "react";
import { AnimatePresence, motion, useMotionValue, useTransform, type PanInfo } from "framer-motion";
import { X, ArrowLeft, ArrowRight, RefreshCw, Share2, Lock } from "lucide-react";
import { useStore } from "@/store/useStore";
import { useUI, encodeInvite, type QuickChallenge } from "@/store/useUI";
import { SIGNALS, renderEmphasis, type Signal } from "@/lib/signals";
import { BY_SYMBOL } from "@/lib/universe";
import { dateKey, hashSeed, mulberry32, shuffle } from "@/lib/rng";
import { copyChallenge } from "@/lib/share";
import { toast } from "@/components/Toaster";
import { TickerTile } from "@/components/bits";

const ROUND = 10;
const PER_CARD = 6;

interface Played {
  correct: boolean;
  reaction: number;
}

/** deterministic 10-card deck from a seed — same seed = same deck (Wordle trick) */
function deckFromSeed(seed: string): Signal[] {
  const rnd = mulberry32(hashSeed(seed));
  return shuffle(SIGNALS, rnd).slice(0, ROUND);
}

export function QuickCall({ challenge }: { challenge?: QuickChallenge }) {
  const account = useStore((s) => s.account)!;
  const recordQuick = useStore((s) => s.recordQuick);
  const closeOverlay = useUI((s) => s.closeOverlay);

  const seed = useMemo(() => challenge?.seed ?? `${account.id}:${dateKey()}:${Date.now()}`, [challenge, account.id]);
  const deck = useMemo(() => deckFromSeed(seed), [seed]);

  const [phase, setPhase] = useState<"intro" | "play" | "done">(challenge ? "play" : "intro");
  const [idx, setIdx] = useState(0);
  const [played, setPlayed] = useState<Played[]>([]);
  const [timeLeft, setTimeLeft] = useState(PER_CARD);
  const cardStart = useRef(Date.now());
  const busy = useRef(false);
  const [flash, setFlash] = useState<{ correct: boolean; sig: Signal; id: number } | null>(null);

  const score = played.filter((p) => p.correct).length;
  const avg = played.length ? played.reduce((a, p) => a + p.reaction, 0) / played.length : 0;

  const commit = useCallback(
    (dir: "up" | "down") => {
      if (busy.current || idx >= ROUND) return;
      busy.current = true;
      const sig = deck[idx];
      const reaction = Math.min(PER_CARD, (Date.now() - cardStart.current) / 1000);
      const correct = sig.move > 0 === (dir === "up");
      setPlayed((p) => [...p, { correct, reaction }]);
      setFlash({ correct, sig, id: Date.now() });
      setIdx((i) => i + 1);
      setTimeout(() => (busy.current = false), 180);
    },
    [deck, idx],
  );

  // per-card timer
  useEffect(() => {
    if (phase !== "play" || idx >= ROUND) return;
    cardStart.current = Date.now();
    setTimeLeft(PER_CARD);
    const t = setInterval(() => {
      const left = PER_CARD - (Date.now() - cardStart.current) / 1000;
      if (left <= 0) {
        clearInterval(t);
        if (!busy.current) commit(Math.random() > 0.5 ? "up" : "down"); // timeout = coin flip
      } else {
        setTimeLeft(left);
      }
    }, 100);
    return () => clearInterval(t);
  }, [phase, idx, commit]);

  // finish
  useEffect(() => {
    if (phase === "play" && idx >= ROUND) {
      const won = challenge ? score > challenge.score : true;
      const delta = (score - 5) * 0.4; // contribute to weekly return
      recordQuick(
        won,
        challenge ? `${score}/10 vs ${challenge.score}/10` : `${score}/10`,
        challenge?.by ?? "the daily deck",
        delta,
      );
      const to = setTimeout(() => setPhase("done"), 650);
      return () => clearTimeout(to);
    }
  }, [phase, idx, score, challenge, recordQuick]);

  return (
    <motion.div
      initial={{ y: "100%" }}
      animate={{ y: 0 }}
      exit={{ y: "100%" }}
      transition={{ type: "spring", stiffness: 320, damping: 34 }}
      className="app-backdrop absolute inset-0 z-[80] flex flex-col"
    >
      {/* header */}
      <div className="flex items-center gap-3 px-4 pt-[calc(env(safe-area-inset-top)+14px)]">
        <button onClick={closeOverlay} className="grid h-9 w-9 place-items-center rounded-full bg-surface2 text-muted" aria-label="Exit">
          <X size={18} />
        </button>
        <div className="flex items-center gap-1.5 font-serif text-[17px]">⚡ Quick Call</div>
        <div className="flex-1" />
        {challenge && (
          <div className="flex items-center gap-1 rounded-full bg-surface2 px-2.5 py-1 text-[11px] font-bold text-muted">
            <Lock size={11} className="text-gold" /> {challenge.by}: {challenge.score}/10
          </div>
        )}
      </div>

      {phase === "intro" && <Intro onStart={() => setPhase("play")} />}

      {phase === "play" && (
        <div className="relative flex min-h-0 flex-1 flex-col px-4 pb-5">
          {/* HUD */}
          <div className="flex items-center justify-between py-3">
            <div className="min-w-[70px]">
              <div className="text-[10px] font-bold uppercase tracking-wider text-faint">Calls</div>
              <div className="tabular text-[16px] font-extrabold">{played.length}/10</div>
            </div>
            <div className="text-center">
              <div className="tabular text-[15px] font-black tabular" style={{ color: timeLeft <= 2 ? "var(--color-down)" : "var(--color-ink)" }}>
                {timeLeft.toFixed(1)}s
              </div>
              <div className="mt-1 h-1 w-24 overflow-hidden rounded-full bg-surface3">
                <motion.div className="h-full bg-accent" animate={{ width: `${(timeLeft / PER_CARD) * 100}%` }} transition={{ ease: "linear", duration: 0.1 }} />
              </div>
            </div>
            <div className="min-w-[70px] text-right">
              <div className="text-[10px] font-bold uppercase tracking-wider text-faint">Score</div>
              <div className="tabular text-[16px] font-extrabold text-accent">{score}</div>
            </div>
          </div>

          {/* deck */}
          <div className="relative min-h-0 flex-1">
            <AnimatePresence>
              {[2, 1, 0].map((d) => {
                const i = idx + d;
                if (i >= ROUND) return null;
                return <CallCard key={i} sig={deck[i]} depth={d} onCommit={d === 0 ? commit : undefined} />;
              })}
            </AnimatePresence>

            {/* reveal flash */}
            <AnimatePresence>
              {flash && (
                <motion.div
                  key={flash.id}
                  initial={{ scale: 0.6, opacity: 0 }}
                  animate={{ scale: 1, opacity: 1 }}
                  exit={{ scale: 0.9, opacity: 0 }}
                  transition={{ type: "spring", stiffness: 460, damping: 26 }}
                  onAnimationComplete={() => setTimeout(() => setFlash((f) => (f?.id === flash.id ? null : f)), 480)}
                  className="pointer-events-none absolute inset-x-0 top-8 z-30 mx-auto w-fit rounded-2xl border border-line2 bg-surface2/95 px-5 py-3 text-center shadow-[0_16px_40px_rgba(0,0,0,0.6)] backdrop-blur"
                >
                  <div className={`text-[16px] font-black ${flash.correct ? "text-up" : "text-down"}`}>
                    {flash.correct ? "✓ Nailed it" : "✗ Wrong way"}
                  </div>
                  <div className="mt-0.5 text-[11.5px] font-semibold text-muted">
                    {flash.sig.symbol} {flash.sig.move > 0 ? "▲" : "▼"} {Math.abs(flash.sig.move).toFixed(1)}% · {flash.sig.date}
                  </div>
                </motion.div>
              )}
            </AnimatePresence>
          </div>

          {/* buttons */}
          <div className="flex gap-3 pt-4">
            <button
              onClick={() => commit("down")}
              className="flex flex-1 items-center justify-center gap-2 rounded-2xl py-4 text-[16px] font-extrabold text-white active:scale-[0.98]"
              style={{ background: "linear-gradient(180deg,#e0574c,#c0392b)" }}
            >
              <ArrowLeft size={19} strokeWidth={2.8} /> Down
            </button>
            <button
              onClick={() => commit("up")}
              className="flex flex-1 items-center justify-center gap-2 rounded-2xl py-4 text-[16px] font-extrabold text-white active:scale-[0.98]"
              style={{ background: "linear-gradient(180deg,#37d07f,#1f9d5b)" }}
            >
              Up <ArrowRight size={19} strokeWidth={2.8} />
            </button>
          </div>
          <p className="pt-2.5 text-center text-[11px] text-faint">swipe or tap · fastest correct calls win</p>
        </div>
      )}

      {phase === "done" && <Result score={score} avg={avg} challenge={challenge} seed={seed} onClose={closeOverlay} onReplay={() => { setIdx(0); setPlayed([]); setPhase("play"); }} />}
    </motion.div>
  );
}

/* ---- individual call card with drag ---- */
function CallCard({ sig, depth, onCommit }: { sig: Signal; depth: number; onCommit?: (d: "up" | "down") => void }) {
  const t = BY_SYMBOL[sig.symbol];
  const x = useMotionValue(0);
  const rotate = useTransform(x, [-240, 240], [-12, 12]);
  const upOp = useTransform(x, [30, 120], [0, 1]);
  const downOp = useTransform(x, [-120, -30], [1, 0]);
  const isTop = depth === 0;

  function onEnd(_: unknown, info: PanInfo) {
    if (!onCommit) return;
    if (Math.abs(info.offset.x) > 110 || Math.abs(info.velocity.x) > 600) {
      if (Math.abs(info.offset.x) > 30) onCommit(info.offset.x > 0 ? "up" : "down");
    }
  }

  return (
    <motion.div
      className="absolute inset-0"
      style={{ x: isTop ? x : 0, rotate: isTop ? rotate : 0, zIndex: 10 - depth }}
      drag={isTop && onCommit ? "x" : false}
      dragConstraints={{ left: 0, right: 0 }}
      dragElastic={0.9}
      onDragEnd={onEnd}
      initial={{ scale: 1 - (depth + 1) * 0.04, y: (depth + 1) * 12, opacity: depth >= 1 ? 0.6 : 1 }}
      animate={{ scale: 1 - depth * 0.04, y: depth * 12, opacity: depth === 2 ? 0.5 : 1 }}
      exit={{ x: (x.get() || 1) > 0 ? 500 : -500, opacity: 0, transition: { duration: 0.32 } }}
      transition={{ type: "spring", stiffness: 380, damping: 32 }}
    >
      <div className="flex h-full w-full flex-col overflow-hidden rounded-3xl border border-line2 bg-gradient-to-b from-surface2 to-surface shadow-[0_20px_50px_-20px_rgba(0,0,0,0.8)]">
        <div
          className="flex items-center justify-between px-5 pt-5"
          style={{ background: `radial-gradient(120% 120% at 85% 0%, hsl(${t?.hue ?? 150} 45% 20%), transparent 70%)` }}
        >
          <div className="flex items-center gap-3 pb-4">
            <TickerTile symbol={sig.symbol} size={48} />
            <div>
              <div className="text-[26px] font-black leading-none tracking-tight">{sig.symbol}</div>
              <div className="text-[12px] text-muted">{t?.name}</div>
            </div>
          </div>
          <div className="rounded-full border border-line2 bg-bg/50 px-2.5 py-1 text-[10px] font-bold uppercase tracking-wider text-muted">
            {sig.src}
          </div>
        </div>
        <div className="flex flex-1 items-center px-5">
          <p className="text-[19px] font-serif leading-[1.4]">
            {renderEmphasis(sig.line).map((c, i) => (
              <span key={i} className={c.em ? "font-bold text-accent underline decoration-accent/50 decoration-2 underline-offset-4" : ""}>
                {c.text}
              </span>
            ))}
          </p>
        </div>
        <div className="flex items-center justify-between border-t border-line px-5 py-3.5 text-[11px] font-bold uppercase tracking-wider text-faint">
          <span>Verified move</span>
          <span>revealed after your call</span>
        </div>
      </div>

      {isTop && onCommit && (
        <>
          <motion.span style={{ opacity: upOp }} className="pointer-events-none absolute left-5 top-6 -rotate-12 rounded-xl border-[3px] border-up px-3 py-1 text-[24px] font-black text-up">
            UP
          </motion.span>
          <motion.span style={{ opacity: downOp }} className="pointer-events-none absolute right-5 top-6 rotate-12 rounded-xl border-[3px] border-down px-3 py-1 text-[24px] font-black text-down">
            DOWN
          </motion.span>
        </>
      )}
    </motion.div>
  );
}

function Intro({ onStart }: { onStart(): void }) {
  return (
    <div className="flex flex-1 flex-col justify-center px-6 pb-8 text-center">
      <motion.div initial={{ scale: 0.85, opacity: 0 }} animate={{ scale: 1, opacity: 1 }} className="text-[64px]">
        ⚡
      </motion.div>
      <h2 className="mt-2 font-serif text-[30px] tracking-tight">Swipe your read.</h2>
      <p className="mx-auto mt-3 max-w-[280px] text-[14.5px] leading-relaxed text-muted">
        10 setups. 6 seconds each. Swipe <b className="text-up">right / Up</b> if it rips, <b className="text-down">left / Down</b> if it dumps.
        Fastest correct calls win.
      </p>
      <button
        onClick={onStart}
        className="mx-auto mt-8 w-full max-w-[280px] rounded-2xl bg-accent py-4 text-[16px] font-extrabold text-accentink shadow-[0_14px_40px_-10px_rgba(56,224,138,0.6)] active:scale-[0.98]"
      >
        Start the round
      </button>
    </div>
  );
}

function Result({
  score,
  avg,
  challenge,
  seed,
  onClose,
  onReplay,
}: {
  score: number;
  avg: number;
  challenge?: QuickChallenge;
  seed: string;
  onClose(): void;
  onReplay(): void;
}) {
  const account = useStore((s) => s.account)!;
  const openOverlay = useUI((s) => s.openOverlay);
  const won = challenge ? score > challenge.score : score >= 6;
  const tie = challenge && score === challenge.score;

  return (
    <motion.div initial={{ opacity: 0, y: 16 }} animate={{ opacity: 1, y: 0 }} className="flex flex-1 flex-col justify-center px-6 pb-8 text-center">
      <div className="tabular text-[80px] font-black leading-none">{score}<span className="text-[32px] text-faint">/10</span></div>
      <div className="mt-1 text-[13.5px] text-muted">avg reaction {avg.toFixed(1)}s</div>

      {challenge ? (
        <div className="mx-auto mt-5 flex w-full max-w-[300px] items-center justify-center gap-4 rounded-2xl border border-line2 bg-surface2 py-4">
          <div>
            <div className="text-[10px] font-bold uppercase tracking-wider text-faint">You</div>
            <div className={`tabular text-[26px] font-black ${won ? "text-up" : tie ? "" : "text-down"}`}>{score}</div>
          </div>
          <div className="text-[12px] font-bold text-faint">VS</div>
          <div>
            <div className="text-[10px] font-bold uppercase tracking-wider text-faint">{challenge.by}</div>
            <div className={`tabular text-[26px] font-black ${won ? "text-down" : tie ? "" : "text-up"}`}>{challenge.score}</div>
          </div>
        </div>
      ) : null}

      <h2 className="mt-5 font-serif text-[26px] tracking-tight">
        {challenge ? (won ? "You cooked them. 🔥" : tie ? "Dead heat." : "They got you.") : score >= 8 ? "Elite read. 🦈" : score >= 6 ? "Solid session." : "Rough tape."}
      </h2>

      <div className="mx-auto mt-7 grid w-full max-w-[300px] gap-2.5">
        {won && (
          <button
            onClick={() => openOverlay({ kind: "share", card: true })}
            className="flex items-center justify-center gap-2 rounded-2xl bg-accent py-4 text-[15px] font-extrabold text-accentink active:scale-[0.98]"
          >
            <Share2 size={17} /> Share the win
          </button>
        )}
        {!challenge && (
          <button
            onClick={async () => {
              const link = encodeInvite({ by: account.name.split(" ")[0], mode: "quick", score, avg: +avg.toFixed(1), seed });
              await copyChallenge(link, `I scored ${score}/10 on The Street. Beat it 🥊`);
              toast("Challenge link copied — send it", "🔗");
            }}
            className="rounded-2xl border border-line2 bg-surface2 py-4 text-[15px] font-extrabold active:scale-[0.98]"
          >
            ⚔️ Challenge a friend with {score}
          </button>
        )}
        <button onClick={onReplay} className="flex items-center justify-center gap-2 rounded-2xl border border-line py-3.5 text-[14px] font-bold text-muted active:scale-[0.98]">
          <RefreshCw size={16} /> Play again
        </button>
        <button onClick={onClose} className="py-2 text-[13px] font-semibold text-faint">
          Back to home
        </button>
      </div>
    </motion.div>
  );
}
