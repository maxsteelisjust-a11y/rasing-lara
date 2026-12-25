// Dog-show cups (data/cups.js, numbers in ECONOMY.cups, DESIGN §5.2): who may enter which cup, playing a round (the skill's
// minigame at the cup's level) and settling a whole show: rosettes → record in state.cups, coins, the first-time prize, the
// cap lift for the skill (systems/skills.js reads the record) and a bit of fun + tiredness. The stage UI is ui/cupShow.js.
// The circus cups (data/circusCups.js) use the same functions with the ladder id CIRCUS_ID in place of a skill: each round is an
// act = another skill's minigame, and winning lifts no cap.
import { state } from '../core/state.js';
import { bus } from '../core/bus.js';
import { needs } from './needs.js';
import { wallet } from './wallet.js';
import { skills } from './skills.js';
import { cards } from './cards.js';
import { startMinigame } from '../minigames/engine.js';
import { MINIGAMES } from '../data/minigames.js';
import { SKILLS } from '../data/skills.js';
import { CUPS, SHOW, TROPHY } from '../data/cups.js';
import { CIRCUS } from '../data/acts.js';
import { CIRCUS_ID, CIRCUS_CUPS, CIRCUS_SHOW } from '../data/circusCups.js';
import { ACCESSORIES } from '../data/accessories.js';
import { FURNITURE } from '../data/furniture.js';
import { CARDS } from '../data/cards.js';
import { ECONOMY } from '../data/economy.js';

const E = ECONOMY.cups;
const isCircus = (ladder) => ladder === CIRCUS_ID;
const ladderOf = (ladder) => (isCircus(ladder) ? CIRCUS_CUPS : CUPS);

