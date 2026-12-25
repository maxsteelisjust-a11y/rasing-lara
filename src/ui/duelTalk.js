// Everybody's voice during a duel: the visitor's trash talk (data/banter.js), Daddy's cheers (data/duels.js CHEER) and Gojo's lesson tips (data/duelFoes.js).
// The screen (ui/duel.js) tells it what happened; bubbles go away by themselves, let every tap through and are never waited for, so they can't slow a turn.
// A lesson tip is a line in the info box (`tip`) that stays until Daddy does something.
import { info } from '../core/assets.js';
import { CARDS } from '../data/cards.js';
import { CHEER } from '../data/duels.js';
import { BANTER, BANTER_RULES as B } from '../data/banter.js';
import { HERO } from '../systems/duel.js';
import { voiced } from '../systems/guests.js';
import { readMs } from '../systems/talks.js';

const PAL_TALKS = 0.35;   // how often the second one of a pair speaks up
export const pickOne = (list) => list[Math.floor(Math.random() * list.length)];
/** One of a visitor's battle lines. The card table is just the two of them, so a silent visitor may use their words. */
export const banter = (voice, moment) => pickOne(voiced(voice, BANTER[voice][moment], true));
/** A visitor's head picture for a mood (neutral when that mood has none). */
export const headOf = (head, mood = 'neutral') => (info(`${head}_${mood}`) ? `${head}_${mood}` : `${head}_neutral`);

/** voice = visitor id with banter (null = silent), head = their head pictures, pal = a second one beside them ({ voice, name, head }) who now and then says it instead, lesson = data/duelFoes.js LESSON (tips), redraw = draw the table again. */
export function makeTalk(el, { voice = null, name = '', head = null, pal = null, lesson = null, redraw }) {
  const said = new Set();
  let spoke = -9, cheered = 0, brave = false, faceTimer = 0;
  const talk = { face: null, tip: null };

  function bubble(host, cls, who, text, ms) {
    el.querySelector(`.${cls}`)?.remove();
    const b = document.createElement('p');
    b.className = `du-say ${cls}`;
    b.innerHTML = `<b>${who}</b> ${text}`;
    b.style.animationDuration = `${ms}ms`;
    el.querySelector(host)?.append(b);
    setTimeout(() => b.remove(), ms);
  }

  /** The visitor says something from one of their pools, if it is their moment. True when they do. */
  function taunt(moment, view, by = pal && Math.random() < PAL_TALKS ? pal : { voice, name, head }) {
    const round = view.sides[0].turn, once = B.once.includes(moment);
    if (!BANTER[voice] || (once ? said.has(moment) : round - spoke < B.gap)) return false;
    said.add(moment);
    spoke = round;
    setTimeout(() => {
      if (!el.isConnected) return;
      const line = banter(by.voice, moment), ms = readMs(line, B.ms);
      bubble('header', 'du-taunt', by.name, line, ms);
      talk.face = headOf(by.head, B.mood[moment]);
      redraw();
      clearTimeout(faceTimer);
      faceTimer = setTimeout(() => { talk.face = null; if (el.isConnected) redraw(); }, ms);
    }, B.wait);
    return true;
  }

  /** Daddy praises Lara, at most once a turn. */
  function cheer(moment, view) {
    if (view.sides[0].turn === cheered) return;
    cheered = view.sides[0].turn;
    bubble('.du-me', 'du-cheer', CHEER.who, pickOne(CHEER[moment]), CHEER.ms);
  }

  /** One step of a move was shown (see systems/duel.js for the types). True when the visitor taunts about the card just played. */
  talk.happened = (e) => {
    const { view } = e, mine = view.active === 0, [me, them] = view.sides;
    if (view.over) return;
    if (e.type === 'bop' && e.to.lane === HERO && e.amount > 0) {
      const big = e.amount >= CHEER.bigHit;
      if (e.to.side === 1) {
        if (big) cheer('hit', view);
        if (them.heart <= B.near) taunt('low', view);
        if (big) taunt('ouch', view);
      } else {
        if (big) brave = true;
        if (me.heart <= B.near) taunt('ahead', view);
        if (big) taunt('hit', view);
      }
    }
    if (e.type === 'nap' && mine !== (e.at.side === 0)) {          // not one who made room for a new friend
      if (mine) cheer('ko', view);
      taunt(mine ? 'lost' : 'ko', view);
    }
    if (e.type === 'play') {
      if (e.side === 0 && CARDS[e.id].rarity === 'legendary') cheer('legend', view);
      const by = [{ voice, name, head }, pal].find((x) => x && x.voice === e.id);
      if (by) return taunt(e.side === 0 ? 'mirror' : 'self', view, by);
    }
    if (e.type === 'turn' && mine) {
      const moment = me.heart <= CHEER.near ? 'low' : brave ? 'brave' : null;
      if (moment && !said.has(`daddy ${moment}`)) { said.add(`daddy ${moment}`); cheer(moment, view); }
      brave = false;
    }
  };

  // ---- the lesson ----
  const teach = (id) => { if (!lesson || said.has(`tip ${id}`)) return false; said.add(`tip ${id}`); talk.tip = lesson.tips[id]; return true; };
  /** Lara's turn is ready: the tip for it. */
  talk.turnTip = (view, rules) => {
    if (!lesson) return;
    const me = view.sides[0];
    if (me.turn === 1) teach('start');
    else if (!(me.turn === rules.bedtime - 1 && teach('late')) && !(me.max - me.heart >= 2 && teach('hurt'))) lesson.order.some(teach);
  };
  talk.picked = () => { talk.tip = null; teach('picked'); };
  talk.placed = () => teach('placed');
  talk.quiet = () => { talk.tip = null; };
  return talk;
}
