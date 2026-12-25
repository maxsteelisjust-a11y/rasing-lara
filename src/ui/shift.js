// One shift on screen, at any job in town (docs/TOWN_PLAN.md §5; which one = systems/jobs.js by place): for each customer an order bubble, the shelf to fill the tray from, one short touch (a single minigame step), the
// bell, and how it went. No timer, never a game over, always paid. The shop floor acts along (scenes/shopFloor.js), rules = systems/shiftJob.js, pay = shiftPay.js,
// the regulars' twists = ui/shiftTwists.js.
import { bus } from '../core/bus.js';
import { state } from '../core/state.js';
import { scenes } from '../core/scenes.js';
import { url } from '../core/assets.js';
import { ECONOMY } from '../data/economy.js';
import { DADDY, JOKE_CHANCE } from '../data/townsfolk.js';
import { jobAt } from '../systems/jobs.js';
import { settle } from '../systems/shiftPay.js';
import { speakable } from '../systems/guests.js';
import { help } from '../systems/help.js';
import { readMs } from '../systems/talks.js';
import { startMinigame } from '../minigames/engine.js';
import { COOK_STAGE } from '../data/minigames.js';
import { toast } from './toast.js';
import { shiftEnd } from './shiftEnd.js';
import { twistFor, guestSurprise } from './shiftTwists.js';
import { TWIST_TEXT } from '../data/regulars.js';

const CLOSED = Symbol('closed early');
const HELLO_MS = 1300, REACT_MS = 1900, JOKE_MS = 1500, CHEER_CHANCE = 0.35;   // how long a customer's bubble stays at least
const pic = (id, cls = '') => `<img class="${cls}" src="${url(id)}" alt="" draggable="false">`;
const pick = (list) => list[Math.floor(Math.random() * list.length)];
const wait = (ms) => new Promise((r) => setTimeout(r, ms));
let shift = null;
/** The shift on screen (tools/play_bot.mjs looks at it), or null. */
export const currentShift = () => shift;

/** Start a shift in the shop she is in, if it is open and she can work. */
export function startShift() {
  const room = scenes.room(), job = jobAt(room?.place), why = job?.blocked();
  if (shift || !job) return;
  if (why) { toast(job.def.notes[why], 3000, { go: why === 'tired' ? { nap: true } : null }); return; }
  shift = new Shift(room, job);
  shift.run().finally(() => { shift = null; });
}

class Shift {
  constructor(room, job) {
    this.room = room;
    this.job = job;
    this.pieces = job.def.pieces;
    this.world = room.shop;
    job.since = state.clock.day;
    this.plan = job.plan();
    this.served = [];
    this.extra = 0;               // coins on top (the goose's buttons, the window)
    this.goosed = false;          // the goose was barked off
    this.lastTouch = null;
    this.quit = new Promise((_, no) => { this.stop = () => no(CLOSED); });
    this.quit.catch(() => {});
    room.events.once('shutdown', this.stop);
  }

  /** Wait for something, unless Daddy closes early. */
  until(p) { return Promise.race([p, this.quit]); }
  /** Time to read a customer's bubble; a tap goes on sooner (but not the tap that was meant for the bell). */
  read(line, least) { return this.until(Promise.race([wait(readMs(line, least)), wait(400).then(() => new Promise((go) => { this.el.addEventListener('pointerdown', go, { once: true }); }))])); }
  $(q) { return this.el.querySelector(q); }

