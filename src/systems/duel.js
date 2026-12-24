// The card duel rules (docs/CARDS.md §4, §7) and nothing else: no screen, no save, no game imports, so plain Node can test it
// (tools/test_duel.mjs). Cards, words, powers and numbers are handed in (data/cards.js, data/duels.js); no card is named here.
//   const duel = new Duel({ cards, words, powers, rules, sides: [{ name, hearts, power, cards: [ids] } ×2], rng });
//   duel.deal() = the first hands · duel.swap([hand indexes]) = side 0 changes cards of the first hand, once · duel.start() = turn 1 (deals too if nobody did)
//   duel.play(handIndex, { lane, picks }) · duel.usePower({ picks }) · duel.scoot(from, to) · duel.endTurn() · duel.apply(one of actions())
//   Friend's rules (data/friendRules.js) are switches in `rules`; two of them bring a move: duel.steal() and duel.takeBack().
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
  allEnemies: { spots: (d, s) => d.friends(1 - s) },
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
      d.say('swap', { a, b, rule: !!e?.rule });
    },
  },
  weaken: {                                                                             // Power goes down, never below 0
    fits: (d, p) => d.at(p).power > 0,
    best: (d, p) => d.powerOf(p),
    run(d, e, spots) {
      for (const p of spots) {
        const f = d.at(p), amount = Math.min(e.amount, f.power);
        if (amount) { f.power -= amount; d.say('weaken', { at: p, amount }); }
      }
    },
  },
  mimic: {                                                                              // the friend being played takes on the Power it sees there, never less than its own
    best: (d, p) => d.powerOf(p),
    run(d, e, [p], side, self) {
      const f = d.at(self), power = d.powerOf(p) - f.power;
      if (power > 0) { f.power += power; d.say('boost', { at: self, power, heart: 0 }); }
    },
  },
  draw: { free: true, run(d, e, spots, side) { d.draw(side, e.amount); } },          // free = needs no target
  ticket: { free: true, run(d, e, spots, side) { d.sides[side].ticket += e.amount; d.say('ticket', { side, amount: e.amount }); } },          // the next friend this side plays costs that much less, whenever that is
  heroCost: { free: true },                                                             // whileInPlay: read by powerCost()
};

export class Duel {
  constructor({ cards, words, powers, rules, sides, rng = Math.random }) {
    Object.assign(this, { cards, words, powers, rules, rng, active: 0, over: null, log: [], uid: 0, loud: null });
    this.sides = sides.map((s, i) => {
      for (const id of s.cards) if (!isOn(cards[id])) throw new Error(`deck card "${id}" does not exist or is off`);
      return {
        name: s.name, heart: s.hearts, max: s.hearts, power: s.power, powerUsed: false, scooted: false, stars: 0, starsMax: 0, turn: 0,
        deck: this.shuffle([...s.cards]), hand: [], discard: [], lanes: Array(rules.lanes).fill(null),
        played: 0, ticket: 0, steals: rules.steal && i === 1 ? 1 : 0, takes: rules.takeTwo ? 1 : 0, undo: null,       // cards played this turn; how much less the next friend costs; Friend's rules: thefts and retakes left, the table before the last card
      };
    });
  }
  /** A silent copy to think ahead on (systems/duelAI.js). Both decks are reshuffled, so nobody can peek at the next card. */
  copy(rng = this.rng) {
    const d = Object.assign(Object.create(Duel.prototype), this, { rng, quiet: true, log: [] });
    d.sides = this.sides.map((s) => ({ ...s, hand: [...s.hand], discard: [...s.discard], deck: d.shuffle([...s.deck]),
      lanes: s.lanes.map((f) => f && { ...f, words: [...f.words], gifts: [...f.gifts] }) }));
    return d;
  }

