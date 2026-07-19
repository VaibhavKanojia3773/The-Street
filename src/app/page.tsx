"use client";

import { useEffect, useState } from "react";
import { AnimatePresence, motion } from "framer-motion";
import { useStore } from "@/store/useStore";
import { usePot } from "@/store/usePot";
import { useUI, decodeInvite, type Invite } from "@/store/useUI";
import { Toaster } from "@/components/Toaster";
import { BottomNav } from "@/components/BottomNav";
import { Onboarding } from "@/components/screens/Onboarding";
import { Home } from "@/components/screens/Home";
import { Play } from "@/components/screens/Play";
import { Board } from "@/components/screens/Board";
import { Profile } from "@/components/screens/Profile";
import { QuickCall } from "@/components/games/QuickCall";
import { PortfolioSetup } from "@/components/games/PortfolioSetup";
import { PortfolioLive } from "@/components/games/PortfolioLive";
import { ThePot } from "@/components/games/ThePot";
import { AcceptInvite } from "@/components/games/AcceptInvite";
import { ShareSheet } from "@/components/screens/ShareSheet";

export default function Page() {
  const [mounted, setMounted] = useState(false);
  const account = useStore((s) => s.account);
  const screen = useUI((s) => s.screen);
  const overlay = useUI((s) => s.overlay);
  const pendingInvite = useUI((s) => s.pendingInvite);
  const setPendingInvite = useUI((s) => s.setPendingInvite);
  const openOverlay = useUI((s) => s.openOverlay);
  const [invite, setInvite] = useState<Invite | null>(null);

  // hydrate + parse challenge link once
  useEffect(() => {
    setMounted(true);
    const params = new URLSearchParams(window.location.search);
    // quick demo seed (reviewers / screenshots): ?demo=1 skips onboarding
    if (params.get("demo") && !useStore.getState().account) {
      useStore.getState().signIn({ name: "Jordan Reyes", email: "jordan@harvard.edu", school: "Harvard" });
    }
    const scr = params.get("screen");
    if (scr && ["home", "play", "board", "profile"].includes(scr)) {
      useUI.getState().setScreen(scr as never);
    }
    const ov = params.get("overlay");
    if (ov === "quick") useUI.getState().openOverlay({ kind: "quick" });
    if (ov === "quickplay")
      useUI.getState().openOverlay({ kind: "quick", challenge: { by: "Dev", score: 6, avg: 3, seed: "demo-seed" } });
    if (ov === "portfolio") useUI.getState().openOverlay({ kind: "portfolio-setup" });
    if (ov === "pot") useUI.getState().openOverlay({ kind: "pot" });
    // populated Pot for demo/screenshots
    if (params.get("potdemo")) {
      const ps = usePot.getState();
      if (!ps.pot) {
        ps.createPot("Dorm Degens", "Harvard", "Jordan Reyes");
        ps.addMember();
        ps.addMember();
        ps.buyForPot("NVDA", 205, 40000);
        ps.buyForPot("HOOD", 116, 24000);
        ps.buyForPot("RDDT", 140, 18000);
        usePot.setState((s) => ({
          pot: s.pot
            ? { ...s.pot, streak: 4, navHistory: [100000, 101200, 103400, 102800, 105600], peakNav: 105600 }
            : s.pot,
        }));
      }
      useUI.getState().openOverlay({ kind: "pot" });
    }
    if (ov === "share") useUI.getState().openOverlay({ kind: "share", card: true });
    const c = params.get("c");
    if (c) {
      const inv = decodeInvite(c);
      if (inv) {
        setInvite(inv);
        setPendingInvite(inv);
        window.history.replaceState({}, "", window.location.pathname);
      }
    }
  }, [setPendingInvite]);

  // if logged in and an invite is pending, jump straight to accept
  useEffect(() => {
    if (mounted && account && pendingInvite && overlay.kind === "none") {
      openOverlay({ kind: "accept", invite: pendingInvite });
    }
  }, [mounted, account, pendingInvite, overlay.kind, openOverlay]);

  if (!mounted) {
    return (
      <main className="app-backdrop grid h-dvh place-items-center">
        <div className="animate-pulse text-4xl">🐺</div>
      </main>
    );
  }

  return (
    <main className="mx-auto flex h-dvh w-full max-w-[440px] flex-col overflow-hidden">
      {!account ? (
        <Onboarding invite={invite} />
      ) : (
        <div className="app-backdrop relative flex h-full flex-col overflow-hidden">
          <div className="relative min-h-0 flex-1">
            <AnimatePresence mode="wait" initial={false}>
              <motion.div
                key={screen}
                initial={{ opacity: 0, y: 8 }}
                animate={{ opacity: 1, y: 0 }}
                exit={{ opacity: 0, y: -8 }}
                transition={{ duration: 0.2 }}
                className="absolute inset-0"
              >
                {screen === "home" && <Home />}
                {screen === "play" && <Play />}
                {screen === "board" && <Board />}
                {screen === "profile" && <Profile />}
              </motion.div>
            </AnimatePresence>
          </div>

          <BottomNav />
          <Toaster />

          <AnimatePresence>
            {overlay.kind === "quick" && <QuickCall key="quick" challenge={overlay.challenge} />}
            {overlay.kind === "portfolio-setup" && <PortfolioSetup key="pf-setup" />}
            {overlay.kind === "portfolio-live" && <PortfolioLive key="pf-live" />}
            {overlay.kind === "pot" && <ThePot key="pot" />}
            {overlay.kind === "accept" && <AcceptInvite key="accept" invite={overlay.invite} />}
            {overlay.kind === "share" && <ShareSheet key="share" />}
          </AnimatePresence>
        </div>
      )}
    </main>
  );
}
