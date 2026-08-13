/**
 * Small deterministic PRNG utilities so a puzzle can be reproduced exactly
 * from a seed string (needed for shareable links).
 */

/** Hash an arbitrary string down to a 32-bit unsigned int. */
function xmur3(str: string): () => number {
  let h = 1779033703 ^ str.length;
  for (let i = 0; i < str.length; i++) {
    h = Math.imul(h ^ str.charCodeAt(i), 3432918353);
    h = (h << 13) | (h >>> 19);
  }
  return function () {
    h = Math.imul(h ^ (h >>> 16), 2246822507);
    h = Math.imul(h ^ (h >>> 13), 3266489909);
    h ^= h >>> 16;
    return h >>> 0;
  };
}

/** Mulberry32 - fast, small, deterministic PRNG producing floats in [0, 1). */
function mulberry32(seed: number): () => number {
  let a = seed;
  return function () {
    a |= 0;
    a = (a + 0x6d2b79f5) | 0;
    let t = Math.imul(a ^ (a >>> 15), 1 | a);
    t = (t + Math.imul(t ^ (t >>> 7), 61 | t)) ^ t;
    return ((t ^ (t >>> 14)) >>> 0) / 4294967296;
  };
}

export type RNG = {
  next: () => number;
  range: (min: number, max: number) => number;
  int: (min: number, maxExclusive: number) => number;
  pick: <T>(arr: T[]) => T;
  chance: (p: number) => boolean;
};

export function createRNG(seed: string): RNG {
  const seedFn = xmur3(seed);
  const next = mulberry32(seedFn());
  return {
    next,
    range: (min, max) => min + next() * (max - min),
    int: (min, maxExclusive) => Math.floor(min + next() * (maxExclusive - min)),
    pick: (arr) => arr[Math.floor(next() * arr.length)],
    chance: (p) => next() < p,
  };
}

/** Deterministically hash a string to a float in [0, 1). Used to cluster
 * colours across nearby regions without needing a full noise library. */
export function hashToUnit(str: string): number {
  const h = xmur3(str)();
  return h / 4294967296;
}

/** Generate a short, URL-friendly random seed. */
export function randomSeed(): string {
  const chars = "abcdefghijklmnopqrstuvwxyz0123456789";
  let out = "";
  for (let i = 0; i < 8; i++) {
    out += chars[Math.floor(Math.random() * chars.length)];
  }
  return out;
}
