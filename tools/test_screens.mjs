// Every screen, sheet and card that can open, in headless Chrome at the two phone sizes: `node tools/test_screens.mjs` (or one size: `… 360`; a part of the names: `… 360 duel`; `--shots dir` = also a picture
// of each). Looks for letters under 12 px, buttons too small for a thumb, anything outside the screen, words cut off, buttons something else lies on, and whether the phone's back button closes it (src/ui/back.js). Run it after touching a screen or its styles.
import { openGame, finishedSave, closeGames } from './game_page.mjs';

const args = process.argv.slice(2), shotAt = args.indexOf('--shots'), dir = shotAt < 0 ? null : args.splice(shotAt, 2)[1];
const SIZES = [[360, 820], [412, 880]].filter(([w]) => !args.some((a) => /^\d+$/.test(a)) || args.includes(String(w))), only = args.filter((a) => !/^\d+$/.test(a));
const LETTERS = 12, THUMB = 40;   // CSS px
const GAMES = ['home', 'journal binder', 'fridge', 'knock', 'acts'];   // where the next game takes over

const ui = (file, fn, ...a) => async (g) => { await g.ev(async ([f, n, v]) => { (await import(`/src/ui/${f}.js`))[n](...v); }, [file, fn, a]); };
const bus = (name, data) => (g) => g.ev(async ([n, d]) => { (await import('/src/core/bus.js')).bus.emit(n, d); }, [name, data]);
/** The room behind a screen stands still while it is looked at: drawing it without a graphics chip takes most of the time. */
const still = (on) => (g) => g.ev((s) => { const l = window.__lara.game.loop; if (s) l.sleep(); else l.wake(true); }, on);
const go = (place) => async (g) => { await still(false)(g); await g.ev((p) => window.__lara.scenes.go(p), place); await g.settled(place); await g.sleep(400); await still(true)(g); };
const tap = (sel, n = 0) => async (g) => { await g.ev(([s, i]) => { const e = document.querySelectorAll(s)[i]; if (!e) throw new Error(`nothing to tap: ${s}`); e.click(); }, [sel, n]); await g.sleep(420); };
const scroll = (g) => g.ev(() => { const b = document.querySelector('.sheet.open .body'); if (!b || b.scrollTop + b.clientHeight >= b.scrollHeight - 2) return false; b.scrollTop += b.clientHeight - 40; return true; });
const talk = (id) => bus('visitor:talk', { id, done: () => {} });