  open() {
    const milk = this.plan.customers.some((c) => c.want.includes('milk'));
    const shelf = (kinds) => kinds.flatMap((k) => this.job.pieces(k)).filter((id) => id !== 'milk' || milk)
      .map((id) => `<button data-piece="${id}" aria-label="${this.pieces[id].name}">${pic(this.pieces[id].img)}</button>`).join('');
    this.el = document.createElement('div');
    this.el.className = 'shift';
    this.el.innerHTML = `<header><div class="queue">${this.plan.customers.map(() => '<i></i>').join('')}</div><b class="till">🪙 <span>0</span></b><button class="x" data-back aria-label="Close early">✕</button></header>
      <button class="order" hidden></button><button class="ticket" hidden aria-label="Look at the order again">🧾</button><p class="line" hidden></p>
      <section class="shelf"><div class="row">${shelf(['base'])}</div><div class="row">${shelf(['topping', 'extra'])}</div><div class="acts"><button class="touch" disabled>…</button><button class="bell" disabled>${pic('items/service_bell')}</button></div></section>
      <div class="night" hidden></div>`;
    document.getElementById('app').append(this.el);
    document.body.classList.add('shift-on');
    this.$('.x').addEventListener('click', () => this.askClose());
    this.$('.order').addEventListener('click', () => this.fold(true));
    this.$('.ticket').addEventListener('click', () => this.fold(false));
    this.$('.shelf').addEventListener('click', (e) => { const id = e.target.closest('[data-piece]')?.dataset.piece; if (id) this.take(id); });
    this.el.addEventListener('pointerdown', (e) => this.light(e));
    this.el.addEventListener('pointermove', (e) => this.light(e));
    this.lock();
  }

  /** The room itself takes no taps during a shift (the engine switches them back on after each touch). */
  lock() { if (this.room.input) this.room.input.enabled = false; }

  async run() {
    this.open();
    try {
      this.daddy(DADDY.start);
      await this.until(this.world.ready());
      for (const [i, c] of this.plan.customers.entries()) await this.customer(c, i);
    } catch (e) {
      if (e !== CLOSED) { this.close(); throw e; }
    }
    if (!this.room.sys.isActive()) { this.close(); return; }   // left the shop: nothing is counted
    const result = settle(this.job, this.served, this.plan.customers.length, { extra: this.extra, goosed: this.goosed, late: this.plan.late });
    this.world.clear();
    this.close();
    if (result && await shiftEnd(this.job, result)) setTimeout(startShift, 60);
  }

  close() {
    this.job.since = null;
    this.el.remove();
    this.room.events.off('shutdown', this.stop);
    document.body.classList.remove('shift-on');
    if (this.room.input) this.room.input.enabled = true;
    bus.emit('shift:closed');
  }

  askClose() {
    if (this.$('.leave')) return;
    const box = document.createElement('div');
    box.className = 'leave';
    box.innerHTML = `<p>${this.served.length ? 'Close early? Everyone served so far still pays.' : 'Close already? Nobody has been served, so no shift is used up.'}</p><button class="hot" data-back>${this.job.def.text.keep}</button><button data-yes>Close the shop</button>`;
    box.addEventListener('click', (e) => { const b = e.target.closest('button'); if (!b) return; box.remove(); if ('yes' in b.dataset) this.stop(); });
    this.el.append(box);
  }

  // ---- one customer --------------------------------------------------------------------------
  async customer(c, i) {
    const lines = this.job.def.lines[c.who], dot = this.el.querySelectorAll('.queue i')[i];
    const joke = lines.joke && Math.random() < JOKE_CHANCE ? lines.jokeAt : null, surprise = this.plan.surprise?.at === i ? this.plan.surprise.id : null;
    dot.className = 'now';
    this.tray = [];
    this.world.tray([]);
    this.marks();
    await this.until(this.world.arrive(c));
    if (surprise === 'dark') await this.lightsOut();
    else if (surprise && this.job.def.surprises[surprise].who) await guestSurprise(this, surprise);
    this.want = [...c.want];
    this.slip = false;            // a wrong piece was touched
    this.twist = twistFor(this, c);
    const hello = joke === 'in' ? lines.joke : lines.hello && pick(speakable(lines.hello));
    if (hello) { this.say(hello); await this.read(hello, HELLO_MS); this.say(null); }
    this.show(pick(speakable(lines.order)));
    this.twist.start();
    let { want, r } = await this.order(c, surprise);
    const again = this.twist.retake(r.stars);
    if (again) {                  // "take two": the better take counts
      this.world.mood('grumpy');
      this.say(again);
      await this.read(again, REACT_MS);
      this.say(null);
      this.world.mood('waiting');
      this.tray = [];
      this.world.tray([]);
      this.want = [...want];
      this.show(pick(speakable(lines.order)));
      const second = await this.order(c, null);
      if (second.r.stars > r.stars) r = second.r;
    }
    this.twist.end();
    this.served.push({ who: c.who, guest: c.guest, flawless: r.right && !this.slip, ...r });
    dot.className = `s${r.stars}`;
    this.till();
    const word = this.twist.review(r.stars) || pick(speakable(r.right ? lines.happy : lines.wrong));
    this.say(word, r);
    await this.until(Promise.all([this.world.react(r.stars), this.read(word, REACT_MS)]));
    if (joke === 'out' && r.right) { this.say(lines.joke); await this.read(lines.joke, JOKE_MS); }
    this.say(null);
    if (!r.right || Math.random() < CHEER_CHANCE) this.daddy(r.right ? DADDY.good : DADDY.wrong);   // once the customer's bubble is gone
    await this.until(this.world.leave());
  }

