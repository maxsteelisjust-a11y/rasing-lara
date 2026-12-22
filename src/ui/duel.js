// The duel screen (docs/CARDS.md §7): the other side on top, 3 lanes each, Lara's row, the hand and one big End turn button.
// The rules are in systems/duel.js; this file only shows them and turns taps into moves. A move's steps come back as a list and are
// shown one by one (show). Tap a card, then a glowing spot; tap a card on the table to read it, hold any card to see it big.
// openTestDuel() = the practice from Settings: fixed decks (data/duels.js TEST_DUEL), a stand-in opponent, no prizes, no save.
import { url } from '../core/assets.js';
import { state } from '../core/state.js';
import { CARDS } from '../data/cards.js';
import { RULES, WORDS, POWERS, LARA_HEARTS, TEST_DUEL, TALK } from '../data/duels.js';
import { Duel, HERO } from '../systems/duel.js';
import { standInStep } from '../systems/duelStandIn.js';
import { cardHtml, openCard } from './cardView.js';

const STEP = { turn: 650, playtime: 450, push: 480, nap: 420, play: 520, power: 420, heal: 420, boost: 420, sleepy: 420, swap: 480, shuffle: 0, draw: 0, rest: 0, over: 500 };   // ms each step stays on screen
const HOLD = 420;   // ms to hold a card before it opens big
const key = (p) => `${p.side}-${p.lane}`;
const wait = (ms) => new Promise((r) => setTimeout(r, ms));

