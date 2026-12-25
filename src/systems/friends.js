// Friendship with visitors (data/visitors.js): points → hearts, one chat / gift / play a day, heart scenes with their
// rewards, and each visitor's quest chain (offered → active → ready → done), lost things included. Saved in state.friends.
import { state } from '../core/state.js';
import { bus } from '../core/bus.js';
import { wallet } from './wallet.js';
import { fridge } from './fridge.js';
import { skills } from './skills.js';
import { cards } from './cards.js';
import { VISITORS, FRIENDSHIP as F, heartsOf } from '../data/visitors.js';
import { ROOMS } from '../data/rooms.js';
import { QUEST_SCENES } from '../data/meetings.js';
import { BEATS } from '../data/questTwists.js';
import { whereabouts } from './whereabouts.js';
import { guests, voiced, fitsNow } from './guests.js';
import { talks } from './talks.js';
import { presents } from './presents.js';
import { residents } from './residents.js';
import { PRESENTS } from '../data/presents.js';
import { CRAFTS } from '../data/shops.js';
import { TOYS } from '../data/toys.js';
import { FOODS } from '../data/food.js';
import { RECIPES } from '../data/recipes.js';
import { canUse, isOn } from '../core/content.js';

const COUNTED = ['serve', 'great', 'clean', 'goose', 'craft', 'act'];   // quest needs counted while the quest runs (tally)
const counted = (need) => COUNTED.find((k) => need[k] !== undefined);

