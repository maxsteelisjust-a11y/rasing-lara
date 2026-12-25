// The pages around a card battle: before (how hard, which deck, which table mat, the care bonus) and after (who won, what Lara gets), with the battle itself (ui/duel.js) in between.
// Their building blocks: ui/duelTable.js. Rules of who, what and how much: systems/battles.js; words: data/duels.js MENU, data/banter.js.
//   openBattle(id) = a visitor · openLesson() = Gojo's guided first battle. Both resolve with the heart scenes reached (played by ui/visitorTalk.js).
//   openTestDuel() = the Settings test: lent decks, three fixed opponents, every mat, no prizes; only the mat pick is saved.
import { state } from '../core/state.js';
import { battles } from '../systems/battles.js';
import { battleCards } from '../systems/battleCards.js';
import { decks } from '../systems/decks.js';
import { VISITORS } from '../data/visitors.js';
import { LEVELS, TEST_DUEL, TALK, MENU } from '../data/duels.js';
import { FOES, LESSON, foeName, stepName } from '../data/duelFoes.js';
import { BANTER } from '../data/banter.js';
import { cardHtml } from './cardView.js';
import { headOf, banter } from './duelTalk.js';
import { playDuel } from './duel.js';
import { afterPage, button, deckFan, deckPart, img, matRow, openTable, page, says, withDeck } from './duelTable.js';

/** What a win on this step brings: the three cards to choose from, or the cards of a rematch. */
function prizeRow(id, step) {
  if (battles.picks(id, step)) return `<p class="matnote">${battles.of(id).best <= step ? MENU.firstWin : MENU.newPrize}</p><div class="prizes3">${battleCards.choices(id, step).map((c) => cardHtml(c, { mini: true })).join('')}</div>`;
  return `<p class="matnote">${MENU.rematch(battleCards.left(), battles.of(id).winDay === state.clock.day)}</p>`;
}

/** Before a battle: resolves with the step to play, or null. */
async function beforePage(t, id, step) {
  const v = VISITORS[id], line = banter(id, 'start'), steps = battles.steps(id);
  const html = () => {
    return `${says(headOf(v.head, 'happy'), v.name, steps[step].rule?.say || line)}
      <h3>${MENU.level}</h3><div class="steps four">${battles.steps(id).map((s) => button('step', `${'★'.repeat(s.i + 1)}<b>${stepName(s.i)}</b>`, { v: s.i, cls: `${s.i === step ? 'on' : ''}${s.open ? '' : ' locked'}`, note: s.open ? `${s.hearts} 💗${s.beaten ? ' ✓' : ''}` : '🔒' })).join('')}</div>${steps.some((s) => !s.open) ? `<p class="matnote">🔒 ${MENU.stepLocked}</p>` : ''}
      ${steps[step].rule ? `<p class="care good"><b>${steps[step].rule.icon} ${steps[step].rule.name}</b> (${MENU.rule}): ${steps[step].rule.text}</p>` : ''}
      ${steps[step].less ? `<p class="care good">${MENU.easier(steps[step].less)}</p>` : ''}
      ${prizeRow(id, step)}
      ${deckPart()}
      ${matRow(false)}
      <div class="goline">${button('go', MENU.start, { cls: 'go' })}</div>`;
  };
  const r = await withDeck(t, html, { step: (s) => { step = +s; } });
  return r && step;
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
      pay: { ...pay, step: pay.step && MENU.step(level(step)) }, next: more ? MENU.next(level(step + 1)) : null,
      again: r.won || !steps()[step].less ? null : `${MENU.retry}<small>${MENU.easier(steps()[step].less)}</small>` });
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