export function openTestDuel() {
  const el = document.createElement('div');
  el.className = 'duel';
  document.getElementById('app').append(el);
  requestAnimationFrame(() => el.classList.add('in'));
  const { decks, foe } = TEST_DUEL;
  let duel = null, view = null, deckId = null, busy = false, closed = false;
  let sel = null;      // what Daddy is playing: { hand } or { power }, plus lane, picks and ask (the choice being made)
  let info = null;     // a card on the table he is reading

  const close = () => { closed = true; el.classList.remove('in'); setTimeout(() => el.remove(), 260); };

  // ---- the start and end panels ----
  function panel(html) { const p = document.createElement('div'); p.className = 'du-panel'; p.innerHTML = `<section>${html}</section>`; el.append(p); }
  function intro() {
    el.innerHTML = '<button class="x" data-x aria-label="Close">✕</button>';
    panel(`<h2>${TALK.title}</h2><p>${TALK.intro}</p><ul>${TALK.how.map((t) => `<li>${t}</li>`).join('')}</ul>
      ${Object.entries(decks).map(([id, d]) => `<button class="pickdeck" data-deck="${id}"><b>${d.name}</b><small>${d.note}</small></button>`).join('')}`);
  }
  function ending() {
    const { winner, why } = duel.over, [title, line] = winner === 0 ? TALK.win : TALK.lose;
    panel(`<img class="hero" src="${url('cards/art_lara_hero')}" alt=""><h2>${title}</h2><p>${why === 'turns' ? `${TALK.long}<br>` : ''}${line}</p>
      <p class="score">Lara ${duel.sides[0].heart} 💗 ${duel.sides[1].heart} ${foe.name}</p>
      <button class="go" data-deck="${deckId}">Try again</button><button data-again>Other deck</button><button data-x>Done</button>`);
  }

  function begin(id) {
    deckId = id; sel = info = null;
    duel = new Duel({ cards: CARDS, words: WORDS, powers: POWERS, rules: RULES, sides: [
      { name: 'Lara', hearts: LARA_HEARTS[state.lara.age] || LARA_HEARTS.puppy, power: 'cuddle', cards: decks[id].cards },
      { name: foe.name, hearts: foe.hearts, power: foe.power, cards: foe.cards }] });
    el.innerHTML = `
      <header><div class="du-hero" data-spot="1-${HERO}"></div><span class="du-foe"></span><button class="x" data-x aria-label="Run along">✕</button></header>
      <div class="du-board">${[1, 0].map((s) => `<div class="du-row s${s}">${Array.from({ length: RULES.lanes }, (_, l) => `<div class="du-lane" data-spot="${s}-${l}"></div>`).join('')}</div>`).join('<p class="du-mid"></p>')}</div>
      <div class="du-me"><div class="du-hero" data-spot="0-${HERO}"></div><div class="du-stars"></div><button class="du-power" data-power></button><button class="du-end" data-end>End turn</button></div>
      <p class="du-info"></p><div class="du-hand"></div>`;
    act(duel.start());
  }

  // ---- drawing (only what changed is redrawn, so pictures never blink) ----
  const put = (node, html) => { if (node && node._html !== html) { node._html = html; node.innerHTML = html; } };
  const $ = (q) => el.querySelector(q);
  const spotEl = (p) => $(`[data-spot="${key(p)}"]`);
  const heroHtml = (s, img) => `<img src="${url(img)}" alt=""><b>${s.heart}<i>💗</i></b>`;
  function friendHtml(f) {
    const chips = [f.sleepy && '💤', f.isNew && !f.words.some((w) => WORDS[w]?.ready) && '⏳', ...f.words.map((w) => WORDS[w]?.icon), ...f.gifts.map(() => '🎀')].filter(Boolean);
    const grow = f.now > CARDS[f.id].power ? ' up' : '', hurt = f.heart < f.max ? ' hurt' : '';
    return `<div class="du-friend${f.sleepy ? ' sleepy' : ''}${grow}${hurt}">${cardHtml(f.id, { mini: true, now: { power: f.now, heart: f.heart } })}<span class="chips">${chips.map((c) => `<i>${c}</i>`).join('')}</span></div>`;
  }
  function draw() {
    if (!view) return;
    const [me, them] = view.sides, mine = view.active === 0 && !busy && !view.over;
    put(spotEl({ side: 1, lane: HERO }), heroHtml(them, foe.img));
    put(spotEl({ side: 0, lane: HERO }), heroHtml(me, 'cards/art_lara_hero'));
    put($('.du-foe'), `<b>${them.name}</b><small>${them.hand.length} cards in hand</small>`);
    put($('.du-mid'), `${view.active === 0 ? 'Lara’s turn' : `${them.name}’s turn`} · ${Math.max(1, view.sides[view.active].turn)} of ${RULES.turns}`);
    view.sides.forEach((s, side) => s.lanes.forEach((f, lane) => put(spotEl({ side, lane }), f ? friendHtml(f) : '')));
    put($('.du-stars'), Array.from({ length: Math.max(RULES.stars, me.stars) }, (_, i) => `<i class="${i < me.stars ? 'on' : i < me.starsMax ? 'spent' : ''}">★</i>`).join(''));
    const p = POWERS[me.power];
    put($('.du-power'), `<img src="${url(p.img)}" alt=""><span>${p.name}<small>${me.cost} ★</small></span>`);
    $('.du-power').classList.toggle('off', !mine || !!duel.powerBlocked());
    $('.du-power').classList.toggle('sel', !!sel?.power);
    $('.du-end').disabled = !mine;
    $('.du-end').classList.toggle('glow', mine && !duel.playable().length);
    put($('.du-hand'), me.hand.map((id, i) => `<div class="du-card" data-hand="${i}">${cardHtml(id, { mini: true })}</div>`).join(''));
    el.querySelectorAll('.du-card').forEach((c, i) => { c.classList.toggle('sel', sel?.hand === i); c.classList.toggle('off', !mine || !!duel.blocked(i)); });
    const glow = new Set(mine ? glowing().map(key) : []), chosen = new Set([...(sel?.ask ? sel.picks[sel.ask.target] : []), ...(sel?.lane !== undefined ? [{ side: 0, lane: sel.lane }] : [])].map(key));
    el.querySelectorAll('[data-spot]').forEach((n) => { n.classList.toggle('glow', glow.has(n.dataset.spot)); n.classList.toggle('chosen', chosen.has(n.dataset.spot)); });
    put($('.du-info'), infoHtml(mine));
  }
  const says = (id) => { const c = CARDS[id]; return `<b>${c.name}</b> ${(c.keywords || []).map((k) => `<b>${k}</b> (${WORDS[k].says}). `).join('')}${c.text}`; };
  function infoHtml(mine) {
    if (info) return says(info);
    if (sel?.ask) return `<em>${TALK.pick[sel.ask.kind]}</em>`;
    if (sel?.power) return `<b>${POWERS[view.sides[0].power].name}</b> ${POWERS[view.sides[0].power].text}`;
    if (sel) {
      const id = duel.sides[0].hand[sel.hand], why = duel.blocked(sel.hand);
      const tip = why === 'stars' ? `Needs ${CARDS[id].cost} ★.` : why === 'lanes' ? TALK.lanesFull : why === 'target' ? TALK.noTarget : CARDS[id].type === 'friend' ? TALK.pickLane : glowing().length ? TALK.pickGlow : TALK.tapAgain;
      return `${says(id)} <em>${tip}</em>`;
    }
    if (view.active === 1) return TALK.foeTurn;
    return !mine ? '' : duel.playable().length ? TALK.yourTurn : TALK.nothing;
  }

  // ---- choosing ----
  const effects = () => (sel.power ? POWERS[duel.sides[0].power].effects : duel.effects(duel.sides[0].hand[sel.hand], 'onPlay'));
  const isFriend = () => !sel.power && CARDS[duel.sides[0].hand[sel.hand]].type === 'friend';
  /** The spots that glow: the choice being made, else the free lanes for a friend. */
  function glowing() {
    if (!sel || (sel.hand !== undefined && duel.blocked(sel.hand))) return [];
    if (sel.ask) return sel.ask.spots;
    if (isFriend()) return duel.emptyLanes().map((lane) => ({ side: 0, lane }));
    return effects().flatMap((e) => duel.choices(effects()).find((c) => c.target === e.target)?.spots || []);
  }
  /** Go on to the next open choice, or play when everything is chosen. */
  function advance() {
    sel.ask = duel.asks(effects()).find((c) => (sel.picks[c.target] ||= []).length < c.count) || null;
    if (sel.ask) return draw();
    const { hand, power, lane, picks } = sel;
    sel = null;
    act(power ? duel.usePower({ picks }) : duel.play(hand, { lane, picks }));
  }
  function choose(next) {
    info = null;
    sel = next && { ...next, picks: {} };
    // A move, gift or power with something to choose asks straight away; one without a choice waits for a second tap (so nothing is played by accident).
    if (sel && !(sel.hand !== undefined && duel.blocked(sel.hand)) && !isFriend()) sel.ask = duel.asks(effects())[0] || null;
    if (sel?.ask) sel.picks[sel.ask.target] = [];
    draw();
  }
  function tapSpot(p) {
    if (sel && glowing().some((g) => key(g) === key(p))) {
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
    sel = null; info = f && info !== f.id ? f.id : null;
    draw();
  }

  // ---- showing what happened ----
  async function act(log) {
    busy = true;
    await show(log);
    while (!closed && !duel.over && duel.active === 1) { await wait(450); if (!closed) await show(standInStep(duel)); }
    if (closed) return;
    busy = false;
    draw();
    if (duel.over) ending();
  }
  function floatText(p, text, cls = '') {
    const s = document.createElement('span');
    s.className = `du-float ${cls}`; s.textContent = text;
    spotEl(p).append(s);
    setTimeout(() => s.remove(), 900);
  }
  const bump = (p, cls) => { const n = spotEl(p); n.classList.remove(cls); void n.offsetWidth; n.classList.add(cls); setTimeout(() => n.classList.remove(cls), 450); };
  async function show(log) {
    for (const e of log) {
      if (closed) return;
      if (e.type === 'push') bump(e.from, e.from.side === 0 ? 'push-up' : 'push-down');
      if (e.type === 'push') await wait(150);
      if (closed) return;
      view = e.view;
      draw();
      if (e.type === 'push') { floatText(e.to, `-${e.amount}`, 'minus'); bump(e.to, 'hit'); }
      if (e.type === 'heal') floatText(e.at, `+${e.amount}`, 'plus');
      if (e.type === 'boost') floatText(e.at, [e.power && `+${e.power} 🐾`, e.heart && `+${e.heart} 💗`].filter(Boolean).join(' '), 'plus');
      if (e.type === 'sleepy') floatText(e.at, '💤');
      if (e.type === 'nap') floatText(e.at, 'nap time 💤');
      if (e.type === 'play' && e.side === 1) put($('.du-info'), `${foe.name} plays ${says(e.id)}`);
      if (e.type === 'playtime') put($('.du-info'), TALK.playtime);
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
    if (hit('[data-again]')) return intro();
    if (hit('[data-deck]')) return begin(hit('[data-deck]').dataset.deck);
    if (!duel || busy || duel.over || duel.active !== 0) return;
    if (hit('[data-end]')) { sel = info = null; return act(duel.endTurn()); }
    if (hit('[data-power]')) {
      const why = duel.powerBlocked();
      if (!why) return choose(sel?.power ? null : { power: true });
      choose(null);
      return put($('.du-info'), why === 'used' ? TALK.used : why === 'stars' ? `Needs ${duel.powerCost()} ★.` : `${POWERS[duel.sides[0].power].text} ${TALK.noTarget}`);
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