export const friends = {
  /** Counts what happens elsewhere for a running quest; presents a loaded save is owed arrive together, with one message (ui/visitorTalk.js). */
  init() {
    bus.on('curio:reshaped', () => this.tally('craft'));
    const owed = presents.catchUp();
    if (owed.length) { bus.emit('presents:owed', owed); bus.emit('save:now'); }
  },

  of(id) {
    return (state.friends[id] ||= { points: 0, met: false, from: 0, quest: 0, questOn: false, questDay: 0, questN: 0, questDigs: 0, questBeat: 0, count: 0, talkDay: 0, giftDay: 0, playDay: 0, scenes: [], given: {}, questFound: [] });
  },
  hearts(id) { return heartsOf(this.of(id).points); },
  /** Share of the way to the next heart (0..1). */
  toNext(id) { return this.hearts(id) >= F.max ? 1 : (this.of(id).points % F.perHeart) / F.perHeart; },

  /** Is the visitor in this place right now (data/timetables.js)? Only once met (data/meetings.js) and from the day they start visiting. */
  here(id, place = state.place) { return whereabouts.in(id, place); },

  party: false,   // true while a get-together plays (scenes/meetingScene.js): everybody is around then
  /** Is nobody else around, friend or circus boss? Only then does a silent visitor use words. */
  alone(id) { return !this.party && !Object.keys(VISITORS).some((other) => other !== id && this.here(other)) && !residents.with(state.place).length; },
  /** These lines as `id` says them right now. */
  voice(id, lines) { return voiced(id, lines, this.alone(id)); },
  /** The numbers of the lines in one of their pools that fit now. */
  fitting(id, pool) { const h = this.hearts(id); return (VISITORS[id].lines[pool] || []).map((l, i) => i).filter((i) => fitsNow(id, VISITORS[id].lines[pool][i], h)); },
  /** One of them: the one Lara heard longest ago. */
  line(id, pool) { const fit = this.fitting(id, pool); return fit.length ? this.voice(id, [VISITORS[id].lines[pool][talks.fresh(`${id}:${pool}`, fit)]])[0] : '…'; },

  /** Add points. Returns the heart scenes and presents newly reached ([{ hearts, lines, finds }]) for the talk to play; their gift is Lara's at once,
   *  finds only shows it (ui/cardReveal.js), so nothing is lost when the game closes in between. */
  addPoints(id, n) {
    const f = this.of(id), before = this.hearts(id);
    f.points = Math.min(F.max * F.perHeart, f.points + n);
    bus.emit('friend:points', id);
    const after = this.hearts(id);
    if (after > before) bus.emit('friend:heart', { id, hearts: after, from: before });
    const out = [];
    for (const [h, scene] of Object.entries(VISITORS[id].hearts || {})) {
      if (+h <= after && !f.scenes.includes(+h)) { f.scenes.push(+h); out.push({ hearts: +h, lines: this.voice(id, scene.lines), finds: this.rewardScene(scene) }); }
    }
    for (const p of presents.give(id)) out.push({ hearts: p.hearts, lines: this.voice(id, PRESENTS[id][p.hearts]), finds: [{ kind: 'present', id: p.id }] });
    bus.emit('save:now');
    return out;
  },

  rewardScene(scene) { return scene.reward?.card ? [{ kind: 'card', ...cards.add(scene.reward.card) }] : []; },

  /** Daddy taps Chat (the first meeting is a scene of its own, systems/meetings.js). The first one of the day counts for their friendship and is a talk, if there is one she has not heard; after that short ones, none twice a day, until
   *  they have nothing new (`again`). Returns { lines, scenes }. */
  chat(id) {
    const f = this.of(id), first = f.talkDay !== state.clock.day, scenes = [];
    if (first) {
      f.talkDay = state.clock.day;
      scenes.push(...this.addPoints(id, F.talk));
      const old = presents.tell(id);   // one that came with an old save: they still say their words about it, one a chat
      if (old) scenes.push({ hearts: old.hearts, lines: this.voice(id, PRESENTS[id][old.hearts]), finds: [], present: old.id });
    }
    const talk = !talks.today(id) && talks.next(id, this.alone(id)), today = talks.today(id) || talks.begin(id);
    if (talk) { const lines = talks.tell(talk); bus.emit('save:now'); return { lines, scenes }; }
    if (today.n >= this.fitting(id, 'chat').length) return { lines: [this.line(id, 'again')], scenes, again: true };
    today.n++;
    return { lines: [this.line(id, 'chat')], scenes };
  },

  canGift(id) { return this.of(id).giftDay !== state.clock.day; },
  taste(id, food) { const v = VISITORS[id]; return FOODS[food].for === id ? 'treat' : v.likes.includes(food) ? 'liked' : v.dislikes.includes(food) ? 'disliked' : 'ok'; },
  /** Give one food from the fridge. Returns { lines, scenes } (or null if it can't be given). */
  gift(id, food) {
    if (!this.canGift(id) || !fridge.count(food) || !canUse(FOODS[food], 'gift')) return null;
    fridge.take({ [food]: 1 });
    const f = this.of(id), kind = this.taste(id, food);
    f.giftDay = state.clock.day;
    f.given[food] = kind === 'treat' ? 'liked' : kind;
    return { lines: [this.line(id, kind)], scenes: this.addPoints(id, F.gift[kind]) };
  },

  canPlay(id) { return this.of(id).playDay !== state.clock.day; },
  played(id) { this.of(id).playDay = state.clock.day; return this.addPoints(id, F.play); },

  // ---- quests ------------------------------------------------------------------------------
  /** The next quest in the chain, offered or not. */
  next(id) { return VISITORS[id].quests?.[this.of(id).quest] || null; },
  quest(id) {   // an `off` quest ends the chain until it is switched on; one with `after` or `gate` waits for that
    const q = this.next(id);
    if (!isOn(q) || (q.after && (!state.meetings.done.includes(q.after) || state.meetings.again.includes(q.after))) || (!this.of(id).questOn && this.held(id, q))) return null;
    return q;
  },
  /** What a quest still waits for before it is offered, in words (null = nothing). */
  held(id, q = this.next(id)) {
    if (q && this.of(id).questDay === state.clock.day && this.of(id).questN >= F.quests) return 'Something new to ask tomorrow';
    const g = q?.gate;
    if (!g) return null;
    if (g.day && state.clock.day < g.day) return `Next quest on day ${g.day}`;
    if (g.hearts && this.hearts(id) < g.hearts) return `Next quest at ${g.hearts} ♥`;
    if (g.met && !state.friends[g.met]?.met) return `Next quest once Lara has met ${VISITORS[g.met].name}`;
    if (g.hired && !state.bakery.shifts) return 'Next quest once Lara works at the bakery';
    if (g.earned && !guests.earned(id)) return 'Next quest once they shop at her bakery';
    return null;
  },
  /** May their quest be talked about here? One that is ready and ends in a little scene (`found`) waits for the place it plays in. */
  fits(id, place = state.place) { const q = this.quest(id); return !q?.found || this.questState(id) !== 'ready' || this.scenePlaces(id).includes(place); },
  /** Where their quest can be finished with its little scene: the places the scene names, the place it asked her to visit, where the lost things lay, or where they always meet. */
  scenePlaces(id) { const q = this.quest(id), n = q?.need || {}; return QUEST_SCENES[q?.found]?.places || [n.visit || Object.keys(ROOMS).find((zone) => ROOMS[zone].finds?.[n.find]) || VISITORS[id].zone]; },
  sceneAt(id) { const all = this.scenePlaces(id); return [state.place, VISITORS[id].zone, all[0]].find((place) => all.includes(place)); },
  /** Is this quest (its id) behind them? */
  finished(quest) { return Object.keys(state.friends).some((id) => VISITORS[id]?.quests?.findIndex((q) => q.id === quest) >= 0 && state.friends[id].quest > VISITORS[id].quests.findIndex((q) => q.id === quest)); },
  /** 'new' (not asked yet) | 'active' | 'ready' (can be handed in) | null (chain finished or waiting). */
  questState(id) {
    const q = this.quest(id), f = this.of(id);
    if (!q) return null;
    if (!f.questOn) return 'new';
    return this.questReady(id, q) ? 'ready' : 'active';
  },
  questReady(id, q) {
    const n = q.need, f = this.of(id), k = counted(n);
    if (n.craft && Object.keys(CRAFTS).every((c) => state.bag.accessories.includes(c))) return true;   // each charm is made once: she made them before the quest asked
    if (k) return f.count >= n[k] && (!q.alone || this.alone(id));
    if (n.visit) return state.place === n.visit;
    if (n.skill) return skills.meets({ skill: n.skill, level: n.level });
    if (n.give) return fridge.count(n.give) > 0;
    if (n.dig) return this.dug(id) >= n.dig && (!q.beats || BEATS[q.id]?.before || f.questBeat >= n.dig);   // its last little moment comes first (systems/questBeats.js)
    if (n.find) return (f.questFound?.length || 0) >= n.count;
    return true;
  },
  /** Progress words for the Journal ("1 of 2 dug"). */
  questProgress(id) {
    const q = this.quest(id), f = this.of(id);
    if (!q || !f.questOn) return '';
    const n = q.need, k = counted(n), of = (have, need, word) => `${Math.min(need, have)} of ${need} ${word}`;
    if (q.alone && this.done(id) && !this.alone(id)) return 'served, now find a quiet moment with nobody else around';
    if (k) return of(f.count, n[k], { serve: 'served', great: 'three-star', clean: 'clean shifts', goose: 'geese chased', craft: 'reshaped', act: 'good shows' }[k]);
    if (n.dig) return of(this.dug(id), n.dig, 'dug');
    if (n.find) return of(f.questFound?.length || 0, n.count, 'found');
    if (n.give) return fridge.count(n.give) ? `${FOODS[n.give].name} ready to give` : `needs a ${FOODS[n.give].name}`;
    if (n.skill) return `${skills.needText(n).replace(' 🐾', '')} (now ${skills.level(n.skill)})`;
    return '';
  },
  accept(id) { const f = this.of(id); f.questOn = true; f.questDigs = state.stats.digs || 0; f.questBeat = 0; f.questFound = []; f.count = 0; bus.emit('quest:accepted', { id }); bus.emit('save:now'); },

  /** Cracks dug for their quest so far. Those in the park count; one dug anywhere else moves the line they are counted from. */
  dug(id) { return (state.stats.digs || 0) - this.of(id).questDigs; },
  dugElsewhere() { for (const f of Object.values(state.friends)) if (f.questOn) f.questDigs++; },

  /** The counted needs of every running quest: { visitor id: need } (the bakery asks who it should expect). */
  wants() {
    return Object.fromEntries(Object.keys(state.friends).filter((id) => isOn(VISITORS[id]) && this.of(id).questOn && this.quest(id))
      .filter((id) => !this.done(id)).map((id) => [id, this.quest(id).need]));
  },
  /** Has a counted quest all it asked for? */
  done(id) { const q = this.quest(id), k = q && counted(q.need); return !!k && this.of(id).questOn && this.of(id).count >= q.need[k]; },
  /** Something countable happened: kind = serve ({ who, right, flawless, late = alone }) | great | clean | goose | craft | act ({ game, stars }). */
  tally(kind, what = {}) {
    for (const id of Object.keys(state.friends)) {
      const f = this.of(id), n = f.questOn ? this.quest(id)?.need : null;
      if (!n || n[kind] === undefined) continue;
      if (kind === 'serve' && (what.who !== id || (n.right && !what.right) || (n.flawless && !what.flawless) || (n.from && !what.late))) continue;
      if (kind === 'act' && (what.game !== n.game || what.stars < n.stars)) continue;
      f.count++;
    }
  },

  /** Visitors whose quest has things lying in a zone right now: [{ id, quest, found: [spot numbers picked up] }]. */
  searching() {
    return Object.keys(state.friends).filter((id) => isOn(VISITORS[id]) && this.of(id).questOn && this.quest(id)?.need.find)
      .map((id) => ({ id, quest: this.quest(id), found: this.of(id).questFound || [] }));
  },
  /** A running quest that is waiting for Lara to come to this place: the visitor's id. */
  visiting(place) { return Object.keys(state.friends).find((id) => isOn(VISITORS[id]) && this.of(id).questOn && this.quest(id)?.need.visit === place); },
  /** Lara picked up the thing at this spot. Returns how many she has now. */
  pickUp(id, spot) {
    const f = this.of(id);
    f.questFound = [...new Set([...(f.questFound || []), spot])];
    bus.emit('save:now');
    return f.questFound.length;
  },

  /** Hand the quest in. Returns { lines, rewardText, finds (a card to reveal), scenes }. */
  complete(id) {
    const q = this.quest(id), f = this.of(id), r = q.reward || {};
    if (q.need.give) fridge.take({ [q.need.give]: 1 });
    const parts = [], finds = [];
    let coins = r.coins || 0;
    if (r.toy) {
      if (state.bag.toys.includes(r.toy)) coins += F.ownedToyCoins;
      else { state.bag.toys.push(r.toy); parts.push(`🎀 ${TOYS[r.toy].name}`); }
    }
    if (r.card) { finds.push({ kind: 'card', ...cards.add(r.card) }); parts.push('🃏 A new card'); }
    if (r.food) { fridge.add({ [r.food]: 1 }); parts.push(`🧁 ${FOODS[r.food].name}`); }
    if (r.recipe && !state.bag.recipes.includes(r.recipe)) { state.bag.recipes.push(r.recipe); parts.push(`📖 Recipe: ${RECIPES[r.recipe].name}`); }
    if (coins) { wallet.earn(coins); parts.push(`+${coins} 🪙`); }
    f.quest++;
    f.questOn = false;
    f.questN = f.questDay === state.clock.day ? (f.questN || 0) + 1 : 1;   // finished with this friend today
    f.questDay = state.clock.day;
    bus.emit('quest:done', { id, quest: q.id });
    const lines = this.voice(id, q.done);
    return { lines, rewardText: parts.join(' · '), finds, scenes: this.addPoints(id, r.points || 0) };
  },
};
