// The acting bits a meeting scene can use besides talking (data/meetings.js steps, played by scenes/meetingScene.js): picture
// bubbles for someone who doesn't speak, big comic lettering, a thing held out or handed over, flyers scattering, a pecked finger,
// walking into a lamp, and the one tap that gives someone a plaster. `ms` is the MeetingScenes (its room, actors and tap layer).
import { itemTexture } from './questItems.js';
import { FLOOR_DEPTH } from './roomProps.js';

const wait = (t) => new Promise((r) => setTimeout(r, t));
const FONT = 'Trebuchet MS, sans-serif';
const TOP = 21000;          // above every standing thing
const handOf = (a) => ({ x: a.x - a.displayWidth * 0.26, y: a.y - a.displayHeight * 0.42 });

function sizedItem(sc, item, at, width) {
  const img = sc.add.image(at.x, at.y, itemTexture(sc, item)).setDepth(TOP - 1);
  return img.setScale(width / img.width);
}

/** A little street lamp, drawn here until its art exists. */
function postTexture(sc) {
  const key = 'lamp-post';
  if (sc.textures.exists(key)) return key;
  const cv = document.createElement('canvas');
  cv.width = 70; cv.height = 250;
  const g = cv.getContext('2d');
  const box = (color, x, y, w, h, r) => { g.fillStyle = color; g.beginPath(); g.roundRect(x, y, w, h, r); g.fill(); g.strokeStyle = '#7a4a5e'; g.lineWidth = 2; g.stroke(); };
  box('#d9a86c', 30, 66, 10, 172, 4);                       // pole
  box('#e8bd7e', 20, 232, 30, 14, 6);                       // foot
  box('#e8bd7e', 24, 214, 22, 10, 5);
  box('#ffe9a8', 19, 28, 32, 38, 8);                        // lantern glass
  box('#e8bd7e', 13, 18, 44, 14, 7);                        // cap
  box('#e8bd7e', 22, 64, 26, 8, 4);
  box('#e8bd7e', 30, 6, 10, 12, 5);
  box('#f29ac0', 22, 84, 26, 10, 5);                        // bow
  sc.textures.addCanvas(key, cv);
  return key;
}

