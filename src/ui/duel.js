// The duel table (docs/CARDS.md §7): the other side on top, 3 lanes each, Lara's row, the hand and one big End turn button. The pages before and after it are
// in ui/duelMenu.js. The rules are in systems/duel.js; this file only shows them and turns taps into moves. A move's steps come back as a list and are
// shown one by one (show). Tap a card, then a glowing spot; tap one of your friends, then another lane = scoot; tap a card on the table
// to read it, hold any card to see it big. 💡 Hint = what the best opponent (systems/duelAI.js) would do in Lara's place.
// Signs in duel text (MARKS) are drawn with the duel icons. A played card's effect and line = ui/cardMoment.js. Who says what during it (trash talk, Daddy, lesson tips) = ui/duelTalk.js.
import { url } from '../core/assets.js';
import { CARDS } from '../data/cards.js';
import { RULES, WORDS, POWERS, LEVELS, TALK, ICONS, MARKS } from '../data/duels.js';
import { Duel, HERO } from '../systems/duel.js';
import { chooseMove } from '../systems/duelAI.js';
import { help } from '../systems/help.js';
import { cardHtml, holdToSee } from './cardView.js';
import { makeTalk } from './duelTalk.js';
import { playMoment, sayLine, warmMoments } from './cardMoment.js';
import { MOMENTS, BLOCK_MOMENT } from '../data/cardMoments.js';

const STEP = { turn: 420, playtime: 320, bop: 400, block: 420, nap: 280, play: 620, power: 380, heal: 360, boost: 360, sleepy: 380, swap: 420, bedtime: 900, over: 500 };   // ms each step stays on screen (the others: 0)
const FAN = 4;      // from this many cards the hand overlaps: the numbers move to the part that shows
const key = (p) => `${p.side}-${p.lane}`;
const wait = (ms) => new Promise((r) => setTimeout(r, ms));
const pic = (id, cls = '') => `<img class="du-ic ${cls}" src="${url(ICONS[id])}" alt="">`;
const MARK = new RegExp(Object.keys(MARKS).join('|'), 'g');
/** Duel text with its signs drawn as the duel icons. */
export const signs = (html) => html.replace(MARK, (m) => pic(MARKS[m]));
const wordName = (w) => WORDS[w]?.name || w;

/** Play one duel inside el (the .duel layer). me = { cards, power, hearts }, foe = { name, img, cards, power, hearts, level }, voice / head / pal / lesson: see
 *  ui/duelTalk.js. Resolves { won, hearts: [Lara, foe] }, or null when Daddy leaves. */
