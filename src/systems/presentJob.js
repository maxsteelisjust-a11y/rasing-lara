// The Present Job, the rules (data/presentJob.js, docs/REFINE_PLAN.md §2): one present from each friend Lara has met, up to three a game day, in any order; from the scene day of the season
// (24 December) the Grinch counts them, then they all go home. Once started it can always be finished, after the season too; never started = it waits for the next Christmas.
// Data and state only, so plain Node can test it (tools/test_christmas.mjs). Saved in state.job ({ on, got: [ids], day, today: taken on that game day, turned, done }).
import { dryPoint } from '../core/walk.js';
import { state } from '../core/state.js';
import { bus } from '../core/bus.js';
import { isOn } from '../core/content.js';
import { JOBS, BAKER, TRAIL, TURN, HOME, PROUD, JOB_TEXT } from '../data/presentJob.js';
import { ACCESSORIES } from '../data/accessories.js';
import { FURNITURE } from '../data/furniture.js';
import { VISITORS } from '../data/visitors.js';
import { ROOMS } from '../data/rooms.js';
import { ECONOMY } from '../data/economy.js';
import { friends } from './friends.js';
import { places } from './places.js';
import { seasons } from './seasons.js';
import { wallet } from './wallet.js';
import { whereabouts } from './whereabouts.js';

const E = ECONOMY.presentJob, SEASON = 'christmas', GANG = ['grinch', 'max'];
const BESIDE = 170;   // room units between Lara and the Grinch when he pops up: nearer than this he hides her
const gives = (table, when) => Object.keys(table).filter((id) => (table[id].job || table[id].unlock?.job) === when);

/** That place, or the nearest one beside the big pieces that stand there. */
const clear = (room, x, y) => { const p = room.blocks ? dryPoint(room.floor, null, { x, y }, room.blocks) : { x, y }; return [Math.round(p.x), Math.round(p.y)]; };

