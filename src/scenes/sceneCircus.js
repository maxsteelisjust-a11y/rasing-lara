// The acting bits of the circus's own story (data/circusStory.js), on top of scenes/sceneProps.js: something held up or given, a voice out of the dark, Lara's ticket, a poster on the wall, a light on Lara, asking
// everybody, leading somebody along, turning one's back, and Daddy's choice. `ms` is the MeetingScenes (its room, actors and tap layer).
import { drawBubble, BUBBLE } from '../actors/speechBubble.js';
import { choose, closePanel } from '../ui/dialogue.js';
import { playTicket } from '../ui/ticketCard.js';
import { bus } from '../core/bus.js';
import { besideGap } from './figures.js';
import { FLOOR_DEPTH } from './roomProps.js';

const TOP = 21000, ON_THE_WALL = 58;
const wait = (t) => new Promise((r) => setTimeout(r, t));

/** A thing above somebody (Lara, or an actor), as wide as a third of their height. */
function over(ms, who, key) {
  const sc = ms.room, a = ms.actors[who], L = sc.lara, at = a ? { x: a.x, y: a.y - a.displayHeight - 34, w: a.displayHeight * 0.3 } : { x: L.x, y: L.y - L.dh * L.scaleY - 40, w: 84 };
  const img = sc.add.image(at.x, at.y, key).setDepth(TOP);
  return img.setScale(at.w / img.width);
}