export function playDuel(el, { me, foe, voice = null, head = null, pal = null, lesson = null }) {
  let finish;
  const result = new Promise((r) => { finish = r; });
  const taps = new AbortController();
  const teach = !lesson && help.first('duel');   // the how-to line of his turn, in the first battles
  let view = null, busy = false, closed = false, leaving = false;
  let sel = null;      // what Daddy is doing: { hand }, { power } or { scoot: lane }, plus lane, picks and ask (the choice being made)
  let hint = null;     // the move the Hint button suggests, until something is played
  let info = null;     // a card on the table he is reading
  let marked = null;   // choosing the first hand: the cards to swap (null = the battle is on)
  let nudge = null;    // the hand card the lesson points at on turn 1
  const end = (r) => { closed = true; taps.abort(); finish(r); };

  const duel = new Duel({ cards: CARDS, words: WORDS, powers: POWERS, rules: RULES, sides: [{ name: 'Lara', ...me }, foe] });
  const talk = makeTalk(el, { voice, name: foe.name, head, pal, lesson, redraw: () => { if (!closed) draw(); } });
  el.classList.remove('late');
  el.innerHTML = `
    <header><div class="du-hero" data-spot="1-${HERO}"></div><span class="du-foe"></span><button class="du-hint" data-hint>${pic('hint')} Hint</button><button class="x" data-x aria-label="Run along">✕</button></header>
    <div class="du-board">${[1, 0].map((s) => `<div class="du-row s${s}">${Array.from({ length: RULES.lanes }, (_, l) => `<div class="du-lane" data-spot="${s}-${l}"><div class="du-in"></div></div>`).join('')}</div>`).join('<p class="du-mid"></p>')}</div>
    <div class="du-me"><div class="du-hero" data-spot="0-${HERO}"></div><div class="du-stars"></div><button class="du-power" data-power></button><button class="du-end" data-end></button></div>
    <p class="du-info"></p><div class="du-hand"></div>`;
  warmMoments([...me.cards, ...foe.cards]);

  // ---- drawing (only what changed is redrawn, so pictures never blink) ----
  const put = (node, html) => { if (node && node._html !== html) { node._html = html; node.innerHTML = signs(html); } };
  const $ = (q) => el.querySelector(q);
  const spotEl = (p) => $(`[data-spot="${key(p)}"]`);
  const heroHtml = (s, img) => `<img class="face" src="${url(img)}" alt=""><b>${s.heart}<i>💗</i></b>`;
  function friendHtml(f) {
    const chips = [f.sleepy && '💤', ...f.words.map((w) => WORDS[w]?.icon), ...f.gifts.map(() => '🎀')].filter(Boolean);
    const grow = f.now > CARDS[f.id].power ? ' up' : '', hurt = f.heart < f.max ? ' hurt' : '';
    return `<div class="du-friend${f.sleepy ? ' sleepy' : ''}${grow}${hurt}">${cardHtml(f.id, { mini: true, now: { power: f.now, heart: f.heart } })}<span class="chips">${chips.map((c) => `<i>${c}</i>`).join('')}</span></div>`;
  }
  function draw() {
    if (!view) return;
    const [me, them] = view.sides, choosing = !!marked && !busy, mine = view.active === 0 && !busy && !view.over && !marked, cards = $('.du-hand');
    put(spotEl({ side: 1, lane: HERO }), heroHtml(them, foe.img));
    const face = $('header .face'), look = url(talk.face || foe.img);
    if (face.getAttribute('src') !== look) face.src = look;          // only the picture, so a floating number keeps floating
    put(spotEl({ side: 0, lane: HERO }), heroHtml(me, 'cards/art_lara_hero'));
    put($('.du-foe'), `<b>${them.name}</b><small>${them.hand.length} cards in hand</small>`);
    put($('.du-mid'), marked || !me.turn ? TALK.firstHand : `${TALK.turn(view.active === 0 ? me.name : them.name)} · ${TALK.round(Math.max(1, me.turn), RULES.bedtime)}`);
    view.sides.forEach((s, side) => s.lanes.forEach((f, lane) => put(spotEl({ side, lane }).firstChild, f ? friendHtml(f) : '')));
    put($('.du-stars'), Array.from({ length: Math.max(RULES.stars, me.stars) }, (_, i) => (i < me.stars ? pic('star') : pic('starEmpty', i < me.starsMax ? '' : 'later'))).join(''));
    const p = POWERS[me.power];
    put($('.du-power'), `<img src="${url(p.img)}" alt=""><span>${p.name}<small>${me.cost} ★</small></span>`);
    $('.du-power').classList.toggle('off', !mine || !!duel.powerBlocked());
    $('.du-power').classList.toggle('sel', !!sel?.power);
    put($('.du-end'), marked ? (marked.size ? TALK.swapCards(marked.size) : TALK.keepAll) : TALK.endTurn);
    $('.du-end').disabled = !mine && !choosing;
    $('.du-hint').disabled = !mine;
    $('.du-end').classList.toggle('glow', mine && (hint?.do === 'end' || !duel.playable().length));
    put(cards, me.hand.map((id, i) => `<div class="du-card" data-hand="${i}">${cardHtml(id, { mini: true })}</div>`).join(''));
    cards.style.setProperty('--n', Math.max(2, me.hand.length));
    cards.classList.toggle('fan', me.hand.length >= FAN);
    el.querySelectorAll('.du-card').forEach((c, i) => { c.classList.toggle('sel', sel?.hand === i); c.classList.toggle('off', !choosing && (!mine || !!duel.blocked(i))); c.classList.toggle('away', !!marked?.has(i)); c.classList.toggle('hinted', mine && !sel && nudge === i); });
    const glow = new Set(mine ? glowing().map(key) : []), tip = new Set(mine ? hintSpots().map(key) : []), chosen = new Set([...(sel?.ask ? sel.picks[sel.ask.target] : []), ...[sel?.lane, sel?.scoot].flatMap((lane) => (lane === undefined ? [] : [{ side: 0, lane }]))].map(key));
    el.querySelectorAll('[data-spot]').forEach((n) => { n.classList.toggle('glow', glow.has(n.dataset.spot)); n.classList.toggle('chosen', chosen.has(n.dataset.spot)); n.classList.toggle('hinted', tip.has(n.dataset.spot)); });
    put($('.du-info'), infoHtml(mine));
    $('.du-board').classList.toggle('scooting', sel?.scoot !== undefined);
  }
  const says = (id) => { const c = CARDS[id]; return `<b>${c.name}</b> ${(c.keywords || []).map((k) => `<b>${wordName(k)}</b> (${WORDS[k].says}). `).join('')}${c.text}`; };
  function infoHtml(mine) {
    if (leaving) return `<em>${TALK.leave}</em>`;
    if (marked) return `<em>${teach ? TALK.firstHow : TALK.firstAsk}</em>`;
    if (talk.tip && mine) return `<span class="du-tip"><img src="${url(foe.img)}" alt=""><span>${talk.tip}</span></span>`;
    if (hint?.do === 'end') return `<em>${TALK.hintEnd}</em>`;
    if (sel?.scoot !== undefined) return `${hint ? '' : says(view.sides[0].lanes[sel.scoot].id)} <em>${TALK.scoot}</em>`;
    if (info) return `${says(info)}${mine && !duel.canScoot() && view.sides[0].lanes.some((f) => f?.id === info) ? ` <em>${TALK.scooted}</em>` : ''}`;
    if (sel?.ask) return `<em>${TALK.pick[sel.ask.kind]}</em>`;
    if (sel?.power) return `<b>${POWERS[view.sides[0].power].name}</b> ${POWERS[view.sides[0].power].text}`;
    if (sel) {
      const id = duel.sides[0].hand[sel.hand], why = duel.blocked(sel.hand);
      const tip = why === 'stars' ? TALK.needs(CARDS[id].cost) : why === 'target' ? TALK.noTarget : CARDS[id].type === 'friend' ? (duel.emptyLanes().length ? TALK.pickLane : TALK.makeRoom) : glowing().length ? TALK.pickGlow : TALK.tapAgain;
      return `${says(id)} <em>${tip}</em>`;
    }
    if (view.active === 1) return TALK.foeTurn(foe.name);
    return !mine ? '' : duel.playable().length ? (teach ? TALK.yourTurnHow : TALK.yourTurn) : TALK.nothing;
  }

  // ---- choosing ----
  const effects = () => (sel.power ? POWERS[duel.sides[0].power].effects : duel.effects(duel.sides[0].hand[sel.hand], 'onPlay'));
  const isFriend = () => sel.hand !== undefined && CARDS[duel.sides[0].hand[sel.hand]].type === 'friend';
  /** The spots that glow: the choice being made, else the free lanes for a friend. */
  function glowing() {
    if (!sel || (sel.hand !== undefined && duel.blocked(sel.hand))) return [];
    if (sel.scoot !== undefined) return duel.sides[0].lanes.flatMap((_, lane) => (lane === sel.scoot ? [] : [{ side: 0, lane }]));
    if (sel.ask) return sel.ask.spots;
    if (isFriend()) return duel.openLanes().map((lane) => ({ side: 0, lane }));
    return effects().flatMap((e) => duel.choices(effects()).find((c) => c.target === e.target)?.spots || []);
  }
  /** Where the Hint points right now, if Daddy is still following it. */
  function hintSpots() {
    if (!hint || !sel) return [];
    if (hint.do === 'scoot') return [{ side: 0, lane: hint.to }];
    return sel.ask ? hint.picks[sel.ask.target] || [] : isFriend() ? [{ side: 0, lane: hint.lane }] : [];
  }
  function giveHint() {
    const move = chooseMove(duel, LEVELS.tricky);
    choose(move.do === 'play' ? { hand: move.hand } : move.do === 'power' ? { power: true } : move.do === 'scoot' ? { scoot: move.from } : null, move);
  }
  /** Go on to the next open choice, or play when everything is chosen. */
  function advance() {
    sel.ask = duel.asks(effects(), sel.lane).find((c) => (sel.picks[c.target] ||= []).length < c.count) || null;
    if (sel.ask) return draw();
    const { hand, power, lane, picks } = sel;
    sel = hint = null;
    act(power ? duel.usePower({ picks }) : duel.play(hand, { lane, picks }), () => lane !== undefined && talk.placed());
  }
  function choose(next, tip = null) {
    info = null; hint = tip;
    sel = next && { ...next, picks: {} };
    // A move, gift or power with something to choose asks straight away; one without a choice waits for a second tap (so nothing is played by accident).
    if (sel && sel.scoot === undefined && !(sel.hand !== undefined && duel.blocked(sel.hand)) && !isFriend()) sel.ask = duel.asks(effects())[0] || null;
    if (sel?.ask) sel.picks[sel.ask.target] = [];
    if (sel?.hand !== undefined && isFriend()) talk.picked(); else talk.quiet();
    draw();
  }
  function tapSpot(p) {
    if (sel && glowing().some((g) => key(g) === key(p))) {
      if (sel.scoot !== undefined) { const from = sel.scoot; sel = hint = null; return act(duel.scoot(from, p.lane)); }
      if (sel.ask) {
        const list = sel.picks[sel.ask.target], i = list.findIndex((x) => key(x) === key(p));
        if (i >= 0) { list.splice(i, 1); return draw(); }
        list.push(p);
        return list.length < sel.ask.count ? draw() : advance();
      }
      if (isFriend()) sel.lane = p.lane;
      return advance();
    }
    const f = p.lane === HERO ? null : view.sides[p.side].lanes[p.lane];
    if (f && p.side === 0 && duel.canScoot() && sel?.scoot !== p.lane) return choose({ scoot: p.lane });
    const read = f && info !== f.id && sel?.scoot === undefined ? f.id : null;
    choose(null);
    info = read;
    draw();
  }

  // ---- the first hand (not in the lesson) ----
  async function firstHand() {
    busy = true;
    await show(duel.deal());
    if (closed) return;
    busy = false;
    marked = new Set();
    draw();
  }
  function mark(i) { if (!marked.delete(i)) marked.add(i); navigator.vibrate?.(8); draw(); }
  function begin(swap) {
    const fresh = swap.length ? duel.swap(swap) : [];
    marked = null;
    act([...fresh, ...duel.start()]);
  }

  // ---- showing what happened ----
  async function act(log, then) {
    busy = true;
    nudge = null;
    const turn = view?.sides[0].turn;
    await show(log);
    while (!closed && !duel.over && duel.active === 1) { await wait(350); if (!closed) await show(duel.apply(chooseMove(duel, LEVELS[foe.level]))); }
    if (closed) return;
    busy = false;
    if (duel.over) { draw(); return end({ won: duel.over.winner === 0, hearts: duel.sides.map((s) => s.heart) }); }
    then?.();
    if (view.sides[0].turn !== turn) talk.turnTip(view, RULES);
    if (lesson && view.sides[0].turn === 1 && !view.sides[0].lanes.some(Boolean)) nudge = chooseMove(duel, LEVELS.tricky).hand ?? null;
    draw();
  }
  function floatText(p, text, cls = '') {
    const s = document.createElement('span');
    s.className = `du-float ${cls}`; s.innerHTML = signs(text);
    spotEl(p).append(s);
    setTimeout(() => s.remove(), 900);
  }
  function burst(p) {          // the spark where a hit lands
    const i = document.createElement('img');
    i.className = 'du-pop'; i.src = url(ICONS.pop); i.alt = '';
    spotEl(p).append(i);
    setTimeout(() => i.remove(), 450);
  }
  const bump = (p, cls) => { const n = spotEl(p); n.classList.remove(cls); void n.offsetWidth; n.classList.add(cls); setTimeout(() => n.classList.remove(cls), 450); };
  async function show(log) {
    for (const e of log) {
      if (closed) return;
      if ((e.type === 'bop' && !e.spill) || e.type === 'block') { bump(e.from, e.from.side === 0 ? 'bop-up' : 'bop-down'); await wait(130); }
      if (closed) return;
      view = e.view;
      draw();
      const taunted = talk.happened(e);
      if (e.type === 'bop') { burst(e.to); floatText(e.to, `-${e.amount}`, 'minus'); bump(e.to, 'hit'); }
      if (e.type === 'block') { playMoment(spotEl(e.at), BLOCK_MOMENT); floatText(e.at, TALK.blocked, 'plus'); }
      if (e.type === 'play' && e.on) {
        const lane = spotEl(e.on);
        playMoment(lane, MOMENTS[e.id], CARDS[e.id].rarity);
        if (!taunted) sayLine(lane, e.id);                       // one voice at a time: a visitor who just taunted about their own card has said enough
      }
      if (e.type === 'bedtime') { el.classList.add('late'); for (const side of [0, 1]) floatText({ side, lane: HERO }, `-${e.amount} 🌙`, 'minus'); put($('.du-info'), `<em>${TALK.bedtime(e.amount)}</em>`); }
      if (e.type === 'heal') floatText(e.at, `+${e.amount}`, 'plus');
      if (e.type === 'boost') floatText(e.at, [e.power && `+${e.power} 🐾`, e.heart && `+${e.heart} 💗`].filter(Boolean).join(' '), 'plus');
      if (e.type === 'sleepy') floatText(e.at, '💤');
      if (e.type === 'nap') floatText(e.at, TALK.knockedOut, 'minus');
      if (e.type === 'play' && e.side === 1) put($('.du-info'), `${TALK.foePlays(foe.name)} ${says(e.id)}`);
      if (e.type === 'power' && e.side === 1) put($('.du-info'), TALK.foePower(foe.name, POWERS[e.power].name));
      if (e.type === 'swap' && e.view.active === 1 && e.a.side === 1) put($('.du-info'), TALK.foeScoots(foe.name));
      if (e.type === 'playtime') put($('.du-info'), `<em>${TALK.fight}</em>`);
      if (STEP[e.type]) await wait(STEP[e.type]);
    }
  }

  // ---- taps ----
  const wasHeld = holdToSee(el, taps.signal);
  el.addEventListener('click', (ev) => {
    if (wasHeld()) return;
    const hit = (q) => ev.target.closest(q);
    if (hit('[data-x]')) {                                      // two taps, so a slip never throws a battle away
      if (leaving) return end(null);
      leaving = true;
      return draw();
    }
    if (leaving) { leaving = false; draw(); }
    if (busy || duel.over || duel.active !== 0) return;
    if (marked) return hit('[data-end]') ? begin([...marked]) : hit('[data-hand]') ? mark(+hit('[data-hand]').dataset.hand) : undefined;
    if (hit('[data-hint]')) return giveHint();
    if (hit('[data-end]')) { sel = info = hint = null; talk.quiet(); return act(duel.endTurn()); }
    if (hit('[data-power]')) {
      const why = duel.powerBlocked();
      if (!why) return choose(sel?.power ? null : { power: true });
      choose(null);
      return put($('.du-info'), why === 'used' ? TALK.used : why === 'stars' ? TALK.needs(duel.powerCost()) : `${POWERS[duel.sides[0].power].text} ${TALK.noTarget}`);
    }
    if (hit('[data-hand]')) {
      const hand = +hit('[data-hand]').dataset.hand;
      if (sel?.hand !== hand) return choose({ hand });
      return !duel.blocked(hand) && !isFriend() && !sel.ask ? advance() : choose(null);
    }
    if (hit('[data-spot]')) { const [side, lane] = hit('[data-spot]').dataset.spot.split('-'); return tapSpot({ side: +side, lane: lane === HERO ? HERO : +lane }); }
    choose(null);
  }, { signal: taps.signal });

  if (lesson) act(duel.start()); else firstHand();
  return result;
}
