// The card duel rules (docs/CARDS.md §4, §7) and nothing else: no screen, no save, no game imports, so plain Node can test it
// (tools/test_duel.mjs). Cards, words, powers and numbers are handed in (data/cards.js, data/duels.js); no card is named here.
//   const duel = new Duel({ cards, words, powers, rules, sides: [{ name, hearts, power, cards: [ids] } ×2], rng });
//   duel.start() · duel.play(handIndex, { lane, picks }) · duel.usePower({ picks }) · duel.endTurn()
// Each call returns the list of things that happened, in order: { type, …, view } (view = the table right after it, for the
// screen to show step by step). A move the rules do not allow throws; ask first with playable() / powerReady() / asks().
// A spot on the table is { side, lane }; the hero's spot is { side, lane: HERO }. picks = { <target>: [spots] }.
import { isOn } from '../core/content.js';

export const HERO = 'hero';
const same = (a, b) => a.side === b.side && a.lane === b.lane;
const clone = (o) => JSON.parse(JSON.stringify(o));

/** Who an effect can reach. pick = somebody chooses; the others hit everyone on the list. */
export const TARGETS = {
  friend: { pick: true, spots: (d, s) => d.friends(s) },
  enemy: { pick: true, spots: (d, s) => d.friends(1 - s) },
  friendOrLara: { pick: true, spots: (d, s) => [...d.friends(s), { side: s, lane: HERO }] },
  lara: { spots: (d, s) => [{ side: s, lane: HERO }] },
  allFriends: { spots: (d, s) => d.friends(s) },
  laraAndFriends: { spots: (d, s) => [{ side: s, lane: HERO }, ...d.friends(s)] },
};

/** What an effect does. count = how many spots a choice needs; fits = is this spot worth choosing; best = who a "start of your
 *  turn" effect chooses by itself (highest score); run = do it. */
export const KINDS = {
  heal: {
    fits: (d, p) => d.missing(p) > 0,
    best: (d, p) => d.missing(p),
    run(d, e, spots) {
      for (const p of spots) {
        const amount = Math.min(e.amount, d.missing(p));
        if (amount) { d.at(p).heart += amount; d.say('heal', { at: p, amount }); }
      }
    },
  },
  boost: {
    best: (d, p) => -d.at(p).heart,
    run(d, e, spots) {
      for (const p of spots) {
        const f = d.at(p), { power = 0, heart = 0, word } = e;
        if (e.turn) f.turnPower += power; else f.power += power;
        f.heart += heart; f.max += heart;
        if (word && !f.words.includes(word)) f.words.push(word);
        d.say('boost', { at: p, power, heart, word });
      }
    },
  },
  sleepy: { best: (d, p) => d.powerOf(p), run(d, e, spots) { for (const p of spots) { d.at(p).sleepy = true; d.say('sleepy', { at: p }); } } },
  swap: {
    count: 2, best: () => 0,
    run(d, e, [a, b]) {
      const lanes = d.sides[a.side].lanes;
      [lanes[a.lane], lanes[b.lane]] = [lanes[b.lane], lanes[a.lane]];
      d.say('swap', { a, b });
    },
  },
  draw: { free: true, run(d, e, spots, side) { d.draw(side, e.amount); } },          // free = needs no target
  heroCost: { free: true },                                                             // whileInPlay: read by powerCost()
};

export class Duel {
  constructor({ cards, words, powers, rules, sides, rng = Math.random }) {
    Object.assign(this, { cards, words, powers, rules, rng, active: 0, over: null, log: [], uid: 0 });
    this.sides = sides.map((s) => {
      for (const id of s.cards) if (!isOn(cards[id])) throw new Error(`deck card "${id}" does not exist or is off`);
      return {
        name: s.name, heart: s.hearts, max: s.hearts, power: s.power, powerUsed: false, stars: 0, starsMax: 0, turn: 0,
        deck: this.shuffle([...s.cards]), hand: [], discard: [], lanes: Array(rules.lanes).fill(null),
      };
    });
  }

