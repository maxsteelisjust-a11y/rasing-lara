// Little helpers for luck: pick one of a list, a number between two, or a key from a table of weights ({ common: 70, rare: 24 }).
export const pick = (list) => list[Math.floor(Math.random() * list.length)];
export const between = ([a, b]) => a + Math.floor(Math.random() * (b - a + 1));
export function weighted(table) {
  const entries = Object.entries(table);
  let r = Math.random() * entries.reduce((s, [, w]) => s + w, 0);
  for (const [k, w] of entries) { if ((r -= w) < 0) return k; }
  return entries[0][0];
}