/** name → { at: the room, open: steps, wait: ms }. */
export const SCREENS = {
  home: { open: [] },
  needs: { open: [tap('#portrait')] },
  ring: { open: [bus('lara:tapped')] },
  care: { open: [ui('care', 'openCare')] },
  toys: { open: [ui('toys', 'openToys')] },
  decorate: { open: [ui('decorate', 'openDecorate')] },
  map: { open: [ui('map', 'openMap')] },
  talk: { open: [ui('talk', 'openTalk')] },
  dress: { open: [ui('wardrobe', 'openWardrobe')] },
  bowl: { open: [ui('bowls', 'askKitchen', true, 'The rose food bowl only fills her halfway')] },
  ...Object.fromEntries(['profile', 'diary', 'skills', 'friends', 'collection', 'settings'].map((id) => [`journal ${id}`, { open: [ui('journal', 'openJournal', id)] }])),
  'journal binder': { open: [ui('journal', 'openJournal', 'cards')] },
  'journal decks': { open: [ui('journal', 'openJournal', 'cards'), tap('[data-tab="decks"]')] },
  'journal battle': { open: [ui('journal', 'openJournal', 'cards'), tap('[data-tab="battle"]')] },
  ask: { open: [ui('journal', 'openJournal', 'settings'), tap('[data-act="reset"]')] },
  'copy save': { open: [ui('journal', 'openJournal', 'settings'), tap('[data-act="copy"]')] },
  'copy load': { open: [ui('journal', 'openJournal', 'settings'), tap('[data-act="load"]')] },
  card: { open: [ui('cardView', 'openCard', 'gojo')] },
  fridge: { at: 'kitchen', open: [ui('kitchen', 'openFridge', 'stock')] },
  market: { at: 'kitchen', open: [ui('kitchen', 'openFridge', 'market')] },
  cook: { at: 'kitchen', open: [ui('kitchen', 'openFoodMenu')] },
  trophies: { at: 'lounge', open: [bus('prop:trophies', {})] },
  training: { at: 'park', open: [ui('training', 'openTraining')] },
  cups: { at: 'park', open: [ui('cups', 'openCups')] },
  dialogue: { at: 'park', open: [async (g) => { await g.ev(async () => { const p = await import('/src/ui/dialogue.js'); const { VISITORS: V } = await import('/src/data/visitors.js'); const v = V.gojo; p.openPanel({ name: v.name, portrait: v.portrait, head: v.head, hearts: 6 });
    p.choose([{ id: 'chat', label: '💬 Chat' }, { id: 'gift', label: '🎁 Gift' }, { id: 'play', label: `${v.play.icon} ${v.play.label}` }, { id: 'battle', label: '⚔️ Card battle', note: '2 ♥' }, { id: 'quest', label: '📜 A very long quest name', note: 'In progress' }, { id: 'bye', label: '👋 Bye' }], { prompt: `What shall we do with ${v.name}?` }).then(p.closePanel); }); }] },
  knock: { open: [ui('visitSign', 'knock', 'gojo')] },
  shops: { at: 'town', open: [ui('shopSheet', 'openShops')] },
  'bow shop': { at: 'town', open: [ui('shopSheet', 'openBowShop')] },
  curio: { at: 'town', open: [ui('curioSheet', 'openCurio')] },
  jobs: { at: 'town', open: [ui('bakerySheet', 'openJobs')] },
  'help wanted': { at: 'town', open: [async (g) => { await g.ev(async () => { const { paperNote } = await import('/src/ui/jobPaper.js'); const { BAKERY: B } = await import('/src/data/bakery.js'); paperNote(B?.sign || ['Help wanted!', 'Can you carry a tray?', 'Come in.'], [{ id: 'yes', label: '🥐 Take the job', hot: true }, { id: 'no', label: 'Maybe later' }]); }); }] },
  shift: { at: 'bakery', open: [still(false), async (g) => { await g.ev(async () => { (await import('/src/ui/shift.js')).startShift(); }); await g.page.waitForSelector('.shift .order:not([hidden])', { timeout: 40000 }); }], wait: 900 },
  'shift leave': { at: 'bakery', open: [tap('.shift .x')], keep: true },
  'noodle job': { at: 'noodle_bar', open: [ui('noodleSheet', 'openNoodleJobs')] },
  acts: { at: 'circus_stage', open: [ui('acts', 'openActs')] },
  'circus cups': { at: 'circus_stage', open: [ui('cups', 'openCups', 'circus')] },
  'card cup': { at: 'circus_stage', open: [ui('cardCup', 'openCardCup')], wait: 1200 },
  'cup show': { at: 'park', open: [ui('cupShow', 'openCupShow', 'manners', 'puppy')], wait: 700 },
  battle: { at: 'park', open: [ui('duelMenu', 'openBattle', 'gojo')], wait: 1500 },
  'battle table': { at: 'park', keep: true, open: [async (g) => { for (let i = 0; i < 6 && !await g.ev(() => !!document.querySelector('.duel .du-end')); i++) { await g.ev(() => [...document.querySelectorAll('.du-panel button.go')].at(-1)?.click()); await g.sleep(700); } }], wait: 2500 },
  pack: { open: [bus('finds:show', [{ kind: 'pack', cards: [{ id: 'gojo', fresh: true }, { id: 'tari' }, { id: 'vox' }] }])], wait: 700 },
  reel: { at: 'glitch_studio', open: [ui('reel', 'openReel')] },
};