export const presentJob = {
  /** The friends in on it: everybody Lara has met. */
  friends: () => Object.keys(JOBS).filter((id) => { const f = state.friends[id]; return isOn(VISITORS[id]) && !VISITORS[id].locked && f?.met && state.clock.day >= (f.from || 0); }),
  /** Whose presents are still missing ('baker' = the bakery window, while she knows hardly anybody). */
  left() { const all = this.friends(); return [...all, ...(all.length < E.bakerBelow ? ['baker'] : [])].filter((id) => !state.job.got.includes(id)); },
  /** How many she may still take today. */
  today: () => E.perDay - (state.job.day === state.clock.day ? state.job.today : 0),
  /** May he count them yet? From the season's scene day; a season that is over does not stop a job that has begun. */
  counting: () => seasons.sceneOpen(SEASON) || !seasons.active(SEASON),
  /** How far it is: 'hire' (he is waiting in the park) | 'take' | 'tomorrow' | 'wait' (for the 24th) | 'turn' | 'home' | 'over' | null (not Christmas, never started). */
  stage() {
    const j = state.job;
    if (j.done) return 'over';
    if (!j.on) return seasons.active(SEASON) ? 'hire' : null;
    if (j.turned) return 'home';
    if (this.left().length) return this.today() > 0 ? 'take' : 'tomorrow';
    return this.counting() ? 'turn' : 'wait';
  },
  can(id) { return this.stage() === 'take' && this.left().includes(id); },
  /** Where the bread is: at the bakery, or by the town path while the town is shut. */
  bakerPlace: () => (places.open('town') ? 'town' : 'park'),

  give(when) {
    for (const id of gives(ACCESSORIES, when)) if (!state.bag.accessories.includes(id)) state.bag.accessories.push(id);
    for (const id of gives(FURNITURE, when)) if (!state.bag.furniture.includes(id)) state.bag.furniture.push(id);
  },
  /** Hired (the park scene, data/meetings.js `job`). */
  start() { if (state.job.on || state.job.done) return; state.job.on = true; this.give('hired'); },

  /** One more in the sack. Returns { n, of, scarf (just given), scenes: [[id, heart scenes reached]] }. */
  take(id) {
    if (!this.can(id)) return null;
    const j = state.job;
    j.today = j.day === state.clock.day ? j.today + 1 : 1;
    j.day = state.clock.day;
    j.got.push(id);
    const scarf = j.got.length === E.scarfAt;
    if (scarf) this.give('third');
    const scenes = [...(VISITORS[id] ? [[id, friends.addPoints(id, E.friend)]] : []), ...GANG.map((who) => [who, friends.addPoints(who, E.each)])];
    bus.emit('save:now');
    return { n: j.got.length, of: j.got.length + this.left().length, scarf, scenes };
  },
  /** He has counted: they all go home. */
  turn() { state.job.turned = true; bus.emit('save:now'); },
  /** They are home. Returns { coins, scenes }. The scarf comes now at the latest: not everybody has three friends. */
  finish() {
    if (state.job.done || !state.job.turned) return { coins: 0, scenes: [] };
    state.job.done = true;
    for (const when of ['hired', 'third', 'end']) this.give(when);
    wallet.earn(E.coins);
    const scenes = GANG.map((who) => [who, friends.addPoints(who, E.end)]);
    bus.emit('save:now');
    return { coins: E.coins, scenes };
  },

  // ---- words ----
  /** "Gojo (Park, until 13:00), Pomni (Moonlit Circus, from 16:00) and 2 more" */
  who(most = 3) {
    const left = this.left();
    const words = left.slice(0, most).map((id) => (id === 'baker' ? (this.bakerPlace() === 'town' ? BAKER.name : 'the town path in the park') : `${VISITORS[id].name} (${whereabouts.brief(id)})`));
    return words.join(', ') + (left.length > most ? ` and ${left.length - most} more` : '');
  },
  names(most = 4) { const left = this.left().map((id) => VISITORS[id]?.name || 'the bakery'); return left.slice(0, most).join(', ') + (left.length > most ? ', and more' : ''); },
  /** What the Grinch says about it. */
  ask() { return (JOB_TEXT.ask[this.stage()] || []).map((l) => l.replace('{who}', this.names())); },

  // ---- scenes, for exactly the friends she has ----
  /** The steps of one job where that friend stands right now: their spot [x, y] in the place. */
  steps(id, place, stood = null) {
    const n = state.job.got.length, proud = { say: 'grinch', lines: [PROUD[Math.min(n, PROUD.length - 1)]] }, room = ROOMS[place];
    const spot = id === 'baker' ? BAKER.spots[place] : stood || VISITORS[id].den.spot;
    const at = this.placer(spot, room), beside = (her) => { const [x, y] = at([420, 60]); return Math.abs(x - her[0]) < BESIDE ? clear(room, x, Math.min(y, her[1] - 8)) : [x, y]; };   // with no room at Lara's side he turns up behind her, never in front
    const enter = (boss) => [{ actor: 'grinch', sprite: 'sneak', at: boss, fx: 'landing_poof', flip: boss[0] < spot[0] }, proud, { leave: 'grinch', fx: 'landing_poof' }];
    if (id === 'baker') return [{ actor: 'present', at: spot, tint: BAKER.tint }, { walk: [spot[0] + 90, spot[1] + 20] }, { lara: 'sniff', ms: 900, line: 'Sniff… bread!' }, { paper: BAKER.note, button: BAKER.take }, { bag: 'present' }, { lara: 'happy', ms: 500 }, ...enter(beside([spot[0] + 90, spot[1] + 20]))];
    const job = JOBS[id], where = (p) => (p?.by ? at(p.by) : p);
    const trail = [1, 2, 3].map((i) => at(TRAIL.start.map((s, k) => s + ((TRAIL.end[k] - s) * i) / 3)));
    const gag = job.gag.map((s) => ({ ...s, ...(s.at ? { at: where(s.at) } : {}), ...(s.walk ? { walk: where(s.walk) } : {}), ...(s.actor === 'present' ? { tint: job.tint } : {}) }));
    return [
      { walk: at(TRAIL.start) },
      { actor: id, sprite: 'idle', at: spot },
      { actor: 'present', at: at(job.box), tint: job.tint, float: job.float, breathe: job.breathe },
      { trail, icon: TRAIL.icon, tip: n ? TRAIL.tip : TRAIL.first },
      ...gag,
      ...enter(beside([...gag].reverse().find((s) => s.walk)?.walk || trail.at(-1))),
    ];
  },
  /** Turns { by } distances into room places: towards the wider side, smaller further back, always on the picture and beside whatever stands there. */
  placer([x, y], room) {
    const d = room.depth, k = d.topScale + (d.bottomScale - d.topScale) * Math.min(1, Math.max(0, (y - d.top) / (d.bottom - d.top))), side = x < 360 ? 1 : -1;
    return ([dx, dy]) => clear(room, Math.min(640, Math.max(80, x + side * dx * k)), Math.min(room.floor.bottom, y + dy * k));
  },

  /** He counts what is really in the sack. */
  turnSteps() {
    const { got } = state.job, n = Math.min(got.length, TURN.row.length);
    return [...TURN.start,
      ...got.slice(0, n).map((id, i) => ({ actor: 'present', as: `p${i}`, at: TURN.row[i], tint: (JOBS[id] || BAKER).tint, quick: true })),
      { mime: 'grinch', show: `👉 ${Array.from({ length: n }, (_, i) => i + 1).join(' ')}`, ms: 900 + n * 260 },
      ...TURN.count,
      ...got.slice(0, n).map((_, i) => ({ leave: `p${i}`, quick: true })),
      ...TURN.end];
  },
  /** Who is there when it all comes home: { stand (two at most, the closest friends), tv (Vox), waved (the others' names) }. */
  crowd() {
    const got = state.job.got.filter((id) => JOBS[id] && isOn(VISITORS[id])), tv = got.includes('vox'), rest = got.filter((id) => id !== 'vox').sort((a, b) => state.friends[b].points - state.friends[a].points);
    return { stand: rest.slice(0, HOME.seats.length), tv, waved: rest.slice(HOME.seats.length).map((id) => VISITORS[id].name) };
  },
  /** Steps of the return. toy = the picture of her own toy. */
  homeSteps(toy) {
    const { stand, tv } = this.crowd(), out = [...HOME.start];
    stand.forEach((id, i) => out.push({ actor: id, sprite: 'idle', at: HOME.seats[i], flip: HOME.seats[i][0] < 360, quick: true }));
    for (const s of HOME.drop) if (s.everyone) out.push(...stand.map((id) => ({ sprite: { actor: id, name: s.everyone }, quick: true }))); else out.push(s);
    for (const id of stand) out.push(VISITORS[id].silent ? { say: id, lines: [JOBS[id].back] } : { say: id, mood: 'happy', lines: [JOBS[id].back] });
    if (tv) out.push({ prop: 'tv', state: 'vox' }, { fx: 'vox_glitch', at: [149, 748] }, { say: 'vox', mood: 'happy', lines: [JOBS.vox.back] }, { prop: 'tv', state: null });
    if (state.job.got.includes('baker')) out.push({ paper: BAKER.home, button: '♥' }, ...HOME.baker);
    out.push(...HOME.gifts.map((s) => (s.img === 'toy' ? { ...s, img: toy } : s)));
    return out;
  },
};
