// The duel screen (docs/CARDS.md §7): the other side on top, 3 lanes each, Lara's row, the hand and one big End turn button.
// The rules are in systems/duel.js; this file only shows them and turns taps into moves. A move's steps come back as a list and are
// shown one by one (show). Tap a card, then a glowing spot; tap one of your friends, then another lane = scoot; tap a card on the table
// to read it, hold any card to see it big. 💡 Hint = what the best opponent (systems/duelAI.js) would do in Lara's place.
// The table mat under it all (data/duels.js MATS) is looks only; the pick is saved. Signs in duel text (MARKS) are drawn with the duel icons.
// Daddy's cheer on a big moment (CHEER) is a bubble over Lara's side: it never waits and never blocks a tap.
// openTestDuel() = the practice from Settings: fixed decks and opponents (data/duels.js TEST_DUEL), no prizes, only the mat pick is saved.
import { url } from '../core/assets.js';
import { state } from '../core/state.js';
import { scenes } from '../core/scenes.js';
import { bus } from '../core/bus.js';
import { CARDS } from '../data/cards.js';
import { VISITORS } from '../data/visitors.js';
import { RULES, WORDS, POWERS, LEVELS, LARA_HEARTS, TEST_DUEL, TALK, CHEER, MATS, ICONS, MARKS } from '../data/duels.js';
import { Duel, HERO } from '../systems/duel.js';
import { chooseMove } from '../systems/duelAI.js';
import { cardHtml, openCard } from './cardView.js';

const STEP = { turn: 420, playtime: 320, bop: 400, nap: 280, play: 520, power: 380, heal: 360, boost: 360, sleepy: 380, swap: 420, bedtime: 900, over: 500 };   // ms each step stays on screen (the others: 0)
const HOLD = 420;   // ms to hold a card before it opens big
const key = (p) => `${p.side}-${p.lane}`;
const wait = (ms) => new Promise((r) => setTimeout(r, ms));
const pic = (id, cls = '') => `<img class="du-ic ${cls}" src="${url(ICONS[id])}" alt="">`;
const MARK = new RegExp(Object.keys(MARKS).join('|'), 'g');
const signs = (html) => html.replace(MARK, (m) => pic(MARKS[m]));
const pickOne = (list) => list[Math.floor(Math.random() * list.length)];
const wordName = (w) => WORDS[w]?.name || w;
const PIP = ['power', 'heart', 'star', 'hint', 'scoot'];      // icons the stylesheet draws behind numbers and on glowing spots (--ic-<id>)