export const sceneProps = {
  async post(ms, { post: [x, y] }) {
    const sc = ms.room;
    const img = sc.add.image(x, y, postTexture(sc)).setOrigin(0.5, 0.98).setDepth(FLOOR_DEPTH + y).setAlpha(0).setTint(sc.props.tintColor ?? 0xffffff);
    img.setScale((sc.props.laraHeightAt(y) * 1.7) / img.height);
    sc.tweens.add({ targets: img, alpha: 1, duration: 400 });
    ms.actors.post = img;   // cleared away with the actors
  },

  /** A picture bubble over their head. */
  async mime(ms, { mime, show, ms: t = 1500 }) {
    const sc = ms.room, a = ms.actors[mime];
    if (!a) return;
    const text = sc.add.text(0, 0, show, { fontFamily: FONT, fontSize: '34px', fontStyle: 'bold', color: '#7a3b66', padding: { x: 2, y: 6 } }).setOrigin(0.5);
    const w = text.width + 30, h = 56, view = sc.cameras.main.worldView;
    const x = Phaser.Math.Clamp(a.x, view.left + w / 2 + 8, view.right - w / 2 - 8), y = a.y - a.displayHeight - h / 2 - 8;
    const bg = sc.add.graphics().fillStyle(0xfff7fb, 0.97).lineStyle(3, 0xe8b8d2, 1)
      .fillRoundedRect(-w / 2, -h / 2, w, h, 24).strokeRoundedRect(-w / 2, -h / 2, w, h, 24)
      .fillTriangle(a.x - x - 9, h / 2 - 2, a.x - x + 9, h / 2 - 2, a.x - x, h / 2 + 12);
    const bubble = sc.add.container(x, y, [bg, text]).setDepth(TOP).setScale(0.4);
    sc.tweens.add({ targets: bubble, scale: 1, duration: 220, ease: 'Back.easeOut' });
    await wait(t);
    bubble.destroy();
    await wait(150);
  },

  async shout(ms, { shout, sub, ms: t = 1600 }) {
    const el = document.createElement('div');
    el.className = 'shout';
    el.innerHTML = `<b></b><small></small>`;
    el.querySelector('b').textContent = shout;
    el.querySelector('small').textContent = sub || '';
    ms.layer.appendChild(el);
    ms.room.cameras.main.shake(260, 0.006);
    navigator.vibrate?.(40);
    await wait(t);
    el.remove();
  },

  async hold(ms, { hold, item }) {
    const a = ms.actors[hold];
    if (!a) return;
    a.setData('held', sizedItem(ms.room, item, handOf(a), a.displayHeight * 0.2).setAngle(-10));
    await wait(200);
  },

  async drop(ms, { drop }) {
    const a = ms.actors[drop];
    a?.getData('held')?.destroy();
    a?.setData('held', null);
  },

  /** It floats from them to Lara. */
  async hand(ms, { hand, item }) {
    const sc = ms.room, a = ms.actors[hand], L = sc.lara;
    if (!a) return;
    const img = sizedItem(sc, item, handOf(a), a.displayHeight * 0.2);
    sc.tweens.add({ targets: img, x: L.x, y: L.y - 80 * sc.scaleAt(L.y), angle: 360, duration: 800, ease: 'Sine.easeInOut' });
    await wait(850);
    sc.fx('magic_twinkle', L, 1);
    sc.tweens.add({ targets: img, alpha: 0, duration: 400, onComplete: () => img.destroy() });
    await wait(300);
  },

  async papers(ms, { papers: [x, y], n = 6 }) {
    const sc = ms.room, width = sc.props.laraHeightAt(y + 90) * 0.34;
    for (let i = 0; i < n; i++) {
      const img = sizedItem(sc, 'flyer', { x, y }, width);
      const to = { x: x + Phaser.Math.Between(-210, 270), y: y + Phaser.Math.Between(40, 190) };
      sc.tweens.add({ targets: img, x: to.x, angle: Phaser.Math.Between(-300, 300), duration: 900, ease: 'Sine.easeOut' });
      sc.tweens.add({ targets: img, y: { from: y - Phaser.Math.Between(20, 130), to: to.y }, duration: 900, ease: 'Quad.easeIn' });
      sc.tweens.add({ targets: img, alpha: 0, delay: 3200, duration: 700, onComplete: () => img.destroy() });
    }
    await wait(300);
  },

  /** A pecked finger: a red spot and little stars (never more than that). */
  async sting(ms, { sting }) {
    const sc = ms.room, a = ms.actors[sting];
    if (!a) return;
    const at = handOf(a);
    const dot = sc.add.circle(at.x, at.y, 7, 0xe8304f, 0.95).setDepth(TOP - 1).setStrokeStyle(2, 0xffffff, 0.9);
    sc.tweens.add({ targets: dot, scale: 1.7, duration: 260, yoyo: true, repeat: 3 });
    [[-34, -20], [6, -40], [34, -10]].forEach(([dx, dy], i) => {
      const star = sc.add.text(at.x, at.y, '✦', { fontFamily: FONT, fontSize: '28px', color: '#ffd34d', stroke: '#c2557f', strokeThickness: 4 }).setOrigin(0.5).setDepth(TOP);
      sc.tweens.add({ targets: star, x: at.x + dx, y: at.y + dy, angle: 180, delay: i * 90, duration: 520, onComplete: () => sc.tweens.add({ targets: star, alpha: 0, duration: 300, onComplete: () => star.destroy() }) });
    });
    sc.tweens.add({ targets: a, x: a.x + 7, duration: 60, yoyo: true, repeat: 3 });
    await wait(1100);
    dot.destroy();
  },

  async bonk(ms, { bonk }) {
    const sc = ms.room, a = ms.actors[bonk];
    if (!a) return;
    const word = sc.add.text(a.x + 20, a.y - a.displayHeight * 0.95, 'bonk', { fontFamily: FONT, fontSize: '34px', fontStyle: 'bold', color: '#ffffff', stroke: '#7a3b66', strokeThickness: 8 }).setOrigin(0.5).setDepth(TOP);
    sc.tweens.add({ targets: word, y: word.y - 30, alpha: 0, delay: 500, duration: 600, onComplete: () => word.destroy() });
    sc.fx('landing_poof', { x: a.x + 30, y: a.y - a.displayHeight * 0.6 }, 1);
    sc.tweens.add({ targets: a, angle: { from: -9, to: 0 }, duration: 500, ease: 'Bounce.easeOut' });
    sc.cameras.main.shake(180, 0.004);
    navigator.vibrate?.(30);
    await wait(800);
  },

  /** One tap: Daddy gives them the thing (a button on their hand). */
  offer(ms, { offer, icon, tip }) {
    const sc = ms.room, a = ms.actors[offer];
    if (!a) return Promise.resolve();
    const hint = document.createElement('p');
    hint.className = 'cuetip';
    hint.textContent = tip;
    const btn = document.createElement('button');
    btn.className = 'pawmark';
    btn.textContent = icon;
    ms.layer.append(hint, btn);
    let raf;
    const place = () => { const p = sc.screenPoint(handOf(a)); btn.style.left = `${p.x}px`; btn.style.top = `${p.y}px`; raf = requestAnimationFrame(place); };
    place();
    return new Promise((done) => btn.addEventListener('click', async () => {
      cancelAnimationFrame(raf);
      btn.remove();
      hint.remove();
      sc.fx('happy_bounce', sc.lara);
      sc.fx('magic_twinkle', handOf(a), 1);
      await wait(500);
      done();
    }, { once: true }));
  },
};