  /** One order from the tray to their paws: { r (what it earns), want (the order as it ended up) }. */
  async order(c, surprise) {
    const score = await this.until(this.bake());
    if (surprise === 'goose') await this.goose();
    const want = [...this.want];
    await this.until(this.bell());
    this.hide();
    await this.until(this.world.serve());
    this.dark(false);
    const r = this.job.judge({ ...c, want }, this.tray, score);
    return { r, want };
  }

  daddy(lines) { this.room.lara.say(pick(lines), 1700, true); }
  till() { this.$('.till span').textContent = this.served.reduce((t, s) => t + s.coins + s.tip, this.extra); }

  // ---- the order -----------------------------------------------------------------------------
  show(line) {
    const o = this.$('.order'), two = this.job.isSpecial(this.want);
    o.innerHTML = `<span class="wants">${this.twist.wants(this.want)}</span><small>${line}</small>${this.twist.badge}${two ? '<em>special · double tip</em>' : ''}`;
    this.fold(false);
  }
  /** The bubble folds into a small ticket; tap it to look again, as often as Daddy likes. */
  fold(small) {
    this.$('.order').hidden = small;
    this.$('.ticket').hidden = !small;
    if (!small) this.place(this.$('.order'));
  }
  hide() { this.$('.order').hidden = this.$('.ticket').hidden = true; }

  say(text, r = null) {
    const p = this.$('.line');
    p.hidden = !text;
    if (!text) return;
    p.innerHTML = `${text}${r ? `<span>${'★'.repeat(r.stars)}<u>${'★'.repeat(3 - r.stars)}</u> +${r.coins + r.tip} 🪙</span>` : ''}`;
    this.place(p);
  }

  /** Stand a bubble over the customer's head, kept inside the screen. */
  place(el) {
    const p = this.room.screenPoint(this.world.head()), w = this.el.clientWidth, half = el.offsetWidth / 2 + 8, x = Math.min(w - half, Math.max(half, p.x));
    el.style.left = `${x}px`;
    el.style.top = `${Math.max(el.offsetHeight + 60, p.y - 6)}px`;
    el.style.setProperty('--tail', `${p.x - x}px`);
  }

  // ---- the tray ------------------------------------------------------------------------------
  /** Tap a piece = on the tray, tap again = off. One base at a time. */
  take(id) {
    if (!this.want || this.ready) return;
    const has = this.tray.includes(id), base = this.pieces[id].kind === 'base';
    this.tray = this.tray.filter((t) => t !== id && !(base && this.pieces[t].kind === 'base'));
    if (!has) this.tray.push(id);
    if (!has && !this.want.includes(id)) this.slip = true;
    if (!this.$('.order').hidden) this.fold(true);
    navigator.vibrate?.(6);
    this.world.tray(this.tray);
    this.marks();
    this.twist.took();
  }
  marks() {
    for (const b of this.el.querySelectorAll('[data-piece]')) b.classList.toggle('on', this.tray.includes(b.dataset.piece));
    this.$('.touch').disabled = !this.tray.some((id) => this.pieces[id].kind === 'base');
  }

