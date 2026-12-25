// Clock times in words, the same everywhere: hm(480) = "8:00", the end of a day is "24:00"; span([480, 1440]) = "8:00 to 24:00". Game minutes in, no state, so the data may use it too.
const DAY = 1440;
export const hm = (m) => { const t = Math.floor(m), d = t > 0 && t % DAY === 0 ? DAY : t % DAY; return `${Math.floor(d / 60)}:${String(d % 60).padStart(2, '0')}`; };
export const span = ([from, to]) => `${hm(from)} to ${hm(to)}`;
/** B.'s way of writing it on a note: "8 to 24". */
export const span24 = ([from, to]) => `${from / 60} to ${to / 60}`;
