// A robot that plays the open game (tools/game_page.mjs) with real taps, for tests that play from start to finish: it taps talks away, plays every minigame move,
// card battles, shifts, cup shows, card reveals and the taps a scene asks for. `const bot = robot(g)` · bot.busy() = what is on the screen · bot.settle({ answers }) = goes on
// until Lara is free again · bot.friend(id, [answers]) = talks to a friend · bot.tapThing(name) · bot.go(place) by the Map · bot.follow() = the paw prints here to their end · bot.mini() = one move of a minigame. answers = choice ids to pick when a talk offers them. robot(g, { on: true }) goes on to the next battle where one is offered.
const SKIP = ['bye', 'later', 'back', 'skip', 'no'];

import { sceneHands } from './scene_hands.mjs';
export function robot(g, { patience = 90000, on = false } = {}) {
  const { page } = g, mouse = page.mouse, sleep = g.sleep;
  const said = [];                                   // everything a friend said, for a look afterwards

  /** What is on top of the room just now ('free' = nothing). */
  const fingers = {};   // what the scene's little games have it do (scene_hands.mjs)
  const busy = () => g.ev(() => {
    const L = window.__lara, app = document.getElementById('app'), has = (s) => !!app.querySelector(s), room = L.scenes.room();
    if (has('.bigmoment:not(.out)')) return 'moment';
    if (has('.reveal:not(.out)')) return 'reveal';
    if (L.game.scene.isActive('Minigame')) return 'mini';
    if (has('.dialogue:not(.out)')) return 'talk';
    if (has('.duel')) return 'duel';
    if (has('.bk-end')) return 'shiftEnd';
    if (has('.bk-note')) return 'note';
    if (has('.digtap')) return 'dig';
    if (has('.cupshow')) return 'cup';
    if (has('.shift')) return 'shift';
    if (has('.cutscene') || room?.meetings?.running) return 'scene';
    if (!room || L.scenes.moving || room.leaving) return 'moving';
    return 'free';
  });
  const center = async (sel) => page.evaluate((s) => { const e = [...document.querySelectorAll(s)].at(-1); if (!e) return null; const r = e.getBoundingClientRect(); return r.width ? [r.x + r.width / 2, r.y + r.height / 2] : null; }, sel);
  /** Tap the middle of an element, where a finger would. False when it is not there. */
  async function tap(sel) { const at = await center(sel); if (!at) return false; await mouse.click(...at); return true; }

  // ---- minigames ------------------------------------------------------------------------------
  /** The running move with everything a player sees, in screen pixels. */
  const look = () => g.ev(() => {
    const L = window.__lara, game = L.game, sc = game.scene.getScene('Minigame'), room = L.scenes.room();
    // Headless Chrome draws a few frames a second: without this the engine would play in slow motion. The room behind the stage is not drawn meanwhile.
    game.loop.smoothStep = false;
    if (room?.sys.settings.visible && sc.sys.isActive() && document.body.classList.contains('minigame')) { room.sys.setVisible(false); sc.events.once('shutdown', () => room.sys?.setVisible(true)); }
    const box = game.canvas.getBoundingClientRect(), k = box.width / sc.scale.width;
    const px = (p) => [box.x + p.x * k, box.y + p.y * k], m = sc.mech, a = sc.area;
    if (sc.tip) return { do: 'tap', at: px(a) };
    const card = document.querySelector('.ask-card.lesson [data-id="no"]'), at = card?.getBoundingClientRect();     // the small card at the end of a lesson
    if (card) return { do: window.keepLesson ? 'wait' : 'tap', at: [at.x + at.width / 2, at.y + at.height / 2] };
    if (!m) { const done = sc.outcome && sc.fb.doneButton; return { do: done?.active ? 'tap' : 'wait', at: done?.active ? px(done) : px(a) }; }
    const move = sc.def.steps[sc.index].mechanic, out = { do: move, at: px(a), k };
    if (move === 'ring') return { ...out, left: m.state === 'closing' ? m.ms - m.t : null };
    if (move === 'juggle') { const b = m.balls.find((x) => x.state === 'air'); return { ...out, left: b ? b.at - m.t : null }; }
    if (move === 'hold') return { ...out, over: !!m.over };
    if (move === 'stir') return { ...out, at: px(m.c), R: m.R * k };
    if (move === 'trace') return { ...out, pts: m.pts && !m.over ? m.pts.map(px) : null };
    if (move === 'hats') return { ...out, spots: m.picking ? [0, 1, 2].map((s) => px({ x: m.spot(s).x, y: m.spot(s).y - 60 })) : null };
    return out;
  });
  /** One finger stroke along these screen points, spread over ms (made in the page: a move from outside waits for the next picture every time). */
  const stroke = (pts, ms) => page.evaluate(([list, time]) => new Promise((done) => {
    const c = window.__lara.game.canvas, send = (type, [x, y]) => c.dispatchEvent(new MouseEvent(type, { clientX: x, clientY: y, button: 0, buttons: type === 'mouseup' ? 0 : 1, bubbles: true }));
    const t0 = performance.now();
    let i = 0;
    send('mousedown', list[0]);
    const tick = () => {
      const to = Math.min(list.length, Math.ceil(((performance.now() - t0) / time) * list.length));
      while (i < to) send('mousemove', list[i++]);
      if (i < list.length) { setTimeout(tick, 8); return; }
      send('mouseup', list.at(-1));
      done();
    };
    tick();
  }), [pts, ms]);
  /** Looks at the running lesson before every picture and says where the finger is: play(mechanic, mem) → [x, y] in the game's own pixels = down there, false = up, null = as it is. */
  const finger = (at, play) => page.evaluate(([start, code]) => new Promise((done) => {
    const sc = window.__lara.game.scene.getScene("Minigame"), m = sc.mech, c = window.__lara.game.canvas, how = (0, eval)(code), mem = window.bot ||= {}, t0 = performance.now();
    if (mem.of !== m) window.bot = Object.assign(mem, { of: m, down: false, at: start, m: null });
    const send = (type) => c.dispatchEvent(new MouseEvent(type, { clientX: mem.at[0], clientY: mem.at[1], button: 0, buttons: type === 'mouseup' ? 0 : 1, bubbles: true }));
    const look = () => {
      if (sc.mech !== m || !m || performance.now() - t0 > 900) { sc.events.off('update', look); clearTimeout(timer); done(); return; }
      const want = m && how(m, mem.m ||= {}, sc), box = c.getBoundingClientRect(), k = box.width / sc.scale.width;
      if (want === null) return;
      if (want) { mem.at = [box.x + want[0] * k, box.y + want[1] * k]; if (mem.down) send('mousemove'); }
      if (!!want !== mem.down) { mem.down = !!want; send(want ? 'mousedown' : 'mouseup'); }
    };
    const timer = setTimeout(() => { sc.events.off('update', look); done(); }, 1500);
    sc.events.on('update', look);
  }), [at, `(${play})`]);
  const LESSON = {
    course: (m, mem) => {
      if (!m.pads || !m.plan) return false;
      const pad = [m.pads.list[0].x, m.pads.list[0].y], now = performance.now();
      if (mem.until) { if (now < mem.until) return pad; mem.until = 0; return false; }
      const t = m.things.find((x) => !x.done && x.jump !== 'none');
      if (!t || m.hop.air) return false;
      const ms = ((t.at - (t.kind === 'treat' ? 105 : 0) - m.d) / m.plan.speed) * 1000 - (t.jump === 'hold' ? 510 : 315);
      if (ms > 12) return false;
      mem.until = now + (t.jump === 'hold' ? 420 : 60);
      return pad;
    },
    dash: (m, mem) => {
      if (!m.pads) return false;
      const now = performance.now(), of = (id) => { const p = m.pads.of(id); return [p.x, p.y]; };
      if (mem.down) { mem.down = false; mem.next = now + 90; return false; }
      if (now < (mem.next || 0)) return false;
      const tap = (id) => { mem.down = true; return of(id); };
      if (m.toy) return tap('left');
      if (m.once.id) return tap(m.taught.endsWith('-1') ? 'left' : 'right');                 // the game waits for exactly this arrow
      const t = m.things.find((x) => !x.done && (x.kind === 'treat' || x.kind === 'heart') && x.at - m.d > -20);
      if (!t || t.at - m.d > m.plan.speed * 0.95 || t.lane === m.lane) return false;
      return tap(t.lane < m.lane ? 'left' : 'right');
    },
    trail: (m, mem) => {
      const now = performance.now(), p = m.state === 'tap' && m.prints[m.n];
      if (mem.down) { mem.down = false; mem.next = now + (p?.leaves ? 90 : 220); return false; }
      if (!p || now < (mem.next || 0)) return false;
      mem.down = true;
      return [m.world.box.x + p.x + ((m.n * 37) % 60) - 30, m.world.box.y + p.y + ((m.n * 53) % 60) - 30];
    },
    // Quick taps on one patch after the other, beside a hot hole first, never where the bone was seen: like somebody who reads the signs.
    search: (m, mem) => {
      if (m.over || m.busy) return false;
      const now = performance.now(), cols = m.plan.cols, far = (a, b) => Math.abs((a % cols) - (b % cols)) + Math.abs(Math.floor(a / cols) - Math.floor(b / cols));
      if (mem.down) { mem.down = false; mem.next = now + 70; return false; }
      if (now < (mem.next || 0) || m.queue > 1) return false;
      let p = m.at && !m.at.open ? m.at : null;
      if (!p) {
        const signs = m.patches.filter((q) => q.heat), fits = (i) => signs.reduce((n, q) => { const d = far(q.i, i); return n + (q.heat === 'hot' ? (d === 1 ? 3 : 0) : q.heat === 'warm' ? (d < 2 ? -9 : d === 2 ? 2 : 0) : d < 3 ? -9 : 1); }, 0);
        p = m.patches.filter((q) => !q.open).sort((a, b) => fits(b.i) - fits(a.i) || ((a.i * 7 + 5) % 13) - ((b.i * 7 + 5) % 13))[0];
      }
      mem.down = true;
      return [m.world.box.x + p.x, m.world.box.y + p.y];
    },
    says: (m, mem) => {
      const of = (id) => { const p = m.pads.of(id); return [p.x, p.y]; };
      if (!m.pads) return false;
      if (m.state === 'tempt') return m.gone > 60 ? false : of('wait');
      if (m.state !== 'ask' || m.waited < 260) return false;
      const want = m.orders[m.done.length];
      if (m.held && (m.held !== 'wait' || want !== 'wait')) return false;                    // still down from the last one: up first, a finger that only slides over presses nothing
      return mem.up !== (mem.up = m.done.length + m.i * 10) || want === 'wait' ? of(want) : false;
    },
  };
  // Bath, brushing and cooking (src/minigames/care/): the finger goes to what is still to do, about as quickly as a person's.
  const rubTo = (m, mem, spots, speed = 0.9) => {      // px a ms
    const now = performance.now(), step = Math.min(150, Math.max(6, (now - (mem.was || now)) * speed)); mem.was = now;
    const p = m.pet, near = spots.filter((s) => mem.at && Math.hypot(s.x - mem.at[0], s.y - mem.at[1]) < 1e4).sort((a, b) => Math.hypot(a.x - mem.at[0], a.y - mem.at[1]) - Math.hypot(b.x - mem.at[0], b.y - mem.at[1]))[0] || spots[0];
    if (!near) return false;
    mem.at ||= [near.x, near.y]; mem.w = !mem.w;
    const dx = near.x - mem.at[0], dy = near.y - mem.at[1], d = Math.hypot(dx, dy);
    if (d > step) { mem.at[0] += (dx / d) * step; mem.at[1] += (dy / d) * step; } else mem.at = [near.x + (mem.w ? step / 2 : -step / 2), near.y + (mem.w ? 8 : -8)];
    return [p.x + mem.at[0], p.y + mem.at[1]];
  };
  const CARE = {
    scrub: (m, mem) => (m.over ? false : rubTo(m, mem, m.foam.spots.filter((s) => s.n < 1))),
    towel: (m, mem) => (m.over || !m.coat ? false : rubTo(m, mem, m.coat.spots.filter((s) => s.n < 1))),
    rinse: (m, mem) => (m.over ? false : rubTo(m, mem, [...m.foam.hat, ...m.foam.spots].filter((s) => s.n > 0), 0.5)),
    // Down (or as the fur lies) over what is still dull; short strokes on a tangle first when it is near.
    groom: (m, mem) => {
      if (m.over) return false;
      const p = m.pet, now = performance.now(), step = Math.min(110, Math.max(6, (now - (mem.was || now)) * 0.8)); mem.was = now;
      const knot = m.tangles.find((x) => !x.out);
      if (knot) { mem.a = (mem.a || 0) + step / 30; return [p.x + knot.x + Math.sin(mem.a) * 26, p.y + knot.y + Math.cos(mem.a) * 26]; }
      if (!mem.s || mem.s.n >= 1 || mem.gone > 240) { const left = m.coat.spots.filter((s) => s.n < 1); if (!left.length) return false; mem.s = left.sort((a, b) => a.n - b.n)[0]; mem.gone = -80; mem.lift = 1; return false; }
      const [u, v] = [mem.s.u, mem.s.v], [fx, fy] = u < 0.27 && v > 0.62 ? [-0.35, -0.94] : v < 0.34 && u > 0.2 ? [(u - 0.54) * 2, 0.8] : [0, 1];
      mem.gone += step;
      return [p.x + mem.s.x + fx * mem.gone, p.y + mem.s.y + fy * mem.gone];
    },
    fluff: (m, mem) => { if (m.done || m.t < 400) return false; mem.d = !mem.d; return mem.d && [360, 900]; },
    // The kitchen: p(x, y) = a point of the counter on the screen.
    crack: (m, mem) => {
      const now = performance.now(), p = (x, y) => { const q = m.out(x, y); return [q.x, q.y]; };
      if (m.over || m.state === 'fall') { mem.x = 0; return false; }
      if (m.state === 'pull') { if (!mem.x) { mem.x = 1; return false; } mem.x += 30; return p(Math.min(130, mem.x - 30), -262); }
      if (now < (mem.next || 0)) return false;
      mem.next = now + 160; mem.d = !mem.d;
      return mem.d && p(0, -262);
    },
    pour: (m) => { const q = m.out(150, -200); return !m.over && m.level < m.step.line - 0.05 && [q.x, q.y]; },
    whisk: (m, mem) => {
      if (m.over) return false;
      const now = performance.now(), c = m.middle, q = m.out(c.x, c.y); mem.a = (mem.a || 0) + Math.min(1.3, ((now - (mem.was || now)) / 1000) * 6.2); mem.was = now;
      return [q.x + Math.cos(mem.a) * 130, q.y + Math.sin(mem.a) * 100];
    },
    chop: (m, mem) => { const now = performance.now(), q = m.out(0, 60); if (m.over || m.t < m.ready || (now < (mem.next || 0) && !mem.d)) return false; mem.d = !mem.d; if (mem.d) mem.next = now + 240; return mem.d && [q.x, q.y]; },
    pan: (m, mem) => {
      const q = m.out(0, 0);
      if (m.over || m.state === 'wait' || m.state === 'done') return false;
      if (m.state === 'fly') return mem.y ? [q.x + m.land - m.start + (mem.x || 0), q.y - 60] : false;
      if (m.t - m.since < 800) { mem.y = 0; return false; }
      if (!mem.y) { mem.y = 80; mem.x = m.x; } else mem.y -= 50;
      return [q.x + mem.x, q.y + mem.y];
    },
    pot: (m) => { const q = m.out(0, 110); return !m.over && !m.judged && m.shut && (m.held ? m.heat < 0.77 : m.heat < 0.4) && [q.x, q.y]; },
    oven: (m) => { const q = m.out(0, 60); return !m.over && m.b > 0.97 && [q.x, q.y]; },
    top: (m, mem) => {
      const now = performance.now(), dish = m.set.dish, k = 1, at = (x, y) => { const q = m.out((x - 300) * k, 24 + (y - 260) * k); return [q.x, q.y]; };
      if (m.over) return false;
      if (m.wet) { const left = dish.spots.filter((s) => !s.n), s = left[(mem.i = (mem.i || 0) + 7) % left.length]; return dish.share() < 0.86 && s ? at(s.x, s.y) : false; }
      if (mem.d) { mem.d = false; mem.next = now + 260; return false; }
      if (now < (mem.next || 0) || m.falls || m.n >= m.step.count) return false;
      const [ax, ay, rx, ry] = dish.area, a = m.n * 2.4, r = 0.25 + 0.6 * ((m.n * 0.37) % 1);
      mem.d = true;
      return at(ax + Math.cos(a) * rx * r, ay + Math.sin(a) * ry * r + 14);
    },
    shake: (m, mem) => {
      if (mem.up) { mem.up -= 60; if (mem.up < 700) { mem.up = 0; return false; } return [360, mem.up]; }
      if (m.over || m.state !== 'wait' || m.raised || m.best - m.s > 190) return false;
      mem.up = 1100;
      return [360, 1100];
    },
  };
  CARE.twirl = CARE.whisk;
  const PLAY = {
    wait: () => sleep(80),
    tap: async ({ at }) => { await mouse.click(...at); await sleep(150); },
    ring: async ({ left, at }) => { if (left === null) return sleep(40); if (left > 60) return sleep(Math.min(90, left - 50)); await mouse.click(...at); },
    juggle: async (l) => PLAY.ring(l),
    async hold({ over, at }) {
      if (over) return sleep(100);
      await mouse.move(...at); await mouse.down();
      await page.waitForFunction(() => { const m = window.__lara.game.scene.getScene('Minigame').mech; return !m || m.over || m.v >= m.zone[0] + (m.zone[1] - m.zone[0]) * 0.35; }, null, { timeout: 8000, polling: 'raf' }).catch(() => {});
      await mouse.up(); await sleep(350);
    },
    stir: ({ at: [x, y], R }) => stroke(Array.from({ length: 160 }, (_, i) => { const a = (i / 80) * Math.PI * 2; return [x + Math.cos(a) * R, y + Math.sin(a) * R]; }), 2300),
    async trace({ pts }) {
      if (!pts) return sleep(100);
      await stroke(pts, 700);
      await sleep(200);
    },
    // The lessons (src/minigames/lessons/): a finger inside the page, or it would come too late in a slow browser. Each plays on for a moment and stops when its game is over.
    course: ({ at }) => finger(at, LESSON.course),
    says: ({ at }) => finger(at, LESSON.says),
    dash: ({ at }) => finger(at, LESSON.dash),
    search: ({ at }) => finger(at, LESSON.search),
    trail: ({ at }) => finger(at, LESSON.trail),
    ...Object.fromEntries(Object.keys(CARE).map((id) => [id, ({ at }) => finger(at, `(m, mem) => { const rubTo = ${rubTo}; return (${CARE[id]})(m, mem); }`)])),
    async hats({ spots }) { if (!spots) return sleep(120); await mouse.click(...spots[Math.floor(Math.random() * 3)]); await sleep(200); },
  };

  // ---- everything else ------------------------------------------------------------------------
  async function talk(answers) {
    const s = await g.ev(() => {
      const el = [...document.querySelectorAll('.dialogue:not(.out)')].at(-1); if (!el) return null;
      return { name: el.querySelector('.head b').textContent, text: el.querySelector('.bubble p').textContent, choices: [...el.querySelectorAll('.choices button')].map((b) => ({ id: b.dataset.id, off: b.classList.contains('off'), hot: b.classList.contains('hot') })), lit: el.querySelector('.choices .guide-on:not(.off)')?.dataset.id };
    });
    if (!s) return;
    if (!s.choices.length) { if (said.at(-1) !== `${s.name}: ${s.text}`) said.push(`${s.name}: ${s.text}`); await sleep(170); await tap('.dialogue:not(.out) .bubble'); await sleep(60); return; }
    const i = answers.findIndex((a) => s.choices.some((c) => c.id === a)), can = s.choices.filter((c) => !c.off && !SKIP.includes(c.id));
    const pick = s.lit ? s.lit : i >= 0 ? answers.splice(i, 1)[0] : s.choices.find((c) => c.id === 'bye')?.id ?? (can.find((c) => c.hot) || can[0] || s.choices[0]).id;
    await tap(`.dialogue:not(.out) .choices button[data-id="${pick}"]`);
    await sleep(120);
  }
  async function duel() {
    const s = await g.ev(() => {
      const el = document.querySelector('.duel'); if (!el) return null;                       // it closed just now
      const q = (x) => el.querySelector(x), panel = q('.du-panel');
      if (panel) return { panel: [...panel.querySelectorAll('[data-act]:not(.locked)')].map((b) => b.dataset.act) };
      return { end: q('.du-end')?.disabled === false, label: q('.du-end')?.textContent, hint: q('.du-hint')?.disabled === false, sel: !!q('.du-card.sel'), power: q('.du-power')?.classList.contains('sel'),
        spot: q('.hinted[data-spot]')?.dataset.spot, glow: [...el.querySelectorAll('.glow[data-spot]')].map((n) => n.dataset.spot), stop: q('.du-end')?.classList.contains('glow') };
    });
    if (!s) return;
    if (s.panel) { const act = ['pick', ...(on ? ['next'] : []), 'done', 'go', 'play'].find((a) => s.panel.includes(a)) || s.panel[0]; if (!act || !await tap(`.du-panel [data-act="${act}"]`)) await tap('.du-panel [data-x]'); return sleep(350); }
    if (!s.end) return sleep(150);
    if (!s.hint || s.stop) { await tap('.du-end'); return sleep(300); }                      // the first hand is kept, or nothing left to do
    if (s.spot || s.glow.length) await tap(`.duel [data-spot="${s.spot || s.glow[0]}"]`);
    else if (s.sel) await tap('.du-card.sel');
    else if (s.power) await tap('.du-power');
    else await tap('.du-hint');
    await sleep(120);
  }
  /** One look at the shift: fill the tray as ordered, the touch, the bell, and whatever a customer pulls. */
  async function shift() {
    if (await tap('.shift .barkzone') || await tap('.shift .juggle')) return sleep(150);
    const s = await g.ev(async () => {
      const { currentShift } = await import('/src/ui/shift.js'), el = document.querySelector('.shift'), sh = currentShift?.();
      return el && { want: sh?.want || null, tray: sh?.tray || [], ready: !!sh?.ready, touch: el.querySelector('.touch')?.disabled === false, bell: el.querySelector('.bell')?.disabled === false };
    });
    if (!s) return;
    if (s.bell) { await tap('.shift .bell'); return sleep(250); }
    if (!s.want || s.ready) return sleep(150);
    const next = s.want.find((id) => !s.tray.includes(id)), wrong = s.tray.find((id) => !s.want.includes(id));
    if (next || wrong) { await tap(`.shift [data-piece="${next || wrong}"]`); return sleep(90); }
    if (s.touch) await tap('.shift .touch');
    await sleep(200);
  }
  const STEP = {
    mini: async () => { const l = await look().catch(() => null); if (l) await PLAY[l.do](l); },
    moment: async () => { await sleep(400); await tap('.bigmoment:not(.out)'); return sleep(300); },
    reveal: async () => { if (await tap('.reveal.pick:not(.out) [data-id]')) { await sleep(150); await tap('.reveal.pick:not(.out) [data-take]'); return sleep(400); } if (!await tap('.reveal:not(.out) [data-act="done"]')) await mouse.click(180, 640); await sleep(320); },
    talk, duel, shift,
    shiftEnd: async () => { await tap('.bk-end .hot'); await sleep(200); },
    note: async () => { if (!await tap('.bk-note .hot')) await tap('.bk-note button'); await sleep(200); },
    dig: async () => { await mouse.click(180, 420); await sleep(60); },
    cup: async () => { await tap('.cupshow:not(.away) .cs-go'); await sleep(300); },
    async scene() { await sceneHands(g, { mind: fingers }); await sleep(120); },
    moving: () => sleep(120),
  };

  /** Where a minigame stands, for the note when it goes no further: its step, the plain values of the move and what lies over it. */
  const inside = () => g.ev(() => {
    const sc = window.__lara.game.scene.getScene('Minigame'), plain = (o) => Object.fromEntries(Object.entries(o || {}).filter(([, v]) => v === null || typeof v !== 'object' && typeof v !== 'function'));
    return JSON.stringify({ step: sc.def?.steps[sc.index]?.mechanic, tip: !!sc.tip, outcome: !!sc.outcome, move: plain(sc.mech), once: sc.mech?.once?.id, finger: window.bot?.down, over: [...document.querySelectorAll('#app > *')].map((e) => e.id || e.className).join(' ') });
  });
  /** Play on until nothing is on top of the room any more (and stays that way for a moment), or until `until()` is true. Throws when that takes too long. */
  async function settle({ answers = [], quiet = 700, until = null } = {}) {
    const t0 = Date.now(), left = [...answers];
    let free = 0;
    for (;;) {
      if (until && await until()) return left;
      const now = await busy().catch(() => 'moving');
      if (now !== 'scene' && fingers.down) { fingers.down = false; await mouse.up(); }   // the scene's little game is over
      if (now === 'free') { free ||= Date.now(); if (Date.now() - free >= quiet) return left; await sleep(100); continue; }
      free = 0;
      await STEP[now](left);
      if (Date.now() - t0 > patience) throw new Error(`stuck in "${await busy()}" at ${JSON.stringify(await g.place())}; last words: ${said.slice(-2).join(' | ')}${now === 'mini' ? `; the game: ${await inside().catch(() => '?')}` : ''}`);
    }
  }

  /** Tap something in the room by what it is: a room point from the page function `find(room)`. */
  async function tapAt(find, arg) {
    const at = await g.ev(([f, a]) => { const r = window.__lara.scenes.room(), p = new Function('room', 'arg', `return (${f})(room, arg)`)(r, a); return p && [p.x, p.y]; }, [find.toString(), arg]);
    if (!at) return false;
    await g.tapRoom(...at);
    return true;
  }
  /** Go somewhere by the Map, as Daddy does. */
  async function go(place) {
    if ((await g.place()).room === place) return;
    await tap('#dock button:last-child'); await page.waitForSelector('.sheet.open [data-go], .sheet.open [data-home]', { timeout: 4000 }).catch(() => {}); await sleep(450);
    const sel = await g.ev(async (id) => {
      const { meetings } = await import('/src/systems/meetings.js'), h = meetings.homes().find((x) => x.zone === id || x.also?.includes(id));
      return document.querySelector(`.sheet [data-go="${id}"]`) ? `[data-go="${id}"]` : h ? `[data-home="${h.id}"]` : null;
    }, place);
    if (!sel) { await tap('.sheet .x'); throw new Error(`${place} is not on the Map`); }
    await page.locator(`.sheet ${sel}`).click({ timeout: 4000 });
    await page.waitForFunction(() => !window.__lara.scenes.moving, null, { timeout: 15000 });
    await sleep(500);
    await g.settled(null, 15000);
  }
  /** Tap a friend who is in this room and talk; answers = what to pick, in any order. */
  async function friend(id, answers = []) {
    const there = () => g.ev((i) => !!window.__lara.scenes.room().visitors.list[i], id);
    for (let i = 0; i < 30 && !await there(); i++) await sleep(200);
    if (!await there()) return null;
    for (let i = 0; i < 6; i++) {
      await tapAt((room, [who, up]) => { const { img } = room.visitors.list[who]; return { x: img.x, y: img.y - img.displayHeight * up }; }, [id, [0.45, 0.72, 0.8][i % 3]]);   // Lara may sit in front of them: then higher up
      for (let k = 0; k < 40 && await busy() === 'free'; k++) await sleep(100);
      if (await busy() !== 'free') return settle({ answers });
    }
    throw new Error(`${id} does not answer a tap at ${JSON.stringify(await g.place())}`);
  }
  /** Follow the paw prints in this room to their end. Returns how many taps it took, 0 when there are none. */
  async function follow(each = () => {}) {
    const at = () => g.ev(() => window.__lara.scenes.room()?.scent?.on?.i ?? null);
    for (let i = 0; i < 12 && await at() === null; i++) await sleep(300);
    let taps = 0;
    for (let i = await at(); i !== null && taps < 40;) {
      await tapAt((room) => { const { on, nose } = room.scent, [x, y] = on.points[on.i]; return nose.visible && nose.alpha > 0.5 ? { x: nose.x, y: nose.y } : { x, y }; });
      taps++;
      for (const t0 = Date.now(); Date.now() - t0 < 5000 && await at() === i && await busy() === 'free';) await sleep(80);
      if (await busy() !== 'free') await settle();
      const now = await at();
      if (now !== i) { await each(i); i = now; }
    }
    if (taps) { for (let i = 0; i < 30 && await busy() === 'free'; i++) await sleep(100); await settle(); }
    return taps;
  }
  return { busy, tap, center, settle, tapAt, go, friend, follow, said, sleep, mini: STEP.mini };
}