  /** Fill the tray, then the one short touch. Resolves with its score. */
  async bake() {
    const touch = this.twist.touch() || pick(this.job.def.touches.filter((t) => t.id !== this.lastTouch)), btn = this.$('.touch');
    this.lastTouch = touch.id;
    btn.textContent = touch.label;
    this.ready = false;
    this.marks();
    do { await new Promise((done) => { btn.onclick = done; }); } while (this.twist.more());
    btn.onclick = null;
    btn.disabled = true;
    this.ready = true;                       // the tray is made up now
    const base = this.pieces[this.tray.find((id) => this.pieces[id].kind === 'base')].img, step = { ...touch.step, title: touch.title, tip: touch.tip };
    if (step.img === 'base') step.img = base;
    return new Promise((done) => startMinigame({ title: touch.title, quick: true, stage: COOK_STAGE, steps: [step] }, { level: this.job.rank(), onDone: ({ score }) => { this.lock(); done(score); } }));
  }

  async bell() {
    const b = this.$('.bell');
    b.disabled = false;
    await new Promise((done) => { b.onclick = done; });
    b.onclick = null;
    b.disabled = true;
    this.want = null;
    this.$('.touch').textContent = '…';
    navigator.vibrate?.(20);
  }

  // ---- surprises -----------------------------------------------------------------------------
  shout({ shout, sub }) {
    const el = document.createElement('div');
    el.className = 'shout';
    el.innerHTML = `<b>${shout}</b><small>${sub}</small>`;
    this.el.append(el);
    this.room.cameras.main.shake(220, 0.005);
    navigator.vibrate?.(40);
    setTimeout(() => el.remove(), 1500);
  }

  /** He wants the tray. Bark him off it (as slowly as Daddy likes); at five stars he pays instead. */
  async goose() {
    const { surprises, goosePays } = this.job.def, s = surprises.goose, w = this.world, asked = Object.values(this.job.wants()).some((n) => n.goose), honest = this.job.rank() >= 5 && !asked;
    this.hide();
    let guard = null;
    if (asked) {   // Pierrot guards the door with his rubber chicken
      toast(TWIST_TEXT.chicken, 3000);
      guard = document.createElement('div');
      guard.className = 'guard';
      guard.innerHTML = `<img src="${url('visitors/head_pierrot_happy')}" alt=""><img src="${url('items/rubber_chicken')}" alt="">`;
      this.el.append(guard);
    }
    await this.until(w.gooseIn(honest ? 'pay' : 'charge'));
    this.shout(honest ? goosePays : s);
    if (honest) {
      await this.until(wait(1600));
      this.extra += ECONOMY.bakery.buttons;
      this.till();
      toast(goosePays.done, 2600);
    } else {
      w.gooseSprite('steal');
      const tip = document.createElement('button');
      tip.className = 'barkzone';
      tip.innerHTML = `<span>${help.first('goose') ? s.tip : '🐶'}</span>`;
      this.el.append(tip);
      try {
        await this.until(new Promise((done) => { let n = 0; tip.addEventListener('pointerdown', () => { w.bark(); if (++n >= s.barks) done(); }); }));
      } finally { tip.remove(); }
      this.goosed = true;
      w.gooseSprite('caught');
      await this.until(wait(900));
      toast(s.done, 2200);
      w.pose('idle');
    }
    guard?.remove();
    await this.until(w.gooseOut());
    this.fold(true);
  }

  async lightsOut() {
    this.shout(this.job.def.surprises.dark);
    this.dark(true);
    await this.until(wait(900));
    toast(help.first('dark') && this.job.def.surprises.dark.tip, 3000);
  }
  dark(on) {
    const n = this.$('.night');
    if (!on && !n.hidden) toast(this.job.def.surprises.dark.done, 2400);
    n.hidden = !on;
  }
  light(e) {
    const n = this.$('.night');
    if (n.hidden) return;
    const r = this.el.getBoundingClientRect();
    n.style.setProperty('--x', `${e.clientX - r.left}px`);
    n.style.setProperty('--y', `${e.clientY - r.top}px`);
  }
}
