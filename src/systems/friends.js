// Friendship with visitors (data/visitors.js): points → hearts, one chat / gift / play a day, heart scenes with their
// rewards, and each visitor's quest chain (offered → active → ready → done), lost things included. Saved in state.friends.
import { state } from '../core/state.js';
import { bus } from '../core/bus.js';
import { wallet } from './wallet.js';
import { fridge } from './fridge.js';
import { skills } from './skills.js';
import { cards } from './cards.js';
import { VISITORS, FRIENDSHIP as F, heartsOf } from '../data/visitors.js';
import { speakable } from './guests.js';
import { TOYS } from '../data/toys.js';
import { FOODS } from '../data/food.js';
import { canUse, isOn } from '../core/content.js';

const pick = (a) => a[Math.floor(Math.random() * a.length)];

export const friends = {
  of(id) {
    return (state.friends[id] ||= { points: 0, met: false, from: 0, quest: 0, questOn: false, questDigs: 0, talkDay: 0, giftDay: 0, playDay: 0, scenes: [], given: {}, questFound: [] });
  },
  hearts(id) { return heartsOf(this.of(id).points); },
  /** Share of the way to the next heart (0..1). */
  toNext(id) { return this.hearts(id) >= F.max ? 1 : (this.of(id).points % F.perHeart) / F.perHeart; },

  /** Is the visitor in their zone right now? Only once met (data/meetings.js) and from the day they start visiting. */
  here(id, place = state.place) {
    const v = VISITORS[id], m = state.clock.minutes, f = state.friends[id];
    return isOn(v) && !v.locked && !!f?.met && state.clock.day >= (f.from || 0) && v.zone === place && m >= v.hours[0] && m < v.hours[1];
  },

  line(id, pool) { return pick(speakable(VISITORS[id].lines[pool] || ['…'])); },

  /** Add points. Returns the heart scenes newly reached ([{ hearts, lines, finds }]) for the talk to play; their gift is Lara's at once,
   *  finds only shows it (ui/cardReveal.js), so nothing is lost when the game closes in between. */
  addPoints(id, n) {
    const f = this.of(id), before = this.hearts(id);
    f.points = Math.min(F.max * F.perHeart, f.points + n);
    const after = this.hearts(id);
    if (after > before) bus.emit('friend:heart', { id, hearts: after });
    const out = [];
    for (const [h, scene] of Object.entries(VISITORS[id].hearts || {})) {
      if (+h <= after && !f.scenes.includes(+h)) { f.scenes.push(+h); out.push({ hearts: +h, lines: speakable(scene.lines), finds: this.rewardScene(scene) }); }
    }
    bus.emit('save:now');
    return out;
  },

  rewardScene(scene) { return scene.reward?.card ? [{ kind: 'card', ...cards.add(scene.reward.card) }] : []; },

  /** Today's chat (the first meeting is a scene of its own, systems/meetings.js). Returns { lines, scenes }. */
  chat(id) {
    const f = this.of(id), day = state.clock.day;
    if (f.talkDay === day) return { lines: [this.line(id, 'again')], scenes: [], again: true };
    f.talkDay = day;
    return { lines: [this.line(id, 'chat')], scenes: this.addPoints(id, F.talk) };
  },

  canGift(id) { return this.of(id).giftDay !== state.clock.day; },
  taste(id, food) { const v = VISITORS[id]; return v.likes.includes(food) ? 'liked' : v.dislikes.includes(food) ? 'disliked' : 'ok'; },
  /** Give one food from the fridge. Returns { lines, scenes } (or null if it can't be given). */
  gift(id, food) {
    if (!this.canGift(id) || !fridge.count(food) || !canUse(FOODS[food], 'gift')) return null;
    fridge.take({ [food]: 1 });
    const f = this.of(id), kind = this.taste(id, food);
    f.giftDay = state.clock.day;
    f.given[food] = kind;
    return { lines: [this.line(id, kind)], scenes: this.addPoints(id, F.gift[kind]) };
  },

  canPlay(id) { return this.of(id).playDay !== state.clock.day; },
  played(id) { this.of(id).playDay = state.clock.day; return this.addPoints(id, F.play); },

  // ---- quests ------------------------------------------------------------------------------
  quest(id) {   // an `off` quest ends the chain until it is switched on; one with `after` waits for that meeting's scene
    const q = VISITORS[id].quests?.[this.of(id).quest];
    if (!isOn(q) || (q.after && (!state.meetings.done.includes(q.after) || state.meetings.again.includes(q.after)))) return null;
    return q;
  },
  /** 'new' (not asked yet) | 'active' | 'ready' (can be handed in) | null (chain finished). */
  questState(id) {
    const q = this.quest(id), f = this.of(id);
    if (!q) return null;
    if (!f.questOn) return 'new';
    return this.questReady(id, q) ? 'ready' : 'active';
  },
  questReady(id, q) {
    const n = q.need, f = this.of(id);
    if (n.skill) return skills.meets({ skill: n.skill, level: n.level });
    if (n.give) return fridge.count(n.give) > 0;
    if (n.dig) return (state.stats.digs || 0) - f.questDigs >= n.dig;
    if (n.find) return (f.questFound?.length || 0) >= n.count;
    return true;
  },
  /** Progress words for the Journal ("1 of 2 dug"). */
  questProgress(id) {
    const q = this.quest(id), f = this.of(id);
    if (!q || !f.questOn) return '';
    if (q.need.dig) return `${Math.min(q.need.dig, (state.stats.digs || 0) - f.questDigs)} of ${q.need.dig} dug`;
    if (q.need.find) return `${Math.min(q.need.count, f.questFound?.length || 0)} of ${q.need.count} found`;
    if (q.need.give) return fridge.count(q.need.give) ? `${FOODS[q.need.give].name} ready to give` : `needs a ${FOODS[q.need.give].name}`;
    if (q.need.skill) return `${skills.needText(q.need).replace(' 🐾', '')} (now ${skills.level(q.need.skill)})`;
    return '';
  },
  accept(id) { const f = this.of(id); f.questOn = true; f.questDigs = state.stats.digs || 0; f.questFound = []; bus.emit('quest:accepted', { id }); bus.emit('save:now'); },

  /** Visitors whose quest has things lying in a zone right now: [{ id, quest, found: [spot numbers picked up] }]. */
  searching() {
    return Object.keys(state.friends).filter((id) => isOn(VISITORS[id]) && this.of(id).questOn && this.quest(id)?.need.find)
      .map((id) => ({ id, quest: this.quest(id), found: this.of(id).questFound || [] }));
  },
  /** Lara picked up the thing at this spot. Returns how many she has now. */
  pickUp(id, spot) {
    const f = this.of(id);
    f.questFound = [...new Set([...(f.questFound || []), spot])];
    bus.emit('save:now');
    return f.questFound.length;
  },

  /** Hand the quest in. Returns { lines, rewardText, scenes }. */
  complete(id) {
    const q = this.quest(id), f = this.of(id), r = q.reward || {};
    if (q.need.give) fridge.take({ [q.need.give]: 1 });
    const parts = [];
    let coins = r.coins || 0;
    if (r.toy) {
      if (state.bag.toys.includes(r.toy)) coins += F.ownedToyCoins;
      else { state.bag.toys.push(r.toy); parts.push(`🎀 ${TOYS[r.toy].name}`); }
    }
    if (coins) { wallet.earn(coins); parts.push(`+${coins} 🪙`); }
    f.quest++;
    f.questOn = false;
    bus.emit('quest:done', { id, quest: q.id });
    return { lines: speakable(q.done), rewardText: parts.join(' · '), scenes: this.addPoints(id, r.points || 0) };
  },
};
