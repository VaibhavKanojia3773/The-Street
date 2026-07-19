"use client";

import { useMemo } from "react";
import { useStore, wins, losses } from "@/store/useStore";
import { rankedBoard, schoolRoster, type Trader } from "./bots";
import type { TierId } from "./tiers";

export interface BoardInfo {
  board: Trader[];
  you: Trader | null;
  rank: number; // 1-indexed
  total: number;
  tier: TierId;
  isWolf: boolean;
  nextName: string | null; // person directly above you
  nextGap: number; // % you trail them by
}

export function useBoard(): BoardInfo {
  const account = useStore((s) => s.account);
  const weekReturn = useStore((s) => s.weekReturn);
  const w = useStore(wins);
  const l = useStore(losses);

  return useMemo(() => {
    if (!account) {
      return { board: [], you: null, rank: 0, total: 0, tier: "paper", isWolf: false, nextName: null, nextGap: 0 };
    }
    const roster = schoolRoster(account.school);
    const board = rankedBoard(roster, { name: account.name, handle: account.handle, weekReturn });
    const idx = board.findIndex((t) => t.isYou);
    const you = board[idx] ?? null;
    const above = idx > 0 ? board[idx - 1] : null;
    return {
      board,
      you,
      rank: idx + 1,
      total: board.length,
      tier: you?.tier ?? "paper",
      isWolf: !!you?.isWolf,
      nextName: above?.name ?? null,
      nextGap: above ? +(above.weekReturn - weekReturn).toFixed(2) : 0,
    };
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [account?.school, account?.name, account?.handle, weekReturn, w, l]);
}
