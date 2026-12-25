// The Card Cup's screens (rules: systems/cardCup.js, words: data/cardCup.js): which rank and which deck, the three opponents of a try with the battles in between, the trophy at the end;
// its block on the Battle tab (cupBlock) and the news when it opens. openCardCup() takes Lara to the circus stage first; the sign there (scenes/cupSign.js) opens it as well.
import { state } from '../core/state.js';
import { bus } from '../core/bus.js';
import { scenes } from '../core/scenes.js';
import { pick } from '../core/random.js';
import { battles } from '../systems/battles.js';
import { cardCup } from '../systems/cardCup.js';
import { decks } from '../systems/decks.js';
import { packs } from '../systems/packs.js';
import { prizes } from '../systems/prizes.js';
import { CARD_CUP as C } from '../data/cardCup.js';
import { MENU } from '../data/duels.js';
import { VISITORS } from '../data/visitors.js';
import { stepName } from '../data/duelFoes.js';
import { ECONOMY } from '../data/economy.js';
import { openPick } from './cardPick.js';
import { headOf, banter } from './duelTalk.js';
import { playDuel } from './duel.js';
import { afterPage, button, deckPart, img, openTable, page, says, withDeck } from './duelTable.js';
import { ringLine } from './ringmaster.js';
import { closeSheet } from './sheet.js';
import { addNote } from './notes.js';
import { toast, news } from './toast.js';
import { bigMoment } from './bigMoment.js';

const T = C.text, title = `<h2>${C.icon} ${C.name}</h2>`;
const judge = (kind, mood = 'happy') => says(headOf(VISITORS[C.judge].head, mood), VISITORS[C.judge].name, pick(C.says[kind]));
/** The Jester's word with it, once Lara knows him. */
const boss = (pool) => { const l = ringLine(pool); return l ? says(l.head, l.name, l.text) : ''; };

/** What she still needs, or when it is open: one line for the Battle tab and the sign. */
function status() {
  const run = cardCup.run(), rank = run && C.ranks[run.rank].name;
  if (run) return T.running(rank, run.n + 1, C.battles);
  if (!cardCup.isOpen()) return T.off(cardCup.nextDay());
  if (cardCup.tried()) return cardCup.isOpen(state.clock.day + 1) ? T.tried() : T.tried(cardCup.nextDay());
  return T.on;
}

/** The Card Cup on the Battle tab: what it is, what she needs, and the way in when a battle is waiting. Its button carries data-cup. */
export function cupBlock() {
  const ready = cardCup.ready() || cardCup.run(), won = cardCup.ranks().filter((r) => r.won);
  return `<div class="scrap cardcup"><h3>${C.icon} ${C.name}</h3><p>${T.what}</p>
    ${ready ? `<p class="st">${status()}</p>${won.length ? `<div class="cuptrophies">${won.map((r) => `<span>${img(r.trophy)}<small>${r.name}</small></span>`).join('')}</div>` : ''}${cardCup.waiting() ? `<button class="go" data-cup>${T.enter}</button>` : ''}`
      : `<ul>${cardCup.needs().map((n) => `<li>${n.met ? '✅' : '🔒'} ${n.text}</li>`).join('')}</ul>`}</div>`;
}

/** Take Lara to the stage, then open it. */
export function openCardCup() {
  closeSheet();
  scenes.goThen(C.place, () => { if (state.place === C.place) atStage(); });
}

/** She stands on the stage already (the sign). */
export function atStage() {
  const room = scenes.room();
  if (room?.brain.sleeping) return toast(T.sleeping, 2400);
  if (room?.meetings?.running) return toast(T.busy, 2400);
  if (!cardCup.waiting()) return toast(`${C.icon} ${status()}`, 2600);
  play();
}

async function play() {
  const t = openTable('circus');
  for (let going = true; going;) {
    if (!cardCup.run()) { const rank = await rankPage(t); if (rank === null) break; cardCup.start(rank); }
    if (!await battlePage(t)) break;
    const foe = cardCup.foe(), v = VISITORS[foe.id];
    const r = await playDuel(t.el, { me: { cards: decks.forBattle().cards, power: battles.hero(), hearts: battles.hearts() + battles.care().bonus },
      foe: { ...foe, img: headOf(v.head) }, rule: foe.rule, voice: foe.id, head: v.head });
    if (!r) break;                                              // leaving loses nothing: the battle waits
    const pay = cardCup.finish(r.won), next = cardCup.foe();
    const lost = T.lost + (cardCup.isOpen(state.clock.day + 1) ? T.tomorrow : `day ${cardCup.nextDay()}`);
    const then = await afterPage(t, { name: foe.name, head: headOf(v.head, r.won ? 'annoyed' : 'happy'), line: banter(foe.id, r.won ? 'lose' : 'win'), r, pay: { coins: pay.champion ? 0 : pay.coins },
      next: pay.champion ? T.see : next ? T.next(next.name) : null, note: pay.over && !pay.champion ? `${pick(C.says.lose)}<br>${lost}` : '', extra: pay.over && !pay.champion ? boss('lost') : '', again: false, change: false });
    if (pay.champion) await trophyPage(t, pay);                 // also when Daddy taps ✕: nobody misses the trophy
    going = then === 'next' && !pay.over;
  }
  t.close();
}

