// What goes on while a finger stays on the screen (the step `hold` of scenes/sceneTouch.js): a biscuit that rolls closer, leaves and warmer light, shadows that get longer.
// Below them three things for the mood of a scene: studio lamps, somebody dizzy, a blanket pulled up.
// Each of the first: (ms, options) => { at(k, down): k = how much of the time is over, off() }. `ms` is the MeetingScenes; whatever is put into ms.actors goes with them.
import { FLOOR_DEPTH } from './roomProps.js';

const ease = (k) => k * k * (3 - 2 * k), part = (k, a, b) => ease(Math.min(1, Math.max(0, (k - a) / (b - a))));

export const HOLD_WITH = {
  /** It rolls into the picture and is pushed closer, twice, by somebody who swears there is none (`by`). Lara trembles, and one eye goes to it. */
  lure(ms, { img, by, stops }) {
    const sc = ms.room, a = ms.actors[by], L = sc.lara, x0 = L.x, w = sc.props.laraHeightAt(L.y) * 0.24, thing = sc.add.image(stops[0][0], stops[0][1], img).setDepth(FLOOR_DEPTH + stops[0][1] + 40).setTint(sc.props.tintColor ?? 0xffffff);
    thing.setScale(w / thing.width);
    ms.actors.lure = thing;
    const ax = a?.x ?? 0, when = [[0.12, 0.3], [0.42, 0.52], [0.66, 0.76]];
    let t = 0;
    return {
      at(k, down) {
        t++;
        let [x, y] = stops[0], push = 0;
        when.forEach(([from, to], i) => { const p = part(k, from, to), [x1, y1] = stops[i + 1]; x += (x1 - x) * p; y += (y1 - y) * p; if (i) push = Math.max(push, Math.sin(p * Math.PI)); });
        thing.setPosition(x, y).setAngle((x - stops[0][0]) * 1.6).setDepth(FLOOR_DEPTH + y);
        if (a) { a.x = ax - push * 34; a.setAngle(-push * 7); }
        if (!down) { L.x = x0; return; }
        L.x = x0 + (k > 0.4 ? Math.sin(t * 1.7) * 1.6 * k : 0);
        const want = k > 0.62 || (k > 0.3 && Math.sin(t / 9) > 0.2) ? 'hold_back' : 'idle';   // a glance now and then, and in the end she can't look away
        if (want !== L.pose) { L.face(x - L.x); ms.plan([{ pose: want, ms: 1e9 }]); }
      },
      off() { L.x = x0; if (a) { a.x = ax; a.setAngle(0); } },
    };
  },

  /** Leaves drift by and the light gets warmer. */
  leaves(ms) {
    const warm = ms.layer.insertBefore(Object.assign(document.createElement('div'), { className: 'warmlight' }), ms.layer.firstChild);
    let next = 0;
    return {
      at(k, down) {
        warm.style.opacity = k;
        if (!down || Date.now() < next) return;
        next = Date.now() + 700;
        const leaf = Object.assign(document.createElement('i'), { className: 'drift', textContent: ['🍃', '🍂', '🌸'][Math.floor(Math.random() * 3)] });
        leaf.style.cssText = `top:${20 + Math.random() * 45}%;--s:${4 + Math.random() * 2}s`;
        ms.layer.append(leaf);
        leaf.addEventListener('animationend', () => leaf.remove());
      },
      off() { warm.style.opacity = 0; },
    };
  },

  /** Everybody's shadow grows to one side while the time goes by. */
  shadows(ms, { of }) {
    const sc = ms.room, L = sc.lara, list = of.map((name) => (name === 'lara' ? L : ms.actors[name])).filter(Boolean).map((o, i) => {
      const s = sc.add.image(o.x, o.y - 4, 'contact-shadow').setOrigin(0.12, 0.5).setDepth(6).setAlpha(0).setTint(0x3a2350).setAngle(14);
      ms.actors[`shade${i}`] = s;
      return { s, w: (o === L ? L.dw * L.scaleX : o.displayWidth) };
    });
    return { at(k) { for (const { s, w } of list) s.setAlpha(0.34 * Math.min(1, k * 4)).setDisplaySize(w * (0.8 + 2.4 * k), w * 0.26); } };
  },
};

export const moodSteps = {
  /** Studio lights in a row, so many still on. None: what is left is the light of somebody's own screen. */
  async lamps(ms, { lamps, by }) {
    const sc = ms.room, a = ms.actors[by];
    let row = ms.layer.querySelector('.lamps');
    if (!row) { row = ms.layer.appendChild(Object.assign(document.createElement('div'), { className: 'lamps', innerHTML: '<i></i>'.repeat(lamps) })); }
    [...row.children].forEach((l, i) => l.classList.toggle('off', i >= lamps));
    if (!lamps) row.classList.add('gone');
    if (!a) return;
    const g = ms.actors.glow = sc.add.graphics().setDepth(a.depth + 1).setAlpha(0).setBlendMode(Phaser.BlendModes.ADD), y = a.y - a.displayHeight * 0.8;
    for (const [r, k] of [[150, 0.05], [105, 0.07], [66, 0.1]]) g.fillStyle(0x7ad7ff, k).fillEllipse(a.x, y, r * 2, r * 1.6);
    sc.tweens.add({ targets: g, alpha: 1, duration: 500 });
  },

  /** Sways and can't stop; still = stands still again. */
  async dizzy(ms, { dizzy, still }) {
    const sc = ms.room, a = ms.actors[dizzy];
    if (!a) return;
    a.getData('sway')?.remove();
    a.setAngle(0);
    if (!still) a.setData('sway', sc.tweens.add({ targets: a, angle: { from: -6, to: 6 }, duration: 380, yoyo: true, repeat: -1, ease: 'Sine.easeInOut' }));
  },

  /** A blanket is pulled up over somebody's lower half. */
  async cover(ms, { cover, img }) {
    const sc = ms.room, L = sc.lara, a = cover === 'lara' ? { x: L.x, y: L.y, w: L.dw * L.scaleX, h: L.dh * L.scaleY, depth: L.depth } : ((o) => o && { x: o.x, y: o.y, w: o.displayWidth, h: o.displayHeight, depth: o.depth })(ms.actors[cover]);
    if (!a) return;
    const q = ms.actors[`cover:${cover}`] = sc.add.image(a.x, a.y + a.h * 0.3, img).setOrigin(0.5, 1).setDepth(a.depth + 0.6).setAlpha(0).setTint(sc.props.tintColor ?? 0xffffff);
    q.setDisplaySize(a.w * 1.15, Math.min(a.h * 0.46, a.w * 0.62));
    sc.tweens.add({ targets: q, y: a.y + 6, alpha: 1, duration: 520, ease: 'Back.easeOut' });
    await new Promise((r) => setTimeout(r, 560));
  },
};
