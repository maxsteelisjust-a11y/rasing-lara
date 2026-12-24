// The pages around a card battle, on one .duel layer: before (how hard, which deck, which table mat, the care bonus) and after (who won, what Lara gets), with the
// battle itself (ui/duel.js) in between. Rules of who, what and how much: systems/battles.js; words: data/duels.js MENU, data/banter.js.
//   openBattle(id) = a visitor · openLesson() = Gojo's guided first battle. Both resolve with the heart scenes reached (played by ui/visitorTalk.js).
//   openTestDuel() = the Settings test: lent decks, three fixed opponents, every mat, no prizes; only the mat pick is saved.
import { url } from '../core/assets.js';
import { bus } from '../core/bus.js';
import { state } from '../core/state.js';
import { scenes } from '../core/scenes.js';
import { battles } from '../systems/battles.js';
import { battleCards } from '../systems/battleCards.js';
import { decks, DECK_SLOTS } from '../systems/decks.js';
import { prizes } from '../systems/prizes.js';
import { VISITORS } from '../data/visitors.js';
import { NEEDS } from '../data/needs.js';
import { LEVELS, TEST_DUEL, TALK, CHEER, MENU, MATS } from '../data/duels.js';
import { FOES, LESSON, foeName, stepName } from '../data/duelFoes.js';
import { BANTER } from '../data/banter.js';
import { bigNumbers, cardHtml, holdToSee } from './cardView.js';
import { openPick } from './cardPick.js';
import { deckPage } from './deckPage.js';
import { headOf, pickOne, banter } from './duelTalk.js';
import { playDuel, signs } from './duel.js';

const img = (key, cls = '') => `<img class="${cls}" src="${url(key)}" alt="">`;
const matNames = (m) => m.win.map((v) => VISITORS[v].name).join(' / ');

/** The layer everything is shown on. While it is open the room behind it rests. */
function openTable(mat) {
  const el = document.createElement('div');
  let open = true;
  el.className = 'duel';
  bigNumbers(el);
  const t = {
    el,
    lay(id) { el.style.backgroundImage = `url("${url(MATS[id].img)}")`; },
    close() { open = false; scenes.rest(false); el.classList.remove('in'); setTimeout(() => el.remove(), 260); },
  };
  t.lay(mat);
  document.getElementById('app').append(el);
  requestAnimationFrame(() => el.classList.add('in'));
  setTimeout(() => { if (open) scenes.rest(true); }, 300);        // once the screen has faded in
  return t;
}

/** Show a page and wait for a button. html() is drawn again after every tap that on[act](value) handled (a promise: once it is done); any other button ends the page with
 *  { act, v }; ✕ ends it with null. */
function page(t, html, on = {}) {
  const taps = new AbortController();
  t.el.innerHTML = '<button class="x" data-x aria-label="Close">✕</button><div class="du-panel"><section></section></div>';
  t.el.classList.remove('late');
  const box = t.el.querySelector('section');
  const draw = () => { const top = box.scrollTop; box.innerHTML = signs(html()); box.scrollTop = top; };
  const wasHeld = holdToSee(t.el, taps.signal);
  draw();
  return new Promise((done) => {
    const end = (r) => { taps.abort(); done(r); };
    t.el.addEventListener('click', (e) => {
      if (wasHeld()) return;
      if (e.target.closest('[data-x]')) return end(null);
      const b = e.target.closest('[data-act]');
      if (!b || b.classList.contains('locked')) return;
      const { act, v } = b.dataset;
      if (!on[act]) return end({ act, v });
      const wait = on[act](v);
      if (wait?.then) wait.then(draw); else draw();
    }, { signal: taps.signal });
  });
}

const button = (act, text, { v = '', cls = '', note = '' } = {}) => `<button class="${cls}" data-act="${act}" data-v="${v}">${text}${note ? `<small>${note}</small>` : ''}</button>`;
const says = (head, name, line) => `<div class="du-foecard">${img(head)}<p><b>${name}</b> ${line}</p></div>`;
/** The mats: won ones can be picked (all = the test shows every mat). */
function matRow(all) {
  const on = all ? state.settings.duelMat : battles.mat();
  return `<h3>${MENU.mat}</h3><div class="mats">${Object.entries(MATS).map(([id, m]) => {
    const open = all || battles.matWon(id);
    return button('mat', `${img(m.thumb)}<b>${m.name}</b>`, { v: id, cls: `${id === on ? 'on' : ''}${open ? '' : ' locked'}`, note: m.free ? TALK.matFree : open && !all ? '✓' : all ? matNames(m) : `🔒 ${MENU.matHow(matNames(m))}` });
  }).join('')}</div>`;
}
const deckFan = (cards) => `<div class="fan10">${cards.map((id) => `<div>${cardHtml(id, { mini: true })}</div>`).join('')}</div>`;

