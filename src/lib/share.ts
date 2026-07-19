"use client";

export function origin(): string {
  if (typeof window === "undefined") return "";
  return window.location.origin;
}

export function challengeUrl(encoded: string): string {
  return `${origin()}/?c=${encoded}`;
}

async function copy(text: string): Promise<boolean> {
  try {
    await navigator.clipboard.writeText(text);
    return true;
  } catch {
    const ta = document.createElement("textarea");
    ta.value = text;
    ta.style.position = "fixed";
    ta.style.opacity = "0";
    document.body.appendChild(ta);
    ta.select();
    try {
      document.execCommand("copy");
      return true;
    } catch {
      return false;
    } finally {
      ta.remove();
    }
  }
}

/** share (native sheet if available) or copy a challenge link with a hook line */
export async function copyChallenge(encoded: string, line: string): Promise<void> {
  const url = challengeUrl(encoded);
  const text = `${line}\n${url}`;
  if (navigator.share) {
    try {
      await navigator.share({ text: line, url, title: "The Street" });
      return;
    } catch {
      /* fall through */
    }
  }
  await copy(text);
}

export async function copyPlain(text: string): Promise<void> {
  await copy(text);
}