/** Choose a rank: resolves with its number, or null. */
async function rankPage(t) {
  const line = judge('open') + boss('before'), ranks = cardCup.ranks();
  let on = ranks.filter((r) => r.open).at(-1).i;
  const r = await withDeck(t, () => `${title}${line}<p>${T.what} ${T.oneTry}</p>
    <h3>${T.rank}</h3><div class="steps four">${ranks.map((x) => button('rank', `${img(x.trophy, x.won ? 'cup' : 'cup dim')}<b>${x.name}</b>`, { v: x.i, cls: `${x.i === on ? 'on' : ''}${x.open ? '' : ' locked'}`, note: x.won ? '✓' : x.open ? '' : '🔒' })).join('')}</div>
    ${ranks.some((x) => !x.open) ? `<p class="matnote">🔒 ${T.locked}</p>` : ''}
    <p class="care good">${ranks[on].won ? T.again(packs.soldOut() ? ECONOMY.cardCup.again : 0) : T.first(ranks[on].prize)}<br>${T.level(stepName(ranks[on].step))}</p>
    ${deckPart()}<div class="goline">${button('go', T.start, { cls: 'go' })}</div>`, { rank: (i) => { on = +i; } });
  return r && on;
}

/** Before every battle: who is beaten, who is next. Resolves with null when Daddy leaves. */
function battlePage(t) {
  const run = cardCup.run(), foe = cardCup.foe(), v = VISITORS[foe.id], rule = foe.rule;
  const line = says(headOf(v.head, 'happy'), v.name, rule?.say || banter(foe.id, 'start')), bow = run.n ? judge('next') : '';
  return withDeck(t, () => `<h2>${C.icon} ${C.ranks[run.rank].name} rank</h2>
    <div class="cupfoes">${run.foes.map((id, i) => `<div class="${i < run.n ? 'out' : i === run.n ? 'on' : ''}">${img(headOf(VISITORS[id].head, i < run.n ? 'annoyed' : 'happy'))}<b>${VISITORS[id].name}</b><small>${i < run.n ? `✓ ${T.beaten}` : i === run.n ? T.versus : T.later}</small></div>`).join('')}</div>
    ${bow}<h3>${T.battle(run.n + 1, C.battles, foe.name)} · ${foe.hearts} 💗</h3>${line}
    ${rule ? `<p class="care good"><b>${rule.icon} ${rule.name}</b> (${MENU.rule}): ${rule.text}</p>` : ''}
    ${deckPart()}<div class="goline">${button('go', T.go(foe.name), { cls: 'go' })}</div>`);
}

/** All three beaten: the trophy, and what comes with it. */
async function trophyPage(t, pay) {
  const rank = C.ranks[pay.rank], opens = pay.first && C.ranks[pay.rank + 1], line = judge('champion') + boss('won');
  addNote(C.icon, T.wonNote(rank.name));
  await bigMoment('cup', { img: rank.trophy, title: T.won(rank.name) }, { now: true });
  if (pay.find) bus.emit('finds:show', [pay.find]);
  const choose = () => prizes.ready().includes(pay.pick), waits = () => pay.pick?.why === 'shiny' && !prizes.idsOf(pay.pick).length;
  await page(t, () => `<div class="cupwon"><span class="glow"></span>${img(rank.trophy)}</div><h2>${T.won(rank.name)}</h2>${line}
    ${pay.coins ? `<p class="gifts"><span>${MENU.coins(pay.coins)}</span></p>` : ''}
    ${pay.first ? `<p>${T.shelf}</p>${opens ? `<p class="note">${T.opens(opens.name)}</p>` : ''}` : ''}${waits() ? `<p class="note">${T.shinyWaits}</p>` : ''}
    ${choose() ? button('pick', MENU.pick, { cls: 'go' }) : ''}${button('done', T.done, { cls: choose() ? '' : 'go' })}`, { pick: () => openPick(pay.pick) });
}

/** Tell Daddy when it opens. */
export function initCardCup() {
  const tell = () => { if (!cardCup.news()) return; addNote(C.icon, T.note); news(T.toast, 3200); };
  bus.on('clock:newDay', tell);
  bus.on('game:resumed', tell);
  bus.on('friend:heart', tell);
  tell();
}