/** What a win on this step brings: the three cards to choose from, or the cards of a rematch. */
function prizeRow(id, step) {
  if (battles.of(id).best <= step) return `<p class="matnote">${MENU.firstWin}</p><div class="prizes3">${battleCards.choices(id, step).map((c) => cardHtml(c, { mini: true })).join('')}</div>`;
  return `<p class="matnote">${MENU.rematch(battleCards.left(), battles.of(id).winDay === state.clock.day)}</p>`;
}

/** Before a battle: resolves with the step to play, or null. */
async function beforePage(t, id, step) {
  const v = VISITORS[id], line = banter(id, 'start'), steps = battles.steps(id);
  const html = () => {
    const { low, bonus } = battles.care(), { cards, lent } = decks.forBattle();
    return `${says(headOf(v.head, 'happy'), v.name, steps[step].rule?.say || line)}
      <h3>${MENU.level}</h3><div class="steps four">${battles.steps(id).map((s) => button('step', `${'★'.repeat(s.i + 1)}<b>${stepName(s.i)}</b>`, { v: s.i, cls: `${s.i === step ? 'on' : ''}${s.open ? '' : ' locked'}`, note: s.open ? `${s.hearts} 💗${s.beaten ? ' ✓' : ''}` : '🔒' })).join('')}</div>${steps.some((s) => !s.open) ? `<p class="matnote">🔒 ${MENU.stepLocked}</p>` : ''}
      ${steps[step].rule ? `<p class="care good"><b>${steps[step].rule.icon} ${steps[step].rule.name}</b> (${MENU.rule}): ${steps[step].rule.text}</p>` : ''}
      ${prizeRow(id, step)}
      <h3>${MENU.deck}</h3><div class="steps">${Array.from({ length: DECK_SLOTS }, (_, i) => button('deck', `<b>Deck ${i + 1}</b>`, { v: i, cls: i === state.cards.deck ? 'on' : '', note: MENU.deckNote(decks.list(i).length, decks.slot(i).auto, decks.forBattle(i).lent) })).join('')}</div>
      ${deckFan(cards)}${lent ? `<p class="matnote">${lent} lent by Daddy until Lara has ten of her own.</p>` : ''}
      ${button('edit', '✏️ Change cards', { cls: 'slim' })}
      <p class="care${bonus ? ' good' : ''}">${bonus ? MENU.care(bonus) : MENU.careLow(`${NEEDS[low].icon} ${NEEDS[low].label}`, battles.CARE)}</p>
      ${matRow(false)}
      <div class="goline">${button('go', MENU.start, { cls: 'go' })}</div>`;
  };
  for (;;) {
    const r = await page(t, html, { step: (s) => { step = +s; }, deck: (i) => decks.use(+i), mat: (m) => { battles.setMat(m); t.lay(m); } });
    if (r?.act !== 'edit') return r ? step : null;
    await editPage(t);
  }
}

/** The deck screen inside the battle pages. */
function editPage(t) {
  const wait = page(t, () => `<div class="decks"></div><div class="goline">${button('back', 'Done', { cls: 'go' })}</div>`);
  deckPage(t.el.querySelector('.decks'), { hold: false });
  return wait;
}

/** After a battle: resolves 'again' | 'next' | 'change', or null for done. */
async function afterPage(t, { name, head, line = null, r, pay, next = null, note = '', again = null, change = true }) {
  const gifts = [pay?.coins && MENU.coins(pay.coins), pay?.points && MENU.friend(name), pay?.step && `★ ${pay.step}`, pay?.find && MENU.card].filter(Boolean);
  const mat = pay?.mat && MATS[pay.mat], choose = () => prizes.waiting().includes(pay?.pick), praise = pickOne(CHEER[r.won ? 'win' : 'lose']);
  const html = () => `${img('cards/art_lara_hero', 'hero')}<h2>${r.won ? TALK.win : TALK.lose}</h2>
      <p><b class="dad">${CHEER.who}</b> ${praise}</p>
      ${line ? says(head, name, line) : ''}
      <p class="score">Lara ${r.hearts[0]} 💗 ${r.hearts[1]} ${name}</p>
      ${gifts.length ? `<p class="gifts">${gifts.map((g) => `<span>${g}</span>`).join('')}</p>` : ''}
      ${mat ? `<div class="matwon">${img(mat.thumb)}<p><b>${MENU.matWon(mat.name)}</b></p>${state.settings.duelMat === pay.mat ? `<small>${MENU.matUsed}</small>` : button('mat', MENU.useMat, { v: pay.mat })}</div>` : ''}
      ${note ? `<p class="note">${note}</p>` : ''}
      ${choose() ? button('pick', MENU.pick, { cls: 'go' }) : ''}
      ${next ? button('next', next, { cls: choose() ? '' : 'go' }) : ''}
      ${again === false ? '' : button('again', again || (r.won ? MENU.again : MENU.retry), { cls: next || choose() ? '' : 'go' })}
      ${change ? button('change', MENU.change) : ''}${button('done', MENU.done, { cls: again === false ? 'go' : '' })}`;
  if (pay?.find) bus.emit('finds:show', [pay.find]);
  const pick = await page(t, html, { pick: () => openPick(pay.pick), mat: (m) => { battles.setMat(m); t.lay(m); } });
  return pick && pick.act !== 'done' ? pick.act : null;
}

