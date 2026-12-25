// A second pair of eyes for the long robot games (tools/play_weeks.mjs): notes what a player would notice over the days: the same words too often, two things on top of each other, Odin's jokes, places that take long.
// `const eyes = watcher(g, wrong)` · eyes.open() after every start of the page · eyes.day() at the end of a game day → a line for the log · eyes.went(place, ms) · eyes.end() = the slowest places.

import { ROOMS } from '../src/data/rooms.js';
import { ZONES } from '../src/data/zones.js';

const SIGNS = [...Object.values(ROOMS), ...Object.values(ZONES)].map((r) => r.name).filter(Boolean), sign = (text) => SIGNS.some((n) => text.endsWith(n) && text.length <= n.length + 4);   // where she is now: that may come as often as she walks in
const OFTEN = { bubble: 5, toast: 4 };      // the same words more often than this on one game day are too much
const TOGETHER = [['cutscene', 'dialogue'], ['shift', 'reveal'], ['cupshow', 'dialogue'], ['duel', 'dialogue'], ['shift', 'dialogue'], ['sheet', 'ask'], ['reveal', 'sheet'], ['reveal', 'duel'], ['moment', 'cupshow'], ['moment', 'duel'], ['moment', 'shift'], ['card-view', 'sheet'], ['card-view', 'duel'], ['toast', 'sheet'], ['toast', 'shift'], ['toast', 'duel'], ['toast', 'cupshow'], ['toast', 'cutscene']];   // meant to be (a talk under a message is not)

export function watcher(g, wrong) {
  const places = {};
  const open = () => g.ev((fine) => {
    const W = window.eyes = { said: { bubble: {}, toast: {} }, over: {}, jokes: [], last: {} }, app = document.getElementById('app');
    const things = { sheet: '.sheet.open', dialogue: '.dialogue:not(.out) .panel, .dialogue:not(.out)', reveal: '.reveal:not(.out)', moment: '.bigmoment:not(.out)', duel: '.duel', shift: '.shift', cupshow: '.cupshow', ask: '.ask-card section', knock: '#knock', note: '.bk-note .paper', night: '#tillMorning', ring: '#ring', dig: '.digtap', cutscene: '.cutscene', 'card-view': '.card-view', toast: '#toast.show' };
    const say = (kind, text) => { if (!text || W.last[kind] === text) return; W.last[kind] = text; W.said[kind][text] = (W.said[kind][text] || 0) + 1; };
    const box = (sel) => { for (const e of app.querySelectorAll(sel)) { const r = e.getBoundingClientRect(); if (r.width > 4 && r.height > 4 && +getComputedStyle(e).opacity > 0.4) return r; } return null; };
    let two = {};
    setInterval(() => {
      const room = window.__lara?.scenes.room(), b = room?.lara?.bubble, t = b?.active && b.list?.find((o) => o.type === 'Text')?.text;
      say('bubble', t || ''); if (!t) W.last.bubble = null;
      const toast = app.querySelector('#toast.show'); say('toast', toast?.textContent || ''); if (!toast) W.last.toast = null;
      const joke = window.__lara?.state.odin.last?.[0]; if (joke && joke !== W.last.joke) { W.last.joke = joke; W.jokes.push(joke); }
      const up = Object.entries(things).map(([k, sel]) => [k, box(sel)]).filter(([, r]) => r), now = {};
      for (let i = 0; i < up.length; i++) for (let j = i + 1; j < up.length; j++) {
        const [a, p] = up[i], [c, q] = up[j]; if (fine.some((f) => f.includes(a) && f.includes(c))) continue;
        const w = Math.min(p.right, q.right) - Math.max(p.left, q.left), h = Math.min(p.bottom, q.bottom) - Math.max(p.top, q.top);
        if (w > 8 && h > 8) now[`${a} + ${c}`] = [a, c].includes('toast') ? `“${toast?.textContent.slice(0, 60)}”` : 1;
      }
      for (const k of Object.keys(now)) { two[k] = (two[k] || 0) + 1; if (two[k] === 4) W.over[now[k] === 1 ? k : `${k} ${now[k]}`] = 1; }      // for more than half a second: not just one going while the other comes
      for (const k of Object.keys(two)) if (!now[k]) delete two[k];
    }, 200);
  }, TOGETHER);
  let keep = { said: { bubble: {}, toast: {} }, jokes: [] };
  /** Before the page is closed, and in the evening: take the notes out of it. */
  async function collect() {
    const W = await g.ev(() => { const w = window.eyes, out = { said: w.said, over: w.over, jokes: w.jokes }; Object.assign(w, { said: { bubble: {}, toast: {} }, over: {}, jokes: [] }); return out; });
    for (const kind of Object.keys(W.said)) for (const [text, n] of Object.entries(W.said[kind])) keep.said[kind][text] = (keep.said[kind][text] || 0) + n;
    keep.jokes.push(...W.jokes);
    for (const k of Object.keys(W.over)) wrong(`on top of each other: ${k}`);
  }
  return {
    open, collect,
    went(place, ms) { (places[place] ||= []).push(ms); },
    async day() {
      await collect();
      for (const [kind, most] of Object.entries(OFTEN)) for (const [text, n] of Object.entries(keep.said[kind])) if (n > most && !sign(text)) wrong(`said ${n} times on one day (${kind}): “${text.slice(0, 80)}”`);
      const top = (o) => Object.entries(o).sort((a, b) => b[1] - a[1]).slice(0, 2).map(([t, n]) => `${n}× “${t.slice(0, 40)}”`).join(', ');
      const line = `words: ${Object.keys(keep.said.bubble).length} different in her bubble (${top(keep.said.bubble)}); messages ${Object.keys(keep.said.toast).length} (${top(keep.said.toast)}); Odin: ${keep.jokes.join(', ') || 'no joke'}`;
      keep = { said: { bubble: {}, toast: {} }, jokes: [] };
      return line;
    },
    end() { const mid = (a) => a.sort((x, y) => x - y)[a.length >> 1]; return Object.entries(places).map(([p, a]) => [p, mid(a)]).sort((a, b) => b[1] - a[1]).slice(0, 5).map(([p, ms]) => `${p} ${(ms / 1000).toFixed(1)} s`).join(', '); },
  };
}
