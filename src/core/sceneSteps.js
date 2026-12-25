// All steps of a scene in one row, with those that hang inside another one right after it: what a tap brings (`taps`), what comes of a choice (`pick`, `either`), what is said on the way (`after`). For fetching pictures and for the checks.
export const allSteps = (list) => list.flatMap((s) => [s, ...allSteps([...(s.pick || []), ...(s.either || [])].flatMap((p) => p.steps)), ...allSteps((s.taps || []).flat()), ...allSteps(Object.values(s.after || {}).flat())]);
/** Everything somebody says in a step, a game's own words included: [{ who, lines }]. */
export const spoken = (s) => [s.say && { who: s.say, lines: s.lines }, ...['early', 'between', 'right', 'wrong', 'caught'].filter((k) => s[k]?.lines).map((k) => ({ who: s.by, lines: s[k].lines }))].filter(Boolean);