export async function openBattle(id) {
  const v = VISITORS[id], { pal } = FOES[id], name = foeName(id), t = openTable(battles.mat()), reached = [];
  const steps = () => battles.steps(id), level = (s) => stepName(s);
  let step = steps().filter((s) => s.open).at(-1).i, then = 'change';
  while (then) {
    if (then === 'change') { step = await beforePage(t, id, step); if (step === null) break; }
    const { level: lv, hearts, cards, rule } = steps()[step];
    const r = await playDuel(t.el, {
      me: { cards: decks.forBattle().cards, power: battles.hero(), hearts: battles.hearts() + battles.care().bonus },
      foe: { ...FOES[id], cards, name, img: headOf(v.head), level: lv, hearts }, rule, voice: id, head: v.head, pal: pal && { voice: pal, name: VISITORS[pal].name, head: VISITORS[pal].head } });
    if (!r) break;
    const pay = battles.finish(id, step, r.won), more = pay.step && step + 1 < steps().length;
    reached.push(...pay.scenes);
    then = await afterPage(t, { name, head: headOf(v.head, r.won ? 'annoyed' : 'happy'), line: banter(id, r.won ? 'lose' : 'win'), r,
      pay: { ...pay, step: pay.step && MENU.step(level(step)) }, next: more ? MENU.next(level(step + 1)) : null });
    if (then === 'next') step++;
  }
  t.close();
  return reached;
}

export async function openLesson() {
  const v = VISITORS[LESSON.who], t = openTable(battles.mat());
  const start = await page(t, () => `<h2>★ ${LESSON.title}</h2>${says(headOf(v.head, 'happy'), v.name, LESSON.intro)}
    ${deckFan(LESSON.deck)}<p>${LESSON.note}</p>${button('go', MENU.lesson, { cls: 'go' })}${battles.lessonDone() ? '' : button('skip', MENU.skip)}`);
  if (start?.act === 'skip') battles.skipLesson();
  for (let go = start?.act === 'go'; go;) {
    const { deck, cards, power, hearts, level } = LESSON;
    const r = await playDuel(t.el, { me: { cards: deck, power: 'cuddle', hearts: battles.hearts() }, foe: { name: v.name, img: headOf(v.head), cards, power, hearts, level }, lesson: LESSON });
    go = !!r && !!(await afterPage(t, { name: v.name, head: headOf(v.head, r.won ? 'surprised' : 'happy'), line: r.won ? LESSON.won : LESSON.lost, r, pay: battles.finishLesson(r.won),
      note: MENU.lessonDone, again: r.won ? false : MENU.retry, change: false }));
  }
  t.close();
  return [];
}

export async function openTestDuel() {
  const { decks: lent, foes } = TEST_DUEL, t = openTable(state.settings.duelMat);
  let fid = Object.keys(foes)[0], deck = null;
  const intro = () => `<h2>★ ${TALK.title}</h2><p>${TALK.intro}</p>
      <h3>${TALK.pickFoe}</h3><div class="foes">${Object.entries(foes).map(([id, f]) => button('foe', `${img(f.img)}<b>${f.name}</b>`, { v: id, cls: id === fid ? 'on' : '', note: `${LEVELS[f.level].label} · ${f.hearts} 💗` })).join('')}</div>
      <ul>${TALK.how.map((x) => `<li>${x}</li>`).join('')}</ul>
      ${matRow(true)}<p class="matnote">${TALK.matTest}</p>
      <h3>${TALK.pickDeck}</h3>${Object.entries(lent).map(([id, d]) => button('go', `<b>${d.name}</b>`, { v: id, note: d.note })).join('')}`;
  for (let then = 'change'; then;) {
    if (then === 'change') { deck = await page(t, intro, { foe: (id) => { fid = id; }, mat: (m) => { battles.setMat(m); t.lay(m); } }); if (!deck) break; }
    const foe = foes[fid], voice = BANTER[fid] ? fid : null, head = voice && VISITORS[voice].head;
    const r = await playDuel(t.el, { me: { cards: lent[deck.v].cards, power: 'cuddle', hearts: battles.hearts() }, foe, voice, head });
    if (!r) break;
    then = await afterPage(t, { name: foe.name, head: foe.img, line: voice && banter(voice, r.won ? 'lose' : 'win'), r, pay: null });
  }
  t.close();
}
