// The player for all sound (Web Audio): short sounds and the endless tunes, decoded once and kept, so nothing is fetched or unpacked while playing. It wakes on Daddy's first tap, never before,
// sleeps while the app is in the background, and does nothing at all when both sliders are off. A sound that cannot be loaded or played is simply not heard: the game never notices.
// What plays when: data/sounds.js + systems/sounds.js.
import { url } from './assets.js';

const RATE = 44100;        // the files' own rate: a tune keeps its exact length, so its loop has no gap
const LATE_MS = 250;       // a sound that is still loading may come this late, then it is left out
const EASE = 0.03;         // seconds a slider's change takes (no clicks in the ear)
const Ctx = globalThis.AudioContext || globalThis.webkitAudioContext;

let ctx = null, broken = !Ctx;
const buses = {};                           // { effects, music }: one gain each
const levels = { effects: 0, music: 0 };    // the sliders (0 = off)
const buffers = new Map();                  // name → promise of its decoded sound (null = it failed)
const ready = new Map();                    // name → the decoded sound
const live = new Set();                     // short sounds playing now or waiting for their turn

const away = () => document.hidden;
const wanted = () => levels.effects > 0 || levels.music > 0;
/** Sound is allowed right now. */
const awake = () => !!ctx && !away() && wanted();

async function bytes(src) {
  if (!src.startsWith('data:')) { const r = await fetch(src); if (!r.ok) throw new Error(r.status); return r.arrayBuffer(); }
  const text = atob(src.slice(src.indexOf(',') + 1)), out = new Uint8Array(text.length);      // the one-file build carries its sounds inside
  for (let i = 0; i < text.length; i++) out[i] = text.charCodeAt(i);
  return out.buffer;
}

function load(name) {
  if (!buffers.has(name)) buffers.set(name, bytes(url(`sounds/${name}`)).then((b) => ctx.decodeAudioData(b)).then((b) => { ready.set(name, b); return b; }).catch(() => null));
  return buffers.get(name);
}

function begin(buffer, bus, vol, at, loop) {
  const src = ctx.createBufferSource(), gain = ctx.createGain();
  src.buffer = buffer;
  src.loop = loop;
  gain.gain.value = vol;
  src.connect(gain).connect(buses[bus]);
  src.start(at);
  src.onended = () => { live.delete(src); gain.disconnect(); };
  return { src, gain };
}

function hush() { for (const src of live) { try { src.stop(); } catch { /* it was over already */ } } live.clear(); }

/** Awake or asleep, as it should be now. */
function settle() {
  if (!ctx) return;
  const on = awake();
  if (!on) hush();
  if (on && ctx.state !== 'running') ctx.resume().catch(() => {});
  else if (!on && ctx.state === 'running') ctx.suspend().catch(() => {});
}

export const sound = {
  /** Listen for the first tap and for the app going away. onWake = called once, when sound is possible. */
  init(onWake) {
    if (broken) return;
    const tap = () => {
      if (!ctx && wanted() && !broken) {
        try {
          ctx = new Ctx({ sampleRate: RATE, latencyHint: 'balanced' });
          for (const bus of ['effects', 'music']) { buses[bus] = ctx.createGain(); buses[bus].gain.value = levels[bus]; buses[bus].connect(ctx.destination); }
        } catch { broken = true; ctx = null; return; }
        onWake();
      }
      settle();
    };
    for (const e of ['pointerup', 'click', 'keydown']) window.addEventListener(e, tap, { capture: true, passive: true });
    document.addEventListener('visibilitychange', settle);
    window.addEventListener('pagehide', () => { hush(); ctx?.suspend().catch(() => {}); });
    window.addEventListener('pageshow', settle);
  },

  /** A slider: 'effects' or 'music', 0 to 1. At once, also while something plays. */
  level(bus, v) {
    levels[bus] = v;
    if (!ctx) return;
    buses[bus].gain.setTargetAtTime(v, ctx.currentTime, EASE);
    if (bus === 'effects' && !v) hush();
    settle();
  },
  levelOf: (bus) => levels[bus],

  /** Can anything be heard on this slider? */
  can: (bus) => awake() && levels[bus] > 0,

  /** Fetch and unpack these one by one, in the background. */
  async preload(names) { for (const n of names) if (ctx) await load(n); },

  /** Play a short sound. wait = ms from now. False = it is not heard. */
  play(name, vol, wait = 0) {
    if (!this.can('effects')) return false;
    const now = (late = 0) => {
      const b = ready.get(name);
      if (!b || !this.can('effects')) return;
      try { live.add(begin(b, 'effects', vol, ctx.currentTime + Math.max(0, wait - late) / 1000, false).src); } catch { /* not heard */ }
    };
    if (ready.has(name)) { now(); return true; }
    const asked = performance.now();
    load(name).then(() => { const late = performance.now() - asked; if (late < LATE_MS + wait) now(late); });
    return true;
  },

  /** Start an endless tune, coming up over `up` seconds. Resolves with { level(v, seconds), end(seconds) }, or null when it cannot play. */
  async tune(name, vol, up) {
    if (!ctx || !await load(name) || !this.can('music')) return null;
    try {
      const { src, gain } = begin(ready.get(name), 'music', 0, 0, true);
      const to = (v, secs) => {
        const t = ctx.currentTime, g = gain.gain, from = g.value;
        g.cancelScheduledValues(t);
        g.setValueAtTime(from, t);
        g.linearRampToValueAtTime(v, t + secs);
      };
      to(vol, up);
      return { level: to, end(secs) { to(0, secs); src.stop(ctx.currentTime + secs + 0.05); } };
    } catch { return null; }
  },

  /** For the tests and the console: what the player is doing. */
  look: () => ({ state: ctx?.state || 'none', rate: ctx?.sampleRate, loaded: [...ready.keys()], playing: live.size, effects: buses.effects?.gain.value, music: buses.music?.gain.value, ctx, buses, ready }),
};
