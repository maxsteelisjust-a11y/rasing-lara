// Little helpers for luck: pick one of a list, a number between two, or a key from a table of weights ({ common: 70, rare: 24 }).
export const pick = (list) => list[Math.floor(Math.random() * list.length)];
export const between = ([a, b]) => a + Math.floor(Math.random() * (b - a + 1));
/** The same things in another order (a new list). */
export const shuffled = (list) => { const out = [...list]; for (let i = out.length - 1; i > 0; i--) { const j = Math.floor(Math.random() * (i + 1)); [out[i], out[j]] = [out[j], out[i]]; } return out; };
export function weighted(table) {
  const entries = Object.entries(table);
  let r = Math.random() * entries.reduce((s, [, w]) => s + w, 0);
  for (const [k, w] of entries) { if ((r -= w) < 0) return k; }
  return entries[0][0];
}
/** Luck that can be repeated: the same number gives the same row of numbers 0..1 (the lessons, src/minigames/lessons/: a new game every time, and one a test can play again). */
export function seeded(n) {
  let a = n >>> 0;
  return () => { a = (a + 0x6d2b79f5) | 0; let t = Math.imul(a ^ (a >>> 15), 1 | a); t = (t + Math.imul(t ^ (t >>> 7), 61 | t)) ^ t; return ((t ^ (t >>> 14)) >>> 0) / 4294967296; };
}
