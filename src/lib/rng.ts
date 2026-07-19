// seeded PRNG + date helpers — deterministic daily seeds, same for everyone

export function hashSeed(str: string): number {
  let h = 1779033703 ^ str.length;
  for (let i = 0; i < str.length; i++) {
    h = Math.imul(h ^ str.charCodeAt(i), 3432918353);
    h = (h << 13) | (h >>> 19);
  }
  return (h ^= h >>> 16) >>> 0;
}

export function mulberry32(seed: number): () => number {
  let a = seed;
  return () => {
    a |= 0;
    a = (a + 0x6d2b79f5) | 0;
    let t = Math.imul(a ^ (a >>> 15), 1 | a);
    t = (t + Math.imul(t ^ (t >>> 7), 61 | t)) ^ t;
    return ((t ^ (t >>> 14)) >>> 0) / 4294967296;
  };
}

export function shuffle<T>(arr: readonly T[], rnd: () => number): T[] {
  const x = [...arr];
  for (let i = x.length - 1; i > 0; i--) {
    const j = Math.floor(rnd() * (i + 1));
    [x[i], x[j]] = [x[j], x[i]];
  }
  return x;
}

export function pick<T>(arr: readonly T[], n: number, rnd: () => number): T[] {
  return shuffle(arr, rnd).slice(0, n);
}

export function dateKey(d = new Date()): string {
  return `${d.getFullYear()}-${String(d.getMonth() + 1).padStart(2, "0")}-${String(d.getDate()).padStart(2, "0")}`;
}

/** short unique-ish id for accounts/duels */
export function uid(len = 8): string {
  const c = "abcdefghijklmnopqrstuvwxyz0123456789";
  let s = "";
  const rnd = mulberry32((Date.now() ^ Math.floor(Math.random() * 1e9)) >>> 0);
  for (let i = 0; i < len; i++) s += c[Math.floor(rnd() * c.length)];
  return s;
}
