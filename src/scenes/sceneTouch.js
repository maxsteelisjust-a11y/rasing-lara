// Something for the fingers inside a scene, part 1 (steps of data/meetings.js, data/questTwists.js, data/bigScenes.js): keep a finger down, breathe together, wait without touching, tap for what comes next,
// choose one of two, tap to run. Nobody can lose: a finger too early or too late is part of the joke and it goes on. Things that are drawn or that lie about: scenes/sceneStones.js. `ms` is the MeetingScenes.
import { bus } from '../core/bus.js';
import { friends } from '../systems/friends.js';
import { HOLD_WITH } from './sceneWith.js';
import { FLOOR_DEPTH } from './roomProps.js';

const GRACE_MS = 350;       // a tap that was still meant for the line before doesn't count
const HINT_MS = 8000;       // nobody touches: the tip nods
export const wait = (t) => new Promise((r) => setTimeout(r, t));
/** Every touch is heard: 'tap', 'good' or 'oops'. */
export const touch = (name = 'tap') => { bus.emit('scene:touch', { name }); navigator.vibrate?.(name === 'oops' ? 25 : 10); };

/** The short line that says what to do, with a bar when there is something to fill. now = what a finger should do at this moment ('tap' | 'hold' | 'up' | 'wait' | 'button'), written on it for the robots that play (tools/scene_hands.mjs). */
export function tipLine(ms, text, now, bar = false) {
  const el = Object.assign(document.createElement('p'), { className: `cuetip game${bar ? ' bar' : ''}` }), words = el.appendChild(document.createElement('span')), fill = bar ? el.appendChild(document.createElement('u')) : null;
  words.textContent = text;
  el.dataset.now = now;
  ms.layer.append(el);
  let timer;
  const rest = () => { el.classList.remove('nudge'); clearTimeout(timer); timer = setTimeout(() => el.classList.add('nudge'), HINT_MS); };
  rest();
  return { el, rest, now: (what) => { if (el.dataset.now !== what) el.dataset.now = what; }, fill: (k) => { if (fill) fill.style.width = `${Math.round(Math.min(1, k) * 100)}%`; }, say: (t) => { if (words.textContent !== t) words.textContent = t; }, gone: () => { clearTimeout(timer); el.remove(); } };
}

/** Listen for a finger on the scene; returns how to stop. One that is down already when the game begins counts as soon as the first moment is over. */
export function finger(ms, down, up) {
  const layer = ms.layer, t0 = Date.now();
  let on = false, early = null;
  const start = (e) => { on = true; down(e); };
  const d = (e) => { const left = GRACE_MS - (Date.now() - t0); if (left <= 0) start(e); else if (up) { clearTimeout(early); early = setTimeout(() => start(e), left); } };
  const u = () => { clearTimeout(early); if (on) { on = false; up?.(); } };
  layer.addEventListener('pointerdown', d);
  for (const n of ['pointerup', 'pointercancel']) window.addEventListener(n, u);
  return () => { clearTimeout(early); layer.removeEventListener('pointerdown', d); for (const n of ['pointerup', 'pointercancel']) window.removeEventListener(n, u); };
}

/** fn(dt) with every picture the room draws, until it says it is done (true) or the room is left. */
export function each(ms, fn) {
  const { events } = ms.room;
  return new Promise((done) => {
    const tick = (_, dt) => { if (fn(dt)) { events.off('update', tick); done(); } };
    events.on('update', tick);
  });
}

/** A round button that stays over a spot of the room (at() = where). */
export function button(ms, at, face, cls = '') {
  const el = Object.assign(document.createElement('button'), { className: `pawmark ${cls}` });
  if (face instanceof Node) el.append(face); else el.textContent = face;
  ms.layer.append(el);
  const place = () => { if (!el.isConnected || !ms.room.sys.isActive()) return; const p = ms.room.screenPoint(at()); el.style.left = `${p.x}px`; el.style.top = `${p.y}px`; requestAnimationFrame(place); };
  place();
  return el;
}
export const pressed = (el) => new Promise((done) => el.addEventListener('click', done, { once: true }));

/** Where a button of a step sits: on an actor, on Lara, or at a spot. */
export function placeOf(ms, at, dy = 0) {
  const L = ms.room.lara;
  if (at === 'lara') return () => ({ x: L.x, y: L.y - L.dh * L.scaleY * 0.45 + dy });
  const a = ms.actors[at];
  return a ? () => ({ x: a.x, y: a.y - a.displayHeight * 0.45 + dy }) : () => ({ x: at[0], y: at[1] + dy });
}

