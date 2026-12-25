// The robot's fingers for the little games inside scenes (src/scenes/sceneTouch.js, sceneStones.js): the tip line says on it what a finger should do now. Used by play_bot.mjs, test_quest_twists.mjs and the other
// tests that tap through scenes. way: 'well' does it, 'badly' does the wrong thing a few times first.
const look = (g) => g.ev(() => {
  const tip = [...document.querySelectorAll('.cutscene .cuetip')].filter((e) => !e.hidden).at(-1), b = document.querySelector('.cutscene .pawmark:not([disabled]):not(.found)'), r = b?.getBoundingClientRect();
  return { now: tip ? tip.dataset.now || 'tap' : null, at: r?.width ? [r.x + r.width / 2, r.y + r.height / 2] : null, two: document.querySelectorAll('.cutscene .pawmark:not([disabled]):not(.found)').length };
});

/** One go at whatever the scene asks for. Returns what it did, or null when it asks for nothing. `mind` = {} kept between calls. */
export async function sceneHands(g, { way = 'well', mind = {} } = {}) {
  const { mouse } = g.page, s = await look(g), clumsy = way === 'badly' && (mind.slips = mind.slips ?? 3) > 0;
  if (!s.now && !s.at) { if (mind.down) { mind.down = false; await mouse.up(); } return null; }
  if (s.now === 'hold') {
    if (!mind.down) { await mouse.move(180, 330); await mouse.down(); mind.down = true; mind.since = Date.now(); }
    else if (clumsy && Date.now() - mind.since > 700) { mind.slips--; mind.down = false; await mouse.up(); await g.sleep(400); return 'slip'; }
    return 'hold';
  }
  if (mind.down) { mind.down = false; await mouse.up(); return 'up'; }
  if (s.now === 'wait' || s.now === 'up') { if (clumsy) { mind.slips--; await mouse.click(180, 330); await g.sleep(500); return 'slip'; } return 'wait'; }
  if (s.at) {
    if (s.two > 1 && !clumsy && await g.ev(() => !!document.querySelector('.pawmark.dighere')) && await g.ev(() => window.__lara.scenes.room().lara.pose === 'happy')) { await tapOn(g, '.pawmark.dighere'); return 'dig'; }
    const n = s.two > 1 ? (clumsy ? await digWrong(g, mind) : mind.next = ((mind.next ?? -1) + 1) % s.two) : 0;
    await tapOn(g, '.cutscene .pawmark:not([disabled]):not(.found)', n);
    return 'button';
  }
  await mouse.click(180, 330);
  return 'tap';
}
async function digWrong(g, mind) { if (await g.ev(() => !!document.querySelector('.pawmark.dighere'))) { mind.slips--; return g.ev(() => [...document.querySelectorAll('.cutscene .pawmark')].findIndex((b) => b.classList.contains('dighere'))); } return 0; }
async function tapOn(g, sel, n = 0) {
  const p = await g.ev(([q, i]) => { const all = [...document.querySelectorAll(q)], r = (all[i] || all[0])?.getBoundingClientRect(); return r?.width ? [r.x + r.width / 2, r.y + r.height / 2] : null; }, [sel, n]);
  if (p) await g.page.mouse.click(...p);
}