  // ---- looking at the table ----
  at({ side, lane }) { return lane === HERO ? this.sides[side] : this.sides[side].lanes[lane]; }
  friends(side) { return this.sides[side].lanes.flatMap((f, lane) => (f ? [{ side, lane }] : [])); }
  /** Hearts a heal could give back here. */
  missing(p) { const t = this.at(p); return this.rules.noHeal ? 0 : t.max - t.heart; }
  word(f, key) { return f.words.reduce((n, w) => n + Number(this.words[w]?.[key] || 0), 0); }
  /** Power right now: its own + this turn's boost + the Duo bonus when its partner stands on the same side + Overtime's for the late rounds + the loud lane's. */
  powerOf(p) {
    const f = this.at(p), partner = this.cards[f.id].duo;
    const paired = partner && this.sides[p.side].lanes.some((x) => x?.id === partner);
    return f.power + f.turnPower + (paired ? this.word(f, 'duo') : 0) + this.word(f, 'late') * Math.max(0, this.sides[0].turn - this.rules.overtime) + (p.lane === this.loud ? this.rules.loud : 0);
  }
  /** What a card costs the active side now. */
  costOf(id) {
    const c = this.cards[id], s = this.sides[this.active];
    return Math.max(0, c.cost - (s.played ? 0 : this.rules.cheaper || 0) - (c.type === 'friend' ? s.ticket : 0));
  }
  powerCost(side = this.active) {
    let cost = this.powers[this.sides[side].power].cost;
    for (const p of this.friends(side)) for (const e of this.effects(this.at(p).id, 'whileInPlay')) if (e.kind === 'heroCost') cost += e.amount;
    return Math.max(0, cost);
  }
  effects(id, when) { return (this.cards[id].effects || []).filter((e) => e.when === when); }
  view() {
    return clone({
      active: this.active, over: this.over, loud: this.loud,
      sides: this.sides.map((s, i) => ({ ...s, undo: !!s.undo, deck: s.deck.length, discard: s.discard.length, cost: this.powerCost(i),
        lanes: s.lanes.map((f, lane) => f && { ...f, now: this.powerOf({ side: i, lane }) }) })),
    });
  }

