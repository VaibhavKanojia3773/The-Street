"use client";

import { motion } from "framer-motion";
import { Home, Swords, Trophy, User } from "lucide-react";
import { useUI, type Screen } from "@/store/useUI";

const TABS: { id: Screen; icon: typeof Home; label: string }[] = [
  { id: "home", icon: Home, label: "Home" },
  { id: "play", icon: Swords, label: "Duel" },
  { id: "board", icon: Trophy, label: "Board" },
  { id: "profile", icon: User, label: "You" },
];

export function BottomNav() {
  const screen = useUI((s) => s.screen);
  const setScreen = useUI((s) => s.setScreen);

  return (
    <nav className="glass absolute inset-x-0 bottom-0 z-40 flex h-[70px] items-stretch border-t border-line pb-[env(safe-area-inset-bottom)]">
      {TABS.map((t) => {
        const active = screen === t.id;
        const Icon = t.icon;
        return (
          <button
            key={t.id}
            onClick={() => setScreen(t.id)}
            className="relative flex flex-1 flex-col items-center justify-center gap-1 pt-1.5"
            aria-label={t.label}
            aria-current={active ? "page" : undefined}
          >
            {active && (
              <motion.span
                layoutId="nav-glow"
                className="absolute top-0 h-[3px] w-10 rounded-b-full bg-accent"
                style={{ boxShadow: "0 0 12px var(--color-accent)" }}
                transition={{ type: "spring", stiffness: 500, damping: 38 }}
              />
            )}
            <Icon size={23} strokeWidth={active ? 2.4 : 1.8} className={active ? "text-accent" : "text-faint"} />
            <span className={`text-[10px] font-bold ${active ? "text-ink" : "text-faint"}`}>{t.label}</span>
          </button>
        );
      })}
    </nav>
  );
}