  // ---- looking at the table ----
  at({ side, lane }) { return lane === HERO ? this.sides[side] : this.sides[side].lanes[lane]; }
  friends(side) { return this.sides[side].lanes.flatMap((f, lane) => (f ? [{ side, lane }] : [])); }
  missing(p) { const t = this.at(p); return t.max - t.heart; }
  word(f, key) { return f.words.reduce((n, w) => n + Number(this.words[w]?.[key] || 0), 0); }
  /** Power right now: its own + this turn's boost + the Duo bonus when its partner stands on the same side. */
  powerOf(p) {
    const f = this.at(p), partner = this.cards[f.id].duo;
    const paired = partner && this.sides[p.side].lanes.some((x) => x?.id === partner);
    return f.power + f.turnPower + (paired ? this.word(f, 'duo') : 0);
  }
  powerCost(side = this.active) {
    let cost = this.powers[this.sides[side].power].cost;
    for (const p of this.friends(side)) for (const e of this.effects(this.at(p).id, 'whileInPlay')) if (e.kind === 'heroCost') cost += e.amount;
    return Math.max(0, cost);
  }
  effects(id, when) { return (this.cards[id].effects || []).filter((e) => e.when === when); }
  view() {
    return clone({
      active: this.active, over: this.over,
      sides: this.sides.map((s, i) => ({ ...s, deck: s.deck.length, discard: s.discard.length, cost: this.powerCost(i),
        lanes: s.lanes.map((f, lane) => f && { ...f, now: this.powerOf({ side: i, lane }) }) })),
    });
  }

  // ---- what may be played ----
  /** The choices a list of onPlay effects needs: [{ target, kind, count, spots }], one per target word (two effects on "friend" share one friend). */
  choices(effects) {
    const out = [];
    for (const e of effects) {
      if (!TARGETS[e.target]?.pick || out.some((c) => c.target === e.target)) continue;
      const group = effects.filter((x) => x.target === e.target);
      const spots = TARGETS[e.target].spots(this, this.active).filter((p) => group.some((x) => KINDS[x.kind].fits?.(this, p) ?? true));
      out.push({ target: e.target, kind: e.kind, count: KINDS[e.kind].count || 1, spots });
    }
    return out;
  }
  /** Would this effect do anything at all right now? */
  useful(e, choices) {
    if (KINDS[e.kind].free) return true;
    const c = choices.find((x) => x.target === e.target);
    if (c) return c.spots.length >= c.count;
    return TARGETS[e.target].spots(this, this.active).some((p) => KINDS[e.kind].fits?.(this, p) ?? true);
  }
  emptyLanes(side = this.active) { return this.sides[side].lanes.flatMap((f, i) => (f ? [] : [i])); }
  /** What the player still has to choose (more spots than needed); the rest is filled in by itself. */
  asks(source) { return this.choices(source).filter((c) => c.spots.length > c.count); }
  /** Why a card of the active side can't be played now: 'stars' | 'lanes' | 'target', or null when it can. */
  blocked(hand) {
    const s = this.sides[this.active], c = this.cards[s.hand[hand]];
    if (c.cost > s.stars) return 'stars';
    if (c.type === 'friend') return this.emptyLanes().length ? null : 'lanes';
    return this.anyUse(this.effects(s.hand[hand], 'onPlay'), c.type === 'gift') ? null : 'target';
  }
  anyUse(effects, needsAll = false) {
    const ch = this.choices(effects);
    return effects.length > 0 && effects[needsAll ? 'every' : 'some']((e) => this.useful(e, ch));
  }
  playable() { return this.over ? [] : this.sides[this.active].hand.flatMap((id, i) => (this.blocked(i) ? [] : [i])); }
  /** 'used' | 'stars' | 'target' | null, like blocked(). */
  powerBlocked() {
    const s = this.sides[this.active];
    return s.powerUsed ? 'used' : this.powerCost() > s.stars ? 'stars' : this.anyUse(this.powers[s.power].effects) ? null : 'target';
  }

  // ---- playing ----
  start() {
    return this.record(() => {
      this.sides.forEach((s, i) => this.draw(i, this.rules.start[i]));
      this.beginTurn(0);
    });
  }

  play(hand, { lane, picks = {} } = {}) {
    const side = this.active, s = this.sides[side], id = s.hand[hand], c = this.cards[id];
    if (this.over || !c || this.blocked(hand)) throw new Error(`card ${hand} (${id}) can't be played now`);
    if (c.type === 'friend' && !this.emptyLanes().includes(lane)) throw new Error(`lane ${lane} is not free`);
    const effects = this.effects(id, 'onPlay');
    const chosen = this.settle(effects, picks);                // before the friend stands there: "a friend" means another friend
    return this.record(() => {
      s.stars -= c.cost;
      s.hand.splice(hand, 1);
      if (c.type === 'friend') {
        s.lanes[lane] = { uid: ++this.uid, id, power: c.power, heart: c.heart, max: c.heart, turnPower: 0, words: [...(c.keywords || [])], gifts: [], isNew: true, sleepy: false };
      }
      this.say('play', { side, id, lane });
      if (c.type === 'gift') this.at(chosen[effects[0].target][0]).gifts.push(id);
      if (c.type === 'move') s.discard.push(id);
      this.run(effects, chosen);
    });
  }

