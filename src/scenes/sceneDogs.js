// Two more acting bits for scenes (scenes/sceneProps.js): two dogs playing (a chase round the grass, a tug of war Daddy helps with by tapping) and something put on Lara's head.
// Used by Max's daily play (data/playGames.js romp) and the Grinch's present (data/bigScenes.js).
import { FLOOR_DEPTH } from './roomProps.js';

const LEG_MS = 780, HEAD_START = 420;   // one side of the chase; how long he runs before she does
const wait = (t) => new Promise((r) => setTimeout(r, t));

export const dogSteps = {
  /** He runs from point to point, Lara right behind him; the last point is where she catches him (away: where he is gone, and she stops). */
  async chase(ms, { chase, path, away }) {
    const sc = ms.room, a = ms.actors[chase], size = a?.getData('size');
    if (!a) return;
    a.setTexture(ms.spriteKey(chase, 'trot'));
    const last = path.at(-1), side = last[0] > 360 ? -1 : 1, here = sc.still();
    setTimeout(() => { if (here()) ms.plan([...path.slice(0, -1).map(([x, y]) => ({ walk: sc.clampToFloor({ x, y }), run: true })), { walk: sc.clampToFloor({ x: last[0] + side * 150, y: last[1] + 20 }), run: true }, { pose: 'bow', ms: 1e9 }]); }, HEAD_START);
    for (const [x, y] of path) {
      a.setFlipX(x > a.x);
      sc.tweens.add({ targets: a, x, y, duration: LEG_MS, onUpdate: () => { a.setDepth(FLOOR_DEPTH + a.y); a.setScale(ms.scaleOf(chase, size, a.y)); } });
      await wait(LEG_MS + 20);
      if (!here()) return;
    }
    if (away) { delete ms.actors[chase]; sc.tweens.add({ targets: a, alpha: 0, duration: 260, onComplete: () => a.destroy() }); }
    await ms.walk({ x: last[0] + side * 150, y: last[1] + 20 }, true);
    if (away) { ms.plan([{ pose: 'look', ms: 1e9 }]); return; }
    ms.lookAt(chase);
    a.setFlipX(sc.lara.x > a.x);
  },

  /** The thing between two mouths: each tap pulls it her way, he pulls back, and after `pulls` taps she has it. */
  tug(ms, { tug, img, pulls, tip, word }) {
    const sc = ms.room, a = ms.actors[tug], L = sc.lara;
    if (!a) return Promise.resolve();
    ms.lookAt(tug);
    ms.plan([{ pose: 'tug', ms: 1e9 }]);
    const mouth = (o, h) => ({ x: o.x + Math.sign((o === a ? L.x : a.x) - o.x) * h * 0.34, y: o.y - h * 0.42 }), from = mouth(L, L.dh * L.scaleY), to = mouth(a, a.displayHeight);
    const toy = sc.add.image((from.x + to.x) / 2, (from.y + to.y) / 2, img).setDepth(FLOOR_DEPTH + Math.max(a.y, L.y) + 2), home = { x: a.x, toy: toy.x };
    toy.setScale((Math.abs(to.x - from.x) + 34) / Math.max(toy.width, toy.height)).setAngle(-38);
    ms.actors.tugged = toy;   // cleared away with the actors
    const hint = Object.assign(document.createElement('p'), { className: 'cuetip', textContent: tip });
    ms.layer.appendChild(hint);
    const pull = sc.tweens.add({ targets: [a, toy], x: '+=9', duration: 240, yoyo: true, repeat: -1, ease: 'Sine.easeInOut' });
    return new Promise((done) => {
      let n = 0;
      const tap = () => {
        n++;
        navigator.vibrate?.(12);
        L.hop(6);
        if (n % 2) L.say(word);
        pull.pause();
        a.x = home.x - n * 5; toy.x = home.toy - n * 5;
        sc.tweens.add({ targets: toy, angle: { from: -30, to: -38 }, duration: 160, onComplete: () => n < pulls && pull.isPaused() && pull.resume() });
        if (n < pulls) return;
        ms.layer.removeEventListener('pointerdown', tap);
        pull.remove();
        hint.remove();
        sc.fx('landing_poof', toy, 1);
        sc.tweens.add({ targets: toy, x: L.x, y: L.y - 14, angle: 80, duration: 420, ease: 'Bounce.easeOut' });
        sc.tweens.add({ targets: a, x: home.x + 26, duration: 300, ease: 'Quad.easeOut' });
        setTimeout(done, 600);
      };
      ms.layer.addEventListener('pointerdown', tap);
    });
  },

  /** Something lands on her head, a bit crooked, and stays there until the scene is over. */
  async don(ms, { don }) {
    const sc = ms.room, L = sc.lara, p = L.headPoint(), w = L.dw * Math.abs(L.scaleX) * 0.5;
    const hat = sc.add.image(p.x, p.y - 120, don).setOrigin(0.5, 0.86).setDepth(FLOOR_DEPTH + L.y + 2).setAngle(-9).setTint(sc.props.tintColor ?? 0xffffff);
    hat.setScale(w / hat.width);
    ms.actors.don = hat;   // cleared away with the actors
    sc.tweens.add({ targets: hat, y: p.y + w * 0.22, duration: 380, ease: 'Bounce.easeOut' });
    await wait(430);
    sc.fx('magic_twinkle', p, 1);
  },
};