/** What is wrong on the screen just now (runs in the page). */
const look = ([LET, TH]) => {
  const app = document.getElementById('app'), W = app.clientWidth, H = app.clientHeight, out = new Set(), left = app.getBoundingClientRect().left;
  const roots = [...app.children].filter((e) => e.id !== 'stage' && !e.classList.contains('sheet-back') && getComputedStyle(e).visibility !== 'hidden' && +getComputedStyle(e).opacity > 0.2);
  const tops = roots.map((e) => [e, +getComputedStyle(e).zIndex || 0]).sort((a, b) => a[1] - b[1]);
  const cover = tops.at(-1)?.[0];
  const name = (e) => { const c = e.closest('button, .item, li, p, small, b') || e; return `${e.tagName.toLowerCase()}${e.className && typeof e.className === 'string' ? `.${e.className.trim().split(/\s+/).join('.')}` : ''}${e.id ? `#${e.id}` : ''} “${(e.textContent || c.textContent || '').trim().replace(/\s+/g, ' ').slice(0, 26)}”`; };
  const shown = (e) => { const r = e.getBoundingClientRect(); if (!r.width || !r.height || r.bottom < 0 || r.top > H) return null; for (let n = e; n && n !== app; n = n.parentElement) { const s = getComputedStyle(n); if (s.visibility === 'hidden' || s.display === 'none' || +s.opacity < 0.2) return null; if (n !== e && /auto|scroll|hidden/.test(s.overflowY + s.overflowX)) { const q = n.getBoundingClientRect(); if (r.bottom <= q.top + 4 || r.top >= q.bottom - 4 || r.right <= q.left + 4 || r.left >= q.right - 4) return null; } } return r; };
  const inScroller = (e, axis) => { for (let n = e.parentElement; n && n !== app; n = n.parentElement) if (/auto|scroll/.test(getComputedStyle(n)[axis])) return n; return null; };
  for (const root of roots) for (const e of root.querySelectorAll('*')) {
    if (e.closest('svg, .card, textarea, #coinPop')) continue;                            // a small card shows its numbers; holding it shows the words
    const r = shown(e); if (!r) continue;
    const s = getComputedStyle(e), zoom = e.currentCSSZoom || 1;
    const words = [...e.childNodes].some((n) => n.nodeType === 3 && /[\p{L}\p{N}]/u.test(n.textContent));
    if (words) {
      if (parseFloat(s.fontSize) * zoom < LET - 0.01) out.add(`letters ${(parseFloat(s.fontSize) * zoom).toFixed(1)}: ${name(e)}`);
      if (!inScroller(e, 'overflowX') && (r.left < left - 1 || r.right > left + W + 1)) out.add(`outside: ${name(e)}`);
      if (s.overflow !== 'visible' && !/auto|scroll/.test(s.overflowX + s.overflowY) && (e.scrollWidth > e.clientWidth + 2 || e.scrollHeight > e.clientHeight + 3)) out.add(`cut off: ${name(e)}`);
      const box = e.closest('button, .item, .pill'); if (box && s.display !== 'inline') { const range = document.createRange(); range.selectNodeContents(e); const t = range.getBoundingClientRect(), b = box.getBoundingClientRect(); if (t.width && (t.left < b.left - 1 || t.right > b.right + 1 || t.top < b.top - 3 || t.bottom > b.bottom + 3)) out.add(`over its edge: ${name(e)}`); }
    }
    if (e.matches('button, .item[data-id], input[type=checkbox], [role=button]') && s.pointerEvents !== 'none') {
      const real = e.closest('label')?.getBoundingClientRect() || r, pad = parseFloat(getComputedStyle(e, '::before').getPropertyValue('--reach')) || 0;
      if (Math.min(real.width, real.height) + pad * 2 < (e.closest('.journal .tabs') ? TH - 7 : TH) - 0.5) out.add(`button ${Math.round(real.width)}x${Math.round(real.height)}: ${name(e)}`);
      const x = r.left + r.width / 2, y = r.top + r.height / 2, on = document.elementFromPoint(x, y);
      if (cover === root && x > left && x < left + W && y > 0 && y < H && on && !e.contains(on) && !on.contains(e) && !inScroller(e, 'overflowY') && !root.querySelector('.leave')) out.add(`covered by ${name(on)}: ${name(e)}`);
    }
  }
  return [...out];
};

/** One press on the phone's back button: something on the screen must change (the top screen closes, or it asks first), and the game stays. */
async function pressBack(g) {
  const seen = () => JSON.stringify([...document.querySelectorAll('#app > *:not(#hud)')].map((e) => (e.id === 'toast' ? /back once more/.test(e.textContent) || e.textContent : [e.id, e.className, e.textContent, !!e.querySelector('.rip')])).concat(document.getElementById('needsCard').className));
  const before = await g.ev(seen);
  await g.ev(() => { document.dispatchEvent(new MouseEvent('click')); window.history.back(); });
  await g.sleep(650);
  return before !== await g.ev(seen) && !await g.ev(() => /back once more/.test(document.getElementById('toast').textContent));
}

async function round([width, height]) {
  const found = new Map(), all = Object.keys(SCREENS), hit = (n) => !only.length || only.some((o) => n.includes(o));
  const names = all.filter((n, i) => hit(n) || (SCREENS[all[i + 1]]?.keep && hit(all[i + 1])));   // a `keep` screen goes on from the one before it
  // A few games side by side, each with a run of screens (the ones of one place together).
  const cuts = GAMES.map((first) => names.findIndex((n) => all.indexOf(n) >= all.indexOf(first))).filter((i, k, l) => i >= 0 && l.indexOf(i) === k), lists = names.length < 6 ? [names] : cuts.map((c, k) => names.slice(k ? c : 0, cuts[k + 1])).filter((l) => l.length);
  await Promise.all(lists.map(async (list) => {
    let g = null;
    const fresh = async () => { await g?.context.close(); g = await openGame({ width, height }); g.page.setDefaultTimeout(15000); await finishedSave(g, { day: 13, minutes: 11 * 60 }); await g.ev(() => { const { state } = window.__lara; state.shop.curio = true; state.cups.jump = { puppy: { best: 3, runs: 1, prize: true } }; state.bakery.stars = 5; state.bakery.shifts = 9; state.duels.lesson = true; state.notes.length = 0; for (let i = 0; i < 6; i++) state.notes.push({ t: i, icon: '🌅', text: 'Something that happened today with Lara and her friends in the park', when: 'Day 12 · 10:00' }); window.__lara.saveGame(); }); await g.page.reload(); await g.settled(null, 30000); await still(true)(g); };
    await fresh();
    for (const [i, name] of list.entries()) {
      const { at = 'bedroom', open, wait = 350, keep } = SCREENS[name], t0 = Date.now();
      try {
        if (!keep) {
          if (await g.ev(() => !!document.querySelector('.duel, .shift, .cupshow, .dialogue, .reveal, .card-view, .bk-note, .ask-card, #knock'))) await fresh();
          await g.ev(async () => (await import('/src/ui/sheet.js')).closeSheet()); await g.sleep(330);
          if ((await g.place()).room !== at) await go(at)(g);
        }
        for (const step of open) await step(g);
        await g.sleep(wait);
        const all = new Set();
        for (let n = 0; n < 12; n++) { for (const f of await g.ev(look, [LETTERS, THUMB])) all.add(f); if (dir && n < 2) await g.page.screenshot({ path: `${dir}/${name.replace(/ /g, '_')}_${width}${n ? `_${n}` : ''}.png` }); if (!await scroll(g)) break; await g.sleep(160); }
        if (name !== 'home' && !SCREENS[list[i + 1]]?.keep) { await still(false)(g); if (!await pressBack(g)) all.add('the back button does nothing here'); await still(true)(g); }
        found.set(name, [...all]);
        if (process.env.TIMES) console.log(name, Date.now() - t0);
      } catch (e) { found.set(name, [`could not open: ${e.message.split('\n')[0]}`]); await fresh(); }
    }
    if (g.errors.length) found.set('errors on the page', g.errors.slice(0, 6));
    await g.context.close();
  }));
  let bad = 0;
  for (const [name, list] of found) { if (list.length) { bad++; console.log(`${width} ${name}`); for (const f of list) console.log(`     ${f}`); } }
  console.log(`${width}x${height}: ${found.size} screens, ${bad ? `${bad} with something to mend` : 'all fine'}`);
  return bad;
}
let bad = 0;
for (const size of SIZES) bad += await round(size);
await closeGames();
process.exit(bad ? 1 : 0);
