"use client";

import { useState } from "react";
import { motion } from "framer-motion";
import { ArrowRight, Check } from "lucide-react";
import { useStore } from "@/store/useStore";
import { useUI, type Invite } from "@/store/useUI";
import { SCHOOLS } from "@/lib/schools";

export function Onboarding({ invite }: { invite: Invite | null }) {
  const signIn = useStore((s) => s.signIn);
  const openOverlay = useUI((s) => s.openOverlay);
  const setPendingInvite = useUI((s) => s.setPendingInvite);
  const [step, setStep] = useState(0);
  const [name, setName] = useState("");
  const [email, setEmail] = useState("");
  const [pw, setPw] = useState("");
  const [school, setSchool] = useState<string>("Harvard");

  const canAccount = name.trim().length >= 2 && /.+@.+\..+/.test(email) && pw.length >= 4;

  function finish() {
    // password is collected for realism but not persisted in this localStorage demo
    signIn({ name: name.trim(), email: email.trim(), school });
    if (invite) {
      setPendingInvite(invite);
      openOverlay({ kind: "accept", invite });
    }
  }

  return (
    <div className="app-backdrop relative flex h-full flex-col overflow-y-auto overflow-x-hidden px-6 pb-8 pt-[calc(env(safe-area-inset-top)+22px)]">
      {/* brand */}
      <div className="mb-6 flex items-center gap-2">
        <span className="grid h-9 w-9 place-items-center rounded-xl bg-surface2 text-lg shadow-[0_0_20px_rgba(56,224,138,0.25)]">🐺</span>
        <span className="font-serif text-[22px] tracking-tight">The Street</span>
      </div>

      {/* invite banner — the conversion-critical context that survives signup */}
      {invite && (
        <motion.div
          initial={{ opacity: 0, y: -8 }}
          animate={{ opacity: 1, y: 0 }}
          className="mb-5 rounded-2xl border border-accent/30 bg-accent/10 p-4"
        >
          <div className="text-[13px] font-bold text-accent">
            {invite.by} challenged you to a {invite.mode === "quick" ? "Quick Call duel" : `${invite.horizon} Portfolio duel`} 🥊
          </div>
          <div className="mt-1 text-[12px] text-muted">
            {invite.mode === "quick"
              ? `They scored ${invite.score}/10. Sign up to take your shot.`
              : "Sign up to accept and build your book."}
          </div>
        </motion.div>
      )}

      {step === 0 ? (
        <motion.div key="intro" initial={{ opacity: 0, y: 12 }} animate={{ opacity: 1, y: 0 }} className="flex flex-1 flex-col">
          <h1 className="text-balance font-serif text-[34px] leading-[1.05] tracking-tight">
            Trade mock money.<br />
            <span className="text-accent">Duel your friends.</span><br />
            Rule your campus.
          </h1>
          <p className="mt-4 max-w-[300px] text-[15px] leading-relaxed text-muted">
            $10,000 to start. Call the market, win 1v1 duels, and climb your school&apos;s ladder from
            Paper Hands to the Wolf of the Street.
          </p>

          <div className="mt-6 space-y-2.5">
            {[
              ["🥊", "Duel any friend — Quick Call or full Portfolio"],
              ["🏆", "Weekly ladder. One Wolf crowned per school"],
              ["🃏", "Win, and mint a shareable card of the beatdown"],
            ].map(([e, t]) => (
              <div key={t} className="flex items-center gap-3 rounded-xl border border-line bg-surface/60 px-3.5 py-3">
                <span className="text-lg">{e}</span>
                <span className="text-[13.5px] text-ink/90">{t}</span>
              </div>
            ))}
          </div>

          <div className="flex-1" />
          <button
            onClick={() => setStep(1)}
            className="mt-6 flex w-full items-center justify-center gap-2 rounded-2xl bg-accent py-4 text-[16px] font-extrabold text-accentink shadow-[0_14px_40px_-10px_rgba(56,224,138,0.6)] transition active:scale-[0.98]"
          >
            {invite ? "Accept the challenge" : "Get my $10,000"} <ArrowRight size={19} strokeWidth={2.6} />
          </button>
        </motion.div>
      ) : (
        <motion.div key="form" initial={{ opacity: 0, x: 14 }} animate={{ opacity: 1, x: 0 }} className="flex flex-1 flex-col">
          <h2 className="font-serif text-[26px] tracking-tight">Claim your seat</h2>
          <p className="mb-5 mt-1 text-[13px] text-muted">Email, a name, a password. No card, no catch.</p>

          <div className="space-y-3">
            <Field label="Display name" value={name} onChange={setName} placeholder="Jordan Reyes" autoFocus />
            <Field label="Email" value={email} onChange={setEmail} placeholder="you@school.edu" type="email" />
            <Field label="Password" value={pw} onChange={setPw} placeholder="min 4 characters" type="password" />
            <div>
              <label className="mb-1.5 block text-[11px] font-bold uppercase tracking-wider text-faint">School</label>
              <div className="grid grid-cols-2 gap-2">
                {SCHOOLS.slice(0, 8).map((s) => (
                  <button
                    key={s}
                    onClick={() => setSchool(s)}
                    className={`flex items-center justify-between rounded-xl border px-3 py-2.5 text-[13px] font-semibold transition ${
                      school === s ? "border-accent bg-accent/12 text-ink" : "border-line bg-surface/50 text-muted"
                    }`}
                  >
                    {s}
                    {school === s && <Check size={14} className="text-accent" />}
                  </button>
                ))}
              </div>
              <select
                value={SCHOOLS.slice(0, 8).includes(school as never) ? "" : school}
                onChange={(e) => e.target.value && setSchool(e.target.value)}
                className="mt-2 w-full rounded-xl border border-line bg-surface/50 px-3 py-2.5 text-[13px] text-muted outline-none"
              >
                <option value="">More schools…</option>
                {SCHOOLS.slice(8).map((s) => (
                  <option key={s} value={s} className="bg-surface text-ink">
                    {s}
                  </option>
                ))}
              </select>
            </div>
          </div>

          <div className="flex-1" />
          <button
            disabled={!canAccount}
            onClick={finish}
            className="mt-6 flex w-full items-center justify-center gap-2 rounded-2xl bg-accent py-4 text-[16px] font-extrabold text-accentink shadow-[0_14px_40px_-10px_rgba(56,224,138,0.6)] transition active:scale-[0.98] disabled:opacity-40"
          >
            {invite ? "Enter the duel" : "Enter The Street"} <ArrowRight size={19} strokeWidth={2.6} />
          </button>
          <p className="mt-3 text-center text-[11px] text-faint">
            Mock money only · figures illustrative · not investment advice
          </p>
        </motion.div>
      )}
    </div>
  );
}

function Field({
  label,
  value,
  onChange,
  placeholder,
  type = "text",
  autoFocus,
}: {
  label: string;
  value: string;
  onChange(v: string): void;
  placeholder: string;
  type?: string;
  autoFocus?: boolean;
}) {
  return (
    <div>
      <label className="mb-1.5 block text-[11px] font-bold uppercase tracking-wider text-faint">{label}</label>
      <input
        autoFocus={autoFocus}
        type={type}
        value={value}
        onChange={(e) => onChange(e.target.value)}
        placeholder={placeholder}
        className="w-full rounded-xl border border-line bg-surface/50 px-4 py-3 text-[15px] text-ink outline-none transition placeholder:text-faint focus:border-accent/60"
      />
    </div>
  );
}