export const circusSteps = {
  /** Held up over somebody's head for all to see; to = then it goes on to somebody else, who holds it up as well. */
  async held(ms, { held, by, to, flip, ms: t = 1400 }) {
    const sc = ms.room, img = over(ms, by, held).setFlipX(!!flip), k = img.scaleX;
    sc.tweens.add({ targets: img, scale: { from: 0, to: k }, duration: 260, ease: 'Back.easeOut' });
    sc.tweens.add({ targets: img, angle: { from: -5, to: 5 }, duration: 420, yoyo: true, repeat: -1, ease: 'Sine.easeInOut' });
    await wait(t);
    if (to) {
      const there = over(ms, to, held), { x, y } = there;
      there.destroy();
      sc.tweens.add({ targets: img, x, y, duration: 700, ease: 'Sine.easeInOut' });
      await wait(700 + t);
    }
    sc.tweens.killTweensOf(img);
    sc.tweens.add({ targets: img, alpha: 0, duration: 220, onComplete: () => img.destroy() });
  },

  /** From Lara to them. */
  async give(ms, { give, to }) {
    const sc = ms.room, a = ms.actors[to], img = over(ms, 'lara', give);
    sc.tweens.add({ targets: img, x: a.x, y: a.y - a.displayHeight * 0.45, angle: 200, duration: 650, ease: 'Sine.easeInOut', onComplete: () => img.destroy() });
    await wait(700);
  },

  /** Somebody nobody can see says something. */
  async call(ms, { call, at: [x, y], ms: t = 1600 }) {
    const sc = ms.room, box = sc.add.container(x, y, drawBubble(sc, call, BUBBLE.friend, 300).parts).setDepth(TOP).setScale(0.4), view = sc.cameras.main.worldView;
    const half = box.getBounds().width / 0.4 / 2 + 12;
    box.setPosition(Phaser.Math.Clamp(x, view.left + half, view.right - half), Math.min(y, view.bottom - 150));
    sc.tweens.add({ targets: box, scale: 1, duration: 220, ease: 'Back.easeOut' });
    await wait(t);
    sc.tweens.add({ targets: box, alpha: 0, duration: 220, onComplete: () => box.destroy() });
    await wait(240);
  },

  async ticket(ms, { ticket }) { if (ticket !== 'colour') bus.emit('ticket:punched', 'hole'); await playTicket(ms.layer, ticket); },

  /** A poster goes up on the wall, over the one that hangs there. */
  async poster(ms, { poster, at: [x, y], w }) {
    const sc = ms.room, img = sc.add.image(x, y, poster).setOrigin(0.5, 1).setDepth(ON_THE_WALL).setTint(sc.props.tintColor ?? 0xffffff), k = w / img.width, old = ms.actors.poster;
    img.setScale(k);
    sc.tweens.add({ targets: img, scale: { from: k * 1.5, to: k }, alpha: { from: 0, to: 1 }, duration: 320, ease: 'Back.easeOut', onComplete: () => old?.destroy() });
    ms.actors.poster = img;   // cleared away with the actors
    await wait(650);
  },

  /** Everything dark but for a circle of light that follows Lara. */
  async spot(ms, { spot }) {
    const sc = ms.room, old = ms.layer.querySelector('.spotlight');
    if (!spot) { if (old) { old.style.opacity = 0; await wait(500); old.remove(); } return; }
    const el = old || ms.layer.appendChild(Object.assign(document.createElement('div'), { className: 'spotlight' }));
    const place = () => {
      if (!el.isConnected || !sc.sys.isActive()) return;
      const p = sc.screenPoint({ x: sc.lara.x, y: sc.lara.y - 60 });
      el.style.setProperty('--x', `${p.x}px`);
      el.style.setProperty('--y', `${p.y}px`);
      requestAnimationFrame(place);
    };
    place();
    void el.offsetWidth;
    el.style.opacity = 1;
    await wait(700);
  },

  /** A ❓ over everybody who may know something: Daddy taps them in any order, Lara trots over and they say it. */
  async ask(ms, { ask, tip }) {
    const sc = ms.room, left = Object.keys(ask).filter((who) => ms.actors[who]), hint = Object.assign(document.createElement('p'), { className: 'cuetip', textContent: tip });
    ms.layer.append(hint);
    while (left.length && sc.sys.isActive()) {
      const who = await new Promise((done) => {
        const btns = left.map((id) => Object.assign(document.createElement('button'), { className: 'pawmark ask', textContent: '❓' }));
        let raf;
        const place = () => { btns.forEach((b, i) => { const a = ms.actors[left[i]], p = sc.screenPoint({ x: a.x, y: a.y - a.displayHeight * 0.62 }); b.style.left = `${p.x}px`; b.style.top = `${p.y}px`; }); raf = requestAnimationFrame(place); };
        btns.forEach((b, i) => { b.dataset.who = left[i]; b.addEventListener('click', () => { cancelAnimationFrame(raf); btns.forEach((x) => x.remove()); done(left[i]); }, { once: true }); });
        ms.layer.append(...btns);
        place();
      });
      hint.hidden = true;
      left.splice(left.indexOf(who), 1);
      const a = ms.actors[who], side = sc.lara.x < a.x ? -1 : 1, gap = a.displayWidth * 0.5 + 60;
      await ms.walk({ x: a.x + (a.x + side * gap < 80 || a.x + side * gap > 640 ? -side : side) * gap, y: a.y + 12 });
      ms.plan([{ pose: 'look', ms: 1e9 }]);
      ms.openFor(who);
      ms.lookAt(who);
      await ms.speak(who, ask[who]);
      closePanel();
      await wait(250);
    }
    hint.remove();
  },

  /** Lara has somebody by the sleeve and brings them along. */
  async pull(ms, { pull, to: [x, y] }) {
    const sc = ms.room, a = ms.actors[pull], L = sc.lara, size = a?.getData('size');
    if (!a) return;
    const gap = besideGap(sc, pull, size, y) * 0.8 * (x > a.x ? -1 : 1), follow = () => {
      if (!a.active) return;
      const want = L.x + gap;
      if (Math.sign(want - a.x) === Math.sign(x + gap - a.x)) a.setPosition(want, L.y - 4).setDepth(L.depth - 1).setScale(ms.scaleOf(pull, size, L.y)).setAngle(Math.sin(L.x / 14) * 3);
    };
    L.say('Hrrr…');
    sc.events.on('update', follow);
    await ms.walk({ x, y });
    sc.events.off('update', follow);
    if (!a.active) return;
    a.setAngle(0).setDepth(FLOOR_DEPTH + y - 6);
    sc.tweens.add({ targets: a, x: x + gap, y: y - 6, duration: 200 });
    await wait(220);
  },

  /** They turn their back, or turn round again. */
  async about(ms, { about }) { const a = ms.actors[about]; if (a) { const k = a.scaleX; ms.room.tweens.add({ targets: a, scaleX: k * 0.15, duration: 130, yoyo: true, onYoyo: () => a.toggleFlipX(), onComplete: () => { a.scaleX = k; } }); } await wait(320); },

  /** Daddy chooses, and it goes on that way. */
  async pick(ms, { pick, by }, scene) {
    ms.openFor(by);
    const id = await choose(pick.map((p) => ({ id: p.id, label: p.label, hot: true })), { prompt: '(What do you say to him?)' });
    closePanel();
    ms.picked = id;
    await wait(200);
    for (const step of pick.find((p) => p.id === id)?.steps || []) { if (!ms.room.sys.isActive()) return; await ms.step(step, scene); }
  },
};
