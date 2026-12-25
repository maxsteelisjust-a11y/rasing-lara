// Card battles with the visitors (docs/CARDS.md §13, data/duelFoes.js): who can be battled, the four steps per visitor, Lara's Hearts with the care bonus, the
// table mats won so far, and what a battle gives (economy.js `duels`). Saved in state.duels. The screens are ui/duelMenu.js + ui/battlePage.js.
import { state } from '../core/state.js';
import { bus } from '../core/bus.js';
import { isOn, liveIds } from '../core/content.js';
import { needs } from './needs.js';
import { wallet } from './wallet.js';
import { friends } from './friends.js';
import { battleCards } from './battleCards.js';
import { VISITORS } from '../data/visitors.js';
import { FOES, FOE_HEARTS, LESSON, stepsOf } from '../data/duelFoes.js';
import { EASIER, LARA_HEARTS, MATS, POWERS } from '../data/duels.js';
import { ECONOMY } from '../data/economy.js';

const PAY = ECONOMY.duels;

export const battles = {
  CARE: PAY.care,
  of(id) { return (state.duels.foes[id] ||= { best: 0, wins: 0, losses: 0, winDay: 0, loseDay: 0, again: [], lost: {} }); },
  ids() { return liveIds(VISITORS).filter((id) => FOES[id]); },
  met(id) { return !!state.friends[id]?.met; },
  lessonDone() { return state.duels.lesson; },
  /** May the lesson be had yet? Not on her first day, which is full already. */
  lessonOpen() { return this.lessonDone() || state.clock.day >= LESSON.day; },
  /** Why this visitor can't be battled yet: 'meet' | 'lesson' | 'hearts', or null when they can. */
  blocked(id) {
    if (!isOn(VISITORS[id]) || !FOES[id] || !this.met(id)) return 'meet';
    return !this.lessonDone() ? 'lesson' : friends.hearts(id) < FOE_HEARTS ? 'hearts' : null;
  },
  /** Does the next win of this step let Daddy choose a card: the very first one, or a step whose prize has a new card in it since? */
  picks(id, step) { const f = this.of(id); return step >= f.best || f.again.includes(step); },
  /** How many Hearts fewer they start with after losing to them again and again on this step. */
  less(id, step) { const n = this.of(id).lost[step] || 0; return Object.entries(EASIER).reduce((most, [from, less]) => (n >= from ? less : most), 0); },
  /** The four steps: open = may be picked, beaten = done already, less = Hearts they go without because of bad luck. */
  steps(id) { const { best } = this.of(id); return stepsOf(id).map((s, i) => ({ ...s, i, open: i <= best, beaten: i < best, less: this.less(id, i), hearts: s.hearts - this.less(id, i) })); },

  /** Lara's Hearts: her age, plus the care bonus when none of her needs is low (never a penalty). */
  care() { const low = needs.lowest(); return { low, bonus: low ? 0 : PAY.care }; },
  hearts() { return LARA_HEARTS[state.lara.age] || LARA_HEARTS.puppy; },

  /** Lara's hero powers: [{ id, learned, ...POWERS[id] }]. */
  powers() { return Object.entries(POWERS).map(([id, p]) => ({ id, ...p, learned: !p.learn || friends.hearts(p.learn.friend) >= p.learn.hearts })); },
  hero() { return this.powers().find((p) => p.id === state.cards.hero && p.learned)?.id || 'cuddle'; },
  setHero(id) { if (this.powers().find((p) => p.id === id)?.learned) { state.cards.hero = id; bus.emit('save:now'); } },

  // ---- table mats ----
  matWon(id) { const m = MATS[id]; return !!m.free || (m.win || []).some((v) => state.duels.foes[v]?.wins > 0); },
  /** The mat on the table: Daddy's pick, or the free one while that is not won yet (the test duel may show them all). */
  mat() { return this.matWon(state.settings.duelMat) ? state.settings.duelMat : 'quilt'; },
  setMat(id) { state.settings.duelMat = id; bus.emit('save:now'); },
  /** The mat a win over this visitor gives (or gave). */
  prize(id) { return Object.keys(MATS).find((m) => MATS[m].win?.includes(id)) || null; },

  /** A battle is over: pay it out at once. Returns { coins, points, step (first time beaten), mat (newly won), scenes (heart scenes reached),
   *  pick (a card to choose, systems/prizes.js), find (the card of a rematch) }. */
  finish(id, step, won) {
    const f = this.of(id), day = state.clock.day, prize = this.prize(id), had = prize && this.matWon(prize);
    const out = { coins: 0, points: 0, step: false, mat: null, scenes: [], pick: null, find: null };
    if (won) {
      const today = f.winDay !== day, choice = this.picks(id, step);
      out.step = step >= f.best;
      out.coins = (today ? PAY.win[step] : PAY.winAgain) + (out.step ? PAY.firstTime : 0);
      out.points = today ? PAY.points : 0;
      Object.assign(f, { wins: f.wins + 1, winDay: day, best: Math.max(f.best, step + 1), again: f.again.filter((s) => s !== step) });
      delete f.lost[step];
      if (prize && !had) out.mat = prize;
      if (choice) out.pick = battleCards.choice(id, step);
      else if (today) out.find = battleCards.rematch(id);
      if (out.points) out.scenes = friends.addPoints(id, out.points);
    } else {
      out.coins = f.loseDay !== day ? PAY.lose : PAY.loseAgain;
      Object.assign(f, { losses: f.losses + 1, loseDay: day });
      f.lost[step] = (f.lost[step] || 0) + 1;
    }
    this.pay(out.coins, won);
    bus.emit('battle:done', { id, won });
    return out;
  },
  /** Gojo's lesson: finishing it (or skipping it) opens the battles; winning it the first time pays a little. */
  finishLesson(won) {
    const coins = won && !state.duels.lesson ? PAY.lesson : 0;
    state.duels.lesson = true;
    this.pay(coins, won);
    return { coins, points: 0, step: false, mat: null, scenes: [] };
  },
  skipLesson() { state.duels.lesson = true; bus.emit('save:now'); },
  pay(coins, won) {
    wallet.earn(coins);
    for (const [k, v] of Object.entries(PAY.gain[won ? 'win' : 'lose'])) needs.add(k, v);
    bus.emit('save:now');
  },
};