  usePower({ picks = {} } = {}) {
    const s = this.sides[this.active], p = this.powers[s.power];
    if (this.over || this.powerBlocked()) throw new Error('the hero power is not ready');
    const chosen = this.settle(p.effects, picks);
    return this.record(() => {
      s.stars -= this.powerCost();
      s.powerUsed = true;
      this.say('power', { side: this.active, power: s.power });
      this.run(p.effects, chosen);
    });
  }

  /** Playtime for the active side, then the other side's turn begins (or the duel ends). */
  endTurn() {
    if (this.over) throw new Error('the duel is over');
    return this.record(() => {
      const side = this.active, s = this.sides[side], other = 1 - side;
      this.say('playtime', { side });
      for (const from of this.friends(side)) {
        const f = this.at(from);
        if (f.sleepy || (f.isNew && !this.word(f, 'ready'))) { this.say('rest', { at: from, why: f.sleepy ? 'sleepy' : 'new' }); continue; }
        this.push(from, this.sides[other].lanes[from.lane] ? { side: other, lane: from.lane } : { side: other, lane: HERO });
        if (this.over) return;
      }
      for (const p of this.friends(side)) Object.assign(this.at(p), { isNew: false, sleepy: false, turnPower: 0 });
      if (side === 1 && s.turn >= this.rules.turns) {
        const [a, b] = this.sides.map((x) => x.heart);
        return this.finish(a === b ? this.rules.tieWinner : a > b ? 0 : 1, 'turns');
      }
      this.beginTurn(other);
    });
  }

  // ---- the parts ----
  beginTurn(side) {
    const s = this.sides[side];
    this.active = side;
    s.turn++;
    s.stars = s.starsMax = Math.min(this.rules.stars, s.turn);
    s.powerUsed = false;
    this.say('turn', { side });
    this.draw(side, this.rules.draw);
    for (const p of this.friends(side)) {
      const effects = this.effects(this.at(p).id, 'startTurn');
      if (effects.length) this.run(effects, this.settle(effects, {}, true));
    }
  }

  push(from, to) {
    const power = this.powerOf(from), t = this.at(to);
    const amount = to.lane === HERO || power <= 0 ? Math.max(0, power) : Math.max(1, power - this.word(t, 'soften'));
    t.heart = Math.max(0, t.heart - amount);
    this.say('push', { from, to, amount });
    if (t.heart > 0) return;
    if (to.lane === HERO) return this.finish(from.side, 'hearts');
    const s = this.sides[to.side];
    s.lanes[to.lane] = null;
    s.discard.push(t.id, ...t.gifts);
    this.say('nap', { at: to, id: t.id });
  }

  draw(side, n) {
    const s = this.sides[side];
    for (let i = 0; i < n && s.hand.length < this.rules.hand; i++) {
      if (!s.deck.length) {
        if (!s.discard.length) return;
        s.deck = this.shuffle(s.discard.splice(0));
        this.say('shuffle', { side });
      }
      s.hand.push(s.deck.pop());
      this.say('draw', { side });
    }
  }

  /** Turn the player's picks into final spots: check them, fill in what needs no choice; auto = the effect chooses for itself. */
  settle(effects, picks, auto = false) {
    const out = {};
    for (const c of this.choices(effects)) {
      const best = KINDS[c.kind].best;
      if (c.spots.length < c.count) out[c.target] = [];
      else if (c.spots.length === c.count) out[c.target] = c.spots;
      else if (auto) out[c.target] = [...c.spots].sort((a, b) => best(this, b) - best(this, a)).slice(0, c.count);
      else {
        const p = picks[c.target] || [];
        const ok = p.length === c.count && p.every((x, i) => c.spots.some((o) => same(o, x)) && !p.slice(0, i).some((y) => same(x, y)));
        if (!ok) throw new Error(`choose ${c.count} spot(s) for "${c.target}"`);
        out[c.target] = p;
      }
    }
    return out;
  }

  run(effects, chosen) {
    for (const e of effects) {
      const spots = KINDS[e.kind].free ? [] : chosen[e.target] || TARGETS[e.target].spots(this, this.active);
      if (KINDS[e.kind].free || spots.length) KINDS[e.kind].run(this, e, spots, this.active);
    }
  }

  finish(winner, why) { this.over = { winner, why }; this.say('over', { winner, why }); }

  shuffle(a) {
    for (let i = a.length - 1; i > 0; i--) { const j = Math.floor(this.rng() * (i + 1)); [a[i], a[j]] = [a[j], a[i]]; }
    return a;
  }

  say(type, data = {}) { this.log.push({ type, ...clone(data), view: this.view() }); }
  record(fn) { this.log = []; fn(); return this.log; }
}