export const touchSteps = {
  /** A finger on the screen for a while. early = what they say when it comes off too soon, and it begins again, a bit shorter; min = whoever has held on so long may let go; without both the time just stands still meanwhile. */
  async hold(ms, s, scene) {
    const { by, early, min, pose = 'idle', loose = 'look' } = s, looks = (s.with || []).map((w) => HOLD_WITH[w.do](ms, w));
    let need = s.hold;
    if (s.air) ms.layer.append(Object.assign(document.createElement('p'), { className: 'onair', textContent: s.air }));
    const round = async () => {
      const tip = tipLine(ms, s.tip, 'hold', true);
      let held = 0, down = false, end = null;
      ms.plan([{ pose: loose, ms: 1e9 }]);
      const off = finger(ms, () => { down = true; touch(); tip.rest(); ms.plan([{ pose, ms: 1e9 }]); }, () => {
        down = false;
        tip.rest();
        if (end) return;
        if (early) end = 'early'; else if (min && held >= min) end = 'held'; else ms.plan([{ pose: loose, ms: 1e9 }]);
      });
      await each(ms, (dt) => {
        if (down) held += dt;
        tip.fill(held / need);
        looks.forEach((l) => l.at(Math.min(1, held / need), down));
        if (held >= need) end = 'held';
        return !!end;
      });
      off();
      tip.gone();
      return end;
    };
    while (await round() === 'early') {
      touch('oops');
      await ms.step({ say: by, ...early }, scene);
      need = Math.max(1200, need * 0.65);
    }
    touch('good');
    ms.layer.querySelector('.onair')?.remove();
    await Promise.all(looks.map((l) => l.off?.()));
  },

  /** In (finger down) and out (let go), so many times, Lara and somebody side by side. wild = how much too fast they are at it each time; between = what they ask after so many. known = only once this quest is done, else one long `hold`. */
  async breaths(ms, s, scene) {
    const { breaths, by, wild = [], between, tip: text, out, known } = s, a = ms.actors[by], { hopper } = ms.room.lara;
    if (!a) return;
    if (known && !friends.finished(known)) { await touchSteps.hold(ms, { hold: 4000, tip: s.first, pose: 'settle', loose: 'settle' }, scene); return; }
    const sx = a.scaleX, sy = a.scaleY;
    for (let i = 0; i < breaths; i++) {
      const tip = tipLine(ms, text, 'hold', true);
      let k = 0, down = false, going = false, t = 0;
      const off = finger(ms, () => { if (!going) { down = true; touch(); tip.rest(); } }, () => { down = false; tip.rest(); if (k > 0.55) going = true; });
      await each(ms, (dt) => {
        t += dt;
        k = Math.max(0, Math.min(1, k + (down && !going ? dt / 1700 : going ? -dt / 1500 : -dt / 700)));
        tip.fill(k);
        const full = k >= 1 || going;
        tip.say(full ? out : text);
        tip.now(full ? 'up' : 'hold');
        const w = wild[i] || 0, own = w * (0.5 + 0.5 * Math.sin(t / 55)) + (1 - w) * k;
        a.setScale(sx * (1 + 0.07 * own), sy * (1 + 0.05 * own));
        hopper.setScale(1 + 0.08 * k, 1 + 0.06 * k);
        return going && k <= 0;
      });
      off();
      tip.gone();
      a.setScale(sx, sy);
      hopper.setScale(1);
      touch('good');
      if (between?.after === i + 1) await ms.step({ say: by, mood: between.mood, lines: between.lines }, scene);
    }
  },

  /** So many ms without a touch. Whoever taps: they look at their shoes, breathe in and it begins again, twice at most; then it goes on by itself. */
  async quiet(ms, { quiet, tip: text, by }) {
    const sc = ms.room, a = ms.actors[by], tip = tipLine(ms, text, 'wait');
    let left = quiet, taps = 0;
    const off = finger(ms, () => {
      if (++taps > 2) return;
      touch('oops');
      left = taps > 1 ? 1600 : quiet;
      if (!a) return;
      const sy = a.scaleY;
      sc.tweens.killTweensOf(a);
      sc.tweens.chain({ targets: a, tweens: [{ angle: 5, duration: 260 }, { angle: 5, duration: 420 }, { angle: 0, scaleY: sy * 1.03, duration: 420, ease: 'Sine.easeInOut' }, { scaleY: sy, duration: 500, ease: 'Sine.easeInOut' }] });
    });
    await each(ms, (dt) => { left -= dt; return left <= 0; });
    off();
    tip.gone();
  },

  /** One tap for each of these little lists of steps. at = a button there (an actor, 'lara' or [x, y]; icon = what is on it), without it a tap anywhere will do. */
  async taps(ms, { taps, tip: text, at, dy, icon = '🐾' }, scene) {
    const tip = tipLine(ms, text, at ? 'button' : 'tap');
    for (const steps of taps) {
      if (at) { const el = button(ms, placeOf(ms, at, dy), icon); await pressed(el); el.remove(); } else await new Promise((done) => { const off = finger(ms, () => { off(); done(); }); });
      touch();
      tip.rest();
      tip.el.hidden = steps.some((s) => s.say);
      for (const step of steps) { if (!ms.room.sys.isActive()) return; await ms.step(step, scene); }
      tip.el.hidden = false;
    }
    tip.gone();
  },

  /** One of two: each has a picture, a word and what comes of it. */
  async either(ms, { either, tip: text, at }, scene) {
    const tip = tipLine(ms, text, 'button'), row = Object.assign(document.createElement('div'), { className: 'either' });
    const picked = await new Promise((done) => {
      for (const e of either) { const b = Object.assign(document.createElement('button'), { className: 'pawmark', innerHTML: `${e.icon}<small>${e.label}</small>` }); b.addEventListener('click', () => done(e), { once: true }); row.append(b); }
      ms.layer.append(row);
      const place = () => { if (!row.isConnected || !ms.room.sys.isActive()) return; const p = ms.room.screenPoint(placeOf(ms, at)()); row.style.left = `${Math.max(90, Math.min(ms.layer.clientWidth - 90, p.x))}px`; row.style.top = `${p.y}px`; requestAnimationFrame(place); };
      place();
    });
    touch();
    row.remove();
    tip.gone();
    for (const step of picked.steps) { if (!ms.room.sys.isActive()) return; await ms.step(step, scene); }
  },

  /** She runs along the path, a piece with every tap; `lead` is always one stop ahead (stops), waves and waits. */
  async dash(ms, { dash, path, lead, stops, tip: text }) {
    const sc = ms.room, a = ms.actors[lead], tip = tipLine(ms, text, 'tap', true), L = sc.lara, line = [[L.x, L.y], ...path];
    const legs = line.slice(1).map((p, i) => Math.hypot(p[0] - line[i][0], p[1] - line[i][1])), all = legs.reduce((x, y) => x + y, 0);
    const spot = (k) => { let far = k * all, i = 0; while (i < legs.length - 1 && far > legs[i]) far -= legs[i++]; const part = Math.min(1, far / legs[i]); return { x: line[i][0] + (line[i + 1][0] - line[i][0]) * part, y: line[i][1] + (line[i + 1][1] - line[i][1]) * part }; };
    const size = a?.getData('size'), next = () => {
      const p = stops.shift();
      if (!a || !p) return;
      sc.fx('gojo_infinity', { x: a.x, y: a.y - a.displayHeight * 0.5 }, 1.1);
      a.setPosition(p[0], p[1]).setDepth(FLOOR_DEPTH + p[1]).setTexture(ms.spriteKey(lead, 'wave')).setScale(ms.scaleOf(lead, size, p[1])).setFlipX(false);
      sc.fx('gojo_infinity', { x: a.x, y: a.y - a.displayHeight * 0.5 }, 1.1);
    };
    stops = [...stops];
    const every = dash / (stops.length + 1);
    let n = 0;
    await new Promise((done) => {
      const off = finger(ms, () => {
        n++;
        touch();
        tip.rest();
        tip.fill(n / dash);
        if (n < dash && Math.floor(n / every) > Math.floor((n - 1) / every)) next();
        ms.plan([{ walk: sc.clampToFloor(spot(n / dash)), run: true }, { pose: 'bow', ms: 1e9 }]);
        if (n < dash) return;
        off();
        while (stops.length) next();
        done();
      });
    });
    tip.gone();
    const [x, y] = path.at(-1);
    await ms.walk({ x, y }, true);
  },
};