export const cups = {
  /** The cup's data: from the dog-show ladder, or the circus one when `ladder` is the circus id. */
  def: (ladder, cup) => ladderOf(ladder)[cup],
  /** The three rounds of a show: [{ skill, level, title }] (a dog show repeats one skill, a circus cup has one act per skill). */
  acts(ladder, cup) {
    if (isCircus(ladder)) return CIRCUS_CUPS[cup].acts.map((a) => ({ skill: a.skill, level: a.level, title: a.name }));
    return CUPS[cup].levels.map((level, i) => ({ skill: ladder, level, title: `${SHOW.rounds[i]} · ${SKILLS[ladder].short}` }));
  },
  /** The words and crowd of the show. */
  words: (ladder) => (isCircus(ladder) ? CIRCUS_SHOW : SHOW),

  /** Skills with cups to win (Track has none: it grows with the scents she follows). */
  skills: () => Object.keys(SKILLS).filter((id) => TROPHY[id]),
  record: (skill, cup) => state.cups[skill]?.[cup] || { best: 0, runs: 0, prize: false },
  won(skill, cup) { return this.record(skill, cup).best >= E.winRosettes; },

  /** Why Lara can't enter yet (null = she can). The tier gate: skill level, and the cup before it must be won to get there. */
  lock(skill, cup) {
    const c = this.def(skill, cup), list = Object.keys(ladderOf(skill)), before = ladderOf(skill)[list[list.indexOf(cup) - 1]];
    if (isCircus(skill)) {   // every act's skill at the cup's level, and the cup before it won
      if (before && !this.won(skill, list[list.indexOf(cup) - 1])) return `Win the ${before.name} first 🏆`;
      const weak = c.acts.find((a) => skills.level(a.skill) < c.need);
      return weak ? skills.needText({ skill: weak.skill, level: c.need }) : null;
    }
    if (skills.level(skill) >= c.need) return null;
    if (before && skills.cap(skill) < c.need) return `Win the ${before.name} first 🏆`;
    return skills.needText({ skill, level: c.need });
  },
  /** What opens a locked cup, as a way (systems/wayTo.js): the cup before it, or a lesson. */
  key(skill, cup) {
    const c = this.def(skill, cup), list = Object.keys(ladderOf(skill)), before = list[list.indexOf(cup) - 1], short = before && !this.won(skill, before);
    if (isCircus(skill)) return short ? { cup: skill } : { train: c.acts.find((a) => skills.level(a.skill) < c.need)?.skill };
    return short && skills.cap(skill) < c.need ? { cup: skill } : { train: skill };
  },
  tired: () => state.lara.needs.energy < E.energyMin,

  /** The rosette a round earned: 'gold', 'silver' or null. */
  rosette: (stars) => (stars >= 3 ? 'gold' : stars >= E.rosetteStars ? 'silver' : null),

  /** What the first 3-rosette win of this cup + skill gives, as a short text ("🎀 Little Star"). */
  prizeText(skill, cup) {
    const p = this.prizeOf(skill, cup);
    return p?.acc ? `🎀 ${ACCESSORIES[p.acc].name}` : p?.deco ? `🛋️ ${FURNITURE[p.deco].name}` : '';
  },
  prizeOf: (skill, cup) => (isCircus(skill) ? CIRCUS_CUPS[cup].prize : CUPS[cup].prize?.[skill]),
  coinsFor: (cup, rosettes, replay = false) => Math.round(E.coins[cup] * (E.share[rosettes] || 0) * (replay ? E.replay : 1)),

  /** Play round i (0–2) of a show. onEnd(stars), or onEnd(null) when the minigame closed without finishing. */
  playRound(skill, cup, i, onEnd) {
    const act = this.acts(skill, cup)[i];
    const game = MINIGAMES[SKILLS[act.skill].game];
    const stage = isCircus(skill) ? { ...game.stage, back: null, ...CIRCUS } : game.stage;   // a circus act plays on the Stage, not on the park lawn
    const def = { ...game, stage, title: act.title, ribbon: 'blank' };
    const started = startMinigame(def, {
      level: act.level,
      rewards: (stars) => [{ gold: '🥇 Gold rosette!', silver: '🥈 Silver rosette!' }[this.rosette(stars)] || 'A brave try! 🎀'],
      onDone: ({ stars }) => onEnd(stars),
    });
    if (started) { const off = bus.on('minigame:closed', (o) => { off(); if (!o) onEnd(null); }); }
    return started;
  },

  /** Settle a finished show (stars = the 3 rounds' stars). Returns what to tell Daddy. */
  finish(skill, cup, stars) {
    const c = this.def(skill, cup), rosettes = stars.filter((s) => s >= E.rosetteStars).length;
    const rec = ((state.cups[skill] ||= {})[cup] ||= { best: 0, runs: 0, prize: false });
    const wasWon = rec.best >= E.winRosettes, won = rosettes >= E.winRosettes, capBefore = isCircus(skill) ? 0 : skills.cap(skill);
    rec.runs++;
    rec.best = Math.max(rec.best, rosettes);

    const lines = [], finds = [];
    const coins = this.coinsFor(cup, rosettes, wasWon);
    let extra = 0;
    const p = this.prizeOf(skill, cup);
    if (rosettes === 3 && !rec.prize && p) {
      rec.prize = true;
      const bag = p.acc ? state.bag.accessories : state.bag.furniture, id = p.acc || p.deco;
      if (bag.includes(id)) { extra += E.decoCoins; lines.push(`${this.prizeText(skill, cup)} was already hers · +${E.decoCoins} 🪙`); }
      else { bag.push(id); lines.push(`${this.prizeText(skill, cup)} for the collection!`); }
    }
    if (won && !wasWon && c.card) {
      const had = cards.owns(c.card), r = cards.add(c.card);
      finds.push({ kind: 'card', ...r });
      lines.push(`🃏 ${CARDS[c.card].name}${had ? ' (a spare)' : ' joins the binder!'}`);
    }
    if (coins + extra) wallet.earn(coins + extra);
    if (coins) lines.unshift(`+${coins} 🪙${wasWon ? ' (a replay pays less)' : ''}`);
    for (const [k, v] of Object.entries(E.gain)) needs.add(k, v);

    const capAfter = isCircus(skill) ? 0 : skills.cap(skill);
    if (capAfter > capBefore) lines.push(`${SKILLS[skill].icon} ${SKILLS[skill].short} can now grow to level ${capAfter}!`);
    bus.emit('cup:done');
    bus.emit('save:now');
    if (won) bus.emit('cup:won', { skill, cup, rosettes });
    return { rosettes, won, firstWin: won && !wasWon, coins: coins + extra, lines, finds, capUp: capAfter > capBefore ? capAfter : 0 };
  },
};
