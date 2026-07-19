"use client";

import { create } from "zustand";

export type Screen = "home" | "play" | "board" | "profile";
export type Overlay =
  | { kind: "none" }
  | { kind: "quick"; challenge?: QuickChallenge }
  | { kind: "portfolio-setup" }
  | { kind: "portfolio-live" }
  | { kind: "pot" }
  | { kind: "accept"; invite: Invite }
  | { kind: "share"; card: true };

export interface QuickChallenge {
  by: string;
  score: number; // correct out of 10
  avg: number; // avg reaction seconds
  seed: string;
}

export interface Invite {
  by: string;
  mode: "quick" | "portfolio";
  horizon?: "1D" | "1W" | "1M";
  score?: number;
  avg?: number;
  oppReturn?: number;
  seed: string;
}

interface UIState {
  screen: Screen;
  overlay: Overlay;
  pendingInvite: Invite | null;
  setScreen(s: Screen): void;
  openOverlay(o: Overlay): void;
  closeOverlay(): void;
  setPendingInvite(i: Invite | null): void;
}

export const useUI = create<UIState>((set) => ({
  screen: "home",
  overlay: { kind: "none" },
  pendingInvite: null,
  setScreen: (screen) => set({ screen, overlay: { kind: "none" } }),
  openOverlay: (overlay) => set({ overlay }),
  closeOverlay: () => set({ overlay: { kind: "none" } }),
  setPendingInvite: (pendingInvite) => set({ pendingInvite }),
}));

// ---- challenge-link codec (URL-safe base64 of JSON) ----
export function encodeInvite(inv: Invite): string {
  const json = JSON.stringify(inv);
  const b64 = typeof window === "undefined" ? Buffer.from(json).toString("base64") : btoa(unescape(encodeURIComponent(json)));
  return b64.replace(/\+/g, "-").replace(/\//g, "_").replace(/=+$/, "");
}

export function decodeInvite(s: string): Invite | null {
  try {
    const b64 = s.replace(/-/g, "+").replace(/_/g, "/");
    const json = typeof window === "undefined" ? Buffer.from(b64, "base64").toString() : decodeURIComponent(escape(atob(b64)));
    const obj = JSON.parse(json);
    if (obj && (obj.mode === "quick" || obj.mode === "portfolio") && typeof obj.by === "string") return obj as Invite;
    return null;
  } catch {
    return null;
  }
}
