"use client";

import { create } from "zustand";
import { AnimatePresence, motion } from "framer-motion";

interface Toast {
  id: number;
  msg: string;
  emoji?: string;
}
interface ToastState {
  toasts: Toast[];
  push(msg: string, emoji?: string): void;
  remove(id: number): void;
}
let nid = 1;
const useToasts = create<ToastState>((set, get) => ({
  toasts: [],
  push: (msg, emoji) => {
    const id = nid++;
    set({ toasts: [...get().toasts.slice(-2), { id, msg, emoji }] });
    setTimeout(() => get().remove(id), 2600);
  },
  remove: (id) => set({ toasts: get().toasts.filter((t) => t.id !== id) }),
}));

export const toast = (msg: string, emoji?: string) => useToasts.getState().push(msg, emoji);

export function Toaster() {
  const toasts = useToasts((s) => s.toasts);
  return (
    <div className="pointer-events-none absolute inset-x-0 bottom-[86px] z-[95] flex flex-col items-center gap-2 px-4">
      <AnimatePresence>
        {toasts.map((t) => (
          <motion.div
            key={t.id}
            initial={{ y: 16, opacity: 0, scale: 0.95 }}
            animate={{ y: 0, opacity: 1, scale: 1 }}
            exit={{ y: 8, opacity: 0, scale: 0.97 }}
            transition={{ type: "spring", stiffness: 440, damping: 30 }}
            className="flex max-w-full items-center gap-2 rounded-full border border-line2 bg-surface2/95 px-4 py-2.5 text-[13px] font-semibold text-ink shadow-[0_16px_40px_rgba(0,0,0,0.6)] backdrop-blur"
          >
            {t.emoji && <span className="text-[15px]">{t.emoji}</span>}
            <span>{t.msg}</span>
          </motion.div>
        ))}
      </AnimatePresence>
    </div>
  );
}