  // ---- what may be played ----
  /** The choices a list of onPlay effects needs: [{ target, kind, count, spots }], one per target word (two effects on "friend" share one friend). */
  choices(effects, except) {
    const out = [];
    for (const e of effects) {
      if (!TARGETS[e.target]?.pick || out.some((c) => c.target === e.target)) continue;
      const group = effects.filter((x) => x.target === e.target);
      const spots = TARGETS[e.target].spots(this, this.active).filter((p) => !(p.side === this.active && p.lane === except) && group.some((x) => KINDS[x.kind].fits?.(this, p) ?? true));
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
  /** Lanes a new friend may take: the empty ones; with none left, any lane (whoever stands there goes to bed to make room). */
  openLanes() { const free = this.emptyLanes(); return free.length ? free : this.sides[this.active].lanes.map((_, i) => i); }
  /** What the player still has to choose (more spots than needed); the rest is filled in by itself. lane = where a new friend will stand. */
  asks(effects, lane) { return this.choices(effects, lane).filter((c) => c.spots.length > c.count); }
  /** Why a card of the active side can't be played now: 'stars' | 'lanes' | 'target', or null when it can. */
  blocked(hand) {
    const s = this.sides[this.active], c = this.cards[s.hand[hand]];
    if (this.costOf(s.hand[hand]) > s.stars) return 'stars';
    if (c.type === 'friend') return this.openLanes().length ? null : 'lanes';
    // a gift needs somebody to wear it: its first effect says who; the rest is a bonus
    return this.anyUse(this.effects(s.hand[hand], 'onPlay').slice(0, c.type === 'gift' ? 1 : undefined)) ? null : 'target';
  }
  anyUse(effects) {
    const ch = this.choices(effects);
    return effects.some((e) => this.useful(e, ch));
  }
  playable() { return this.over ? [] : this.sides[this.active].hand.flatMap((id, i) => (this.blocked(i) ? [] : [i])); }
  /** 'used' | 'stars' | 'target' | null, like blocked(). */
  powerBlocked() {
    const s = this.sides[this.active];
    return s.powerUsed ? 'used' : this.powerCost() > s.stars ? 'stars' : this.anyUse(this.powers[s.power].effects) ? null : 'target';
  }

  canScoot() { const s = this.sides[this.active]; return !this.over && !s.scooted && s.lanes.some(Boolean); }
  /** May the active side steal a card (Friend's rules)? From its second turn on, with room in the hand. */
  canSteal() { const s = this.sides[this.active]; return !this.over && s.steals > 0 && s.turn > 1 && s.hand.length < this.rules.hand && this.sides[1 - this.active].hand.length > 0; }
  /** May the active side take its last card back (Friend's rules)? Only right after playing it. */
  canTakeBack() { const s = this.sides[this.active]; return !this.over && s.takes > 0 && !!s.undo; }
  /** Every move the active side could make now (ending the turn is always possible too): what apply() takes. */
  actions() {
    if (this.over) return [];
    const s = this.sides[this.active], out = [];
    const ways = (effects, lane) => this.asks(effects, lane).reduce((all, c) => {
      const sets = c.count === 1 ? c.spots.map((p) => [p]) : c.spots.flatMap((a, i) => c.spots.slice(i + 1).map((b) => [a, b]));
      return all.flatMap((picks) => sets.map((set) => ({ ...picks, [c.target]: set })));
    }, [{}]);
    for (const hand of this.playable()) {
      if (s.hand.indexOf(s.hand[hand]) !== hand) continue;                       // the second copy of a card plays the same
      const effects = this.effects(s.hand[hand], 'onPlay');
      for (const lane of this.cards[s.hand[hand]].type === 'friend' ? this.openLanes() : [undefined]) for (const picks of ways(effects, lane)) out.push({ do: 'play', hand, lane, picks });
    }
    if (this.canSteal()) out.push({ do: 'steal' });
    if (!this.powerBlocked()) for (const picks of ways(this.powers[s.power].effects)) out.push({ do: 'power', picks });
    if (this.canScoot()) s.lanes.forEach((f, from) => s.lanes.forEach((g, to) => { if (f && from !== to && (!g || from < to)) out.push({ do: 'scoot', from, to }); }));
    return out;
  }
  apply(a) {
    if (a.do === 'play') return this.play(a.hand, a);
    if (a.do === 'power') return this.usePower(a);
    if (a.do === 'steal') return this.steal();
    if (a.do === 'back') return this.takeBack();
    return a.do === 'scoot' ? this.scoot(a.from, a.to) : this.endTurn();
  }

  // ---- playing ----
  /** Both first hands, before anybody's turn. */
  deal() {
    return this.record(() => {
      this.dealt = true;
      this.sides.forEach((s, i) => { this.softStart(s, this.rules.start[i]); this.draw(i, this.rules.start[i]); });
    });
  }

  /** Side 0 puts these cards of the first hand back, the deck is shuffled and the same number drawn. Once, between deal() and start(). */
  swap(marked) {
    const s = this.sides[0], back = [...new Set(marked)].filter((i) => i in s.hand);
    if (!this.dealt || this.swapped || s.turn) throw new Error('only the first hand can be swapped, once');
    return this.record(() => {
      this.swapped = true;
      if (!back.length) return;
      s.deck.push(...back.map((i) => s.hand[i]));
      s.hand = s.hand.filter((_, i) => !back.includes(i));
      this.shuffle(s.deck);
      this.say('shuffle', { side: 0 });
      this.softStart(s, back.length);
      this.draw(0, back.length);
    });
  }

  start() {
    const dealt = this.dealt ? [] : this.deal();
    return [...dealt, ...this.record(() => this.beginTurn(0))];
  }

  /** The first hand always holds a friend that can be played on turn 1 (if the deck has one), so no duel starts with nothing to do. */
  softStart(s, n) {
    const easy = (id) => this.cards[id].type === 'friend' && this.cards[id].cost <= this.rules.firstStars;
    const top = s.deck.length - n, i = s.deck.findIndex(easy);
    if (i >= 0 && !s.hand.some(easy) && !s.deck.slice(top).some(easy)) [s.deck[i], s.deck[top]] = [s.deck[top], s.deck[i]];
  }

  play(hand, { lane, picks = {} } = {}) {
    const side = this.active, s = this.sides[side], id = s.hand[hand], c = this.cards[id];
    if (this.over || !c || this.blocked(hand)) throw new Error(`card ${hand} (${id}) can't be played now`);
    if (c.type === 'friend' && !this.openLanes().includes(lane)) throw new Error(`lane ${lane} is not free`);
    const effects = this.effects(id, 'onPlay');
    const chosen = this.settle(effects, picks, { lane });       // before the friend stands there: "a friend" means another friend
    return this.record(() => {
      const before = s.takes && !this.quiet ? clone(this.sides.map((x) => ({ ...x, undo: null }))) : null;
      s.stars -= this.costOf(id);
      s.played++;
      s.hand.splice(hand, 1);
      if (c.type === 'friend') {
        s.ticket = 0;
        if (s.lanes[lane]) this.toBed({ side, lane });
        s.lanes[lane] = { uid: ++this.uid, id, power: c.power, heart: c.heart, max: c.heart, turnPower: 0, words: [...(c.keywords || [])], gifts: [], isNew: true, sleepy: false };
      }
      const on = c.type === 'friend' ? { side, lane } : c.type === 'gift' ? chosen[effects[0].target][0] : null;      // where on the table it lands
      this.say('play', { side, id, lane, on });
      if (c.type === 'gift') this.at(on).gifts.push(id);
      if (c.type === 'move') s.discard.push(id);
      this.run(effects, chosen, on);
      s.undo = before;
    });
  }

  /** Friend's rules: a card out of the other side's hand, nobody knows which. The thief's victim may then do the same, once. */
  steal() {
    if (!this.canSteal()) throw new Error('no stealing now');
    const side = this.active, s = this.sides[side], other = this.sides[1 - side];
    return this.record(() => {
      const [id] = other.hand.splice(Math.floor(this.rng() * other.hand.length), 1);
      s.steals--;
      if (side === 1) other.steals++;
      s.undo = null;
      s.hand.push(id);
      this.say('steal', { side, id });
    });
  }

  /** Friend's rules: the last card goes back to the hand and the table is as it was before it. The decks are shuffled, so nobody has seen the next card. */
  takeBack() {
    if (!this.canTakeBack()) throw new Error('nothing to take back');
    const side = this.active;
    return this.record(() => {
      this.sides = this.sides[side].undo;
      this.sides[side].takes--;
      for (const s of this.sides) this.shuffle(s.deck);
      this.say('back', { side });
    });
  }

  usePower({ picks = {} } = {}) {
    const s = this.sides[this.active], p = this.powers[s.power];
    if (this.over || this.powerBlocked()) throw new Error('the hero power is not ready');
    const chosen = this.settle(p.effects, picks);
    return this.record(() => {
      s.stars -= this.powerCost();
      s.powerUsed = true;
      s.undo = null;
      this.say('power', { side: this.active, power: s.power });
      this.run(p.effects, chosen);
    });
  }

  /** Once a turn, free: a friend moves to another lane; if somebody stands there, the two trade places. */
  scoot(from, to) {
    const s = this.sides[this.active];
    if (!this.canScoot() || !s.lanes[from] || from === to || !(to in s.lanes)) throw new Error('no scoot now');
    return this.record(() => {
      s.scooted = true;
      s.undo = null;
      KINDS.swap.run(this, null, [{ side: this.active, lane: from }, { side: this.active, lane: to }]);
    });
  }

  /** The battle: the active side's friends attack (`bop`), left to right (an empty lane across = the hero), then the other side's turn begins (or the duel ends). */
  endTurn() {
    if (this.over) throw new Error('the duel is over');
    return this.record(() => {
      const side = this.active, other = 1 - side;
      this.say('playtime', { side });
      this.sides[side].undo = null;
      let dodge = this.rules.dodge;
      for (const from of this.friends(side)) {
        const f = this.at(from);
        if (f.sleepy || !this.powerOf(from)) { this.say('rest', { at: from }); continue; }
        const past = f.isNew && this.word(f, 'dash');                              // Zoomies: straight past everyone on arrival
        const to = { side: other, lane: this.sides[other].lanes[from.lane] && !past ? from.lane : HERO };
        if (dodge) { dodge = false; this.say('block', { from, at: to }); continue; }
        this.bop(from, to);
        if (this.over) return;
      }
      for (const p of this.friends(side)) Object.assign(this.at(p), { isNew: false, sleepy: false, turnPower: 0 });
      this.beginTurn(other);
    });
  }

  // ---- the parts ----
  beginTurn(side) {
    const s = this.sides[side];
    this.active = side;
    s.turn++;
    s.stars = s.starsMax = Math.min(this.rules.stars, this.rules.firstStars + s.turn - 1 + (side === 1 && s.turn === 1 ? this.rules.lateStar : 0));
    s.powerUsed = s.scooted = false;
    s.played = 0;
    if (side === 0) this.loud = null;
    this.say('turn', { side });
    if (side === 0 && this.bedtime()) return;
    this.twist(side);
    this.draw(side, this.rules.draw);
    for (const p of this.friends(side)) {
      const effects = this.effects(this.at(p).id, 'startTurn');
      if (effects.length) this.run(effects, this.settle(effects, {}, { auto: true }), p);
    }
  }

  /** What a Friend's rule does at the start of a turn. A player thinking ahead (quiet) can't know it. */
  twist(side) {
    if (this.quiet) return;
    if (side === 0 && this.rules.loud) { this.loud = Math.floor(this.rng() * this.rules.lanes); this.say('loud', { lane: this.loud }); }
    const pair = this.rules.mix ? this.shuffle(this.friends(side)).slice(0, 2) : [];
    if (pair.length === 2) KINDS.swap.run(this, { rule: true }, pair);
  }

  /** Sudden Death (rule `bedtime`): from that round on both heroes lose 1 Heart, the next round 2, then 3… True when that ends the duel. */
  bedtime() {
    const amount = this.sides[0].turn - this.rules.bedtime + 1;
    if (!(amount > 0)) return false;
    for (const s of this.sides) s.heart = Math.max(0, s.heart - amount);
    this.say('bedtime', { amount });
    const [a, b] = this.sides.map((s) => s.heart);
    if (a && b) return false;
    this.finish(a === b ? this.rules.tieWinner : a ? 0 : 1, 'bedtime');
    return true;
  }

  bop(from, to) {
    const power = this.powerOf(from), t = this.at(to);
    if (to.lane !== HERO && this.word(t, 'block')) {                             // Infinity: this hit does nothing, and the word is used up
      t.words.splice(t.words.findIndex((w) => this.words[w]?.block), 1);
      return this.say('block', { from, at: to });
    }
    const amount = to.lane === HERO || power <= 0 ? Math.max(0, power) : Math.max(1, power - this.word(t, 'soften'));
    const extra = amount - t.heart;
    t.heart = Math.max(0, t.heart - amount);
    this.say('bop', { from, to, amount });
    if (t.heart > 0) return;
    if (to.lane === HERO) return this.finish(from.side, 'hearts');
    this.toBed(to);
    if (extra <= 0) return;
    const hero = { side: to.side, lane: HERO }, h = this.at(hero);
    h.heart = Math.max(0, h.heart - extra);
    this.say('bop', { from, to: hero, amount: extra, spill: true });
    if (!h.heart) this.finish(from.side, 'hearts');
  }

  toBed(p) {
    const s = this.sides[p.side], f = this.at(p);
    s.lanes[p.lane] = null;
    s.discard.push(f.id, ...f.gifts);
    this.say('nap', { at: p, id: f.id });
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
  settle(effects, picks, { auto = false, lane } = {}) {
    const out = {};
    for (const c of this.choices(effects, lane)) {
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

  /** self = the card on the table whose effects these are (a hero power and a move have none). */
  run(effects, chosen, self = null) {
    for (const e of effects) {
      const spots = KINDS[e.kind].free ? [] : chosen[e.target] || TARGETS[e.target].spots(this, this.active);
      if (KINDS[e.kind].free || spots.length) KINDS[e.kind].run(this, e, spots, this.active, self);
    }
  }

  finish(winner, why) { this.over = { winner, why }; this.say('over', { winner, why }); }

  shuffle(a) {
    for (let i = a.length - 1; i > 0; i--) { const j = Math.floor(this.rng() * (i + 1)); [a[i], a[j]] = [a[j], a[i]]; }
    return a;
  }

  say(type, data = {}) { if (!this.quiet) this.log.push({ type, ...clone(data), view: this.view() }); }
  record(fn) { this.log = []; fn(); return this.log; }
}