export function openTestDuel() {
  const el = document.createElement('div');
  el.className = 'duel';
  for (const id of PIP) el.style.setProperty(`--ic-${id}`, `url("${new URL(url(ICONS[id]), document.baseURI).href}")`);
  const layMat = () => { el.style.backgroundImage = `url("${url(MATS[state.settings.duelMat].img)}")`; };
  layMat();
  document.getElementById('app').append(el);
  requestAnimationFrame(() => el.classList.add('in'));
  setTimeout(() => { if (!closed) scenes.rest(true); }, 300);        // once the screen has faded in
  const { decks, foes } = TEST_DUEL;
  let foe = Object.values(foes)[0], duel = null, view = null, deckId = null, busy = false, closed = false;
  let sel = null;      // what Daddy is doing: { hand }, { power } or { scoot: lane }, plus lane, picks and ask (the choice being made)
  let hint = null;     // the move the Hint button suggests, until something is played
  let info = null;     // a card on the table he is reading
  let cheered = 0;     // Lara's turn that already got its cheer

  const close = () => { closed = true; scenes.rest(false); el.classList.remove('in'); setTimeout(() => el.remove(), 260); };

  // ---- the start and end panels ----
  function panel(html) { const p = document.createElement('div'); p.className = 'du-panel'; p.innerHTML = signs(`<section>${html}</section>`); el.append(p); }
  function intro() {
    el.innerHTML = '<button class="x" data-x aria-label="Close">✕</button>';
    el.classList.remove('late');
    panel(`<h2>★ ${TALK.title}</h2><p>${TALK.intro}</p>
      <h3>${TALK.pickFoe}</h3><div class="foes">${Object.entries(foes).map(([id, f]) => `<button class="${f === foe ? 'on' : ''}" data-foe="${id}"><img src="${url(f.img)}" alt=""><b>${f.name}</b><small>${LEVELS[f.level].label} · ${f.hearts} 💗</small></button>`).join('')}</div>
      <ul>${TALK.how.map((t) => `<li>${t}</li>`).join('')}</ul>
      <h3>${TALK.mat}</h3><div class="mats">${Object.entries(MATS).map(([id, m]) => `<button class="${id === state.settings.duelMat ? 'on' : ''}" data-mat="${id}"><img src="${url(m.thumb)}" alt=""><b>${m.name}</b><small>${m.free ? TALK.matFree : m.win.map((v) => VISITORS[v].name).join(' / ')}</small></button>`).join('')}</div><p class="matnote">${TALK.matTest}</p>
      <h3>${TALK.pickDeck}</h3>
      ${Object.entries(decks).map(([id, d]) => `<button class="pickdeck" data-deck="${id}"><b>${d.name}</b><small>${d.note}</small></button>`).join('')}`);
  }
  function ending() {
    const [title, line] = duel.over.winner === 0 ? TALK.win : TALK.lose;
    panel(`<img class="hero" src="${url('cards/art_lara_hero')}" alt=""><h2>${title}</h2><p>${line}</p>
      <p class="score">Lara ${duel.sides[0].heart} 💗 ${duel.sides[1].heart} ${foe.name}</p>
      <button class="go" data-deck="${deckId}">Try again</button><button data-again>Other opponent or deck</button><button data-x>Done</button>`);
  }

  function begin(id) {
    deckId = id; sel = info = hint = null; cheered = 0;
    el.classList.remove('late');
    duel = new Duel({ cards: CARDS, words: WORDS, powers: POWERS, rules: RULES, sides: [
      { name: 'Lara', hearts: LARA_HEARTS[state.lara.age] || LARA_HEARTS.puppy, power: 'cuddle', cards: decks[id].cards },
      { name: foe.name, hearts: foe.hearts, power: foe.power, cards: foe.cards }] });
    el.innerHTML = `
      <header><div class="du-hero" data-spot="1-${HERO}"></div><span class="du-foe"></span><button class="du-hint" data-hint>${pic('hint')} Hint</button><button class="x" data-x aria-label="Run along">✕</button></header>
      <div class="du-board">${[1, 0].map((s) => `<div class="du-row s${s}">${Array.from({ length: RULES.lanes }, (_, l) => `<div class="du-lane" data-spot="${s}-${l}"></div>`).join('')}</div>`).join('<p class="du-mid"></p>')}</div>
      <div class="du-me"><div class="du-hero" data-spot="0-${HERO}"></div><div class="du-stars"></div><button class="du-power" data-power></button><button class="du-end" data-end>End turn</button></div>
      <p class="du-info"></p><div class="du-hand"></div>`;
    act(duel.start());
  }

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
    const [me, them] = view.sides, mine = view.active === 0 && !busy && !view.over;
    put(spotEl({ side: 1, lane: HERO }), heroHtml(them, foe.img));
    put(spotEl({ side: 0, lane: HERO }), heroHtml(me, 'cards/art_lara_hero'));
    put($('.du-foe'), `<b>${them.name}</b><small>${them.hand.length} cards in hand</small>`);
    put($('.du-mid'), `${TALK.turn(view.active === 0 ? me.name : them.name)} · ${TALK.round(Math.max(1, me.turn), RULES.bedtime)}`);
    view.sides.forEach((s, side) => s.lanes.forEach((f, lane) => put(spotEl({ side, lane }), f ? friendHtml(f) : '')));
    put($('.du-stars'), Array.from({ length: Math.max(RULES.stars, me.stars) }, (_, i) => (i < me.stars ? pic('star') : pic('starEmpty', i < me.starsMax ? '' : 'later'))).join(''));
    const p = POWERS[me.power];
    put($('.du-power'), `<img src="${url(p.img)}" alt=""><span>${p.name}<small>${me.cost} ★</small></span>`);
    $('.du-power').classList.toggle('off', !mine || !!duel.powerBlocked());
    $('.du-power').classList.toggle('sel', !!sel?.power);
    $('.du-end').disabled = $('.du-hint').disabled = !mine;
    $('.du-end').classList.toggle('glow', mine && (hint?.do === 'end' || !duel.playable().length));
    put($('.du-hand'), me.hand.map((id, i) => `<div class="du-card" data-hand="${i}">${cardHtml(id, { mini: true })}</div>`).join(''));
    el.querySelectorAll('.du-card').forEach((c, i) => { c.classList.toggle('sel', sel?.hand === i); c.classList.toggle('off', !mine || !!duel.blocked(i)); });
    const glow = new Set(mine ? glowing().map(key) : []), tip = new Set(mine ? hintSpots().map(key) : []), chosen = new Set([...(sel?.ask ? sel.picks[sel.ask.target] : []), ...[sel?.lane, sel?.scoot].flatMap((lane) => (lane === undefined ? [] : [{ side: 0, lane }]))].map(key));
    el.querySelectorAll('[data-spot]').forEach((n) => { n.classList.toggle('glow', glow.has(n.dataset.spot)); n.classList.toggle('chosen', chosen.has(n.dataset.spot)); n.classList.toggle('hinted', tip.has(n.dataset.spot)); });
    put($('.du-info'), infoHtml(mine));
    $('.du-board').classList.toggle('scooting', sel?.scoot !== undefined);
  }
  const says = (id) => { const c = CARDS[id]; return `<b>${c.name}</b> ${(c.keywords || []).map((k) => `<b>${wordName(k)}</b> (${WORDS[k].says}). `).join('')}${c.text}`; };
  function infoHtml(mine) {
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
    return !mine ? '' : duel.playable().length ? TALK.yourTurn : TALK.nothing;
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
    act(power ? duel.usePower({ picks }) : duel.play(hand, { lane, picks }));
  }
  function choose(next, tip = null) {
    info = null; hint = tip;
    sel = next && { ...next, picks: {} };
    // A move, gift or power with something to choose asks straight away; one without a choice waits for a second tap (so nothing is played by accident).
    if (sel && sel.scoot === undefined && !(sel.hand !== undefined && duel.blocked(sel.hand)) && !isFriend()) sel.ask = duel.asks(effects())[0] || null;
    if (sel?.ask) sel.picks[sel.ask.target] = [];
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

  // ---- showing what happened ----
  async function act(log) {
    busy = true;
    await show(log);
    while (!closed && !duel.over && duel.active === 1) { await wait(350); if (!closed) await show(duel.apply(chooseMove(duel, LEVELS[foe.level]))); }
    if (closed) return;
    busy = false;
    draw();
    if (duel.over) ending();
  }
  function floatText(p, text, cls = '') {
    const s = document.createElement('span');
    s.className = `du-float ${cls}`; s.innerHTML = signs(text);
    spotEl(p).append(s);
    setTimeout(() => s.remove(), 900);
  }
  /** Daddy praises Lara, once a turn. */
  function cheer(pool) {
    if (view.active !== 0 || view.over || view.sides[0].turn === cheered) return;
    cheered = view.sides[0].turn;
    const b = document.createElement('p');
    b.className = 'du-cheer';
    b.innerHTML = `<b>${CHEER.who}</b> ${pickOne(CHEER[pool])}`;
    b.style.animationDuration = `${CHEER.ms}ms`;
    $('.du-me').append(b);
    setTimeout(() => b.remove(), CHEER.ms);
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
      if (e.type === 'bop' && !e.spill) { bump(e.from, e.from.side === 0 ? 'bop-up' : 'bop-down'); await wait(130); }
      if (closed) return;
      view = e.view;
      draw();
      if (e.type === 'bop') { burst(e.to); floatText(e.to, `-${e.amount}`, 'minus'); bump(e.to, 'hit'); }
      if (e.type === 'bop' && e.to.side === 1 && e.to.lane === HERO && e.amount >= CHEER.bigHit) cheer('hit');
      if (e.type === 'play' && e.side === 0 && CARDS[e.id].rarity === 'legendary') cheer('legend');
      if (e.type === 'bedtime') { el.classList.add('late'); for (const side of [0, 1]) floatText({ side, lane: HERO }, `-${e.amount} 🌙`, 'minus'); put($('.du-info'), `<em>${TALK.bedtime(e.amount)}</em>`); }
      if (e.type === 'heal') floatText(e.at, `+${e.amount}`, 'plus');
      if (e.type === 'boost') floatText(e.at, [e.power && `+${e.power} 🐾`, e.heart && `+${e.heart} 💗`].filter(Boolean).join(' '), 'plus');
      if (e.type === 'sleepy') floatText(e.at, '💤');
      if (e.type === 'nap') { floatText(e.at, TALK.knockedOut, 'minus'); if (e.at.side === 1) cheer('ko'); }
      if (e.type === 'play' && e.side === 1) put($('.du-info'), `${TALK.foePlays(foe.name)} ${says(e.id)}`);
      if (e.type === 'power' && e.side === 1) put($('.du-info'), TALK.foePower(foe.name, POWERS[e.power].name));
      if (e.type === 'swap' && e.view.active === 1 && e.a.side === 1) put($('.du-info'), TALK.foeScoots(foe.name));
      if (e.type === 'playtime') put($('.du-info'), `<em>${TALK.fight}</em>`);
      if (STEP[e.type]) await wait(STEP[e.type]);
    }
  }

  // ---- taps ----
  let holdTimer = 0, held = false;
  const cardAt = (t) => t.closest('.card')?.dataset.card;
  el.addEventListener('pointerdown', (ev) => { held = false; const id = cardAt(ev.target); clearTimeout(holdTimer); if (id) holdTimer = setTimeout(() => { held = true; openCard(id); }, HOLD); });
  for (const t of ['pointerup', 'pointercancel', 'pointerleave']) el.addEventListener(t, () => clearTimeout(holdTimer));
  el.addEventListener('contextmenu', (ev) => ev.preventDefault());
  el.addEventListener('click', (ev) => {
    if (held) { held = false; return; }
    const hit = (q) => ev.target.closest(q);
    if (hit('[data-x]')) return close();
    if (hit('[data-foe]')) { foe = foes[hit('[data-foe]').dataset.foe]; el.querySelectorAll('[data-foe]').forEach((b) => b.classList.toggle('on', foes[b.dataset.foe] === foe)); return; }
    if (hit('[data-again]')) return intro();
    if (hit('[data-mat]')) {
      state.settings.duelMat = hit('[data-mat]').dataset.mat;
      bus.emit('save:now');
      layMat();
      el.querySelectorAll('[data-mat]').forEach((b) => b.classList.toggle('on', b.dataset.mat === state.settings.duelMat));
      return;
    }
    if (hit('[data-deck]')) return begin(hit('[data-deck]').dataset.deck);
    if (!duel || busy || duel.over || duel.active !== 0) return;
    if (hit('[data-hint]')) return giveHint();
    if (hit('[data-end]')) { sel = info = hint = null; return act(duel.endTurn()); }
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
  });
  intro();
}
