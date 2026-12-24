// The Card Cup (data/cardCup.js): when it is open, who may enter, one try a day with three battles against three different friends (saved in state.cardCup, so a try that is running waits
// for Daddy, also when the Cup has closed), and the prizes. Leaving a battle half-way loses nothing: it simply starts again. Screens: ui/cardCup.js. Events: 'cardcup:changed', 'cardcup:won'.
import { state } from '../core/state.js';
import { bus } from '../core/bus.js';
import { liveIds } from '../core/content.js';
import { shuffled } from '../core/random.js';
import { battles } from './battles.js';
import { cards } from './cards.js';
import { packs } from './packs.js';
import { places } from './places.js';
import { prizes } from './prizes.js';
import { CARD_CUP as C } from '../data/cardCup.js';
import { CARDS } from '../data/cards.js';
import { FOES, foeName, stepsOf } from '../data/duelFoes.js';
import { VISITORS } from '../data/visitors.js';
import { ECONOMY } from '../data/economy.js';

const PAY = ECONOMY.cardCup, S = () => state.cardCup;

/** Everybody who may ever play in it: not the judge, not the ones who keep out of groups. */
export const cupPlayers = () => battles.ids().filter((id) => id !== C.judge && !VISITORS[id].loner);
/** A friend as an opponent of this rank. */
export const cupFoe = (id, rank) => { const { step, hearts } = C.ranks[rank], s = stepsOf(id)[step]; return { ...FOES[id], ...s, id, name: foeName(id), hearts: s.hearts + hearts }; };

export const cardCup = {
  isOpen(day = state.clock.day) { return (day - 1) % C.every >= C.every - C.days; },
  /** The next day (after today) it is open. */
  nextDay() { let d = state.clock.day + 1; while (!this.isOpen(d)) d++; return d; },
  players() { return cupPlayers().filter((id) => !battles.blocked(id)); },
  /** What she needs to take part: [{ met, text }]. */
  needs() {
    const n = this.players().length, T = C.text.needs;
    return [{ met: battles.lessonDone(), text: T.lesson }, { met: places.open(C.gate), text: T.circus }, { met: n >= C.friends, text: T.friends(Math.min(n, C.friends), C.friends) }];
  },
  ready() { return this.needs().every((x) => x.met); },
  tried() { return S().day === state.clock.day; },
  /** May a battle be played right now (a new try, or the one that is running)? */
  waiting() { return !!S().run || (this.ready() && this.isOpen() && !this.tried()); },
  ranks() { return C.ranks.map((r, i) => ({ ...r, i, open: i === 0 || S().won[i - 1] > 0, won: S().won[i] > 0 })); },

  /** The try that is running: { rank, foes: [ids], n: battles won }, or null. */
  run() { return S().run; },
  /** Begin a try: three friends, rather not the ones of the last try. */
  start(rank) {
    if (S().run || !this.waiting() || !this.ranks()[rank]?.open) return null;
    const fresh = shuffled(this.players()), foes = [...fresh.filter((id) => !S().last.includes(id)), ...fresh.filter((id) => S().last.includes(id))].slice(0, C.battles);
    Object.assign(S(), { day: state.clock.day, last: foes, run: { rank, foes, n: 0 } });
    this.changed();
    return S().run;
  },
  /** Who is next in the running try. */
  foe() { const r = S().run; return r && cupFoe(r.foes[r.n], r.rank); },

  /** A battle of the try is over. Returns { rank, over, champion, first, coins, pick (a card to choose), find (a pack) }. */
  finish(won) {
    const run = S().run, rank = C.ranks[run.rank], out = { rank: run.rank, over: true, champion: false, first: false, coins: 0, pick: null, find: null };
    if (!won) out.coins = PAY.lose + PAY.beaten * run.n;
    else if (++run.n < C.battles) out.over = false;
    else {
      Object.assign(out, { champion: true, first: !S().won[run.rank] });
      S().won[run.rank]++;
      const p = out.first ? rank.first : { pack: true };
      if (p.choose) out.pick = prizes.offer('cup', this.choices(p.choose), { rank: run.rank });
      else if (p.shiny) out.pick = prizes.offer('shiny', []);
      else if (packs.soldOut()) out.coins = PAY.again;
      else out.find = packs.open();
    }
    if (out.over) S().run = null;
    battles.pay(out.coins, won);
    if (out.champion) bus.emit('cardcup:won', { rank: run.rank, first: out.first });
    this.changed();
    return out;
  },
  /** The cards of a rarity to choose from: the ones a deck could still use, or all when she has them all. */
  choices(rarity) {
    const all = liveIds(CARDS).filter((id) => CARDS[id].rarity === rarity), wanted = all.filter((id) => cards.wants(id));
    return wanted.length ? wanted : all;
  },

  /** It has just opened and Daddy hasn't heard yet: true once per opening. */
  news() {
    const now = Math.floor((state.clock.day - 1) / C.every) + 1;
    if (!this.isOpen() || !this.ready() || S().told === now) return false;
    S().told = now;
    return true;
  },
  changed() { bus.emit('cardcup:changed'); bus.emit('save:now'); },
};
